export type Ability = 'FOR' | 'DES' | 'CON' | 'INT' | 'SAB' | 'CAR';

export interface AbilityScore {
  label: string;
  value: number;
  mod: number;
  savingThrowProficiency: boolean;
}

export interface Skill {
  name: string;
  ability: Ability;
  proficient: boolean;
  expertise?: boolean;
  bonus?: number;
}

export interface Weapon {
  id: string;
  name: string;
  type: 'Simples' | 'Marcial' | 'Exótica';
  attackType: 'Corpo a Corpo' | 'Distância';
  damageDice: string; // e.g. "1d12" or "2d6"
  damageType: string; // e.g. "Cortante", "Perfurante"
  properties: string[]; // e.g. ["Pesada", "Duas Mãos"]
  attackBonus: number;
  damageBonus: number;
}

export interface Spell {
  id: string;
  level: number; // 0 for cantrip
  name: string;
  school: string;
  castingTime: string;
  range: string;
  components: string[];
  duration: string;
  description: string;
  damage?: string;
  savingThrow?: Ability;
}

export interface SpellSlotLevel {
  level: number;
  total: number;
  expended: number;
}

export interface SpellcastingData {
  ability: Ability;
  spellSaveDC: number;
  spellAttackBonus: number;
  slots: SpellSlotLevel[];
  spells: Spell[]; // Spells known/prepared
}

export interface ClassFeature {
  id: string;
  name: string;
  description: string;
  uses?: {
    total: number;
    expended: number;
    resetOn: 'Short' | 'Long';
  };
}

export type DndClass = 'Bárbaro' | 'Bardo' | 'Clérigo' | 'Druida' | 'Guerreiro' | 'Monge' | 'Paladino' | 'Patrulheiro' | 'Ladino' | 'Feiticeiro' | 'Bruxo' | 'Mago';

export interface Character {
  id: string;
  name: string;
  race: string;
  dndClass: DndClass;
  subclass?: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  
  // Health & Defense
  hpMax: number;
  hpCurrent: number;
  hpTemp: number;
  armorClass: number;
  initiative: number;
  speed: number;
  passivePerception: number;
  inspiration: boolean;
  hitDice: {
    total: number;
    current: number;
    face: number; // e.g., 12 for d12
  };
  
  proficiencyBonus: number;
  
  abilities: Record<Ability, AbilityScore>;
  skills: Skill[];
  weapons: Weapon[];
  
  features: ClassFeature[];
  
  // Optional for spellcasters
  spellcasting?: SpellcastingData;
}
