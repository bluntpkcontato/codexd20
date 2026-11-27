export function normalizeString(value: any): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export interface NormalizedStats {
  FOR: number;
  DES: number;
  CON: number;
  INT: number;
  SAB: number;
  CAR: number;
  [key: string]: number;
}

export function normalizeStats(stats: any): NormalizedStats {
  const raw = stats || {};
  const getVal = (upper: string, lower: string): number => {
    const val = raw[upper] !== undefined ? raw[upper] : (raw[lower] !== undefined ? raw[lower] : undefined);
    if (val === undefined || val === null) return 10;
    const num = Number(val);
    return isNaN(num) ? 10 : num;
  };

  return {
    FOR: getVal("FOR", "for"),
    DES: getVal("DES", "des"),
    CON: getVal("CON", "con"),
    INT: getVal("INT", "int"),
    SAB: getVal("SAB", "sab"),
    CAR: getVal("CAR", "car"),
  };
}

export function calculateModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function calculateProficiencyBonus(level: number): number {
  return Math.ceil(level / 4) + 1;
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function getSubraceBonusSummary(sub: any): {
  fixedEntries: [string, number][];
  choiceText: string | null;
} {
  if (!sub) return { fixedEntries: [], choiceText: null };
  const fixedEntries: [string, number][] = Object.entries(sub.bonus || {})
    .filter(([_, val]) => typeof val === "number" && val !== 0) as [string, number][];
  let choiceText: string | null = null;
  if (sub.choice && sub.choice.count > 0 && (sub.choice.bonus > 0 || sub.choice.bonuses?.length)) {
    const count = sub.choice.count;
    const bonuses: number[] = sub.choice.bonuses || Array(count).fill(sub.choice.bonus);
    choiceText = bonuses.every(v => v === bonuses[0])
      ? `+${bonuses[0]} em ${count} ${count === 1 ? "atributo à escolha" : "atributos à escolha"}`
      : `${bonuses.map(v => `+${v}`).join(" e ")} em atributos diferentes à escolha`;
  }
  return { fixedEntries, choiceText };
}

export function calculateRacialAttributeBonus(
  stat: string,
  raceOrSubrace: any,
  flexibleSelections: string[] = []
): number {
  if (!raceOrSubrace) return 0;
  let bonus = 0;
  if (raceOrSubrace.bonus && typeof raceOrSubrace.bonus[stat] === "number") {
    bonus += raceOrSubrace.bonus[stat];
  }
  if (raceOrSubrace.choice && flexibleSelections.includes(stat)) {
    const index = flexibleSelections.indexOf(stat);
    bonus += raceOrSubrace.choice.bonuses?.[index] ?? (raceOrSubrace.choice.bonus || 1);
  }
  return bonus;
}

export const SKILL_ATTRIBUTE_MAP: Record<string, string> = {
  "Acrobacia":        "DES",
  "Arcanismo":        "INT",
  "Atletismo":        "FOR",
  "Atuação":          "CAR",
  "Enganação":        "CAR",
  "Furtividade":      "DES",
  "História":         "INT",
  "Intimidação":      "CAR",
  "Intuição":         "SAB",
  "Investigação":     "INT",
  "Adestrar Animais": "SAB",
  "Lidar com Animais":"SAB",
  "Medicina":         "SAB",
  "Natureza":         "INT",
  "Percepção":        "SAB",
  "Persuasão":        "CAR",
  "Prestidigitação":  "DES",
  "Religião":         "INT",
  "Sobrevivência":    "SAB",
};

// D&D 5e: each class has 2 saving throw proficiencies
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

// Unarmed damage die by class/level (D&D 5e Monk Martial Arts)
export function getUnarmedDamageDie(charClass: string, level: number): number {
  const normClass = (charClass || "").trim().toLowerCase();
  if (normClass === "monge" || normClass === "monk") {
    if (level >= 17) return 10;
    if (level >= 11) return 8;
    if (level >= 5)  return 6;
    return 4;
  }
  return 4;
}

export interface UnarmedDamageResult {
  dice: string;
  fixed: number;
  display: string;
  isMonk: boolean;
}

export function calculateUnarmedDamage(
  charClass: string,
  level: number,
  stats: any
): UnarmedDamageResult {
  const normClass = normalizeString(charClass);
  const isMonk = normClass === "monge" || normClass === "monk";
  
  const normalized = normalizeStats(stats);
  const strMod = Math.floor((normalized.FOR - 10) / 2);

  if (!isMonk) {
    const totalFixed = 1 + strMod;
    return {
      dice: "",
      fixed: totalFixed,
      display: `${totalFixed}`,
      isMonk: false,
    };
  }

  // Monk Martial Arts
  const dexMod = Math.floor((normalized.DES - 10) / 2);
  const modifier = Math.max(strMod, dexMod);
  const die = getUnarmedDamageDie(charClass, level);

  return {
    dice: `1d${die}`,
    fixed: modifier,
    display: `1d${die}${modifier >= 0 ? `+${modifier}` : modifier}`,
    isMonk: true,
  };
}

// Central map of subclass choice levels for the D&D 5e 2014 ruleset.
export const SUBCLASS_CHOICE_LEVELS: Record<string, number> = {
  "barbaro": 3,
  "barbarian": 3,
  "bardo": 3,
  "bard": 3,
  "clerigo": 1,
  "cleric": 1,
  "druida": 2,
  "druid": 2,
  "guerreiro": 3,
  "fighter": 3,
  "monge": 3,
  "monk": 3,
  "paladino": 3,
  "paladin": 3,
  "patrulheiro": 3,
  "ranger": 3,
  "ladino": 3,
  "rogue": 3,
  "feiticeiro": 1, // Traditionally 1 in 2014
  "sorcerer": 1,
  "bruxo": 1,      // Traditionally 1 in 2014
  "warlock": 1,
  "mago": 2,       // Traditionally 2 in 2014
  "wizard": 2,
};

export function getSubclassChoiceLevel(className: string): number {
  const norm = normalizeString(className);
  return SUBCLASS_CHOICE_LEVELS[norm] ?? 3; // Default fallback to level 3
}

export function hasSpellbook(charClass: string, subclass?: string, level: number = 1): boolean {
  const normClass = normalizeString(charClass);
  const normSubclass = normalizeString(subclass);

  if (normClass === "guerreiro" || normClass === "fighter") {
    const isEldritchKnight =
      normSubclass === "eldritch knight" || normSubclass === "cavaleiro arcano";
    return isEldritchKnight && level >= 3;
  }

  if (normClass === "ladino" || normClass === "rogue") {
    const isArcaneTrickster =
      normSubclass === "arcane trickster" || normSubclass === "trapaceiro arcano";
    return isArcaneTrickster && level >= 3;
  }

  if (
    normClass === "paladino" ||
    normClass === "paladin" ||
    normClass === "patrulheiro" ||
    normClass === "ranger"
  ) {
    return level >= 2;
  }

  // Other spellcasters (using normalized accent-free strings)
  const spellcasters = [
    "mago",
    "wizard",
    "feiticeiro",
    "sorcerer",
    "clerigo",
    "cleri",
    "cleric",
    "druida",
    "druid",
    "bardo",
    "bard",
    "bruxo",
    "warlock",
    "paladino",
    "paladin",
    "patrulheiro",
    "ranger",
    "artifice",
    "artificer",
  ];

  return spellcasters.some((sc) => normClass.includes(sc));
}

export function validatePointBuy(stats: Record<string, number>): boolean {
  const costs: Record<number, number> = {
    8: 0,
    9: 1,
    10: 2,
    11: 3,
    12: 4,
    13: 5,
    14: 7,
    15: 9,
  };
  let spent = 0;
  for (const key in stats) {
    const val = stats[key];
    if (!Number.isInteger(val) || costs[val] === undefined) {
      return false;
    }
    spent += costs[val];
  }
  return Object.keys(stats).length === 6 && spent === 27;
}

// D&D 5e Equipment catalog
export const DND_EQUIPMENT_CATALOG = {
  weapons_simple_melee: [
    { name: "Clava",           type: "Arma", bonus: 4,  weight: 2,  price: 0.1, desc: "1d4 contundente" },
    { name: "Adaga",           type: "Arma", bonus: 4,  weight: 1,  price: 2,   desc: "1d4 perfurante, Finesse, Arremessável" },
    { name: "Bordão",          type: "Arma", bonus: 6,  weight: 4,  price: 0.2, desc: "1d6 contundente, Versátil (1d8)" },
    { name: "Foice de mão",    type: "Arma", bonus: 4,  weight: 2,  price: 1,   desc: "1d4 cortante, Leve" },
    { name: "Lança",           type: "Arma", bonus: 6,  weight: 3,  price: 1,   desc: "1d6 perfurante, Arremessável, Versátil" },
    { name: "Machado de mão",  type: "Arma", bonus: 6,  weight: 2,  price: 5,   desc: "1d6 cortante, Leve, Arremessável" },
    { name: "Maca",            type: "Arma", bonus: 6,  weight: 4,  price: 5,   desc: "1d6 contundente" },
    { name: "Martelo leve",    type: "Arma", bonus: 4,  weight: 2,  price: 2,   desc: "1d4 contundente, Leve, Arremessável" },
    { name: "Porrete",         type: "Arma", bonus: 6,  weight: 3,  price: 0.2, desc: "1d6 contundente" },
  ],
  weapons_simple_ranged: [
    { name: "Arco curto",      type: "Arma", bonus: 6,  weight: 2,  price: 25,  desc: "1d6 perfurante, Munição, À distância (24/96)" },
    { name: "Besta de mão",    type: "Arma", bonus: 6,  weight: 3,  price: 75,  desc: "1d6 perfurante, Munição, À distância (9/36), Recarga" },
    { name: "Dardo",           type: "Arma", bonus: 4,  weight: 0,  price: 0.05,desc: "1d4 perfurante, Finesse, Arremessável" },
    { name: "Funda",           type: "Arma", bonus: 4,  weight: 0,  price: 0.1, desc: "1d4 contundente, Munição, À distância (9/36)" },
  ],
  weapons_martial_melee: [
    { name: "Espada longa",      type: "Arma", bonus: 8,  weight: 3,  price: 15,  desc: "1d8 cortante, Versátil (1d10)" },
    { name: "Espada curta",      type: "Arma", bonus: 6,  weight: 2,  price: 10,  desc: "1d6 perfurante, Finesse, Leve" },
    { name: "Cimitarra",         type: "Arma", bonus: 6,  weight: 3,  price: 25,  desc: "1d6 cortante, Finesse, Leve" },
    { name: "Chicote",           type: "Arma", bonus: 4,  weight: 3,  price: 2,   desc: "1d4 cortante, Finesse, Alcance" },
    { name: "Espada grande",     type: "Arma", bonus: 12, dice: "2d6", weight: 6, price: 50, desc: "2d6 cortante, Pesada, Duas mãos" },
    { name: "Malho (Maul)",      type: "Arma", bonus: 12, dice: "2d6", weight: 10,price: 10, desc: "2d6 contundente, Pesada, Duas mãos" },
    { name: "Rapieira",          type: "Arma", bonus: 8,  weight: 2,  price: 25,  desc: "1d8 perfurante, Finesse" },
    { name: "Machado de batalha",type: "Arma", bonus: 8,  weight: 4,  price: 10,  desc: "1d8 cortante, Versátil (1d10)" },
    { name: "Machado grande",    type: "Arma", bonus: 12, weight: 7,  price: 30,  desc: "1d12 cortante, Pesada, Duas mãos" },
    { name: "Martelo de guerra", type: "Arma", bonus: 8,  weight: 2,  price: 15,  desc: "1d8 contundente, Versátil (1d10)" },
    { name: "Lança de cavalaria",type: "Arma", bonus: 12, weight: 6,  price: 10,  desc: "1d12 perfurante, Alcance, Pesada" },
    { name: "Alabarda",          type: "Arma", bonus: 10, weight: 6,  price: 20,  desc: "1d10 cortante, Pesada, Alcance, Duas mãos" },
    { name: "Mangual",           type: "Arma", bonus: 8,  weight: 2,  price: 10,  desc: "1d8 contundente" },
    { name: "Tridente",          type: "Arma", bonus: 6,  weight: 4,  price: 5,   desc: "1d6 perfurante, Arremessável, Versátil (1d8)" },
  ],
  weapons_martial_ranged: [
    { name: "Arco longo",      type: "Arma", bonus: 8,  weight: 2,  price: 50,  desc: "1d8 perfurante, Munição, À distância (45/180), Pesada, Duas mãos" },
    { name: "Besta pesada",    type: "Arma", bonus: 10, weight: 18, price: 50,  desc: "1d10 perfurante, Munição, À distância (30/120), Pesada, Recarga, Duas mãos" },
  ],
  armor: [
    { name: "Acolchoado",      type: "Armadura", bonus: 11, weight: 8,  price: 5,   desc: "CA 11 + Des. Leve. Desvantagem em Furtividade." },
    { name: "Couro",           type: "Armadura", bonus: 11, weight: 10, price: 10,  desc: "CA 11 + Des. Leve." },
    { name: "Couro batido",    type: "Armadura", bonus: 12, weight: 13, price: 45,  desc: "CA 12 + Des. Leve." },
    { name: "Gibão de peles",  type: "Armadura", bonus: 12, weight: 12, price: 10,  desc: "CA 12 + Des (máx 2). Média." },
    { name: "Camisão de malha",type: "Armadura", bonus: 13, weight: 20, price: 50,  desc: "CA 13 + Des (máx 2). Média." },
    { name: "Cota de escamas", type: "Armadura", bonus: 14, weight: 45, price: 50,  desc: "CA 14 + Des (máx 2). Média. Desvantagem Furtividade." },
    { name: "Peitoral",        type: "Armadura", bonus: 14, weight: 20, price: 400, desc: "CA 14 + Des (máx 2). Média." },
    { name: "Meia-placa",      type: "Armadura", bonus: 15, weight: 40, price: 750, desc: "CA 15 + Des (máx 2). Média. Desvantagem Furtividade." },
    { name: "Cota de anéis",   type: "Armadura", bonus: 14, weight: 40, price: 30,  desc: "CA 14. Pesada. Desvantagem Furtividade." },
    { name: "Cota de malha",   type: "Armadura", bonus: 16, weight: 55, price: 75,  desc: "CA 16. Pesada. Desvantagem Furtividade. Força 13." },
    { name: "Cota de talas",   type: "Armadura", bonus: 17, weight: 60, price: 200, desc: "CA 17. Pesada. Desvantagem Furtividade. Força 15." },
    { name: "Armadura de placas",type:"Armadura",bonus: 18, weight: 65, price: 1500,desc: "CA 18. Pesada. Desvantagem Furtividade. Força 15." },
  ],
  shields: [
    { name: "Escudo",          type: "Escudo",   bonus: 2,  weight: 6,  price: 10,  desc: "+2 CA. Requer uma mão livre." },
    { name: "Escudo de torre", type: "Escudo",   bonus: 3,  weight: 45, price: 30,  desc: "+3 CA. Pesado. Desvantagem em Furtividade." },
  ],
  adventuring_gear: [
    { name: "Corda de cânhamo (15m)", type: "Equipamento", bonus: 0, weight: 10, price: 1,   desc: "Resistência de 2 toneladas. Útil para escalada." },
    { name: "Tocha",           type: "Equipamento", bonus: 0, weight: 1,  price: 0.01,desc: "Ilumina 6m brilhante + 6m fraco por 1 hora." },
    { name: "Lanterna coberta",type: "Equipamento", bonus: 0, weight: 2,  price: 5,   desc: "Ilumina 9m brilhante por 6 horas (1 caneca de óleo)." },
    { name: "Bolsa de aventureiro",type:"Equipamento",bonus:0, weight: 5,  price: 2,   desc: "Kit básico de aventura." },
    { name: "Kit de escalada", type: "Equipamento", bonus: 0, weight: 12, price: 25,  desc: "Ganchos, luvas, botas. +Vantagem em escalada." },
    { name: "Kit de cura",     type: "Equipamento", bonus: 0, weight: 3,  price: 5,   desc: "Permite estabilizar criaturas a 0 HP." },
    { name: "Ferramentas de ladrão",type:"Equipamento",bonus:0,weight: 1, price: 25,  desc: "Para abrir fechaduras e desarmar armadilhas." },
    
    // -- Poções de Cura --
    { name: "Poção de Cura",   type: "Poção",        bonus: 0, weight: 0.5,price: 50,  desc: "Restaura 2d4+2 PV." },
    { name: "Poção de Cura Maior",type:"Poção",      bonus: 0, weight: 0.5,price: 150, desc: "Restaura 4d4+4 PV." },
    { name: "Poção de Cura Superior",type:"Poção",    bonus: 0, weight: 0.5,price: 500, desc: "Restaura 8d4+8 PV." },
    { name: "Poção de Cura Suprema",type:"Poção",     bonus: 0, weight: 0.5,price: 5000,desc: "Restaura 10d4+20 PV." },

    // -- Poções Comuns / Incomuns --
    { name: "Poção de Escalada",type:"Poção",        bonus: 0, weight: 0.5,price: 75,  desc: "Concede velocidade de escalada por 1 hora." },
    { name: "Poção de Amizade Animal",type:"Poção",  bonus: 0, weight: 0.5,price: 100, desc: "Aproxima feras e animais por 1 hora." },
    { name: "Poção de Resistência",type:"Poção",     bonus: 0, weight: 0.5,price: 150, desc: "Vantagem em salvaguardas contra um tipo de dano." },
    { name: "Poção de Crescimento",type:"Poção",     bonus: 0, weight: 0.5,price: 150, desc: "Duplica o tamanho por 1 hora." },
    { name: "Poção de Respiração Aquática",type:"Poção",bonus: 0, weight: 0.5,price: 150,desc: "Permite respirar debaixo d'água por 1 hora." },
    { name: "Poção de Veneno", type: "Poção",        bonus: 0, weight: 0.5,price: 100, desc: "Poção venenosa disfarçada." },
    { name: "Filtro do Amor",  type: "Poção",        bonus: 0, weight: 0.5,price: 150, desc: "A criatura alvo fica encantada." },
    { name: "Óleo Escorregadio",type:"Poção",        bonus: 0, weight: 0.5,price: 150, desc: "Cria uma superfície escorregadia." },
    { name: "Bálsamo Restaurador",type:"Poção",      bonus: 0, weight: 0.5,price: 150, desc: "Cura 2d6 PV e remove cegueira/surdez." },

    // -- Poções de Combate --
    { name: "Poção de Heroísmo",type:"Poção",        bonus: 0, weight: 0.5,price: 500,  desc: "Vantagem em ataques e salvaguardas de resistência." },
    { name: "Poção de Invulnerabilidade",type:"Poção",bonus: 0, weight: 0.5,price: 5000, desc: "Resistência a todos os danos por 1 minuto." },
    { name: "Poção de Velocidade",type:"Poção",      bonus: 0, weight: 0.5,price: 1000, desc: "Dobra a velocidade por 1 hora." },
    { name: "Poção de Vitalidade",type:"Poção",      bonus: 0, weight: 0.5,price: 1000, desc: "Vantagem em testes de Força e Constituição por 1 hora." },
    { name: "Poção de Poder Máximo",type:"Poção",    bonus: 0, weight: 0.5,price: 5000, desc: "Força, Destreza e Constituição se tornam 20 por 8 horas." },
    { name: "Poção da Possibilidade",type:"Poção",   bonus: 0, weight: 0.5,price: 5000, desc: "Permite rerolar qualquer jogada." },

    // -- Poções de Transformação --
    { name: "Poção de Forma Gasosa",type:"Poção",    bonus: 0, weight: 0.5,price: 500,  desc: "Torna a criatura gasosa por 1 hora." },
    { name: "Poção de Forma Aquosa",type:"Poção",    bonus: 0, weight: 0.5,price: 500,  desc: "Torna a criatura líquida por 1 hora." },
    { name: "Poção de Redução (Diminuição)",type:"Poção",bonus: 0, weight: 0.5,price: 500,desc: "Reduz o tamanho da criatura pela metade por 1 hora." },

    // -- Poções de Informação e Controle --
    { name: "Poção de Clarividência",type:"Poção",   bonus: 0, weight: 0.5,price: 500,  desc: "Vê e ouve a até 10 km por 1 hora." },
    { name: "Poção de Leitura de Mentes",type:"Poção",bonus: 0, weight: 0.5,price: 500, desc: "Lê pensamentos por 1 hora." },
    { name: "Poção de Controle Mental",type:"Poção", bonus: 0, weight: 0.5,price: 5000, desc: "Assume o controle de uma criatura por 1 hora." },

    // -- Poções de Mobilidade --
    { name: "Poção de Voo",    type: "Poção",        bonus: 0, weight: 0.5,price: 500,  desc: "Concede voo por 1 hora." },
    { name: "Poção de Invisibilidade",type:"Poção",  bonus: 0, weight: 0.5,price: 500,  desc: "Fica invisível por 1 hora." },
    { name: "Poção de Longevidade",type:"Poção",     bonus: 0, weight: 0.5,price: 5000, desc: "Reduz a idade do usuário em 1d6+2 anos." },

    // -- Força dos Gigantes --
    { name: "Força do Gigante das Colinas",type:"Poção",bonus: 0, weight: 0.5,price: 200, desc: "Força aumenta para 21 por 1 hora." },
    { name: "Força do Gigante da Pedra",type:"Poção",  bonus: 0, weight: 0.5,price: 500, desc: "Força aumenta para 23 por 1 hora." },
    { name: "Força do Gigante do Gelo",type:"Poção",   bonus: 0, weight: 0.5,price: 500, desc: "Força aumenta para 23 por 1 hora." },
    { name: "Força do Gigante do Fogo",type:"Poção",   bonus: 0, weight: 0.5,price: 1000,desc: "Força aumenta para 25 por 1 hora." },
    { name: "Força do Gigante das Nuvens",type:"Poção", bonus: 0, weight: 0.5,price: 2000,desc: "Força aumenta para 27 por 1 hora." },
    { name: "Força do Gigante da Tempestade",type:"Poção",bonus: 0, weight: 0.5,price: 5000,desc: "Força aumenta para 29 por 1 hora." },

    // -- Poções Lendárias / Premium --
    { name: "Poção da Majestade Dragônica",type:"Poção",bonus: 0, weight: 0.5,price: 50000,desc: "Assume forma dragônica por 1 hora." },
    { name: "Poção do Tamanho Gigante",type:"Poção",   bonus: 0, weight: 0.5,price: 50000,desc: "Torna-se enorme por 1 hora." },
    { name: "Garrafa do Efreeti",type:"Equipamento",   bonus: 0, weight: 5.0,price: 50000,desc: "Invoca um Efreeti que concede 3 desejos." },
    { name: "Óleo da Agudeza",  type: "Poção",        bonus: 0, weight: 0.5,price: 1000, desc: "Aumenta o intelecto e concentração." },
    { name: "Óleo da Eteridade",type: "Poção",        bonus: 0, weight: 0.5,price: 5000, desc: "Permite viajar para o Plano Etéreo." },
    { name: "Poção da Invisibilidade Superior",type:"Poção",bonus:0,weight:0.5,price: 5000, desc: "Invisibilidade por 1 hora ou até atacar." },
    { name: "Poção da Velocidade Suprema",type:"Poção",bonus: 0, weight: 0.5,price: 5000, desc: "Triplica a velocidade por 1 hora." },
    { name: "Elixir da Vida",  type: "Poção",        bonus: 0, weight: 0.5,price: 50000,desc: "Restaura todos os PV e remove efeitos negativos." },
    { name: "Poção do Renascimento",type:"Poção",     bonus: 0, weight: 0.5,price: 50000,desc: "Ressuscita uma criatura morta." },
    { name: "Poção da Adivinhação",type:"Poção",      bonus: 0, weight: 0.5,price: 50000,desc: "Revela verdades sobre o futuro." },

    // -- Venenos --
    { name: "Veneno Básico",   type: "Equipamento",  bonus: 0, weight: 0.5,price: 100,  desc: "1d4 de dano, CD 11 Constituição." },
    { name: "Veneno de Serpente",type:"Equipamento",  bonus: 0, weight: 0.5,price: 200,  desc: "3d6 de dano, CD 13 Constituição." },
    { name: "Veneno de Verme Púrpura",type:"Equipamento",bonus: 0, weight: 0.5,price: 2000, desc: "12d6 de dano, CD 19 Constituição." },
    { name: "Lágrimas da Meia-Noite",type:"Equipamento",bonus: 0, weight: 0.5,price: 1500, desc: "Dano profundo e alucinações, CD 15." },
    { name: "Essência Etérea", type: "Equipamento",  bonus: 0, weight: 0.5,price: 1000, desc: "Dano necrótico e redução de atributos, CD 15." },
    { name: "Sangue de Assassino",type:"Equipamento", bonus: 0, weight: 0.5,price: 150,  desc: "Dano massivo e risco de morte, CD 17." },

    // -- Pergaminhos --
    { name: "Pergaminho de Truque",type:"Pergaminho",  bonus: 0, weight: 0.1,price: 25,   desc: "Contém um truque aleatório." },
    { name: "Pergaminho de 1º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 75,   desc: "Contém uma magia de 1º círculo." },
    { name: "Pergaminho de 2º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 150,  desc: "Contém uma magia de 2º círculo." },
    { name: "Pergaminho de 3º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 300,  desc: "Contém uma magia de 3º círculo." },
    { name: "Pergaminho de 4º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 500,  desc: "Contém uma magia de 4º círculo." },
    { name: "Pergaminho de 5º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 1000, desc: "Contém uma magia de 5º círculo." },
    { name: "Pergaminho de 6º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 2500, desc: "Contém uma magia de 6º círculo." },
    { name: "Pergaminho de 7º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 5000, desc: "Contém uma magia de 7º círculo." },
    { name: "Pergaminho de 8º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 10000,desc: "Contém uma magia de 8º círculo." },
    { name: "Pergaminho de 9º Círculo",type:"Pergaminho",bonus: 0, weight: 0.1,price: 25000,desc: "Contém uma magia de 9º círculo." },

    // -- Munições Especiais --
    { name: "Flecha Matadora de Dragões",type:"Equipamento",bonus: 0, weight: 0.1,price: 500, desc: "+3 para ataque e dano extra contra dragões." },
    { name: "Flecha Matadora de Gigantes",type:"Equipamento",bonus: 0, weight: 0.1,price: 500, desc: "+3 para ataque e dano extra contra gigantes." },
    { name: "Flecha Matadora de Mortos-Vivos",type:"Equipamento",bonus: 0, weight: 0.1,price: 500, desc: "+3 para ataque e dano extra contra mortos-vivos." },

    // -- Poções Homebrew (Criador Próprio) --
    { name: "Poção de Fúria",   type: "Poção",        bonus: 0, weight: 0.5,price: 100,  desc: "Aumenta o dano por um curto período (Homebrew)." },
    { name: "Poção da Sombra",  type: "Poção",        bonus: 0, weight: 0.5,price: 150,  desc: "Fica oculto nas sombras por 1 hora (Homebrew)." },
    { name: "Poção da Fortitude",type:"Poção",        bonus: 0, weight: 0.5,price: 150,  desc: "Vantagem em testes de Con por 1 hora (Homebrew)." },
    { name: "Poção da Sorte",    type: "Poção",        bonus: 0, weight: 0.5,price: 200,  desc: "Vantagem em rolagens de ataque (Homebrew)." },
    { name: "Poção da Proteção",type: "Poção",        bonus: 0, weight: 0.5,price: 250,  desc: "+2 na CA por 10 minutos (Homebrew)." },
    { name: "Poção da Chama",    type: "Poção",        bonus: 0, weight: 0.5,price: 150,  desc: "Arma causa dano de fogo extra (Homebrew)." },
    { name: "Poção do Trovão",   type: "Poção",        bonus: 0, weight: 0.5,price: 150,  desc: "Arma causa dano de trovão extra (Homebrew)." },
    { name: "Poção da Vida Plena",type:"Poção",       bonus: 0, weight: 0.5,price: 500,  desc: "Restaura PV e remove 1 nível de exaustão (Homebrew)." },
  ],
};

// D&D 5e Feats list (common feats)
export const DND_ARCANE_SHOTS = [
  { name: "Tiro Banidor", desc: "Força o alvo a um save de Carisma ou é banido para o plano feérico até o fim do seu próximo turno." },
  { name: "Tiro Enganador", desc: "Curva a flecha ao redor de coberturas. Reduz a penalidade de cobertura e não tem desvantagem em distâncias curtas." },
  { name: "Tiro Explosivo", desc: "Uma explosão de energia de força causa dano em área em volta do alvo." },
  { name: "Tiro Enfraquecedor", desc: "Magia necromântica que reduz à metade o dano das armas do alvo." },
  { name: "Tiro Agarrador", desc: "Vinhas venenosas prendem o alvo e causam dano cortante ao longo do tempo." },
  { name: "Tiro Perfurante", desc: "A flecha torna-se etérea, atravessando inimigos em linha reta e ignorando cobertura." },
  { name: "Tiro das Sombras", desc: "A escuridão ofusca a visão do alvo para até 1.5 metros." },
  { name: "Tiro Guiado", desc: "Usa adivinhação mágica para anular a necessidade de visão para o ataque e ignorar coberturas médias." }
];

export const DND_PSIONIC_POWERS = [
  { name: "Campo Telecinético", desc: "Gasta um dado para conceder cobertura a você e aliados próximos contra um ataque físico." },
  { name: "Salto Psiônico", desc: "Gasta um dado para aumentar drasticamente o seu pulo (dobra a distância)." },
  { name: "Lâmina Mental", desc: "Gasta um dado e adiciona o valor como dano extra de energia psíquica em um ataque corpo-a-corpo." },
  { name: "Muralha Telecinética", desc: "Puxa ou empurra à força uma criatura que falhe num teste de Força." }
];


// Itens básicos usados pelos kits iniciais e disponíveis na lista de compras.
// Estes dois estavam ausentes do catálogo, embora já fossem concedidos por classe.
DND_EQUIPMENT_CATALOG.weapons_simple_melee.push({
  name: "Javelin", type: "Arma", bonus: 6, weight: 1, price: 0.5,
  desc: "1d6 perfurante, Arremessável (9/36)"
});
DND_EQUIPMENT_CATALOG.weapons_simple_ranged.push({
  name: "Besta leve", type: "Arma", bonus: 8, weight: 5, price: 25,
  desc: "1d8 perfurante, Munição, À distância (24/96), Recarga, Duas mãos"
});

export const DND_FEATS = [
  { name: "Alerta", desc: "Bônus de +5 à Iniciativa. Não pode ser surpreendido. Inimigos não têm vantagem em ataques ocultos contra você.", requirement: null },
  { name: "Andarilho (Célere)", desc: "Aumento de velocidade em 3 metros. Ganha vantagem em testes de Sobrevivência para rastrear e se move por terreno difícil sem custo adicional.", requirement: null },
  { name: "Atirador de Elite", desc: "Ataques à distância ignoram cobertura de meio e três quartos. Distância máxima não impõe desvantagem. Pode sofrer -5 no acerto para ganhar +10 no dano.", requirement: null },
  { name: "Mestre de Armas Grandes", desc: "Ao desferir crítico ou reduzir criatura a 0 HP, ataca corpo a corpo como ação bônus. Pode sofrer -5 no acerto para ganhar +10 no dano com arma pesada.", requirement: null },
  { name: "Mestre de Armas de Haste", desc: "Ação bônus para atacar com a outra extremidade da arma de haste (1d4 contundente). Criaturas provocam ataque de oportunidade ao entrar no seu alcance.", requirement: null },
  { name: "Sentinela", desc: "Ataques de oportunidade reduzem velocidade do alvo a 0. Criaturas provocam ataque de oportunidade mesmo usando Desengajar. Pode usar reação para atacar quem agredir aliados.", requirement: null },
  { name: "Mestre de Escudo", desc: "Ação bônus para empurrar criatura após atacar. Soma bônus do escudo em salvaguardas de DES de alvo único. Reação para anular dano em salvaguarda de DES bem-sucedida.", requirement: null },
  { name: "Conjurador de Guerra", desc: "Vantagem em testes de CON para manter Concentração. Pode realizar conjurações como ataque de oportunidade. Conjura mesmo com mãos ocupadas por escudo/armas.", requirement: "Capacidade de conjurar ao menos uma magia" },
  { name: "Líder Inspirador", desc: "Profere discurso de 10 minutos para até 6 aliados. Cada um ganha HP temporário igual ao seu nível + modificador de Carisma.", requirement: "Carisma 13 ou superior" },
  { name: "Sortudo", desc: "Possui 3 pontos de sorte. Gaste 1 ponto para rolar d20 adicional em ataques, salvaguardas ou testes de atributo, escolhendo o resultado.", requirement: null },
  { name: "Mestre de Armaduras Pesadas", desc: "+1 FOR. Enquanto usar armadura pesada, o dano físico não-mágico (contundente, perfurante, cortante) que você sofre é reduzido em 3.", requirement: "Proficiência em armadura pesada" },
  { name: "Grande Saúde (Robusto)", desc: "Seus pontos de vida máximos aumentam em duas vezes seu nível atual. Sempre que subir de nível, ganha +2 HP adicionais.", requirement: null },
  { name: "Especialista", desc: "+1 em um atributo à escolha. Ganha proficiência em uma perícia e Especialização (dobra o bônus de proficiência) em uma perícia proficiente.", requirement: null },
  { name: "Iniciativa Aguçada", desc: "+1 DES. Bônus de +5 na Iniciativa.", requirement: null },
  { name: "Campeão Mágico", desc: "+1 INT, SAB ou CAR. Conheça 2 truques extras de Mago, Clérigo ou Druida.", requirement: null },
  { name: "Guardião Resiliente (Resiliente)", desc: "Aumente um atributo em +1 e ganhe proficiência em salvaguardas usando esse atributo.", requirement: null },
  { name: "Atleta", desc: "+1 FOR ou DES. Levantar-se consome apenas 1,5m de movimento. Escalar não exige movimento adicional. Salta com corrida após se mover 1,5m.", requirement: null },
  { name: "Especialista em Besta", desc: "Ignora propriedade de recarga de bestas. Inimigos a 1,5m não impõem desvantagem em ataques à distância. Ação bônus para atacar com besta de mão.", requirement: null },
  { name: "Mestre de Armaduras Médias", desc: "Armaduras médias não impõem desvantagem em Furtividade. Adicione até +3 (em vez de +2) do seu modificador de Destreza à sua CA.", requirement: "Proficiência em armadura média" },
  { name: "Adepto Marcial", desc: "Aprende duas manobras do Mestre de Batalha e ganha 1 dado de superioridade d6.", requirement: null },
  { name: "Combatente de Duas Armas", desc: "+1 de CA ao empunhar arma corpo a corpo em cada mão. Pode usar combate com duas armas com armas não-leves. Saca duas armas de uma vez.", requirement: null },
  { name: "Duelista Defensivo", desc: "Quando empunhar arma de acuidade, use sua reação para somar seu bônus de proficiência à sua CA contra um ataque físico.", requirement: "Destreza 13 ou superior" },
  { name: "Conjurador Iniciante", desc: "Aprende 2 truques e uma magia de 1º círculo de uma classe (Mago, Bruxo, Feiticeiro, Clérigo, Druida ou Bardo).", requirement: null },
  { name: "Mapeador de Masmorras", desc: "Vantagem para detectar portas secretas e armadilhas. Resistência a dano de armadilhas. Vantagem para escapar de armadilhas.", requirement: null },
  { name: "Observador", desc: "+1 INT ou SAB. +5 em Percepção Passiva e Investigação Passiva. Permite ler lábios de criaturas.", requirement: null },
  { name: "Atirador de Magias", desc: "Alcance de magias com ataque é dobrado. Ataques mágicos ignoram meia e três quartos de cobertura. Aprende um truque de ataque.", requirement: "Capacidade de conjurar ao menos uma magia" },
  { name: "Durável", desc: "+1 CON. O valor mínimo que você recupera ao rolar um Dado de Vida é igual a duas vezes seu modificador de Constituição.", requirement: null },
  { name: "Mestre de Armas", desc: "+1 FOR ou DES. Ganha proficiência com 4 armas à sua escolha.", requirement: null },
  { name: "Curandeiro", desc: "Ao estabilizar com kit, a criatura recupera 1 HP. Use kit como ação para curar aliado em 1d6 + 4 + nível (uma vez por descanso curto).", requirement: null },
  { name: "Cozinheiro", desc: "+1 CON ou CAR. Proficiência com utensílios de cozinheiro. Prepara refeições que dão cura extra ou petiscos que dão HP temporário.", requirement: null },
  { name: "Adepto do Metamágico", desc: "Ganha 2 pontos de feitiçaria adicionais e aprende 2 opções de Metamágica da classe Feiticeiro.", requirement: "Capacidade de conjurar ao menos uma magia" },
  { name: "Iniciado no Combate", desc: "Ganha um Estilo de Combate da lista de guerreiros.", requirement: "Proficiência com armas marciais" },
  { name: "Tocado por Fada", desc: "+1 INT, SAB ou CAR. Aprende a magia Passo Nebuloso (Misty Step) e uma magia de 1º círculo de Adivinhação ou Encantamento.", requirement: null },
  { name: "Tocado por Sombras", desc: "+1 INT, SAB ou CAR. Aprende a magia Invisibilidade e uma magia de 1º círculo de Ilusão ou Necromancia.", requirement: null },
  { name: "Telecinético", desc: "+1 INT, SAB ou CAR. Aprende Mãos Mágicas (invisível). Ação bônus para empurrar telecineticamente criatura a até 9m.", requirement: null },
  { name: "Telepata", desc: "+1 INT, SAB ou CAR. Comunica-se mentalmente com criatura a até 18m. Pode conjurar a magia Detectar Pensamentos.", requirement: null },
  { name: "Resiliência Elemental", desc: "Suas magias ignoram resistência a um tipo de dano escolhido (Ácido, Frio, Fogo, Relâmpago ou Trovão).", requirement: "Capacidade de conjurar ao menos uma magia" },
  { name: "Conjurador de Rituais", desc: "Ganha um livro de rituais e pode conjurar magias com tag ritual da classe escolhida.", requirement: "Inteligência ou Sabedoria 13 ou superior" },
  { name: "Assassino de Conjuradores", desc: "Reação para atacar conjurador a até 1,5m. Vantagem em salvaguardas contra magias conjuradas perto de você. Impõe desvantagem em concentração do alvo.", requirement: null }
];

export const DND_MANEUVERS = [
  { name: "Aparar (Parry)", desc: "Use reação para reduzir o dano de um ataque corpo-a-corpo em 1d8 + modificador de Destreza." },
  { name: "Ataque de Precisão", desc: "Adicione seu Dado de Superioridade à jogada de ataque (pode ser usado antes ou depois da rolagem)." },
  { name: "Derrubar (Trip Attack)", desc: "Ao atingir criatura, adiciona 1d8 ao dano. O alvo faz TR de FOR (CD = 8 + prof + mod FOR/DES) ou cai Caído." },
  { name: "Desarmar (Disarming Attack)", desc: "Ao atingir criatura, adiciona 1d8 ao dano. O alvo faz TR de FOR ou derruba o objeto que estiver segurando." },
  { name: "Ataque de Ameaça", desc: "Ao atingir criatura, adiciona 1d8 ao dano. O alvo faz TR de SAB ou fica Amedrontado até o fim do seu próximo turno." },
  { name: "Ataque de Empurrão", desc: "Ao atingir criatura (tamanho Grande ou menor), adiciona 1d8 ao dano. O alvo faz TR de FOR ou é empurrado 4,5m." },
  { name: "Ataque de Manobra", desc: "Ao atingir criatura, adiciona 1d8 ao dano. Escolha um aliado que possa vê-lo: ele pode usar reação para se mover metade do deslocamento sem provocar ataques de oportunidade." },
  { name: "Comandar Aliado", desc: "Gasta uma das suas ações de ataque e uma Ação Bônus. Um aliado que possa ouvi-lo pode usar a Reação para fazer um ataque, somando 1d8 ao dano." },
  { name: "Distração (Distracting Strike)", desc: "Ao atingir criatura, adiciona 1d8 ao dano. O próximo ataque de um aliado contra o alvo tem vantagem até o início do seu próximo turno." },
  { name: "Finta (Feinting Attack)", desc: "Use Ação Bônus para focar atenção. Você tem vantagem no próximo ataque contra o alvo neste turno, adicionando 1d8 ao dano." },
  { name: "Replicar (Riposte)", desc: "Quando criatura errar ataque corpo-a-corpo contra você, use Reação para atacá-la, adicionando 1d8 ao dano." },
  { name: "Isca e Troca", desc: "Ao estar adjacente a aliado, gaste 1,5m de movimento para trocar de lugar. Adiciona 1d8 à CA de um de vocês até o início do seu próximo turno." },
  { name: "Espreitar (Ambush)", desc: "Ao rolar Iniciativa ou Furtividade, role 1d8 e adicione o resultado ao teste." },
  { name: "Presença Imponente", desc: "Ao fazer teste de Intimidação, Atuação ou Persuasão, role 1d8 e adicione o resultado." }
];

export const DND_METAMAGIC = [
  { name: "Magia Acelerada (Quickened Spell)", cost: 2, desc: "Se o tempo de conjuração for de 1 Ação, gaste 2 Pontos de Feitiçaria para conjurar como Ação Bônus." },
  { name: "Magia Duplicada (Twinned Spell)", cost: 1, desc: "Para magias que visam apenas uma criatura (excluindo alcance pessoal/área), gaste PF igual ao nível da magia (1 para truques) para visar um segundo alvo." },
  { name: "Magia Sutil (Subtle Spell)", cost: 1, desc: "Gaste 1 Ponto de Feitiçaria para conjurar a magia sem a necessidade de componentes verbais ou somáticos." },
  { name: "Magia Potencializada (Empowered Spell)", cost: 1, desc: "Ao rolar o dano de uma magia, gaste 1 PF para rolar novamente até o seu modificador de Carisma de dados de dano." },
  { name: "Magia Persistente (Heightened Spell)", cost: 3, desc: "Gaste 3 Pontos de Feitiçaria ao conjurar magia. O alvo tem desvantagem no primeiro Teste de Resistência contra ela." },
  { name: "Magia Cuidadosa (Careful Spell)", cost: 1, desc: "Ao conjurar magia de área, gaste 1 PF e escolha até o seu modificador de Carisma de criaturas. Elas passam automaticamente no TR." },
  { name: "Magia Ampliada (Extended Spell)", cost: 1, desc: "Para magias com duração de 1 minuto ou mais, gaste 1 PF para dobrar sua duração (até um máximo de 24 horas)." },
  { name: "Magia Distante (Distant Spell)", cost: 1, desc: "Ao conjurar magia com alcance de 9m ou mais, dobre seu alcance. Se o alcance for Toque, vira alcance de 9m (custa 1 PF)." },
  { name: "Magia Transmutada", cost: 1, desc: "Ao conjurar magia que cause dano elemental, altere o tipo de dano para outro elemento (Ácido, Fogo, Frio, Relâmpago, Trovão, Veneno) por 1 PF." }
];

export const DND_INVOCATIONS = [
  { name: "Explosão Agonizante (Agonizing Blast)", desc: "Adiciona seu modificador de Carisma ao dano de cada raio de sua Deflagração Mística (Eldritch Blast)." },
  { name: "Explosão Repulsiva (Repelling Blast)", desc: "Quando você atinge uma criatura com sua Deflagração Mística, você pode empurrá-la até 3 metros em linha reta para longe de você." },
  { name: "Lança Mística (Eldritch Spear)", desc: "O alcance da sua Deflagração Mística aumenta para 90 metros." },
  { name: "Visão do Diabo (Devil's Sight)", desc: "Você pode enxergar normalmente na escuridão mágica e não mágica até um limite de 36 metros." },
  { name: "Armadura das Sombras (Armor of Shadows)", desc: "Você pode conjurar Armadura Arcana (Mage Armor) em si mesmo à vontade, sem gastar espaços de magia ou componentes." },
  { name: "Vigor das Sombras (Fiendish Vigor)", desc: "Você pode conjurar Vida Falsa (False Life) em si mesmo à vontade como uma magia de 1º nível, sem gastar espaços de magia." },
  { name: "Visão de Feras (Beast Speech)", desc: "Você pode conjurar Falar com Animais (Speak with Animals) à vontade, sem gastar espaços de magia." },
  { name: "Olhar de Duas Mentes", desc: "Use sua ação para tocar um humanoide voluntário e perceber através de seus sentidos até o fim do seu próximo turno." },
  { name: "Mascote das Cadeias", desc: "Você pode se comunicar telepaticamente com seu familiar e perceber através de seus sentidos em qualquer lugar do mesmo plano. Pode conjurar magias de toque através dele." },
  { name: "Lâmina Sedenta", desc: "Você pode atacar duas vezes (em vez de uma) sempre que usar a ação de Ataque no seu turno com sua arma de pacto.", req: "Nível 5, Pacto da Lâmina" },
  { name: "Escritura do Livro das Sombras", desc: "Você pode copiar rituais de qualquer classe para seu Livro das Sombras, podendo conjurá-los como rituais.", req: "Pacto do Tomo" },
  { name: "Passo Ascendente", desc: "Você pode conjurar Levitação (Levitate) em si mesmo à vontade, sem gastar espaços de magia ou componentes.", req: "Nível 9" },
  { name: "Túmulo de Levistus", desc: "Reação ao sofrer dano para se sepultar em gelo. Ganha 10 pontos de vida temporários por nível de bruxo, resiste a todo dano até o fim do turno.", req: "Nível 5" }
];

export const DND_TOTEMS = [
  { name: "Totem do Urso (Bear)", desc: "Em fúria, você tem resistência a todos os tipos de dano, exceto dano psíquico. Aumenta sua capacidade de carga." },
  { name: "Totem da Águia (Eagle)", desc: "Em fúria, pode usar a Ação Bônus de Corrida (Dash). Outras criaturas têm desvantagem em ataques de oportunidade contra você." },
  { name: "Totem do Lobo (Wolf)", desc: "Em fúria, seus aliados têm vantagem nas jogadas de ataque corpo-a-corpo contra inimigos a até 1,5 metros de você." },
  { name: "Totem do Alce (Elk)", desc: "Em fúria, seu deslocamento aumenta em 4,5 metros enquanto não estiver usando armadura pesada." },
  { name: "Totem do Tigre (Tiger)", desc: "Em fúria, sua distância de salto em distância aumenta em 3 metros e em altura aumenta em 1 metro." }
];

export const DND_FIGHTING_STYLES = [
  { name: "Arquearia (Archery)", desc: "Bônus de +2 nas jogadas de ataque com armas à distância." },
  { name: "Defesa (Defense)", desc: "Enquanto estiver usando armadura, você ganha +1 de bônus na CA." },
  { name: "Duelo (Dueling)", desc: "Ao empunhar uma arma corpo-a-corpo em uma mão e nenhuma outra arma, +2 nas jogadas de dano com essa arma." },
  { name: "Combate com Duas Armas", desc: "Ao lutar com duas armas leves, você pode adicionar seu modificador de atributo ao dano do segundo ataque." },
  { name: "Proteção (Protection)", desc: "Ao portar um escudo, use sua Reação para impor desvantagem em ataque contra aliado a até 1,5 metros." },
  { name: "Combate com Grandes Armas", desc: "Ao rolar 1 ou 2 no dado de dano de ataques com armas de duas mãos, você pode rolar novamente o dado e deve usar o novo resultado." },
  { name: "Combate às Cegas (Blind Fighting)", desc: "Você possui percepção às cegas em um raio de 3 metros, desde que não esteja surdo." },
  { name: "Interceptação (Interception)", desc: "Quando uma criatura próxima é atingida, use sua reação para reduzir o dano em 1d10 + seu bônus de proficiência, desde que esteja usando escudo ou arma." },
  { name: "Técnica Superior (Superior Technique)", desc: "Você aprende uma manobra de Mestre de Batalha e recebe um dado de superioridade d6, recuperado em descanso curto ou longo." }
];

export const DND_INFUSIONS = [
  { name: "Arma Melhorada", desc: "A arma infundida concede +1 de bônus nas jogadas de ataque e dano (+2 no nível 10)." },
  { name: "Defesa Melhorada", desc: "A armadura ou escudo infundido concede +1 de bônus na CA (+2 no nível 10)." },
  { name: "Arma Retornável", desc: "A arma de arremesso infundida ganha +1 de ataque/dano e retorna para sua mão imediatamente após o ataque." },
  { name: "Foco Arcano Repulsor", desc: "O foco infundido dá +1 nas jogadas de ataque mágico e ignora meia-cobertura. Suas magias empurram alvos atingidos em 3 metros." },
  { name: "Armadura de Propulsão Psíquica", desc: "Armadura infundida dá +1.5m de deslocamento, socos causam 1d8 de dano psíquico e pode ser arremessada como ataque à distância." },
  { name: "Botas de Caminhar e Saltar", desc: "Enquanto usar estas botas, seu deslocamento vira 9m (se for menor) e sua altura de salto é triplicada." },
  { name: "Mina Repulsora (Repulsion Shield)", desc: "Escudo dá +1 CA. Reação quando atingido para empurrar o atacante em 4,5 metros (recuperado por descanso curto)." }
];

export const DND_FAVORED_ENEMIES = [
  { name: "Feras (Beasts)", desc: "Foco em rastrear e combater feras e animais selvagens." },
  { name: "Aberrações (Aberrations)", desc: "Entidades bizarras de além-plano e mutações alienígenas." },
  { name: "Mortos-Vivos (Undead)", desc: "Zumbis, esqueletos, vampiros e espectros." },
  { name: "Dracônicos (Dragons)", desc: "Dragões de todos os tipos e draconatos hostis." },
  { name: "Gigantes (Giants)", desc: "Ogros, trolls e gigantes das colinas/montanhas." },
  { name: "Fiéis / Infernais (Fiends)", desc: "Demônios, diabos e yugoloths." },
  { name: "Feéricos (Fey)", desc: "Criaturas da Agrestia Feérica, duendes e ninfas." }
];

export const DND_FAVORED_TERRAINS = [
  { name: "Florestas", desc: "Bosques densos, selvas tropicais e matas temperadas." },
  { name: "Montanhas", desc: "Cordilheiras rochosas, picos gelados e desfiladeiros." },
  { name: "Pântanos", desc: "Mouchões úmidos, brejos venenosos e lodaçais." },
  { name: "Desertos", desc: "Dunas áridas, planícies de sal e desertos rochosos." },
  { name: "Planícies", desc: "Campos abertos, pradarias e estepes." },
  { name: "Subterrâneo (Underdark)", desc: "Cavernas escuras, masmorras colossais e o subterrâneo profundo." },
  { name: "Litoral", desc: "Praias, arquipélagos e pântanos salgados." }
];

export const DND_RUNES = [
  { name: "Runa da Nuvem (Cloud)", desc: "Concede vantagem em testes de Prestidigitação e Enganação. Quando atingido, use sua reação para redirecionar o ataque a outra criatura." },
  { name: "Runa do Fogo (Fire)", desc: "Dobra seu bônus de proficiência com ferramentas. Ao atingir com arma, cause +2d6 de dano de fogo e teste de FOR ou fica aprisionado." },
  { name: "Runa do Gelo (Frost)", desc: "Vantagem em testes de Adestrar Animais e Atletismo. Use Ação Bônus para ganhar +2 em testes e TR de FOR/CON por 10 min." },
  { name: "Runa da Pedra (Stone)", desc: "Vantagem em testes de Intuição. Reação quando criatura terminar turno a até 9m: faz TR de SAB ou fica charmada/paralisada em transe." },
  { name: "Runa da Colina (Hill)", desc: "Vantagem em TR contra veneno e resistência a veneno. Use Ação Bônus para ganhar resistência a dano Concussão, Perfurante e Cortante por 1 min." },
  { name: "Runa da Tempestade (Storm)", desc: "Vantagem em testes de Arcana e não pode ser surpreendido. Use Reação para impor vantagem ou desvantagem em qualquer jogada de dado a até 18m." }
];

export const DND_BEAST_WEAPONS = [
  { name: "Mordida (Bite)", desc: "Causa 1d8 de dano perfurante. Uma vez por turno, se tiver menos de metade da vida, recupera HP igual à proficiência ao atingir." },
  { name: "Garras (Claws)", desc: "Causam 1d6 de dano cortante. Ao atacar com elas no seu turno, pode fazer um ataque adicional de garras como parte da mesma ação." },
  { name: "Cauda (Tail)", desc: "Causa 1d8 de dano perfurante e tem alcance de 3 metros. Reação para somar 1d8 à CA contra ataque que iria te atingir." }
];

export const DND_GIANT_ELEMENTS = [
  { name: "Ácido (Acid)", desc: "Seus ataques com arma infundida causam +1d6 de dano de ácido extra e seu alcance aumenta em 1.5m." },
  { name: "Frio (Cold)", desc: "Seus ataques com arma infundida causam +1d6 de dano de frio extra e seu alcance aumenta em 1.5m." },
  { name: "Fogo (Fire)", desc: "Seus ataques com arma infundida causam +1d6 de dano de fogo extra e seu alcance aumenta em 1.5m." },
  { name: "Relâmpago (Lightning)", desc: "Seus ataques com arma infundida causam +1d6 de dano elétrico extra e seu alcance aumenta em 1.5m." },
  { name: "Trovão (Thunder)", desc: "Seus ataques com arma infundida causam +1d6 de dano de trovão extra e seu alcance aumenta em 1.5m." }
];

export const DND_STARRY_FORMS = [
  { name: "Arqueiro (Archer)", desc: "Use Ação Bônus para fazer um ataque de projétil luminoso a até 18m, causando 1d8 + SAB de dano radiante." },
  { name: "Cálice (Chalice)", desc: "Ao conjurar magia de cura, você ou outro aliado a até 9m recupera 1d8 + SAB de vida adicional." },
  { name: "Dragão (Dragon)", desc: "Ao fazer testes de INT, SAB ou de Concentração de Magia, qualquer resultado menor que 10 no d20 torna-se um 10." }
];

export const DND_DRACONIC_ELEMENTS = [
  { name: "Fogo (Vermelho/Ouro/Latão)", desc: "Resistência a dano de Fogo. Adiciona modificador de Carisma ao dano de magias de Fogo." },
  { name: "Frio (Branco/Prata)", desc: "Resistência a dano de Frio. Adiciona modificador de Carisma ao dano de magias de Frio." },
  { name: "Eletricidade (Azul/Bronze)", desc: "Resistência a dano de Eletricidade. Adiciona modificador de Carisma ao dano de magias de Eletricidade." },
  { name: "Ácido (Preto/Cobre)", desc: "Resistência a dano de Ácido. Adiciona modificador de Carisma ao dano de magias de Ácido." },
  { name: "Veneno (Verde)", desc: "Resistência a dano de Veneno. Adiciona modificador de Carisma ao dano de magias de Veneno." }
];

export const DND_PACT_BOONS = [
  { name: "Pacto da Corrente (Pact of the Chain)", desc: "Você aprende a magia Encontrar Familiar como ritual e pode escolher formas especiais (Pseudodragão, Sprite, Imp, Quasit)." },
  { name: "Pacto da Lâmina (Pact of the Blade)", desc: "Você pode criar uma arma de pacto em sua mão livre como uma ação, sendo proficiente com ela." },
  { name: "Pacto do Tomo (Pact of the Tome)", desc: "Seu patrono lhe dá um Livro das Sombras com 3 truques de qualquer classe. Você pode conjurá-los à vontade." },
  { name: "Pacto do Talismã (Pact of the Talisman)", desc: "O portador do talismã adiciona 1d4 a testes de atributo em que falhar (usável proficiência vezes por dia)." }
];

export const DND_HUNTER_FEATURES = [
  { name: "Matador de Colossos (Colossus Slayer)", desc: "Uma vez por turno, ao atingir criatura com menos do HP máximo, cause +1d8 de dano extra." },
  { name: "Matador de Gigantes (Giant Killer)", desc: "Quando criatura Grande ou maior errar ataque contra você a até 1.5m, use Reação para atacá-la." },
  { name: "Quebrador de Hordas (Horde Breaker)", desc: "Uma vez por turno ao atacar, faça outro ataque com a mesma arma contra criatura a até 1.5m do alvo." }
];

export const DND_ARMORER_MODELS = [
  { name: "Guardião (Guardian)", desc: "Focado em linha de frente. Socos do trovão causam 1d8 de dano e dão desvantagem ao alvo contra outros. Campo defensivo dá HP temp." },
  { name: "Infiltrador (Infiltrator)", desc: "Focado em furtividade. Deslocamento aumenta em 1.5m, vantagem em Furtividade e Canhão de Raio causa 1d6 + INT de dano elétrico." }
];

export const DND_ARTILLERIST_CANNONS = [
  { name: "Lança-Chamas (Flamethrower)", desc: "Cria chamas em cone de 4.5m. Alvos fazem TR de DES ou sofrem 2d8 de dano de fogo (metade se passarem)." },
  { name: "Canhão de Força (Force Ballista)", desc: "Ataque mágico à distância a até 36 metros. Causa 2d8 de dano de força e empurra o alvo em 1.5 metros." },
  { name: "Defensor (Protector)", desc: "Gera energia positiva em área de 3m. Você e aliados na área ganham 1d8 + INT de pontos de vida temporários." }
];

export function getSpellcastingAbility(className?: string): "INT" | "SAB" | "CAR" | null {
  if (!className) return null;
  const cName = className.trim();
  if (["Mago", "Artífice", "Wizard", "Artificer"].includes(cName)) return "INT";
  if (["Clérigo", "Druida", "Patrulheiro", "Cleric", "Druid", "Ranger"].includes(cName)) return "SAB";
  if (["Bardo", "Feiticeiro", "Bruxo", "Paladino", "Bard", "Sorcerer", "Warlock", "Paladin"].includes(cName)) return "CAR";
  return null;
}

export function calculateClassResources(charClass: string, subclass: string, level: number, stats: any) {
  const resources: any = {};
  const cName = normalizeString(charClass);
  const sName = normalizeString(subclass);
  const normalizedStats = normalizeStats(stats);

  // Monge - Ki
  if (cName === "monge" || cName === "monk") {
    if (level >= 2) {
      resources["Pontos de Ki"] = { max: level, dice: null, desc: "Recarrega num descanso curto ou longo." };
    }
  }
  
  // Feiticeiro - Feitiçaria
  if (cName === "feiticeiro" || cName === "sorcerer") {
    if (level >= 2) {
      resources["Pontos de Feitiçaria"] = { max: level, dice: null, desc: "Recarrega num descanso longo." };
    }
  }

  // Bárbaro - Fúria
  if (cName === "barbaro" || cName === "barbarian") {
    const rages = level >= 20 ? 99 : level >= 17 ? 6 : level >= 12 ? 5 : level >= 6 ? 4 : level >= 3 ? 3 : 2;
    resources["Fúria"] = { max: rages, dice: null, desc: "+2 Dano (nv 1-8), +3 (nv 9-15), +4 (nv 16+)." };
  }

  // Bardo - Inspiração
  if (cName === "bardo" || cName === "bard") {
    const chaMod = Math.floor((normalizedStats.CAR - 10) / 2);
    const uses = Math.max(1, chaMod);
    const dice = level >= 15 ? "d12" : level >= 10 ? "d10" : level >= 5 ? "d8" : "d6";
    resources["Inspiração Bárdica"] = { max: uses, dice: dice, desc: `Dado extra de ${dice} para testes. Recarrega num descanso longo (ou curto no nv 5).` };
  }

  // Guerreiro Mestre de Batalha - Superioridade
  if (cName === "guerreiro" || cName === "fighter") {
    if (sName.includes("batalha") || sName.includes("battle") || sName.includes("mestre")) {
      const diceAmount = level >= 15 ? 6 : level >= 7 ? 5 : 4;
      const dice = level >= 18 ? "d12" : level >= 10 ? "d10" : "d8";
      resources["Dados de Superioridade"] = { max: diceAmount, dice: dice, desc: `Use para ativar manobras. Recarrega num descanso curto.` };
    }
  }

  // Druida - Forma Selvagem
  if (cName === "druida" || cName === "druid") {
    const uses = level >= 20 ? 99 : 2;
    resources["Forma Selvagem"] = { max: uses, dice: null, desc: "Recarrega num descanso curto ou longo." };
  }
  
  // Paladino - Cura Pelas Mãos
  if (cName === "paladino" || cName === "paladin") {
    resources["Cura Pelas Mãos"] = { max: level * 5, dice: null, desc: "Pontos de vida que podem ser curados com um toque." };
  }

  return resources;
}

export function getSpellSlotsByLevel(lvl: number, charClass: string, subclass?: string): Record<number, number> {
  const normClass = normalizeString(charClass);
  const normSubclass = normalizeString(subclass);
  const level = Math.max(1, Math.min(20, Math.floor(lvl || 1)));
  const empty = (): Record<number, number> =>
    Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 1, 0]));

  // PHB 2014 class spell-slot progressions. Rows are indexed by class level.
  const fullCaster: number[][] = [
    [], [2], [3], [4,2], [4,3], [4,3,2], [4,3,3], [4,3,3,1],
    [4,3,3,2], [4,3,3,3,1], [4,3,3,3,2], [4,3,3,3,2,1],
    [4,3,3,3,2,1], [4,3,3,3,2,1,1], [4,3,3,3,2,1,1],
    [4,3,3,3,2,1,1,1], [4,3,3,3,2,1,1,1],
    [4,3,3,3,2,1,1,1,1], [4,3,3,3,3,1,1,1,1],
    [4,3,3,3,3,2,1,1,1], [4,3,3,3,3,2,2,1,1],
  ];
  const halfCaster: number[][] = [
    [], [], [2], [3], [3], [4,2], [4,2], [4,3], [4,3], [4,3,2],
    [4,3,2], [4,3,3], [4,3,3], [4,3,3,1], [4,3,3,1],
    [4,3,3,2], [4,3,3,2], [4,3,3,3,1], [4,3,3,3,1],
    [4,3,3,3,2], [4,3,3,3,2],
  ];
  const thirdCaster: number[][] = [
    [], [], [], [2], [3], [3], [3], [4,2], [4,2], [4,2],
    [4,3], [4,3], [4,3], [4,3,2], [4,3,2], [4,3,2],
    [4,3,3], [4,3,3], [4,3,3], [4,3,3,1], [4,3,3,1],
  ];
  const rowToSlots = (row: number[] = []) => {
    const slots = empty();
    row.forEach((amount, index) => { slots[index + 1] = amount; });
    return slots;
  };

  // Bárbaro, Monge, Guerreiro/Ladino comuns não têm magias
  const isThirdCaster = 
    (normClass.includes("guerreiro") || normClass.includes("fighter") || normClass.includes("ladino") || normClass.includes("rogue")) &&
    (normSubclass.includes("arcano") || normSubclass.includes("eldritch") || normSubclass.includes("trickster") || normSubclass.includes("trapaceiro"));

  // Warlock / Bruxo (Pact Magic)
  if (normClass.includes("bruxo") || normClass.includes("warlock")) {
    const slots = empty();
    const pactLevel = level >= 9 ? 5 : level >= 7 ? 4 : level >= 5 ? 3 : level >= 3 ? 2 : 1;
    const amount = level === 1 ? 1 : level >= 17 ? 4 : level >= 11 ? 3 : 2;
    slots[pactLevel] = amount;
    return slots;
  }

  // Artificer / Artífice
  if (normClass.includes("artifice") || normClass.includes("artificer")) {
    // Artificer rounds half its class level up; retained for imported characters.
    return rowToSlots(halfCaster[Math.min(20, Math.ceil(level / 2) * 2)] || []);
  }

  // Paladin / Paladino & Ranger / Patrulheiro
  if (normClass.includes("paladino") || normClass.includes("paladin") || normClass.includes("patrulheiro") || normClass.includes("ranger")) {
    return rowToSlots(halfCaster[level]);
  }

  // Third-Casters (Cavaleiro Arcano / Trapaceiro Arcano)
  if (isThirdCaster) {
    return rowToSlots(thirdCaster[level]);
  }

  // Full Casters (Mago, Feiticeiro, Clérigo, Druida, Bardo)
  const isFullCaster = [
    "mago", "wizard",
    "feiticeiro", "sorcerer",
    "clerigo", "cleric",
    "druida", "druid",
    "bardo", "bard"
  ].some(c => normClass.includes(c));

  if (isFullCaster) {
    return rowToSlots(fullCaster[level]);
  }

  // Fallback classes sem magia (Bárbaro, Guerreiro padrão, etc.)
  return empty();
}

export function getFixedRacialSpells(
  raceName?: string,
  subraceId?: string,
  subraceName?: string,
  characterLevel = 1
): string[] {
  const spells: string[] = [];
  const r = (raceName || "").toLowerCase();
  const sid = (subraceId || "").toLowerCase();
  const sname = (subraceName || "").toLowerCase();

  // Drow
  if (sid === "drow" || sid === "elfo_drow" || sname.includes("drow")) {
    spells.push("Luzes Dançantes", "Fogo das Fadas", "Escuridão");
  }
  // Gnomo da Floresta
  if (sid === "gnomo_floresta" || sname.includes("gnomo da floresta")) {
    spells.push("Ilusão Menor");
  }
  // Aasimar (todos)
  if (r === "aasimar" || sid.startsWith("aasimar_")) {
    spells.push("Luz");
  }
  // Genasi
  if (sid === "genasi_fogo" || sname.includes("do fogo")) {
    spells.push("Criar ou Destruir Chama");
  }
  if (sid === "genasi_agua" || sname.includes("da água") || sname.includes("da agua")) {
    spells.push("Moldar Água (Shape Water)");
  }
  if (sid === "genasi_ar" || sname.includes("do ar")) {
    spells.push("Toque Chocante (Shocking Grasp)");
  }
  if (sid === "genasi_terra" || sname.includes("da terra")) {
    spells.push("Proteção contra Lâminas (Blade Ward)");
  }
  // Tiefling linhagens
  if (sid === "tiefling_asmodeus" || sid === "tiefling_baalzebul" || sid === "tiefling_dispater" || sid === "tiefling_zariel" || sname.includes("asmodeus") || sname.includes("baalzebul") || sname.includes("dispater") || sname.includes("zariel")) {
    spells.push("Taumaturgia");
  }
  if (sid === "tiefling_fierna" || sname.includes("fierna")) {
    spells.push("Amizade (Friends)");
  }
  if (sid === "tiefling_glasya" || sname.includes("glasya")) {
    spells.push("Ilusão Menor (Minor Illusion)");
  }
  if (sid === "tiefling_levistus" || sname.includes("levistus")) {
    spells.push("Raio de Gelo");
  }
  if (sid === "tiefling_mammon" || sname.includes("mammon")) {
    spells.push("Mão Arcana (Mage Hand)");
  }
  if (sid === "tiefling_mephisto" || sname.includes("mefistófeles") || sname.includes("mefistofeles")) {
    spells.push("Mão Arcana (Mage Hand)");
  }
  // Tritão
  if (r === "tritão" || r === "tritao") {
    spells.push("Nuvem de Névoa (Fog Cloud)");
  }
  // Yuan-ti
  if (r === "yuan-ti") {
    spells.push("Rajada de Veneno");
  }
  // Firbolg
  if (r === "firbolg") {
    spells.push("Detectar Magia (Detect Magic)", "Disfarçar-se (Disguise Self)");
  }

  // Magias concedidas por raça em níveis posteriores não podem aparecer na
  // ficha de um personagem de 1º nível. Os nomes são normalizados porque o
  // catálogo inclui traduções e o nome original em alguns casos.
  const minimumLevelBySpell: Record<string, number> = {
    [normalizeString("Fogo das Fadas")]: 3,
    [normalizeString("Escuridão")]: 5,
  };

  const getMinimumLevel = (spell: string) => {
    const normalizedSpell = normalizeString(spell);
    if (normalizedSpell.includes("fogo das fadas")) return 3;
    if (normalizedSpell.includes("escurid")) return 5;
    return minimumLevelBySpell[normalizedSpell] ?? 1;
  };

  return Array.from(new Set(spells)).filter(spell => characterLevel >= getMinimumLevel(spell));
}

export function getCharacterFeatNames(character: any): string[] {
  const rawList = [
    ...(Array.isArray(character?.feats) ? character.feats : []),
    ...(Array.isArray(character?.stats?.feats) ? character.stats.feats : []),
  ];
  const names: string[] = [];
  for (const entry of rawList) {
    if (typeof entry === "string" && entry.trim()) {
      names.push(entry.trim());
    } else if (entry && typeof entry === "object" && typeof entry.name === "string" && entry.name.trim()) {
      names.push(entry.name.trim());
    }
  }
  return Array.from(new Set(names));
}

export function hasFeat(character: any, featQuery: string | string[]): boolean {
  const queries = (Array.isArray(featQuery) ? featQuery : [featQuery])
    .map((q) => normalizeString(q))
    .filter(Boolean);
  if (queries.length === 0) return false;
  const featNames = getCharacterFeatNames(character).map((n) => normalizeString(n));
  return featNames.some((fn) => queries.some((q) => fn === q || fn.includes(q)));
}

export function calculateBonusHpPerLevel(character: any): number {
  if (!character) return 0;
  let perLevel = 0;
  const raceAndSub = normalizeString(`${character.race || ""} ${character.subrace || ""}`);
  if (raceAndSub.includes("colina") || raceAndSub.includes("hill dwarf")) {
    perLevel += 1;
  }
  const normClass = normalizeString(character.char_class || character.class_name);
  const normSub = normalizeString(character.subclass);
  if ((normClass === "feiticeiro" || normClass === "sorcerer") && normSub.includes("dracon")) {
    perLevel += 1;
  }
  if (hasFeat(character, ["Grande Saúde", "Robusto", "Tough"])) {
    perLevel += 2;
  }
  return perLevel;
}

export interface ParsedWeaponSpec {
  diceCount: number;
  diceSides: number;
  label: string;
  isRanged: boolean;
  isFinesse: boolean;
  isTwoHanded: boolean;
  isHeavy: boolean;
  isMonkWeapon: boolean;
}

export function parseWeaponDamageSpec(
  weapon: any,
  charClass?: string,
  level: number = 1
): ParsedWeaponSpec {
  const n = normalizeString(weapon?.name);
  const d = normalizeString(weapon?.desc);

  const isFinesse =
    d.includes("finesse") ||
    d.includes("acuidade") ||
    ["adaga", "rapieira", "espada curta", "cimitarra", "chicote", "dardo"].some((k) => n.includes(k));

  const isRanged =
    d.includes("municao") ||
    d.includes("a distancia") ||
    ["arco", "besta", "funda", "fronda", "zarabatana", "dardo"].some((k) => n.includes(k));

  const isTwoHanded =
    d.includes("duas maos") ||
    [
      "espada grande",
      "greatsword",
      "machado grande",
      "greataxe",
      "malho",
      "maul",
      "alabarda",
      "glaive",
      "pique",
      "arco longo",
      "arco curto",
      "besta leve",
      "besta pesada",
    ].some((k) => n.includes(k));

  const isHeavy =
    d.includes("pesada") ||
    [
      "espada grande",
      "greatsword",
      "machado grande",
      "greataxe",
      "malho",
      "maul",
      "alabarda",
      "lanca de cavalaria",
      "arco longo",
      "besta pesada",
    ].some((k) => n.includes(k));

  const isMonkWeapon =
    !isRanged &&
    !isHeavy &&
    !isTwoHanded &&
    (n.includes("espada curta") ||
      [
        "clava",
        "adaga",
        "bordao",
        "cajado",
        "foice",
        "lanca",
        "machado de mao",
        "machadinha",
        "maca",
        "martelo leve",
        "porrete",
        "azagaia",
        "javelin",
      ].some((k) => n.includes(k)));

  let diceCount = 1;
  let diceSides = Number(weapon?.bonus) > 0 ? Number(weapon.bonus) : 0;

  const rawDiceSource = `${weapon?.dice || ""} ${weapon?.desc || ""} ${weapon?.name || ""}`;
  const diceMatch = rawDiceSource.match(/(\d+)\s*d\s*(\d+)/i);

  if (diceMatch) {
    diceCount = Math.max(1, parseInt(diceMatch[1], 10));
    diceSides = Math.max(1, parseInt(diceMatch[2], 10));
  } else if (n.includes("espada grande") || n.includes("greatsword") || n.includes("malho") || n.includes("maul")) {
    diceCount = 2;
    diceSides = 6;
  } else if (diceSides <= 0) {
    if (n.includes("adaga") || n.includes("dardo") || n.includes("funda") || n.includes("clava") || n.includes("martelo leve") || n.includes("chicote")) {
      diceSides = 4;
    } else if (n.includes("machado grande") || n.includes("lanca de cavalaria")) {
      diceSides = 12;
    } else if (n.includes("alabarda") || n.includes("besta pesada")) {
      diceSides = 10;
    } else if (n.includes("espada longa") || n.includes("rapieira") || n.includes("arco longo") || n.includes("besta leve") || n.includes("machado de batalha") || n.includes("martelo de guerra") || n.includes("mangual")) {
      diceSides = 8;
    } else {
      diceSides = 6;
    }
  }

  const normClass = normalizeString(charClass);
  if ((normClass === "monge" || normClass === "monk") && isMonkWeapon && diceCount === 1) {
    const monkDie = getUnarmedDamageDie(charClass || "Monge", level);
    if (monkDie > diceSides) {
      diceSides = monkDie;
    }
  }

  return {
    diceCount,
    diceSides,
    label: `${diceCount}d${diceSides}`,
    isRanged,
    isFinesse,
    isTwoHanded,
    isHeavy,
    isMonkWeapon,
  };
}

export function getBarbarianRageBonus(level: number = 1): number {
  if (level >= 16) return 4;
  if (level >= 9) return 3;
  return 2;
}

export interface WeaponCombatStats {
  spec: ParsedWeaponSpec;
  abilityUsed: "FOR" | "DES" | "INT" | "CAR";
  abilityMod: number;
  profBonus: number;
  archeryBonus: number;
  rageBonus: number;
  duelingBonus: number;
  hitBonus: number;
  damageBonus: number;
}

export function computeWeaponCombatStats(
  weapon: any,
  character: any,
  inventoryList?: any[],
  isRaging: boolean = false
): WeaponCombatStats {
  const charClass = character?.char_class || character?.class_name || "Guerreiro";
  const normClass = normalizeString(charClass);
  const normSub = normalizeString(character?.subclass || character?.stats?.subclass);
  const level = character?.level || 1;
  const stats = normalizeStats(character?.stats);
  const profBonus = calculateProficiencyBonus(level);
  const inv = inventoryList || character?.inventory || [];

  const spec = parseWeaponDamageSpec(weapon, charClass, level);
  const strMod = calculateModifier(stats.FOR);
  const dexMod = calculateModifier(stats.DES);
  const intMod = calculateModifier(stats.INT);
  const chaMod = calculateModifier(stats.CAR);

  const isMonk = normClass === "monge" || normClass === "monk";

  let abilityUsed: "FOR" | "DES" | "INT" | "CAR" = "FOR";
  let abilityMod = strMod;

  if (spec.isRanged && !spec.isFinesse) {
    abilityUsed = "DES";
    abilityMod = dexMod;
  } else if (spec.isFinesse || (isMonk && spec.isMonkWeapon)) {
    if (dexMod > strMod) {
      abilityUsed = "DES";
      abilityMod = dexMod;
    } else {
      abilityUsed = "FOR";
      abilityMod = strMod;
    }
  }

  // Hexblade: Guerreiro Hex (CAR em armas sem duas mãos, ou qualquer arma com Pacto da Lâmina)
  const pactBoon = normalizeString(character?.stats?.pactBoon);
  if (
    (normClass === "bruxo" || normClass === "warlock") &&
    (normSub.includes("lamina maldita") || normSub.includes("hexblade")) &&
    (!spec.isTwoHanded || pactBoon.includes("lamina") || pactBoon.includes("blade")) &&
    chaMod > abilityMod
  ) {
    abilityUsed = "CAR";
    abilityMod = chaMod;
  }

  // Artífice Ferreiro de Batalha (Battle Smith nv 3+): INT nas armas
  if (
    (normClass === "artifice" || normClass === "artificer") &&
    level >= 3 &&
    (normSub.includes("ferreiro") || normSub.includes("battle smith")) &&
    intMod > abilityMod
  ) {
    abilityUsed = "INT";
    abilityMod = intMod;
  }

  const fightingStyle = String(character?.fighting_style || character?.stats?.fightingStyle || "");
  const normStyle = normalizeString(fightingStyle);
  const hasArchery = normStyle.includes("arquearia") || normStyle.includes("archery");
  const hasDueling = normStyle.includes("duelo") || normStyle.includes("dueling");

  const archeryBonus = spec.isRanged && hasArchery ? 2 : 0;

  // Duelo (+2 dano): apenas corpo-a-corpo de uma mão e nenhuma outra arma equipada
  const equippedWeapons = inv.filter((i: any) => i.type === "Arma" && i.equipped);
  const equippedMelee = equippedWeapons.filter(
    (w: any) => !parseWeaponDamageSpec(w, charClass, level).isRanged
  );
  const isPairedWeapon = /\(x2\)/i.test(weapon?.name || "");
  const duelingBonus =
    hasDueling && !spec.isRanged && !spec.isTwoHanded && !isPairedWeapon && equippedMelee.length <= 1
      ? 2
      : 0;

  // Fúria Bárbara: aplica-se apenas em ataques corpo-a-corpo usando Força
  const isBarbarian = normClass === "barbaro" || normClass === "barbarian";
  const rageBonus =
    isRaging && isBarbarian && !spec.isRanged && abilityUsed === "FOR"
      ? getBarbarianRageBonus(level)
      : 0;

  return {
    spec,
    abilityUsed,
    abilityMod,
    profBonus,
    archeryBonus,
    rageBonus,
    duelingBonus,
    hitBonus: abilityMod + profBonus + archeryBonus,
    damageBonus: abilityMod + rageBonus + duelingBonus,
  };
}

const ARTIFICER_SPELL_IDS = new Set([
  // Truques (0)
  "acid-splash", "dancing-lights", "fire-bolt", "guidance", "light", "mage-hand",
  "mending", "message", "poison-spray", "prestidigitation", "ray-of-frost",
  "resistance", "shocking-grasp", "spare-the-dying",
  // 1º Círculo
  "alarm", "cure-wounds", "detect-magic", "disguise-self", "expeditious-retreat",
  "faerie-fire", "false-life", "feather-fall", "grease", "identify", "jump",
  "longstrider", "purify-food-and-drink", "sanctuary",
  // 2º Círculo
  "aid", "alter-self", "arcane-lock", "blur", "continual-flame", "darkvision",
  "enhance-ability", "enlarge-reduce", "heat-metal", "invisibility", "lesser-restoration",
  "levitate", "magic-mouth", "magic-weapon", "protection-from-poison", "rope-trick",
  "see-invisibility", "spider-climb", "web",
  // 3º Círculo
  "blink", "create-food-and-water", "dispel-magic", "fly", "glyph-of-warding",
  "haste", "protection-from-energy", "revivify", "water-breathing", "water-walk",
  // 4º Círculo
  "arcane-eye", "fabricate", "freedom-of-movement", "secret-chest", "leomunds-secret-chest",
  "faithful-hound", "mordenkainens-faithful-hound", "private-sanctum", "mordenkainens-private-sanctum",
  "resilient-sphere", "otilukes-resilient-sphere", "stone-shape", "stoneskin",
  // 5º Círculo
  "animate-objects", "creation", "greater-restoration", "wall-of-stone",
]);

export function spellMatchesClass(spell: any, className?: string, subclass?: string): boolean {
  if (!spell || !className) return true;
  const normClass = normalizeString(className);
  const normSub = normalizeString(subclass);
  const classes: string[] = Array.isArray(spell.classes) ? spell.classes : [];

  if (normClass === "artifice" || normClass === "artificer") {
    return classes.includes("Artífice") || ARTIFICER_SPELL_IDS.has(String(spell.id || "").toLowerCase());
  }

  // Cavaleiro Arcano e Trapaceiro Arcano conjuram da lista de Mago
  if (
    (normClass === "guerreiro" || normClass === "fighter" || normClass === "ladino" || normClass === "rogue") &&
    (normSub.includes("arcano") || normSub.includes("eldritch") || normSub.includes("trickster"))
  ) {
    return classes.includes("Mago");
  }

  return classes.some((c) => normalizeString(c) === normClass);
}

const ALL_DND_SKILL_NAMES = [
  "Acrobacia", "Adestrar Animais", "Arcanismo", "Atletismo", "Atuação", "Enganação",
  "Furtividade", "História", "Intimidação", "Intuição", "Investigação", "Medicina",
  "Natureza", "Percepção", "Persuasão", "Prestidigitação", "Religião", "Sobrevivência",
];

export interface RacialSkillRules {
  fixedSkills: string[];
  choiceCount: number;
  choicePool: string[];
  grantsOriginFeat: boolean;
}

export function getRacialSkillRules(raceName?: string, subraceId?: string): RacialSkillRules {
  const r = normalizeString(raceName);
  const sid = normalizeString(subraceId);

  if (sid === "humano_variante") {
    return { fixedSkills: [], choiceCount: 1, choicePool: ALL_DND_SKILL_NAMES, grantsOriginFeat: true };
  }
  if (r === "meio-elfo" || r === "meio_elfo") {
    return { fixedSkills: [], choiceCount: 2, choicePool: ALL_DND_SKILL_NAMES, grantsOriginFeat: false };
  }
  if (r === "elfo") {
    return { fixedSkills: ["Percepção"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "meio-orc" || r === "meio_orc" || r === "orc") {
    return { fixedSkills: ["Intimidação"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "golias") {
    return { fixedSkills: ["Atletismo"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "tabaxi") {
    return { fixedSkills: ["Percepção", "Furtividade"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "harengon") {
    return { fixedSkills: ["Percepção"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "owlin") {
    return { fixedSkills: ["Furtividade"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "satiro" || r === "satyr") {
    return { fixedSkills: ["Atuação", "Persuasão"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "bugbear") {
    return { fixedSkills: ["Furtividade"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "minotauro") {
    return { fixedSkills: ["Intimidação"], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
  }
  if (r === "warforged") {
    return { fixedSkills: [], choiceCount: 1, choicePool: ALL_DND_SKILL_NAMES, grantsOriginFeat: false };
  }
  if (r === "kenku" || r === "reborn" || r === "dhampir") {
    return { fixedSkills: [], choiceCount: 2, choicePool: ALL_DND_SKILL_NAMES, grantsOriginFeat: false };
  }
  if (r === "changeling") {
    return {
      fixedSkills: [],
      choiceCount: 2,
      choicePool: ["Atuação", "Enganação", "Intimidação", "Intuição", "Persuasão"],
      grantsOriginFeat: false,
    };
  }
  if (r === "centauro") {
    return {
      fixedSkills: [],
      choiceCount: 1,
      choicePool: ["Adestrar Animais", "Medicina", "Natureza", "Sobrevivência"],
      grantsOriginFeat: false,
    };
  }
  if (r === "leonin") {
    return {
      fixedSkills: [],
      choiceCount: 1,
      choicePool: ["Atletismo", "Intimidação", "Percepção", "Sobrevivência"],
      grantsOriginFeat: false,
    };
  }
  if (r === "tortle") {
    return {
      fixedSkills: [],
      choiceCount: 1,
      choicePool: ["Adestrar Animais", "Intuição", "Medicina", "Natureza", "Percepção", "Sobrevivência"],
      grantsOriginFeat: false,
    };
  }
  if (r === "shifter") {
    return {
      fixedSkills: [],
      choiceCount: 1,
      choicePool:
        sid === "shifter_caminhante"
          ? ["Acrobacia", "Atletismo"]
          : ["Acrobacia", "Atletismo", "Intimidação", "Percepção", "Sobrevivência"],
      grantsOriginFeat: false,
    };
  }

  return { fixedSkills: [], choiceCount: 0, choicePool: [], grantsOriginFeat: false };
}




