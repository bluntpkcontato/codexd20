import { describe, it, expect } from "vitest";
import { normalizeString, normalizeStats, getSpellSlotsByLevel, getSubraceBonusSummary, calculateRacialAttributeBonus, getFixedRacialSpells, DND_FIGHTING_STYLES, getSubclassChoiceLevel, hasSpellbook, validatePointBuy } from "./dndMath";

describe("dndMath - D&D 5e Rules Audit", () => {
  describe("character creation gates", () => {
    it("requires all 27 point-buy points to be spent", () => {
      expect(validatePointBuy({ FOR: 15, DES: 15, CON: 15, INT: 8, SAB: 8, CAR: 8 })).toBe(true);
      expect(validatePointBuy({ FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 })).toBe(false);
      expect(validatePointBuy({ FOR: 15, DES: 15, CON: 15, INT: 15, SAB: 15, CAR: 15 })).toBe(false);
    });

    it("does not unlock Paladin or Ranger spellcasting before level 2", () => {
      expect(hasSpellbook("Paladino", undefined, 1)).toBe(false);
      expect(hasSpellbook("Patrulheiro", undefined, 1)).toBe(false);
      expect(hasSpellbook("Paladino", undefined, 2)).toBe(true);
      expect(hasSpellbook("Patrulheiro", undefined, 2)).toBe(true);
    });
  });

  describe("normalizeString", () => {
    it("should remove diacritics and convert to lowercase", () => {
      expect(normalizeString("Cavaleiro Árcano")).toBe("cavaleiro arcano");
      expect(normalizeString("  Eldritch Knight  ")).toBe("eldritch knight");
      expect(normalizeString("Trapaceiro Arcano")).toBe("trapaceiro arcano");
    });

    it("should handle null and undefined safely", () => {
      expect(normalizeString(null)).toBe("");
      expect(normalizeString(undefined)).toBe("");
    });
  });

  describe("normalizeStats", () => {
    it("should keep numerical stats correctly", () => {
      const stats = normalizeStats({ FOR: 16, DES: 14, CON: 12, INT: 10, SAB: 8, CAR: 15 });
      expect(stats.FOR).toBe(16);
      expect(stats.DES).toBe(14);
      expect(stats.CON).toBe(12);
      expect(stats.INT).toBe(10);
      expect(stats.SAB).toBe(8);
      expect(stats.CAR).toBe(15);
    });

    it("should convert numeric string stats to numbers", () => {
      const stats = normalizeStats({ for: "16", des: "14", con: 12 });
      expect(stats.FOR).toBe(16);
      expect(stats.DES).toBe(14);
      expect(stats.CON).toBe(12);
      expect(stats.INT).toBe(10); // default
    });

    it("should apply fallback 10 to missing or invalid stats", () => {
      const stats = normalizeStats({ FOR: null, DES: undefined, CON: "not a number" });
      expect(stats.FOR).toBe(10);
      expect(stats.DES).toBe(10);
      expect(stats.CON).toBe(10);
    });

    it("should ensure no stat returns NaN", () => {
      const stats = normalizeStats({ FOR: NaN });
      expect(stats.FOR).toBe(10);
      expect(Number.isNaN(stats.FOR)).toBe(false);
    });
  });

  describe("getSpellSlotsByLevel - Spellcasting Rules", () => {
    describe("Full Casters (Mago, Clérigo, Druida, Bardo, Feiticeiro)", () => {
      it("should match progression for Level 1, 4, 5", () => {
        // Level 1: 2/0/0
        const lvl1 = getSpellSlotsByLevel(1, "Mago");
        expect(lvl1[1]).toBe(2);
        expect(lvl1[2]).toBe(0);
        expect(lvl1[3]).toBe(0);

        // Level 4: 4/3/0
        const lvl4 = getSpellSlotsByLevel(4, "Clérigo");
        expect(lvl4[1]).toBe(4);
        expect(lvl4[2]).toBe(3);
        expect(lvl4[3]).toBe(0);

        // Level 5: 4/3/2
        const lvl5 = getSpellSlotsByLevel(5, "Druida");
        expect(lvl5[1]).toBe(4);
        expect(lvl5[2]).toBe(3);
        expect(lvl5[3]).toBe(2);

        // Others
        expect(getSpellSlotsByLevel(5, "Bardo")[3]).toBe(2);
        expect(getSpellSlotsByLevel(5, "Feiticeiro")[3]).toBe(2);
        const lvl20 = getSpellSlotsByLevel(20, "Mago");
        expect(lvl20[6]).toBe(2);
        expect(lvl20[9]).toBe(1);
      });
    });

    describe("Half Casters (Paladino, Patrulheiro)", () => {
      it("should match Half-Caster progression", () => {
        // Level 1: 0/0/0
        const lvl1 = getSpellSlotsByLevel(1, "Paladino");
        expect(lvl1[1]).toBe(0);

        // Level 2: 2/0/0
        const lvl2 = getSpellSlotsByLevel(2, "Patrulheiro");
        expect(lvl2[1]).toBe(2);

        // Level 5: 4/2/0
        const lvl5 = getSpellSlotsByLevel(5, "Paladino");
        expect(lvl5[1]).toBe(4);
        expect(lvl5[2]).toBe(2);
        expect(lvl5[3]).toBe(0);
      });
    });

    describe("Third Casters (Cavaleiro Arcano, Trapaceiro Arcano)", () => {
      it("should only cast from level 3, matching 1/3-caster progression", () => {
        // Non-third-caster fighter has no spells
        expect(getSpellSlotsByLevel(5, "Guerreiro", "Campeão")[1]).toBe(0);
        expect(getSpellSlotsByLevel(5, "Ladino", "Assassino")[1]).toBe(0);

        // Level 2 third caster: 0/0/0
        expect(getSpellSlotsByLevel(2, "Guerreiro", "Cavaleiro Arcano")[1]).toBe(0);

        // Level 3 third caster: 2/0/0
        const lvl3Ek = getSpellSlotsByLevel(3, "Guerreiro", "Cavaleiro Árcano");
        expect(lvl3Ek[1]).toBe(2);

        const lvl3EkEng = getSpellSlotsByLevel(3, "Fighter", "Eldritch Knight");
        expect(lvl3EkEng[1]).toBe(2);

        // Level 3 Arcane Trickster
        const lvl3At = getSpellSlotsByLevel(3, "Ladino", "Trapaceiro Arcano");
        expect(lvl3At[1]).toBe(2);

        // Level 4 Arcane Trickster
        const lvl4At = getSpellSlotsByLevel(4, "Ladino", "Arcane Trickster");
        expect(lvl4At[1]).toBe(3);
      });
    });

    describe("Warlock / Bruxo (Pact Magic)", () => {
      it("should match Pact Magic slots progression", () => {
        // Level 1: 1 slot of 1st level
        const lvl1 = getSpellSlotsByLevel(1, "Bruxo");
        expect(lvl1[1]).toBe(1);
        expect(lvl1[2]).toBe(0);

        // Level 2: 2 slots of 1st level
        const lvl2 = getSpellSlotsByLevel(2, "Warlock");
        expect(lvl2[1]).toBe(2);
        expect(lvl2[2]).toBe(0);

        // Level 3: 2 slots of 2nd level (0 of 1st)
        const lvl3 = getSpellSlotsByLevel(3, "Bruxo");
        expect(lvl3[1]).toBe(0);
        expect(lvl3[2]).toBe(2);

        // Level 5: 2 slots of 3rd level (0 of 1st/2nd)
        const lvl5 = getSpellSlotsByLevel(5, "Bruxo");
        expect(lvl5[1]).toBe(0);
        expect(lvl5[2]).toBe(0);
        expect(lvl5[3]).toBe(2);
        expect(getSpellSlotsByLevel(17, "Bruxo")[5]).toBe(4);
      });
    });

    describe("Artificer / Artífice", () => {
      it("should match Artificer slots progression", () => {
        // Level 1: 2 slots of 1st level
        const lvl1 = getSpellSlotsByLevel(1, "Artífice");
        expect(lvl1[1]).toBe(2);

        // Level 2: 2 slots of 1st level
        const lvl2 = getSpellSlotsByLevel(2, "Artificer");
        expect(lvl2[1]).toBe(2);

        // Level 5: 4 slots of 1st, 2 slots of 2nd
        const lvl5 = getSpellSlotsByLevel(5, "Artífice");
        expect(lvl5[1]).toBe(4);
        expect(lvl5[2]).toBe(2);
      });
    });

    describe("Non-Magical Classes", () => {
      it("should have zero slots", () => {
        expect(getSpellSlotsByLevel(5, "Bárbaro")[1]).toBe(0);
        expect(getSpellSlotsByLevel(5, "Monge")[1]).toBe(0);
        expect(getSpellSlotsByLevel(5, "Guerreiro")[1]).toBe(0);
        expect(getSpellSlotsByLevel(5, "Ladino")[1]).toBe(0);
        expect(getSpellSlotsByLevel(20, "Paladino")[5]).toBe(2);
        expect(getSpellSlotsByLevel(20, "Guerreiro", "Cavaleiro Arcano")[4]).toBe(1);
      });
    });
  });

  describe("2014 subclass choice levels", () => {
    it("chooses origins, patrons and domains at level 1", () => {
      expect(getSubclassChoiceLevel("Feiticeiro")).toBe(1);
      expect(getSubclassChoiceLevel("Bruxo")).toBe(1);
      expect(getSubclassChoiceLevel("Clérigo")).toBe(1);
    });

    it("chooses druid and wizard subclasses at level 2 and the others at level 3", () => {
      expect(getSubclassChoiceLevel("Druida")).toBe(2);
      expect(getSubclassChoiceLevel("Mago")).toBe(2);
      expect(getSubclassChoiceLevel("Guerreiro")).toBe(3);
      expect(getSubclassChoiceLevel("Ladino")).toBe(3);
    });
  });

  describe("Flexible Racial Attribute Bonuses (Audit & Validation)", () => {
    it("should separate fixed bonuses from choice text correctly via getSubraceBonusSummary", () => {
      const variantHuman = {
        id: "humano_variante",
        name: "Humano Variante",
        bonus: {},
        choice: { count: 2, bonus: 1, distinct: true }
      };
      const summaryHuman = getSubraceBonusSummary(variantHuman);
      expect(summaryHuman.fixedEntries).toEqual([]);
      expect(summaryHuman.choiceText).toBe("+1 em 2 atributos à escolha");

      const halfElf = {
        id: "meio_elfo_padrao",
        name: "Meio-Elfo Clássico",
        bonus: { CAR: 2 },
        choice: { count: 2, bonus: 1, distinct: true }
      };
      const summaryHalfElf = getSubraceBonusSummary(halfElf);
      expect(summaryHalfElf.fixedEntries).toEqual([["CAR", 2]]);
      expect(summaryHalfElf.choiceText).toBe("+1 em 2 atributos à escolha");

      const warforged = {
        id: "warforged_padrao",
        name: "Warforged Sentinela",
        bonus: { CON: 2 },
        choice: { count: 1, bonus: 1, distinct: true }
      };
      const summaryWarforged = getSubraceBonusSummary(warforged);
      expect(summaryWarforged.fixedEntries).toEqual([["CON", 2]]);
      expect(summaryWarforged.choiceText).toBe("+1 em 1 atributo à escolha");
    });

    it("should correctly compute final stat score with flexible selections (Humano Variante without CON/DES default)", () => {
      const variantHuman = {
        id: "humano_variante",
        bonus: {},
        choice: { count: 2, bonus: 1, distinct: true }
      };
      const selections = ["FOR", "CAR"];
      const baseStats = { FOR: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 };

      const forBonus = calculateRacialAttributeBonus("FOR", variantHuman, selections);
      const desBonus = calculateRacialAttributeBonus("DES", variantHuman, selections);
      const conBonus = calculateRacialAttributeBonus("CON", variantHuman, selections);
      const carBonus = calculateRacialAttributeBonus("CAR", variantHuman, selections);

      expect(forBonus).toBe(1);
      expect(baseStats.FOR + forBonus).toBe(16);

      expect(desBonus).toBe(0);
      expect(baseStats.DES + desBonus).toBe(14);

      expect(conBonus).toBe(0);
      expect(baseStats.CON + conBonus).toBe(13);

      expect(carBonus).toBe(1);
      expect(baseStats.CAR + carBonus).toBe(9);
    });
  });

  describe("getFixedRacialSpells - Racial Spells Audit", () => {
    it("should only unlock Drow spells at their required character level", () => {
      expect(getFixedRacialSpells("Elfo", "drow", "Drow", 1)).toHaveLength(1);
      expect(getFixedRacialSpells("Elfo", "drow", "Drow", 3)).toHaveLength(2);
      expect(getFixedRacialSpells("Elfo", "drow", "Drow", 5)).toHaveLength(3);
    });

    it("should return correct innate cantrips for specific subraces at level 1", () => {
      expect(getFixedRacialSpells("Elfo", "drow", "Drow")).toContain("Luzes Dançantes");
      expect(getFixedRacialSpells("Gnomo", "gnomo_floresta", "Gnomo da Floresta")).toContain("Ilusão Menor");
      expect(getFixedRacialSpells("Aasimar", "aasimar_protetor", "Aasimar Protetor")).toContain("Luz");
      expect(getFixedRacialSpells("Tiefling", "tiefling_asmodeus", "Linhagem de Asmodeus")).toContain("Taumaturgia");
      expect(getFixedRacialSpells("Tiefling", "tiefling_levistus", "Linhagem de Levistus")).toContain("Raio de Gelo");
      expect(getFixedRacialSpells("Genasi", "genasi_fogo", "Genasi do Fogo")).toContain("Criar ou Destruir Chama");
      expect(getFixedRacialSpells("Yuan-ti", "", "")).toContain("Rajada de Veneno");
    });
  });

  describe("DND_FIGHTING_STYLES - Fighting Styles Audit", () => {
    it("should contain all 9 official 5e fighting styles", () => {
      expect(DND_FIGHTING_STYLES.length).toBeGreaterThanOrEqual(9);
      const names = DND_FIGHTING_STYLES.map(fs => fs.name);
      expect(names).toContain("Arquearia (Archery)");
      expect(names).toContain("Defesa (Defense)");
      expect(names).toContain("Duelo (Dueling)");
      expect(names).toContain("Combate com Duas Armas");
    });
  });
});
