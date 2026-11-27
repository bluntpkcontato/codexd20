export const MORDENKAINEN_FLEXIBLE_ASI = {
  count: 2,
  bonus: 1,
  bonuses: [2, 1],
  allowsThreeScores: true,
  distinct: true,
  options: ["FOR", "DES", "CON", "INT", "SAB", "CAR"],
};

// Linhagens que receberam bloco de regras novo em Mordenkainen: Monstros do
// Multiverso. O app conserva as demais opções de 2014 que não foram republicadas.
const MODERN_LINEAGE_IDS = new Set([
  "elfo_eladrin", "elfo_shadarkai", "elfo_marinho", "anao_duergar", "gnomo_profundezas",
  "golias_padrao", "orc_padrao", "aasimar_protetor", "aasimar_flagelo", "aasimar_caido",
  "tabaxi_padrao", "centauro_padrao", "tortle_padrao", "aarakocra_padrao",
  "changeling_padrao", "fada_padrao", "goblin_padrao", "kobold_padrao", "kenku_padrao",
  "tritao_padrao", "leonin_padrao", "satyr_padrao", "harengon_padrao",
  "yuanti_padrao", "githyanki_padrao", "githzerai_padrao", "minotauro_padrao",
  "firbolg_padrao", "bugbear_padrao", "hobgoblin_padrao",
  "genasi_fogo", "genasi_agua", "genasi_terra", "genasi_ar",
]);

const MODERN_TRAITS: Record<string, string[]> = {
  aasimar_protetor: ["Mãos Curativas (d4s iguais ao bônus de proficiência)", "Portador da Luz", "Resistência Celestial", "Revelação Celestial no nível 3: Consumação Radiante, Espírito Radiante ou Manto Necrótico", "Visão no Escuro"],
  aasimar_flagelo: ["Mãos Curativas (d4s iguais ao bônus de proficiência)", "Portador da Luz", "Resistência Celestial", "Revelação Celestial no nível 3: Consumação Radiante, Espírito Radiante ou Manto Necrótico", "Visão no Escuro"],
  aasimar_caido: ["Mãos Curativas (d4s iguais ao bônus de proficiência)", "Portador da Luz", "Resistência Celestial", "Revelação Celestial no nível 3: Consumação Radiante, Espírito Radiante ou Manto Necrótico", "Visão no Escuro"],
  orc_padrao: ["Pico de Adrenalina (Correr como ação bônus e PV temporários)", "Porte Poderoso", "Resistência Implacável", "Visão no Escuro"],
  kobold_padrao: ["Grito Dracônico", "Legado Kobold: Astúcia, Enfrentamento ou Feitiçaria Dracônica", "Visão no Escuro"],
  yuanti_padrao: ["Conjuração Ofídica (Rajada de Veneno; Amizade Animal em cobras; Sugestão no nível 3)", "Resistência a Magia", "Resistência a Veneno", "Visão no Escuro"],
  goblin_padrao: ["Ancestralidade Feérica", "Fúria do Baixinho", "Fuga Ágil", "Visão no Escuro"],
  hobgoblin_padrao: ["Ancestralidade Feérica", "Presente Feérico", "Fortuna dos Muitos"],
  bugbear_padrao: ["Ancestralidade Feérica", "Membros Longos", "Porte Poderoso", "Ataque Surpresa", "Visão no Escuro"],
  golias_padrao: ["Duro como Pedra", "Nascido nas Montanhas", "Pequeno Gigante"],
  firbolg_padrao: ["Fala da Fera e da Folha", "Magia dos Firbolg", "Passo Oculto", "Porte Poderoso"],
  kenku_padrao: ["Especialista em Cópias", "Lembrança Kenku", "Mimetismo"],
  tabaxi_padrao: ["Agilidade Felina", "Garras Felinas", "Talento Felino", "Visão no Escuro", "Deslocamento de Escalada"],
  centauro_padrao: ["Afinidade com a Natureza", "Carga", "Cascos", "Porte Equino"],
  minotauro_padrao: ["Chifrada em Arranco", "Chifres", "Chifres de Aríete", "Memória Labiríntica"],
  tritao_padrao: ["Anfíbio", "Controle de Ar e Água", "Comunicação Emotiva", "Resistência ao Frio", "Visão no Escuro"],
  tortle_padrao: ["Garras", "Prender a Respiração", "Defesa Natural", "Intuição Natural", "Recolher-se"],
};

export function getMordenkainenSubraces<T extends Record<string, Array<any>>>(subraces: T): T {
  const copy = structuredClone(subraces) as T;
  for (const lineages of Object.values(copy)) {
    for (const lineage of lineages) {
      if (!MODERN_LINEAGE_IDS.has(lineage.id)) continue;
      lineage.bonus = {};
      lineage.choice = { ...MORDENKAINEN_FLEXIBLE_ASI };
      if (MODERN_TRAITS[lineage.id]) lineage.traits = MODERN_TRAITS[lineage.id];
    }
  }
  return copy;
}
