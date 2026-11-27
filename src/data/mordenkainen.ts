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
  "tritao_padrao", "leonin_padrao", "satiro_padrao", "harengon_padrao",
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
  hobgoblin_padrao: ["Ancestralidade Feérica", "Presente Feérico", "Fortuna dos Muitos", "Visão no Escuro"],
  bugbear_padrao: ["Ancestralidade Feérica", "Membros Longos", "Porte Poderoso", "Ataque Surpresa", "Furtividade Nativa", "Visão no Escuro"],
  golias_padrao: ["Duro como Pedra", "Nascido nas Montanhas", "Pequeno Gigante"],
  firbolg_padrao: ["Fala da Fera e da Folha", "Magia dos Firbolg", "Passo Oculto", "Porte Poderoso"],
  kenku_padrao: ["Especialista em Cópias", "Lembrança Kenku", "Mimetismo"],
  tabaxi_padrao: ["Agilidade Felina", "Garras Felinas", "Talento Felino", "Visão no Escuro", "Deslocamento de Escalada"],
  centauro_padrao: ["Afinidade com a Natureza", "Carga", "Cascos", "Porte Equino"],
  minotauro_padrao: ["Chifrada em Arranco", "Chifres", "Chifres de Aríete", "Memória Labiríntica"],
  tritao_padrao: ["Anfíbio", "Controle de Ar e Água", "Comunicação Emotiva", "Resistência ao Frio", "Visão no Escuro"],
  tortle_padrao: ["Garras", "Prender a Respiração", "Defesa Natural", "Intuição Natural", "Recolher-se"],
  satiro_padrao: ["Resistência Mágica", "Saltos Feéricos", "Chifres", "Folião", "Tipo Feérico"],
};

// Grupos semânticos para evitar que traços equivalentes (2014 vs Multiverso) se
// dupliquem quando concatenamos os traços base da raça com os da sub-raça ativa.
const TRAIT_SYNONYM_GROUPS: string[][] = [
  ["maos curadoras", "maos curativas"],
  ["resistencia da pedra", "duro como pedra"],
  ["poderoso", "pequeno gigante", "porte poderoso", "constituicao poderosa", "poder fisico"],
  ["investida agressiva", "pico de adrenalina"],
  ["mimica", "mimetismo", "mimica perfeita"],
  ["especialista em falsificacao", "especialista em copias"],
  ["lembranca apurada", "lembranca kenku"],
  ["passo escondido", "passo oculto"],
  ["discurso com feras e folhas", "fala da fera e da folha"],
  ["investida", "carga"],
  ["constituicao equina", "porte equino"],
  ["afinidade natural", "afinidade com a natureza"],
  ["arremetida com chifres", "chifrada em arranco"],
  ["bracos longos", "membros longos"],
  ["garras", "garras felinas", "garras cortantes"],
  ["salvaguarda do destino", "fortuna dos muitos"],
  ["trabalho em equipe", "presente feerico"],
  ["controle sobre ar e agua", "controle de ar e agua"],
  ["resistencia magica", "resistencia a magia"],
  ["resiliencia venenosa", "resistencia a veneno"],
  ["magia inata de serpente", "conjuracao ofidica"],
];

function normTraitKey(value: string): string {
  const clean = (value || "")
    .split("(")[0]
    .split(":")[0]
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  for (let idx = 0; idx < TRAIT_SYNONYM_GROUPS.length; idx++) {
    if (TRAIT_SYNONYM_GROUPS[idx].some((syn) => clean === syn || clean.startsWith(syn))) {
      return `group_${idx}`;
    }
  }
  return clean;
}

export function mergeRaceAndLineageTraits(
  baseTraits: string[],
  lineageTraits: string[],
  lineageId?: string
): string[] {
  const isModernKobold = lineageId === "kobold_padrao";
  const filteredBase = isModernKobold
    ? baseTraits.filter((t) => {
        const k = normTraitKey(t);
        return !["taticas de matilha", "suplica grotesca", "sensibilidade a luz solar"].includes(k);
      })
    : baseTraits;

  const result: string[] = [];
  const seenKeys = new Set<string>();

  // Priorizamos os nomes da linhagem ativa e depois acrescentamos traços gerais inéditos da raça.
  for (const trait of [...lineageTraits, ...filteredBase]) {
    if (!trait || /^\+\d/.test(trait.trim())) continue;
    const key = normTraitKey(trait);
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    result.push(trait);
  }
  return result;
}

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
