export interface StarterItem {
  name: string;
  type: string;
  bonus?: number;
  dice?: string;
  weight?: number;
  amount?: number;
  price?: number;
  desc?: string;
  equipped?: boolean;
}

// Um conjunto legal de cada uma das escolhas de equipamento inicial de 2014.
// A tela ainda pode oferecer escolhas no futuro; este padrão nunca entrega um
// personagem com itens faltando.
const OFFICIAL_STARTER_KITS: Record<string, StarterItem[]> = {
  "bárbaro": [
    { name: "Machado Grande (Dano 1d12)", type: "Arma", bonus: 12, dice: "1d12", weight: 7, amount: 1, equipped: true, desc: "1d12 cortante, Pesada, Duas mãos" },
    { name: "Machadinhas (x2) (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 2, amount: 2, desc: "1d6 cortante, Leve, Arremessável" },
    { name: "Azagaias (x4) (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 2, amount: 4, desc: "1d6 perfurante, Arremessável" },
    { name: "Pacote de Explorador", type: "Equipamento", bonus: 0, weight: 10, amount: 1 }
  ],
  "bardo": [
    { name: "Rapieira (Dano 1d8)", type: "Arma", bonus: 8, dice: "1d8", weight: 2, amount: 1, equipped: true, desc: "1d8 perfurante, Finesse" },
    { name: "Adaga (Dano 1d4)", type: "Arma", bonus: 4, dice: "1d4", weight: 1, amount: 1, desc: "1d4 perfurante, Finesse, Leve, Arremessável" },
    { name: "Alaúde", type: "Equipamento", bonus: 0, weight: 2, amount: 1 },
    { name: "Pacote de Diplomata", type: "Equipamento", bonus: 0, weight: 10, amount: 1 },
    { name: "Armadura de Couro", type: "Armadura", bonus: 11, weight: 10, amount: 1, equipped: true }
  ],
  "clérigo": [
    { name: "Maça (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 4, amount: 1, equipped: true, desc: "1d6 contundente" },
    { name: "Besta Leve (20 virotes)", type: "Arma", bonus: 8, dice: "1d8", weight: 5, amount: 1, desc: "1d8 perfurante, Munição, À distância" },
    { name: "Escudo", type: "Escudo", bonus: 2, weight: 6, amount: 1, equipped: true },
    { name: "Cota de Escamas", type: "Armadura", bonus: 14, weight: 45, amount: 1, equipped: true },
    { name: "Pacote de Sacerdote", type: "Equipamento", bonus: 0, weight: 10, amount: 1 },
    { name: "Símbolo Sagrado", type: "Equipamento", bonus: 0, weight: 1, amount: 1 }
  ],
  "druida": [
    { name: "Cimitarra (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 3, amount: 1, equipped: true, desc: "1d6 cortante, Finesse, Leve" },
    { name: "Escudo de Madeira", type: "Escudo", bonus: 2, weight: 6, amount: 1, equipped: true },
    { name: "Armadura de Couro", type: "Armadura", bonus: 11, weight: 10, amount: 1, equipped: true },
    { name: "Pacote de Explorador", type: "Equipamento", bonus: 0, weight: 10, amount: 1 },
    { name: "Foco Druídico", type: "Equipamento", bonus: 0, weight: 1, amount: 1 }
  ],
  "guerreiro": [
    { name: "Espada Longa (Dano 1d8)", type: "Arma", bonus: 8, dice: "1d8", weight: 3, amount: 1, equipped: true, desc: "1d8 cortante, Versátil (1d10)" },
    { name: "Besta Leve (20 virotes)", type: "Arma", bonus: 8, dice: "1d8", weight: 5, amount: 1, desc: "1d8 perfurante, Munição, À distância" },
    { name: "Escudo", type: "Escudo", bonus: 2, weight: 6, amount: 1, equipped: true },
    { name: "Cota de Malha", type: "Armadura", bonus: 16, weight: 55, amount: 1, equipped: true },
    { name: "Pacote de Explorador de Masmorras", type: "Equipamento", bonus: 0, weight: 12, amount: 1 }
  ],
  "monge": [
    { name: "Cajado (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 4, amount: 1, equipped: true, desc: "1d6 contundente, Versátil (1d8)" },
    { name: "Dardos (x10) (Dano 1d4)", type: "Arma", bonus: 4, dice: "1d4", weight: 0.25, amount: 10, desc: "1d4 perfurante, Finesse, Arremessável" },
    { name: "Pacote de Explorador", type: "Equipamento", bonus: 0, weight: 10, amount: 1 }
  ],
  "paladino": [
    { name: "Espada Longa (Dano 1d8)", type: "Arma", bonus: 8, dice: "1d8", weight: 3, amount: 1, equipped: true, desc: "1d8 cortante, Versátil (1d10)" },
    { name: "Javelins (x5)", type: "Arma", bonus: 6, dice: "1d6", weight: 2, amount: 5, desc: "1d6 perfurante, Arremessável" },
    { name: "Escudo", type: "Escudo", bonus: 2, weight: 6, amount: 1, equipped: true },
    { name: "Cota de Malha", type: "Armadura", bonus: 16, weight: 55, amount: 1, equipped: true },
    { name: "Pacote de Sacerdote", type: "Equipamento", bonus: 0, weight: 10, amount: 1 },
    { name: "Símbolo Sagrado", type: "Equipamento", bonus: 0, weight: 1, amount: 1 }
  ],
  "patrulheiro": [
    { name: "Arco Longo (20 flechas)", type: "Arma", bonus: 8, dice: "1d8", weight: 2, amount: 1, equipped: true, desc: "1d8 perfurante, Munição, À distância, Pesada, Duas mãos" },
    { name: "Espadas Curtas (x2) (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 2, amount: 2, desc: "1d6 perfurante, Finesse, Leve" },
    { name: "Camisão de Malha", type: "Armadura", bonus: 13, weight: 20, amount: 1, equipped: true },
    { name: "Pacote de Explorador", type: "Equipamento", bonus: 0, weight: 10, amount: 1 }
  ],
  "ladino": [
    { name: "Rapieira (Dano 1d8)", type: "Arma", bonus: 8, dice: "1d8", weight: 2, amount: 1, equipped: true, desc: "1d8 perfurante, Finesse" },
    { name: "Arco Curto (20 flechas)", type: "Arma", bonus: 6, dice: "1d6", weight: 2, amount: 1, desc: "1d6 perfurante, Munição, À distância" },
    { name: "Adagas (x2) (Dano 1d4)", type: "Arma", bonus: 4, dice: "1d4", weight: 1, amount: 2, desc: "1d4 perfurante, Finesse, Leve, Arremessável" },
    { name: "Ferramentas de Ladrão", type: "Equipamento", bonus: 0, weight: 1, amount: 1 },
    { name: "Armadura de Couro", type: "Armadura", bonus: 11, weight: 10, amount: 1, equipped: true },
    { name: "Pacote de Assaltante", type: "Equipamento", bonus: 0, weight: 10, amount: 1 }
  ],
  "mago": [
    { name: "Cajado (Dano 1d6)", type: "Arma", bonus: 6, dice: "1d6", weight: 4, amount: 1, equipped: true, desc: "1d6 contundente, Versátil (1d8)" },
    { name: "Grimório", type: "Equipamento", bonus: 0, weight: 3, amount: 1 },
    { name: "Foco Arcano", type: "Equipamento", bonus: 0, weight: 1, amount: 1 },
    { name: "Pacote de Sábio", type: "Equipamento", bonus: 0, weight: 10, amount: 1 }
  ],
  "feiticeiro": [
    { name: "Adagas (x2) (Dano 1d4)", type: "Arma", bonus: 4, dice: "1d4", weight: 1, amount: 2, equipped: true, desc: "1d4 perfurante, Finesse, Leve, Arremessável" },
    { name: "Foco Arcano", type: "Equipamento", bonus: 0, weight: 1, amount: 1 },
    { name: "Pacote de Explorador", type: "Equipamento", bonus: 0, weight: 10, amount: 1 }
  ],
  "bruxo": [
    { name: "Besta Leve (20 virotes)", type: "Arma", bonus: 8, dice: "1d8", weight: 5, amount: 1, equipped: true, desc: "1d8 perfurante, Munição, À distância" },
    { name: "Adaga (Dano 1d4)", type: "Arma", bonus: 4, dice: "1d4", weight: 1, amount: 1, desc: "1d4 perfurante, Finesse, Leve, Arremessável" },
    { name: "Foco Arcano", type: "Equipamento", bonus: 0, weight: 1, amount: 1 },
    { name: "Armadura de Couro", type: "Armadura", bonus: 11, weight: 10, amount: 1, equipped: true },
    { name: "Pacote de Explorador de Masmorras", type: "Equipamento", bonus: 0, weight: 12, amount: 1 }
  ],
  "artífice": [
    { name: "Besta Leve (20 virotes)", type: "Arma", bonus: 8, dice: "1d8", weight: 5, amount: 1, equipped: true, desc: "1d8 perfurante, Munição, À distância" },
    { name: "Ferramentas de Ladrão", type: "Equipamento", bonus: 0, weight: 1, amount: 1 },
    { name: "Ferramentas de Funileiro", type: "Equipamento", bonus: 0, weight: 10, amount: 1 },
    { name: "Gibão de Peles", type: "Armadura", bonus: 12, weight: 12, amount: 1, equipped: true },
    { name: "Pacote de Explorador de Masmorras", type: "Equipamento", bonus: 0, weight: 12, amount: 1 }
  ],
};

export const getClassStarterKit = (className: string): StarterItem[] => {
  const name = (className || "").toLowerCase();
  const officialName = Object.keys(OFFICIAL_STARTER_KITS).find(key => name.includes(key));
  if (officialName) return OFFICIAL_STARTER_KITS[officialName];
  if (name.includes("bárbaro") || name.includes("barbarian")) {
    return [
      { name: "Machado Grande (Dano 1d12)", type: "Arma" },
      { name: "Machadinhas (x2) (Dano 1d6)", type: "Arma" },
      { name: "Azagaias (x4) (Dano 1d6)", type: "Arma" },
      { name: "Pacote de Explorador", type: "Equipamento" }
    ];
  }
  if (name.includes("bardo") || name.includes("bard")) {
    return [
      { name: "Rapieira (Dano 1d8)", type: "Arma" },
      { name: "Alaúde", type: "Equipamento" },
      { name: "Pacote de Diplomata", type: "Equipamento" },
      { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true }
    ];
  }
  if (name.includes("clérigo") || name.includes("cleric")) {
    return [
      { name: "Maça (Dano 1d6)", type: "Arma" },
      { name: "Escudo", type: "Escudo", bonus: 2, equipped: true },
      { name: "Cota de Escamas", type: "Armadura", bonus: 14, equipped: true },
      { name: "Símbolo Sagrado", type: "Equipamento" }
    ];
  }
  if (name.includes("druida") || name.includes("druid")) {
    return [
      { name: "Cimitarra (Dano 1d6)", type: "Arma" },
      { name: "Escudo de Madeira", type: "Escudo", bonus: 2, equipped: true },
      { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true },
      { name: "Foco Herbalista", type: "Equipamento" }
    ];
  }
  if (name.includes("guerreiro") || name.includes("fighter")) {
    return [
      { name: "Espada Longa (Dano 1d8)", type: "Arma" },
      { name: "Escudo", type: "Escudo", bonus: 2, equipped: true },
      { name: "Cota de Malha", type: "Armadura", bonus: 16, equipped: true },
      { name: "Pacote de Dungeoneer", type: "Equipamento" }
    ];
  }
  if (name.includes("ladino") || name.includes("rogue")) {
    return [
      { name: "Rapieira (Dano 1d8)", type: "Arma" },
      { name: "Arco Curto (Dano 1d6)", type: "Arma" },
      { name: "Ferramentas de Ladrão", type: "Equipamento" },
      { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true },
      { name: "Pacote de Assaltante", type: "Equipamento" }
    ];
  }
  if (name.includes("mago") || name.includes("wizard")) {
    return [
      { name: "Cajado (Dano 1d6)", type: "Arma" },
      { name: "Grimório", type: "Equipamento" },
      { name: "Foco Arcano", type: "Equipamento" },
      { name: "Pacote de Sábio", type: "Equipamento" }
    ];
  }
  if (name.includes("monge") || name.includes("monk")) {
    return [
      { name: "Cajado (Dano 1d6)", type: "Arma" },
      { name: "Dardo (x10) (Dano 1d4)", type: "Arma" },
      { name: "Pacote de Explorador", type: "Equipamento" }
    ];
  }
  if (name.includes("paladino") || name.includes("paladin")) {
    return [
      { name: "Espada Longa (Dano 1d8)", type: "Arma" },
      { name: "Escudo", type: "Escudo", bonus: 2, equipped: true },
      { name: "Cota de Malha", type: "Armadura", bonus: 16, equipped: true },
      { name: "Símbolo Sagrado", type: "Equipamento" }
    ];
  }
  if (name.includes("patrulheiro") || name.includes("ranger")) {
    return [
      { name: "Arco Longo (Dano 1d8)", type: "Arma" },
      { name: "Espada Curta (Dano 1d6)", type: "Arma" },
      { name: "Espada Curta (Dano 1d6)", type: "Arma" },
      { name: "Camisão de Malha", type: "Armadura", bonus: 13, equipped: true },
      { name: "Pacote de Explorador", type: "Equipamento" }
    ];
  }
  if (name.includes("feiticeiro") || name.includes("sorcerer")) {
    return [
      { name: "Adaga (Dano 1d4)", type: "Arma" },
      { name: "Foco Arcano", type: "Equipamento" },
      { name: "Pacote de Explorador", type: "Equipamento" }
    ];
  }
  if (name.includes("bruxo") || name.includes("warlock")) {
    return [
      { name: "Adaga (Dano 1d4)", type: "Arma" },
      { name: "Foco Arcano", type: "Equipamento" },
      { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true },
      { name: "Pacote de Dungeoneer", type: "Equipamento" }
    ];
  }
  if (name.includes("artífice") || name.includes("artifice") || name.includes("artificer")) {
    return [
      { name: "Martelo Leve (Dano 1d4)", type: "Arma" },
      { name: "Ferramentas de Artífice", type: "Equipamento" },
      { name: "Gibão de Peles", type: "Armadura", bonus: 12, equipped: true }
    ];
  }
  
  return [
    { name: "Adaga (Dano 1d4)", type: "Arma" },
    { name: "Bolsa de Aventureiro", type: "Equipamento" }
  ];
};
