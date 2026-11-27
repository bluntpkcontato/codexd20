/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest";
import {
  calculateBonusHpPerLevel,
  computeWeaponCombatStats,
  getBarbarianRageBonus,
  getRacialSkillRules,
  hasFeat,
  parseWeaponDamageSpec,
  spellMatchesClass,
} from "../../utils/dndMath";
import {
  calculateArmorClass,
  calculateCharacterSpeed,
  calculateInitiative,
} from "./combat";
import { calculateSavingThrowBonus } from "./savingThrows";
import { getMordenkainenSubraces, mergeRaceAndLineageTraits } from "../../data/mordenkainen";
import dndExpansion from "../../data/dnd_expansion.json";
import spellsData from "../../data/spells_pt.json";

describe("D&D 5e Audit Fixes — Combat, Weapons, Feats & Lineages", () => {
  it("uses DEX strictly for bows/crossbows, max(DEX, FOR) for finesse, and 2d6 for greatsword", () => {
    const dexArcher = {
      char_class: "Patrulheiro",
      level: 1,
      fighting_style: "Arquearia (Archery)",
      stats: { FOR: 8, DES: 16, CON: 14, INT: 10, SAB: 14, CAR: 10 },
    };
    const bowStats = computeWeaponCombatStats(
      { name: "Arco Longo (20 flechas)", type: "Arma", bonus: 8, equipped: true },
      dexArcher,
      []
    );
    expect(bowStats.abilityUsed).toBe("DES");
    expect(bowStats.abilityMod).toBe(3);
    expect(bowStats.archeryBonus).toBe(2);
    expect(bowStats.hitBonus).toBe(7); // +3 DES +2 Prof +2 Arquearia

    const strFighterWithBow = {
      char_class: "Guerreiro",
      level: 1,
      stats: { FOR: 18, DES: 10, CON: 14, INT: 10, SAB: 10, CAR: 10 },
    };
    const strBow = computeWeaponCombatStats(
      { name: "Besta Leve (20 virotes)", type: "Arma", bonus: 8, equipped: true },
      strFighterWithBow,
      []
    );
    expect(strBow.abilityUsed).toBe("DES");
    expect(strBow.abilityMod).toBe(0);

    const greatsword = parseWeaponDamageSpec({ name: "Espada grande", type: "Arma", bonus: 12 });
    expect(greatsword.diceCount).toBe(2);
    expect(greatsword.diceSides).toBe(6);
    expect(greatsword.label).toBe("2d6");
    expect(greatsword.isTwoHanded).toBe(true);
  });

  it("scales Monk Martial Arts weapon dice and allows DEX on Monk weapons", () => {
    const monkLv11 = {
      char_class: "Monge",
      level: 11,
      stats: { FOR: 10, DES: 18, CON: 14, INT: 10, SAB: 16, CAR: 8 },
    };
    const staffCombat = computeWeaponCombatStats(
      { name: "Cajado (Dano 1d6)", type: "Arma", bonus: 6, equipped: true },
      monkLv11,
      []
    );
    expect(staffCombat.abilityUsed).toBe("DES");
    expect(staffCombat.abilityMod).toBe(4);
    expect(staffCombat.spec.label).toBe("1d8");
  });

  it("scales Barbarian Rage damage by level and restricts Rage + Dueling accurately", () => {
    expect(getBarbarianRageBonus(1)).toBe(2);
    expect(getBarbarianRageBonus(9)).toBe(3);
    expect(getBarbarianRageBonus(16)).toBe(4);

    const barbLv9 = {
      char_class: "Bárbaro",
      level: 9,
      stats: { FOR: 18, DES: 14, CON: 16, INT: 8, SAB: 10, CAR: 8 },
    };
    const greataxe = computeWeaponCombatStats(
      { name: "Machado Grande (Dano 1d12)", type: "Arma", bonus: 12, equipped: true },
      barbLv9,
      [],
      true
    );
    expect(greataxe.rageBonus).toBe(3);

    const rangedInRage = computeWeaponCombatStats(
      { name: "Arco Curto", type: "Arma", bonus: 6, equipped: true },
      barbLv9,
      [],
      true
    );
    expect(rangedInRage.rageBonus).toBe(0);

    // Duelo does NOT apply on two-handed Greatsword
    const duelistGreatsword = computeWeaponCombatStats(
      { name: "Espada grande", type: "Arma", bonus: 12, equipped: true },
      { char_class: "Guerreiro", level: 1, fighting_style: "Duelo (Dueling)", stats: { FOR: 16, DES: 10 } },
      [{ name: "Espada grande", type: "Arma", bonus: 12, equipped: true }]
    );
    expect(duelistGreatsword.duelingBonus).toBe(0);

    // Duelo DOES apply on single one-handed Longsword
    const duelistLongsword = computeWeaponCombatStats(
      { name: "Espada Longa (Dano 1d8)", type: "Arma", bonus: 8, equipped: true },
      { char_class: "Guerreiro", level: 1, fighting_style: "Duelo (Dueling)", stats: { FOR: 16, DES: 10 } },
      [{ name: "Espada Longa (Dano 1d8)", type: "Arma", bonus: 8, equipped: true }]
    );
    expect(duelistLongsword.duelingBonus).toBe(2);
  });

  it("applies Draconic Resilience, Medium Armor Master, Dual Wielder, Alert, Mobile, Tough, Aura & Diamond Soul", () => {
    const draconicSorcerer = {
      race: "Tiefling",
      char_class: "Feiticeiro",
      subclass: "Linhagem Dracônica",
      level: 4,
      feats: [{ name: "Alerta" }, { name: "Grande Saúde (Robusto)" }],
      stats: { FOR: 8, DES: 16, CON: 14, INT: 10, SAB: 12, CAR: 18 },
    };
    expect(hasFeat(draconicSorcerer, "Alerta")).toBe(true);
    expect(calculateArmorClass(draconicSorcerer, [])).toBe(16); // 13 + 3 DES
    expect(calculateInitiative(draconicSorcerer)).toBe(8); // +3 DES + 5 Alerta
    expect(calculateBonusHpPerLevel(draconicSorcerer)).toBe(3); // +1 Dracônica + 2 Robusto

    const mediumMaster = {
      race: "Humano",
      char_class: "Patrulheiro",
      level: 4,
      feats: [{ name: "Mestre de Armaduras Médias" }, { name: "Combatente de Duas Armas" }, { name: "Andarilho (Célere)" }],
      stats: { FOR: 12, DES: 16, CON: 14, INT: 10, SAB: 14, CAR: 10 },
    };
    const inv = [
      { name: "Meia-placa", type: "Armadura", bonus: 15, equipped: true },
      { name: "Espadas Curtas (x2)", type: "Arma", bonus: 6, amount: 2, equipped: true },
    ];
    expect(calculateArmorClass(mediumMaster, inv)).toBe(19); // 15 + 3 DES + 1 Dual Wielder
    expect(calculateCharacterSpeed(mediumMaster, inv)).toBe(12); // 9m + 3m Mobile

    const paladinLv6 = {
      char_class: "Paladino",
      level: 6,
      stats: { FOR: 16, DES: 10, CON: 14, INT: 8, SAB: 12, CAR: 18 },
    };
    // DES save is NOT proficient for Paladin, so base 0 + Aura (+4 CAR) = +4
    const paladinDexSave = calculateSavingThrowBonus(paladinLv6, "DES");
    expect(paladinDexSave.isProficient).toBe(false);
    expect(paladinDexSave.total).toBe(4);

    const monkLv14 = {
      char_class: "Monge",
      level: 14,
      stats: { FOR: 10, DES: 20, CON: 14, INT: 10, SAB: 18, CAR: 10 },
    };
    expect(calculateSavingThrowBonus(monkLv14, "SAB").isProficient).toBe(true);
    expect(calculateCharacterSpeed(monkLv14, [])).toBe(16.5); // 9m + 7.5m
  });

  it("maps Satyr to flexible Mordenkainen ASI, deduplicates 2014/2022 traits, and filters Artificer spells", () => {
    const subraces = getMordenkainenSubraces(dndExpansion.SUBRACES as any);
    expect(subraces["Sátiro"][0].choice).toBeTruthy();

    // No duplicate Mestre de Batalha in Guerreiro subclasses
    const fighterSubs = (dndExpansion.SUBCLASSES as any)["Guerreiro"].map((s: any) => s.name);
    expect(fighterSubs.filter((n: string) => n === "Mestre de Batalha").length).toBe(1);

    const merged = mergeRaceAndLineageTraits(
      ["Mãos Curadoras", "Resistência Celestial", "Visão no Escuro"],
      ["Mãos Curativas (d4s iguais ao bônus de proficiência)", "Resistência Celestial", "Visão no Escuro"],
      "aasimar_protetor"
    );
    expect(merged.filter((t) => t.toLowerCase().includes("mãos")).length).toBe(1);

    expect(getRacialSkillRules("Anão", "anao_colina").fixedSkills).toEqual([]);
    expect(getRacialSkillRules("Centauro", "centauro_padrao").choiceCount).toBe(1);
    expect(getRacialSkillRules("Humano", "humano_variante").grantsOriginFeat).toBe(true);

    const artificerCantrips = spellsData.filter((s) => s.level === 0 && spellMatchesClass(s, "Artífice"));
    const artificerLvl1 = spellsData.filter((s) => s.level === 1 && spellMatchesClass(s, "Artífice"));
    expect(artificerCantrips.length).toBeGreaterThanOrEqual(8);
    expect(artificerLvl1.length).toBeGreaterThanOrEqual(8);
  });
});
