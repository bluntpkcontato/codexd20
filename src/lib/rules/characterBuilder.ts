export function normalizeCharacterPayload(data: any) {
  return {
    ...data,
    skills: data.skills ?? [],
    savingThrows: data.savingThrows ?? [],
    proficiencies: data.proficiencies ?? [],
    equipment: data.equipment ?? [],
    spells: data.spells ?? [],
    features: data.features ?? [],
    inventory: data.inventory ?? [],
    languages: data.languages ?? [],
    tools: data.tools ?? [],
    vehicles: data.vehicles ?? [],
    background_feature: data.background_feature ?? { name: "", desc: "" },
    lore: data.lore ?? "",
    subclass: data.subclass ?? "",
    max_hp: data.max_hp ?? 10,
    current_hp: data.current_hp ?? 10,
    armor_class: data.armor_class ?? 10,
    proficiency_bonus: data.proficiency_bonus ?? 2
  };
}

export function generateRandomCharacterPayload(userId: string) {
  type Ability = "FOR" | "DES" | "CON" | "INT" | "SAB" | "CAR";
  type AbilityScores = Record<Ability, number>;
  type ClassProfile = {
    stats: AbilityScores;
    hitDie: number;
    skills: string[];
    inventory: Array<{ name: string; type: string; bonus?: number; equipped?: boolean }>;
    spells?: string[];
  };

  const races: Array<{ name: string; bonuses: Partial<AbilityScores>; language: string }> = [
    { name: "Humano", bonuses: { FOR: 1, DES: 1, CON: 1, INT: 1, SAB: 1, CAR: 1 }, language: "Comum" },
    { name: "Elfo", bonuses: { DES: 2 }, language: "Élfico" },
    { name: "Anão", bonuses: { CON: 2 }, language: "Anão" },
    { name: "Halfling", bonuses: { DES: 2 }, language: "Halfling" },
    { name: "Draconato", bonuses: { FOR: 2, CAR: 1 }, language: "Dracônico" },
    { name: "Tiefling", bonuses: { CAR: 2, INT: 1 }, language: "Infernal" },
    { name: "Meio-Orc", bonuses: { FOR: 2, CON: 1 }, language: "Orc" },
    { name: "Golias", bonuses: { FOR: 2, CON: 1 }, language: "Gigante" },
    { name: "Tabaxi", bonuses: { DES: 2, CAR: 1 }, language: "Comum" },
  ];
  const classProfiles: Record<string, ClassProfile> = {
    Guerreiro: {
      stats: { FOR: 15, DES: 13, CON: 14, INT: 10, SAB: 12, CAR: 8 },
      hitDie: 10,
      skills: ["Atletismo", "Percepção"],
      inventory: [
        { name: "Cota de Malha", type: "Armadura", bonus: 16 },
        { name: "Espada Longa", type: "Arma" },
        { name: "Escudo", type: "Escudo", bonus: 2 },
      ],
    },
    Bárbaro: {
      stats: { FOR: 15, DES: 13, CON: 14, INT: 8, SAB: 12, CAR: 10 },
      hitDie: 12,
      skills: ["Atletismo", "Sobrevivência"],
      inventory: [
        { name: "Machado Grande", type: "Arma" },
        { name: "Duas Machadinhas", type: "Arma" },
      ],
    },
    Paladino: {
      stats: { FOR: 15, DES: 10, CON: 13, INT: 8, SAB: 12, CAR: 14 },
      hitDie: 10,
      skills: ["Atletismo", "Persuasão"],
      inventory: [
        { name: "Cota de Malha", type: "Armadura", bonus: 16 },
        { name: "Espada Longa", type: "Arma" },
        { name: "Escudo", type: "Escudo", bonus: 2 },
      ],
    },
    Patrulheiro: {
      stats: { FOR: 10, DES: 15, CON: 13, INT: 8, SAB: 14, CAR: 12 },
      hitDie: 10,
      skills: ["Percepção", "Sobrevivência", "Furtividade"],
      inventory: [
        { name: "Armadura de Couro", type: "Armadura", bonus: 11 },
        { name: "Arco Longo", type: "Arma" },
        { name: "Duas Espadas Curtas", type: "Arma" },
      ],
    },
    Ladino: {
      stats: { FOR: 8, DES: 15, CON: 14, INT: 13, SAB: 12, CAR: 10 },
      hitDie: 8,
      skills: ["Furtividade", "Acrobacia", "Investigação", "Percepção"],
      inventory: [
        { name: "Armadura de Couro", type: "Armadura", bonus: 11 },
        { name: "Rapieira", type: "Arma" },
        { name: "Arco Curto", type: "Arma" },
        { name: "Ferramentas de Ladrão", type: "Ferramenta" },
      ],
    },
    Mago: {
      stats: { FOR: 8, DES: 14, CON: 13, INT: 15, SAB: 12, CAR: 10 },
      hitDie: 6,
      skills: ["Arcanismo", "Investigação"],
      inventory: [
        { name: "Cajado", type: "Arma" },
        { name: "Foco Arcano", type: "Foco" },
        { name: "Grimório", type: "Equipamento" },
      ],
      spells: ["Luz", "Raio de Fogo", "Mísseis Mágicos", "Escudo"],
    },
    Clérigo: {
      stats: { FOR: 13, DES: 10, CON: 14, INT: 8, SAB: 15, CAR: 12 },
      hitDie: 8,
      skills: ["Intuição", "Medicina"],
      inventory: [
        { name: "Cota de Escamas", type: "Armadura", bonus: 14 },
        { name: "Maça", type: "Arma" },
        { name: "Escudo", type: "Escudo", bonus: 2 },
        { name: "Símbolo Sagrado", type: "Foco" },
      ],
      spells: ["Luz", "Chama Sagrada", "Curar Ferimentos", "Bênção"],
    },
    Bardo: {
      stats: { FOR: 8, DES: 14, CON: 13, INT: 10, SAB: 12, CAR: 15 },
      hitDie: 8,
      skills: ["Atuação", "Persuasão", "Enganação"],
      inventory: [
        { name: "Armadura de Couro", type: "Armadura", bonus: 11 },
        { name: "Rapieira", type: "Arma" },
        { name: "Alaúde", type: "Instrumento" },
      ],
      spells: ["Zombaria Viciosa", "Luz", "Palavra Curativa", "Sussurros Dissonantes"],
    },
  };
  const names = ["Theren", "Kael", "Lyra", "Grim", "Sariel", "Rurik", "Ignis", "Thokk", "Aria", "Brog"];

  const randomItem = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
  const selectedRace = randomItem(races);
  const selectedClass = randomItem(Object.keys(classProfiles));
  const profile = classProfiles[selectedClass];
  const selectedName = randomItem(names) + " (Aleatório)";
  const stats = { ...profile.stats };
  for (const [ability, bonus] of Object.entries(selectedRace.bonuses)) {
    stats[ability as Ability] += bonus ?? 0;
  }
  const constitutionModifier = Math.floor((stats.CON - 10) / 2);
  const maxHp = profile.hitDie + constitutionModifier;

  const basePayload = {
    user_id: userId,
    name: selectedName,
    race: selectedRace.name,
    race_name: selectedRace.name,
    char_class: selectedClass,
    class_name: selectedClass,
    subclass: "",
    level: 1,
    max_hp: maxHp,
    current_hp: maxHp,
    stats: {
      ...stats,
      maxHp,
      currentHp: maxHp,
      hpHistory: [{ level: 1, rolled: profile.hitDie, method: "max" }],
      background_feature: { name: "Herói Inesperado", desc: "Sorte ou destino o colocaram neste caminho." },
      languages: Array.from(new Set(["Comum", selectedRace.language])),
      tools: [],
      vehicles: [],
      proficiencies: profile.skills,
    },
    skills: profile.skills,
    proficiencies: profile.skills,
    inventory: [
      ...profile.inventory.map(item => ({
        ...item,
        equipped: ["Armadura", "Escudo", "Arma", "Foco"].includes(item.type),
      })),
      { name: "Mochila de Aventureiro", type: "Equipamento" },
      { name: "Poção de Cura", type: "Consumível" },
    ],
    spells: profile.spells ?? [],
    image_url: "",
    lore: `${selectedName}, ${selectedRace.name} ${selectedClass}, foi lançado à aventura pelas correntes do destino.`,
  };

  return normalizeCharacterPayload(basePayload);
}
