/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAbilityModifier } from "./abilityScores";

export function calculateInitiative(character: any): number {
  const stats = character?.stats || {};
  const score = stats.DES !== undefined 
    ? stats.DES 
    : (stats.des !== undefined ? stats.des : 10);
    
  const desMod = getAbilityModifier(score);
  
  const feats = character?.feats || character?.stats?.feats || [];
  const hasAlert = feats.includes("Alerta") || feats.includes("Alert");
  
  // Eagle Eye: Jack of All Trades applies to Initiative (it's a DEX check!)
  const charClass = (character?.char_class || character?.class_name || "").trim().toLowerCase();
  const isBard = charClass === "bardo" || charClass === "bard";
  const level = character?.level || 1;
  const profBonus = Math.ceil(level / 4) + 1; // getProficiencyBonus equivalent
  const jackBonus = (isBard && level >= 2) ? Math.floor(profBonus / 2) : 0;
  
  const race = String(character?.race || "").toLowerCase();
  const harengonBonus = race.includes("harengon") ? profBonus : 0;

  return desMod + (hasAlert ? 5 : 0) + jackBonus + harengonBonus;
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

  const raceLower = (character.race || "").toLowerCase();
  const isTortle = raceLower.includes("tortle");
  const conScore = stats.CON !== undefined ? stats.CON : (stats.con !== undefined ? stats.con : 10);
  const conMod = getAbilityModifier(conScore);

  if (isTortle) {
    baseAC = 17;
  } else if (equippedArmor) {
    const armorBase = Number(equippedArmor.bonus) || 10;
    const armorName = (equippedArmor.name || "").toLowerCase();
    const isHeavy = equippedArmor.category === "armadura_pesada" || 
                    (armorName.includes("placa") && !armorName.includes("meia")) || 
                    armorName.includes("anéis") || 
                    armorName.includes("talas") || 
                    armorName.includes("bandas") || 
                    armorName.includes("cota de malha") || 
                    armorName.includes("pesada");
    const isMedium = equippedArmor.category === "armadura_media" || 
                     armorName.includes("gibão") || 
                     armorName.includes("camisão") || 
                     armorName.includes("escamas") || 
                     armorName.includes("peitoral") || 
                     armorName.includes("meia-placa") || 
                     armorName.includes("média") || 
                     (!isHeavy && armorBase >= 13 && armorBase <= 15);

    if (isHeavy) {
      baseAC = armorBase;
    } else if (isMedium) {
      baseAC = armorBase + Math.min(2, desMod);
    } else {
      baseAC = armorBase + desMod;
    }
  } else {
    const charClass = (character.char_class || character.class_name || "").trim().toLowerCase();
    // Eagle Eye: Barbarians CAN use shields with Unarmored Defense. Monks CANNOT.
    if (charClass === "bárbaro" || charClass === "barbarian") {
      baseAC = 10 + desMod + conMod;
    } else if ((charClass === "monge" || charClass === "monk") && !equippedShield) {
      // Monk only gets Unarmored Defense if NOT wearing armor and NOT using a shield.
      const sabScore = stats.SAB !== undefined ? stats.SAB : (stats.sab !== undefined ? stats.sab : 10);
      const sabMod = getAbilityModifier(sabScore);
      baseAC = 10 + desMod + sabMod;
    }

    // Armaduras Naturais de Raças Premiums (aplicam-se apenas sem armadura vestida)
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
  const hasDefenseStyle = stats.fightingStyle === "Defesa (Defense)" || (typeof stats.fightingStyle === "string" && stats.fightingStyle.toLowerCase().includes("defesa"));
  if (equippedArmor && hasDefenseStyle) {
    baseAC += 1;
  }

  return baseAC;
}

export function calculateRaceSpeed(raceName?: string): number {
  if (!raceName) return 9;
  const race = raceName.toLowerCase();
  if (race.includes("centauro") || race.includes("centaur")) return 12;
  if (race.includes("elfo da floresta") || race.includes("wood elf")) return 10.5;
  if (race.includes("leonin") || race.includes("sátiro") || race.includes("satyr") || race.includes("dhampir") || race.includes("passo rápido") || race.includes("swiftstride")) return 10.5;
  if (race.includes("anão") || race.includes("dwarf") || race.includes("halfling") || race.includes("pequenino") || race.includes("gnomo") || race.includes("gnome")) return 7.5;
  return 9;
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
