/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAbilityModifier } from "./abilityScores";
import { getProficiencyBonus } from "./proficiency";
import { hasFeat, normalizeString } from "../../utils/dndMath";

export const CLASS_SAVING_THROWS: Record<string, string[]> = {
  "Bárbaro":    ["FOR", "CON"],
  "Bardo":      ["DES", "CAR"],
  "Clérigo":    ["SAB", "CAR"],
  "Druida":     ["INT", "SAB"],
  "Guerreiro":  ["FOR", "CON"],
  "Ladino":     ["DES", "INT"],
  "Mago":       ["INT", "SAB"],
  "Feiticeiro": ["CON", "CAR"],
  "Bruxo":      ["SAB", "CAR"],
  "Monge":      ["FOR", "DES"],
  "Paladino":   ["SAB", "CAR"],
  "Patrulheiro":["FOR", "DES"],
  "Artífice":   ["CON", "INT"],
};

export interface SavingThrowBonusResult {
  total: number;
  baseMod: number;
  isProficient: boolean;
  profBonus: number;
  extraBonus: number;
}

export function calculateSavingThrowBonus(character: any, abilityKey: string, extraBonus = 0): SavingThrowBonusResult {
  const stats = character?.stats || {};
  const score = stats[abilityKey] !== undefined 
    ? stats[abilityKey] 
    : (stats[abilityKey.toLowerCase()] !== undefined ? stats[abilityKey.toLowerCase()] : 10);
    
  const baseMod = getAbilityModifier(score);
  
  const charClass = character?.char_class || character?.class_name || "Guerreiro";
  const normClass = normalizeString(charClass);
  const level = character?.level || 1;
  const classSaves = CLASS_SAVING_THROWS[charClass] || [];
  const charSaves = character?.stats?.saving_throws || character?.saving_throws || classSaves;
  
  let isProficient = charSaves.some((s: string) => s.toLowerCase() === abilityKey.toLowerCase());

  // Monge Nv 14+: Alma de Diamante concede proficiência em TODAS as salvaguardas
  if ((normClass === "monge" || normClass === "monk") && level >= 14) {
    isProficient = true;
  }

  // Talento Guardião Resiliente (Resiliente): proficiência na salvaguarda do atributo escolhido
  const resilientAttr = character?.stats?.resilientAttr;
  if (hasFeat(character, ["Guardião Resiliente", "Resiliente", "Resilient"])) {
    if (typeof resilientAttr === "string" && resilientAttr.toUpperCase() === abilityKey.toUpperCase()) {
      isProficient = true;
    } else {
      const featObjs = [...(Array.isArray(character?.feats) ? character.feats : []), ...(Array.isArray(character?.stats?.feats) ? character.stats.feats : [])];
      if (featObjs.some((f: any) => f && typeof f === "object" && normalizeString(f.name).includes("resiliente") && String(f.bonusStat || "").toUpperCase() === abilityKey.toUpperCase())) {
        isProficient = true;
      }
    }
  }

  // Paladino Nv 6+: Aura de Proteção (+CAR, mínimo +1, em todas as salvaguardas)
  let auraBonus = 0;
  if ((normClass === "paladino" || normClass === "paladin") && level >= 6) {
    const chaScore = stats.CAR !== undefined ? stats.CAR : (stats.car !== undefined ? stats.car : 10);
    auraBonus = Math.max(1, getAbilityModifier(chaScore));
  }

  const profBonus = getProficiencyBonus(level);
  const totalExtra = extraBonus + auraBonus;
  
  return {
    total: baseMod + (isProficient ? profBonus : 0) + totalExtra,
    baseMod,
    isProficient,
    profBonus,
    extraBonus: totalExtra
  };
}
