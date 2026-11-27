export interface StarterItem {
  name: string;
  type: string;
  bonus?: number;
  equipped?: boolean;
}

// Um conjunto legal de cada uma das escolhas de equipamento inicial de 2014.
// A tela ainda pode oferecer escolhas no futuro; este padrão nunca entrega um
// personagem com itens faltando.
const OFFICIAL_STARTER_KITS: Record<string, StarterItem[]> = {
  "bárbaro": [{ name: "Machado Grande (Dano 1d12)", type: "Arma" }, { name: "Machadinhas (x2) (Dano 1d6)", type: "Arma" }, { name: "Azagaias (x4) (Dano 1d6)", type: "Arma" }, { name: "Pacote de Explorador", type: "Equipamento" }],
  "bardo": [{ name: "Rapieira (Dano 1d8)", type: "Arma" }, { name: "Adaga (Dano 1d4)", type: "Arma" }, { name: "Alaúde", type: "Equipamento" }, { name: "Pacote de Diplomata", type: "Equipamento" }, { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true }],
  "clérigo": [{ name: "Maça (Dano 1d6)", type: "Arma" }, { name: "Besta Leve (20 virotes)", type: "Arma" }, { name: "Escudo", type: "Escudo", bonus: 2, equipped: true }, { name: "Cota de Escamas", type: "Armadura", bonus: 14, equipped: true }, { name: "Pacote de Sacerdote", type: "Equipamento" }, { name: "Símbolo Sagrado", type: "Equipamento" }],
  "druida": [{ name: "Cimitarra (Dano 1d6)", type: "Arma" }, { name: "Escudo de Madeira", type: "Escudo", bonus: 2, equipped: true }, { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true }, { name: "Pacote de Explorador", type: "Equipamento" }, { name: "Foco Druídico", type: "Equipamento" }],
  "guerreiro": [{ name: "Espada Longa (Dano 1d8)", type: "Arma" }, { name: "Besta Leve (20 virotes)", type: "Arma" }, { name: "Escudo", type: "Escudo", bonus: 2, equipped: true }, { name: "Cota de Malha", type: "Armadura", bonus: 16, equipped: true }, { name: "Pacote de Explorador de Masmorras", type: "Equipamento" }],
  "monge": [{ name: "Cajado (Dano 1d6)", type: "Arma" }, { name: "Dardos (x10) (Dano 1d4)", type: "Arma" }, { name: "Pacote de Explorador", type: "Equipamento" }],
  "paladino": [{ name: "Espada Longa (Dano 1d8)", type: "Arma" }, { name: "Javelins (x5)", type: "Arma" }, { name: "Escudo", type: "Escudo", bonus: 2, equipped: true }, { name: "Cota de Malha", type: "Armadura", bonus: 16, equipped: true }, { name: "Pacote de Sacerdote", type: "Equipamento" }, { name: "Símbolo Sagrado", type: "Equipamento" }],
  "patrulheiro": [{ name: "Arco Longo (20 flechas)", type: "Arma" }, { name: "Espadas Curtas (x2) (Dano 1d6)", type: "Arma" }, { name: "Camisão de Malha", type: "Armadura", bonus: 13, equipped: true }, { name: "Pacote de Explorador", type: "Equipamento" }],
  "ladino": [{ name: "Rapieira (Dano 1d8)", type: "Arma" }, { name: "Arco Curto (20 flechas)", type: "Arma" }, { name: "Adagas (x2) (Dano 1d4)", type: "Arma" }, { name: "Ferramentas de Ladrão", type: "Equipamento" }, { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true }, { name: "Pacote de Assaltante", type: "Equipamento" }],
  "mago": [{ name: "Cajado (Dano 1d6)", type: "Arma" }, { name: "Grimório", type: "Equipamento" }, { name: "Foco Arcano", type: "Equipamento" }, { name: "Pacote de Sábio", type: "Equipamento" }],
  "feiticeiro": [{ name: "Adagas (x2) (Dano 1d4)", type: "Arma" }, { name: "Foco Arcano", type: "Equipamento" }, { name: "Pacote de Explorador", type: "Equipamento" }],
  "bruxo": [{ name: "Besta Leve (20 virotes)", type: "Arma" }, { name: "Adaga (Dano 1d4)", type: "Arma" }, { name: "Foco Arcano", type: "Equipamento" }, { name: "Armadura de Couro", type: "Armadura", bonus: 11, equipped: true }, { name: "Pacote de Explorador de Masmorras", type: "Equipamento" }],
  "artífice": [{ name: "Besta Leve (20 virotes)", type: "Arma" }, { name: "Ferramentas de Ladrão", type: "Equipamento" }, { name: "Ferramentas de Funileiro", type: "Equipamento" }, { name: "Gibão de Peles", type: "Armadura", bonus: 12, equipped: true }, { name: "Pacote de Explorador de Masmorras", type: "Equipamento" }],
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
