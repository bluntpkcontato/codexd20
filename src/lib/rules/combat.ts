/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAbilityModifier } from "./abilityScores";
import { hasFeat, normalizeString, parseWeaponDamageSpec } from "../../utils/dndMath";

function isArmorHeavy(equippedArmor: any): boolean {
  if (!equippedArmor) return false;
  const armorName = (equippedArmor.name || "").toLowerCase();
  return (
    equippedArmor.category === "armadura_pesada" ||
    (armorName.includes("placa") && !armorName.includes("meia")) ||
    armorName.includes("anéis") ||
    armorName.includes("aneis") ||
    armorName.includes("talas") ||
    armorName.includes("bandas") ||
    armorName.includes("cota de malha") ||
    armorName.includes("pesada")
  );
}

export function calculateInitiative(character: any): number {
  const stats = character?.stats || {};
  const score = stats.DES !== undefined
    ? stats.DES
    : (stats.des !== undefined ? stats.des : 10);

  const desMod = getAbilityModifier(score);

  const hasAlert = hasFeat(character, ["Alerta", "Alert", "Iniciativa Aguçada"]);

  // Eagle Eye: Jack of All Trades applies to Initiative (it's a DEX check!)
  const charClass = normalizeString(character?.char_class || character?.class_name);
  const normSubclass = normalizeString(character?.subclass);
  const isBard = charClass === "bardo" || charClass === "bard";
  const level = character?.level || 1;
  const profBonus = Math.ceil(level / 4) + 1;
  const jackBonus = isBard && level >= 2 ? Math.floor(profBonus / 2) : 0;

  const race = normalizeString(`${character?.race || ""} ${character?.subrace || ""}`);
  const harengonBonus = race.includes("harengon") ? profBonus : 0;

  let subclassBonus = 0;
  if ((charClass === "mago" || charClass === "wizard") && level >= 2 && (normSubclass.includes("magia de guerra") || normSubclass.includes("war magic") || normSubclass.includes("cronurgia"))) {
    const intScore = stats.INT !== undefined ? stats.INT : (stats.int !== undefined ? stats.int : 10);
    subclassBonus += getAbilityModifier(intScore);
  }
  if ((charClass === "patrulheiro" || charClass === "ranger") && level >= 3 && (normSubclass.includes("perseguidor sombrio") || normSubclass.includes("gloom stalker"))) {
    const sabScore = stats.SAB !== undefined ? stats.SAB : (stats.sab !== undefined ? stats.sab : 10);
    subclassBonus += getAbilityModifier(sabScore);
  }
  if ((charClass === "ladino" || charClass === "rogue") && level >= 3 && (normSubclass.includes("espadachim") || normSubclass.includes("swashbuckler"))) {
    const carScore = stats.CAR !== undefined ? stats.CAR : (stats.car !== undefined ? stats.car : 10);
    subclassBonus += getAbilityModifier(carScore);
  }

  return desMod + (hasAlert ? 5 : 0) + jackBonus + harengonBonus + subclassBonus;
}

