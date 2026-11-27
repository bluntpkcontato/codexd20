import { normalizeString } from "../utils/dndMath";

export interface LevelFeature {
  name: string;
  description?: string;
  subclass?: boolean;
}

type Progression = Record<number, LevelFeature[]>;

const f = (name: string, description?: string): LevelFeature => ({ name, description });
const sc = (name = "Característica de Subclasse"): LevelFeature => ({ name, subclass: true });

// D&D 5e (2014). PHB classes follow the tables in LDJ; Artificer follows Tasha.
export const CLASS_PROGRESSIONS: Record<string, Progression> = {
  barbaro: {
    1: [f("Fúria"), f("Defesa sem Armadura")], 2: [f("Ataque Temerário"), f("Sentido de Perigo")],
    3: [sc("Caminho Primordial")], 4: [f("Incremento no Valor de Habilidade")],
    5: [f("Ataque Extra"), f("Movimento Rápido")], 6: [sc()], 7: [f("Instinto Selvagem")],
    8: [f("Incremento no Valor de Habilidade")], 9: [f("Crítico Brutal (1 dado)")], 10: [sc()],
    11: [f("Fúria Implacável")], 12: [f("Incremento no Valor de Habilidade")],
    13: [f("Crítico Brutal (2 dados)")], 14: [sc()], 15: [f("Fúria Persistente")],
    16: [f("Incremento no Valor de Habilidade")], 17: [f("Crítico Brutal (3 dados)")],
    18: [f("Força Indomável")], 19: [f("Incremento no Valor de Habilidade")], 20: [f("Campeão Primitivo")],
  },
  bardo: {
    1: [f("Conjuração"), f("Inspiração Bárdica (d6)")], 2: [f("Versatilidade"), f("Canção de Descanso (d6)")],
    3: [sc("Colégio de Bardo"), f("Especialização")], 4: [f("Incremento no Valor de Habilidade")],
    5: [f("Inspiração Bárdica (d8)"), f("Fonte de Inspiração")], 6: [f("Canção de Proteção"), sc()],
    8: [f("Incremento no Valor de Habilidade")], 9: [f("Canção de Descanso (d8)")],
    10: [f("Inspiração Bárdica (d10)"), f("Especialização"), f("Segredos Mágicos")], 12: [f("Incremento no Valor de Habilidade")],
    13: [f("Canção de Descanso (d10)")], 14: [f("Segredos Mágicos"), sc()],
    15: [f("Inspiração Bárdica (d12)")], 16: [f("Incremento no Valor de Habilidade")],
    17: [f("Canção de Descanso (d12)")], 18: [f("Segredos Mágicos")],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Inspiração Superior")],
  },
  clerigo: {
    1: [f("Conjuração"), sc("Domínio Divino")], 2: [f("Canalizar Divindade (1/descanso)"), sc()],
    4: [f("Incremento no Valor de Habilidade")], 5: [f("Destruir Mortos-vivos (ND 1/2)")], 6: [f("Canalizar Divindade (2/descanso)"), sc()],
    8: [f("Incremento no Valor de Habilidade"), f("Destruir Mortos-vivos (ND 1)"), sc()],
    10: [f("Intervenção Divina")], 11: [f("Destruir Mortos-vivos (ND 2)")], 12: [f("Incremento no Valor de Habilidade")],
    14: [f("Destruir Mortos-vivos (ND 3)")], 16: [f("Incremento no Valor de Habilidade")],
    17: [f("Destruir Mortos-vivos (ND 4)"), sc()], 18: [f("Canalizar Divindade (3/descanso)")],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Intervenção Divina Aprimorada")],
  },
  druida: {
    1: [f("Druídico"), f("Conjuração")], 2: [f("Forma Selvagem"), sc("Círculo Druídico")],
    4: [f("Aprimoramento de Forma Selvagem"), f("Incremento no Valor de Habilidade")], 6: [sc()],
    8: [f("Aprimoramento de Forma Selvagem"), f("Incremento no Valor de Habilidade")], 10: [sc()],
    12: [f("Incremento no Valor de Habilidade")], 14: [sc()], 16: [f("Incremento no Valor de Habilidade")],
    18: [f("Corpo Atemporal"), f("Magias da Besta")], 19: [f("Incremento no Valor de Habilidade")], 20: [f("Arquedruida")],
  },
  guerreiro: {
    1: [f("Estilo de Luta"), f("Retomar o Fôlego")],
    2: [f("Surto de Ação (1 uso)", "No seu turno, realize uma ação adicional além da ação normal e da possível ação bônus. Recupera após descanso curto ou longo.")],
    3: [sc("Arquétipo Marcial")], 4: [f("Incremento no Valor de Habilidade")], 5: [f("Ataque Extra")],
    6: [f("Incremento no Valor de Habilidade")], 7: [sc()], 8: [f("Incremento no Valor de Habilidade")],
    9: [f("Indomável (1 uso)")], 10: [sc()], 11: [f("Ataque Extra (2)")],
    12: [f("Incremento no Valor de Habilidade")], 13: [f("Indomável (2 usos)")],
    14: [f("Incremento no Valor de Habilidade")], 15: [sc()], 16: [f("Incremento no Valor de Habilidade")],
    17: [f("Surto de Ação (2 usos)"), f("Indomável (3 usos)")], 18: [sc()],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Ataque Extra (3)")],
  },
  ladino: {
    1: [f("Especialização"), f("Ataque Furtivo"), f("Gíria de Ladrão")], 2: [f("Ação Ardilosa")],
    3: [sc("Arquétipo de Ladino")], 4: [f("Incremento no Valor de Habilidade")], 5: [f("Esquiva Sobrenatural")],
    6: [f("Especialização")], 7: [f("Evasão")], 8: [f("Incremento no Valor de Habilidade")], 9: [sc()],
    10: [f("Incremento no Valor de Habilidade")], 11: [f("Talento Confiável")],
    12: [f("Incremento no Valor de Habilidade")], 13: [sc()], 14: [f("Sentido Cego")],
    15: [f("Mente Escorregadia")], 16: [f("Incremento no Valor de Habilidade")], 17: [sc()],
    18: [f("Elusivo")], 19: [f("Incremento no Valor de Habilidade")], 20: [f("Golpe de Sorte")],
  },
  mago: {
    1: [f("Conjuração"), f("Recuperação Arcana")], 2: [sc("Tradição Arcana")],
    4: [f("Incremento no Valor de Habilidade")], 6: [sc()], 8: [f("Incremento no Valor de Habilidade")],
    10: [sc()], 12: [f("Incremento no Valor de Habilidade")], 14: [sc()],
    16: [f("Incremento no Valor de Habilidade")], 18: [f("Domínio de Magia")],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Assinatura Mágica")],
  },
  feiticeiro: {
    1: [f("Conjuração"), sc("Origem de Feitiçaria")], 2: [f("Fonte de Magia")], 3: [f("Metamagia")],
    4: [f("Incremento no Valor de Habilidade")], 6: [sc()], 8: [f("Incremento no Valor de Habilidade")],
    10: [f("Metamagia")], 12: [f("Incremento no Valor de Habilidade")], 14: [sc()],
    16: [f("Incremento no Valor de Habilidade")], 17: [f("Metamagia")], 18: [sc()],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Restauração Mística")],
  },
  bruxo: {
    1: [sc("Patrono Transcendental"), f("Magia de Pacto")], 2: [f("Invocações Místicas")],
    3: [f("Dádiva do Pacto")], 4: [f("Incremento no Valor de Habilidade")], 6: [sc()],
    8: [f("Incremento no Valor de Habilidade")], 10: [sc()], 11: [f("Arcana Mística (6º círculo)")],
    12: [f("Incremento no Valor de Habilidade")], 13: [f("Arcana Mística (7º círculo)")],
    14: [sc()], 15: [f("Arcana Mística (8º círculo)")], 16: [f("Incremento no Valor de Habilidade")],
    17: [f("Arcana Mística (9º círculo)")], 19: [f("Incremento no Valor de Habilidade")], 20: [f("Mestre Místico")],
  },
  monge: {
    1: [f("Defesa sem Armadura"), f("Artes Marciais")], 2: [f("Ki"), f("Movimento sem Armadura")],
    3: [sc("Tradição Monástica"), f("Defletir Projéteis")], 4: [f("Incremento no Valor de Habilidade"), f("Queda Lenta")],
    5: [f("Ataque Extra"), f("Golpe Atordoante")], 6: [f("Golpes de Ki"), sc()], 7: [f("Evasão"), f("Mente Tranquila")],
    8: [f("Incremento no Valor de Habilidade")], 9: [f("Aprimoramento de Movimento sem Armadura")], 10: [f("Pureza Corporal")],
    11: [sc()], 12: [f("Incremento no Valor de Habilidade")], 13: [f("Idioma do Sol e da Lua")], 14: [f("Alma de Diamante")],
    15: [f("Corpo Atemporal")], 16: [f("Incremento no Valor de Habilidade")], 17: [sc()],
    18: [f("Corpo Vazio")], 19: [f("Incremento no Valor de Habilidade")], 20: [f("Autoaperfeiçoamento")],
  },
  paladino: {
    1: [f("Sentido Divino"), f("Cura pelas Mãos")], 2: [f("Estilo de Luta"), f("Conjuração"), f("Destruição Divina")],
    3: [f("Saúde Divina"), sc("Juramento Sagrado")], 4: [f("Incremento no Valor de Habilidade")], 5: [f("Ataque Extra")],
    6: [f("Aura de Proteção")], 7: [sc()], 8: [f("Incremento no Valor de Habilidade")], 10: [f("Aura de Coragem")],
    11: [f("Destruição Divina Aprimorada")], 12: [f("Incremento no Valor de Habilidade")], 14: [f("Toque Purificador")],
    15: [sc()], 16: [f("Incremento no Valor de Habilidade")], 18: [f("Aprimoramentos de Aura")],
    19: [f("Incremento no Valor de Habilidade")], 20: [sc()],
  },
  patrulheiro: {
    1: [f("Inimigo Favorito"), f("Explorador Natural")], 2: [f("Estilo de Luta"), f("Conjuração")],
    3: [sc("Arquétipo de Patrulheiro"), f("Consciência Primitiva")], 4: [f("Incremento no Valor de Habilidade")],
    5: [f("Ataque Extra")], 6: [f("Aprimoramentos de Inimigo Favorito e Explorador Natural")], 7: [sc()],
    8: [f("Incremento no Valor de Habilidade"), f("Caminho da Floresta")], 10: [f("Aprimoramento de Explorador Natural"), f("Esconder-se em Plena Vista")],
    11: [sc()], 12: [f("Incremento no Valor de Habilidade")], 14: [f("Desaparecer"), f("Aprimoramento de Inimigo Favorito")],
    15: [sc()], 16: [f("Incremento no Valor de Habilidade")], 18: [f("Sentidos Selvagens")],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Matador de Inimigos")],
  },
  artifice: {
    1: [f("Engenharia Mágica"), f("Conjuração")], 2: [f("Infundir Item")], 3: [f("A Ferramenta Certa para o Trabalho"), sc("Especialidade de Artífice")],
    4: [f("Incremento no Valor de Habilidade")], 5: [sc()], 6: [f("Especialização em Ferramentas")], 7: [f("Centelha de Gênio")],
    8: [f("Incremento no Valor de Habilidade")], 9: [sc()], 10: [f("Adepto de Itens Mágicos")],
    11: [f("Item Armazenador de Magia")], 12: [f("Incremento no Valor de Habilidade")], 14: [f("Sábio dos Itens Mágicos")],
    15: [sc()], 16: [f("Incremento no Valor de Habilidade")], 18: [f("Mestre dos Itens Mágicos")],
    19: [f("Incremento no Valor de Habilidade")], 20: [f("Alma do Artífice")],
  },
};

export function getClassFeaturesAtLevel(className: string, level: number): LevelFeature[] {
  return CLASS_PROGRESSIONS[normalizeString(className)]?.[level] ?? [];
}

export function getSubclassFeatureLevels(className: string): number[] {
  const progression = CLASS_PROGRESSIONS[normalizeString(className)] ?? {};
  return Object.entries(progression)
    .filter(([, features]) => features.some(feature => feature.subclass))
    .map(([level]) => Number(level));
}