export function calculateArmorClass(character: any, inventoryList?: any[]): number {
  if (!character) return 10;

  const stats = character.stats || {};
  const desScore = stats.DES !== undefined ? stats.DES : (stats.des !== undefined ? stats.des : 10);
  const desMod = getAbilityModifier(desScore);

  const inv = inventoryList || character.inventory || [];
  const equippedArmor = inv.find((item: any) => item.type === "Armadura" && item.equipped);
  const equippedShield = inv.find((item: any) => item.type === "Escudo" && item.equipped);

  let baseAC = 10 + desMod;

  const raceLower = normalizeString(`${character.race || ""} ${character.subrace || ""}`);
  const isTortle = raceLower.includes("tortle");
  const conScore = stats.CON !== undefined ? stats.CON : (stats.con !== undefined ? stats.con : 10);
  const conMod = getAbilityModifier(conScore);

  if (isTortle) {
    baseAC = 17;
  } else if (equippedArmor) {
    const armorBase = Number(equippedArmor.bonus) || 10;
    const armorName = (equippedArmor.name || "").toLowerCase();
    const isHeavy = isArmorHeavy(equippedArmor);
    const isMedium =
      equippedArmor.category === "armadura_media" ||
      armorName.includes("gibão") ||
      armorName.includes("gibao") ||
      armorName.includes("camisão") ||
      armorName.includes("camisao") ||
      armorName.includes("escamas") ||
      armorName.includes("peitoral") ||
      armorName.includes("meia-placa") ||
      armorName.includes("média") ||
      armorName.includes("media") ||
      (!isHeavy && armorBase >= 13 && armorBase <= 15);

    if (isHeavy) {
      baseAC = armorBase;
    } else if (isMedium) {
      const mediumDexCap = hasFeat(character, "Mestre de Armaduras Médias") ? 3 : 2;
      baseAC = armorBase + Math.min(mediumDexCap, desMod);
    } else {
      baseAC = armorBase + desMod;
    }
  } else {
    const charClass = normalizeString(character.char_class || character.class_name);
    const normSub = normalizeString(character.subclass);
    // Eagle Eye: Barbarians CAN use shields with Unarmored Defense. Monks CANNOT.
    if (charClass === "barbaro" || charClass === "barbarian") {
      baseAC = Math.max(baseAC, 10 + desMod + conMod);
    } else if ((charClass === "monge" || charClass === "monk") && !equippedShield) {
      const sabScore = stats.SAB !== undefined ? stats.SAB : (stats.sab !== undefined ? stats.sab : 10);
      const sabMod = getAbilityModifier(sabScore);
      baseAC = Math.max(baseAC, 10 + desMod + sabMod);
    }

    // Feiticeiro — Linhagem Dracônica: Resiliência Dracônica (CA 13 + DES sem armadura)
    if ((charClass === "feiticeiro" || charClass === "sorcerer") && normSub.includes("dracon")) {
      baseAC = Math.max(baseAC, 13 + desMod);
    }

    // Armaduras Naturais de Raças (aplicam-se apenas sem armadura vestida)
    if (raceLower.includes("loxodon")) {
      baseAC = Math.max(baseAC, 12 + conMod);
    } else if (raceLower.includes("thri-kreen") || raceLower.includes("thrikreen")) {
      baseAC = Math.max(baseAC, 13 + desMod);
    }
  }

  if (equippedShield) {
    baseAC += Number(equippedShield.bonus) || 2;
  }

  if (raceLower.includes("warforged")) {
    baseAC += 1;
  }

  // Defesa (Defense) fighting style: +1 AC while wearing armor
  const fightingStyle = character.fighting_style || stats.fightingStyle || "";
  const hasDefenseStyle =
    fightingStyle === "Defesa (Defense)" ||
    (typeof fightingStyle === "string" && normalizeString(fightingStyle).includes("defesa"));
  if (equippedArmor && hasDefenseStyle) {
    baseAC += 1;
  }

  // Combatente de Duas Armas: +1 CA ao empunhar uma arma corpo-a-corpo em cada mão (sem escudo)
  if (!equippedShield && hasFeat(character, "Combatente de Duas Armas")) {
    const equippedOneHandMelee = inv.filter((item: any) => {
      if (item.type !== "Arma" || !item.equipped) return false;
      const spec = parseWeaponDamageSpec(item, character.char_class || character.class_name, character.level || 1);
      return !spec.isRanged && !spec.isTwoHanded;
    });
    const totalWieldedMelee = equippedOneHandMelee.reduce((sum: number, item: any) => {
      const pairInName = /\(x2\)/i.test(item.name || "");
      return sum + (pairInName || Number(item.amount) >= 2 ? 2 : 1);
    }, 0);
    if (totalWieldedMelee >= 2) {
      baseAC += 1;
    }
  }

  return baseAC;
}

export function calculateRaceSpeed(raceName?: string): number {
  if (!raceName) return 9;
  const race = raceName.toLowerCase();
  if (race.includes("centauro") || race.includes("centaur")) return 12;
  if (race.includes("elfo da floresta") || race.includes("wood elf") || race.includes("elfo_floresta")) return 10.5;
  if (race.includes("leonin") || race.includes("sátiro") || race.includes("satiro") || race.includes("satyr") || race.includes("dhampir") || race.includes("passo rápido") || race.includes("passo_rapido") || race.includes("swiftstride")) return 10.5;
  if (race.includes("anão") || race.includes("anao") || race.includes("dwarf") || race.includes("halfling") || race.includes("pequenino") || race.includes("gnomo") || race.includes("gnome")) return 7.5;
  return 9;
}

export function calculateCharacterSpeed(character: any, inventoryList?: any[]): number {
  if (!character) return 9;
  if (character?.stats?.customSpeed !== undefined && character?.stats?.customSpeed !== null) {
    const custom = Number(character.stats.customSpeed);
    if (!isNaN(custom) && custom > 0) return custom;
  }

  let speed = calculateRaceSpeed(`${character.race || ""} ${character.subrace || ""}`);
  const inv = inventoryList || character.inventory || [];
  const equippedArmor = inv.find((item: any) => item.type === "Armadura" && item.equipped);
  const equippedShield = inv.find((item: any) => item.type === "Escudo" && item.equipped);
  const wearingHeavy = isArmorHeavy(equippedArmor);

  const charClass = normalizeString(character.char_class || character.class_name);
  const level = character.level || 1;

  // Bárbaro Nv 5+: Movimento Rápido (+3m sem armadura pesada)
  if ((charClass === "barbaro" || charClass === "barbarian") && level >= 5 && !wearingHeavy) {
    speed += 3;
  }

  // Monge Nv 2+: Movimento sem Armadura (sem armadura nem escudo)
  if ((charClass === "monge" || charClass === "monk") && level >= 2 && !equippedArmor && !equippedShield) {
    if (level >= 18) speed += 9;
    else if (level >= 14) speed += 7.5;
    else if (level >= 10) speed += 6;
    else if (level >= 6) speed += 4.5;
    else speed += 3;
  }

  // Talento Andarilho (Célere / Mobile): +3m
  if (hasFeat(character, ["Andarilho", "Célere", "Mobile"])) {
    speed += 3;
  }

  // Artífice Armeiro — Modelo Infiltrador: +1.5m
  if (normalizeString(character?.stats?.armorerModel).includes("infiltrador")) {
    speed += 1.5;
  }

  return speed;
}

export function calculateUnarmedStrikeDamage(character: any): { dice: string; fixed: number; display: string; isMonk: boolean } {
  const stats = character?.stats || {};
  const strScore = stats.FOR !== undefined ? stats.FOR : (stats.for !== undefined ? stats.for : 10);
  const strMod = getAbilityModifier(strScore);
  
  const charClass = (character?.char_class || character?.class_name || "").trim().toLowerCase();
  const isMonk = charClass === "monge" || charClass === "monk";
  const level = character?.level || 1;
  
  if (!isMonk) {
    const fixed = 1 + strMod;
    return {
      dice: "",
      fixed,
      display: `${fixed}`,
      isMonk: false,
    };
  }
  
  // Monk martial arts
  const dexScore = stats.DES !== undefined ? stats.DES : (stats.des !== undefined ? stats.des : 10);
  const dexMod = getAbilityModifier(dexScore);
  const modifier = Math.max(strMod, dexMod);
  
  let die = 4;
  if (level >= 17) die = 10;
  else if (level >= 11) die = 8;
  else if (level >= 5) die = 6;
  
  return {
    dice: `1d${die}`,
    fixed: modifier,
    display: `1d${die}${modifier >= 0 ? `+${modifier}` : modifier}`,
    isMonk: true,
  };
}
