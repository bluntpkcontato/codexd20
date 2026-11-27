import { RacialFeatureDetail, ComplexityType } from "./racialFeatures";

export interface ClassFeatureItem {
  id: string;
  name: string;
  level: number;
  shortDescription: string;
  fullDescription: string;
  mechanicalEffects: string[];
  example?: string;
  complexity: ComplexityType;
}

/**
 * Características de Nível 1 oficiais da 5ª Edição de D&D para cada uma das 12 classes principais.
 */
export const CLASS_LEVEL_1_FEATURES: Record<string, ClassFeatureItem[]> = {
  Bárbaro: [
    {
      id: "barbarian-rage",
      name: "Fúria (Rage)",
      level: 1,
      shortDescription: "Você entra em um frenesi de batalha, ganhando resistência a dano físico e bônus de dano corpo a corpo.",
      fullDescription: "Em combate, você luta com uma ferocidade primal. Com uma ação bônus no seu turno, você pode entrar em Fúria por 1 minuto. Você ganha vantagem em testes de Força, bônus de dano de Fúria em ataques corpo a corpo com Força e resistência contra dano de concussão, cortante e perfurante.",
      mechanicalEffects: [
        "Ação bônus para ativar; dura 1 minuto.",
        "Vantagem em testes de atributo e testes de resistência de Força.",
        "+2 de dano bônus em ataques corpo a corpo usando Força (Nv. 1).",
        "Resistência a dano Cortante, Perfurante e de Concussão."
      ],
      example: "Se um orc causar 10 de dano cortante com um machado em você enquanto estiver em Fúria, você sofre apenas 5 de dano.",
      complexity: "medium"
    },
    {
      id: "barbarian-unarmored-defense",
      name: "Defesa sem Armadura",
      level: 1,
      shortDescription: "Sem armadura, sua CA é igual a 10 + mod. de Destreza + mod. de Constituição.",
      fullDescription: "Sua resiliência rústica permite que você ignore ferimentos sem precisar de armaduras pesadas. Enquanto não estiver vestindo nenhuma armadura, sua Classe de Armadura será 10 + seu modificador de Destreza + seu modificador de Constituição. Você ainda pode usar um escudo.",
      mechanicalEffects: [
        "CA = 10 + Modificador de Destreza + Modificador de Constituição.",
        "Compatível com o uso de Escudo (+2 CA)."
      ],
      complexity: "simple"
    }
  ],
  Bardo: [
    {
      id: "bard-spellcasting",
      name: "Conjuração Bárdica",
      level: 1,
      shortDescription: "Você canaliza a magia através da música e arte, usando Carisma como atributo de conjuração.",
      fullDescription: "Você aprendeu a desvendar a magia oculta na música, nas palavras e nas artes. Você conhece truques e magias de nível 1 da lista de Bardo.",
      mechanicalEffects: [
        "Atributo de conjuração: Carisma (CD = 8 + bônus de proficiência + mod. de Carisma).",
        "Conhece 2 truques e 4 magias de 1º nível no Nível 1."
      ],
      complexity: "medium"
    },
    {
      id: "bard-inspiration",
      name: "Inspiração Bárdica (d6)",
      level: 1,
      shortDescription: "Conceda um dado d6 para um aliado adicionar a uma jogada de ataque, teste ou resistência.",
      fullDescription: "Você inspira os outros através de palavras motivadoras ou música. Com uma ação bônus no seu turno, escolha uma criatura que possa ouvi-lo a até 18 metros. Ela recebe um dado de Inspiração Bárdica (1d6) que pode usar em 10 minutos.",
      mechanicalEffects: [
        "Ação bônus, alcance 18 metros.",
        "O aliado pode rolar 1d6 e somar ao resultado de um teste de atributo, ataque ou teste de resistência.",
        "Usos por descanso longo = Modificador de Carisma (mínimo 1)."
      ],
      complexity: "medium"
    }
  ],
  Clérigo: [
    {
      id: "cleric-spellcasting",
      name: "Conjuração Divina",
      level: 1,
      shortDescription: "Canalize milagres divinos concedidos por sua divindade usando Sabedoria.",
      fullDescription: "Como um conduíte do poder divino, você pode conjurar magias clericais preparando-as diariamente após um descanso longo.",
      mechanicalEffects: [
        "Atributo de conjuração: Sabedoria (CD = 8 + bônus de proficiência + mod. de Sabedoria).",
        "Pode preparar um número de magias igual ao Mod. de Sabedoria + nível de Clérigo."
      ],
      complexity: "medium"
    },
    {
      id: "cleric-divine-domain",
      name: "Domínio Divino (Nível 1)",
      level: 1,
      shortDescription: "Sua consagração a um panteão concede magias de domínio adicionais e habilidades únicas.",
      fullDescription: "Escolha um domínio divino relacionado à sua divindade (por exemplo, Vida, Luz, Guerra ou Enganação). Seu domínio concede magias que estão sempre preparadas e características especiais de 1º nível.",
      mechanicalEffects: [
        "Magias de Domínio não contam no limite de magias preparadas diariamente.",
        "Concede proficiências extras ou bênçãos divinas exclusivas do domínio."
      ],
      complexity: "medium"
    }
  ],
  Druida: [
    {
      id: "druid-druidic",
      name: "Druidico",
      level: 1,
      shortDescription: "Você conhece o idioma secreto dos druidas e consegue decifrar mensagens ocultas na natureza.",
      fullDescription: "Você conhece o Druidico, o idioma secreto dos druidas. Você pode falar e deixar mensagens secretas que apenas outros druidas ou quem passar em Investigação CD 15 consegue perceber.",
      mechanicalEffects: [
        "Idioma secreto adicional.",
        "Permite deixar e ler marcas ocultas em ambientes naturais."
      ],
      complexity: "simple"
    },
    {
      id: "druid-spellcasting",
      name: "Conjuração Primal",
      level: 1,
      shortDescription: "Sua essência ligada às forças da natureza permite conjurar magias divinas com Sabedoria.",
      fullDescription: "Você conjura magias extraindo o poder da própria essência natural do mundo.",
      mechanicalEffects: [
        "Atributo de conjuração: Sabedoria.",
        "Prepara magias diariamente após um descanso longo."
      ],
      complexity: "medium"
    }
  ],
  Guerreiro: [
    {
      id: "fighter-fighting-style",
      name: "Estilo de Luta",
      level: 1,
      shortDescription: "Especialização marcial (Defesa +1 CA, Duelo +2 dano, Arquearia +2 ataque ou Combate com Armas Grandes).",
      fullDescription: "Você adota uma especialidade particular no combate que confere bônus mecânico constante às suas armas ou postura defensiva.",
      mechanicalEffects: [
        "Arquearia: +2 nas jogadas de ataque com armas à distância.",
        "Defesa: +1 na CA ao usar armadura.",
        "Duelo: +2 nas jogadas de dano com arma em uma mão.",
        "Combate com Armas Grandes: Rerrolar 1 e 2 no dano de armas de duas mãos."
      ],
      complexity: "medium"
    },
    {
      id: "fighter-second-wind",
      name: "Segundo Fôlego",
      level: 1,
      shortDescription: "Ação bônus para recuperar 1d10 + nível de Guerreiro em pontos de vida.",
      fullDescription: "Você possui um poço limitado de vigor que pode recorrer para se proteger do perigo. No seu turno, você pode usar uma ação bônus para recuperar PV.",
      mechanicalEffects: [
        "Ação bônus no seu turno.",
        "Cura = 1d10 + nível de Guerreiro.",
        "Recarrega após Descanso Curto ou Longo."
      ],
      example: "Em um combate crítico com 3 PV restantes, você ativa Segundo Fôlego como ação bônus, rola um 7 no d10 e soma +1 (nível 1), recuperando 8 PV instantaneamente.",
      complexity: "simple"
    }
  ],
  Monge: [
    {
      id: "monk-unarmored-defense",
      name: "Defesa sem Armadura (Monge)",
      level: 1,
      shortDescription: "Sem armadura ou escudo, sua CA é 10 + mod. de Destreza + mod. de Sabedoria.",
      fullDescription: "Sua percepção espiritual e agilidade marcial protegem você de ataques entrantes.",
      mechanicalEffects: [
        "CA = 10 + Modificador de Destreza + Modificador de Sabedoria.",
        "Não se aplica se estiver usando armadura ou escudo."
      ],
      complexity: "simple"
    },
    {
      id: "monk-martial-arts",
      name: "Artes Marciais (1d4)",
      level: 1,
      shortDescription: "Use Destreza para ataques desarmados/armas de monge e faça um ataque desarmado extra com ação bônus.",
      fullDescription: "Seu treinamento em artes marciais concede domínio dos estilos de combate desarmado ou com armas de monge.",
      mechanicalEffects: [
        "Pode usar Destreza em vez de Força para ataque e dano.",
        "Dano desarmado é 1d4 (aumenta com o nível).",
        "Ao atacar com a ação de Ataque no seu turno, pode fazer um ataque desarmado extra como Ação Bônus."
      ],
      complexity: "medium"
    }
  ],
  Paladino: [
    {
      id: "paladin-divine-sense",
      name: "Sentido Divino",
      level: 1,
      shortDescription: "Detecta a localização de celestiais, corruptores ou mortos-vivos a até 18 metros.",
      fullDescription: "A presença do mal forte registra em seus sentidos como um odor nocivo, enquanto o bem poderoso ressoa em sua alma. Com uma ação, você detecta criaturas sobrenaturais próximas.",
      mechanicalEffects: [
        "Alcance: 18 metros (60 pés) não bloqueados por cobertura total.",
        "Usos = 1 + Modificador de Carisma por Descanso Longo."
      ],
      complexity: "simple"
    },
    {
      id: "paladin-lay-on-hands",
      name: "Cura pelas Mãos",
      level: 1,
      shortDescription: "Reserva de cura divina igual a 5 x nível de Paladino para restaurar PV ou remover doenças/venenos.",
      fullDescription: "Seu toque abençoado pode curar ferimentos. Você possui uma reserva de poder de cura que se reabastece após um descanso longo.",
      mechanicalEffects: [
        "Reserva total = 5 x nível de Paladino (5 PV no Nível 1).",
        "Gastar 5 pontos da reserva cura uma doença ou neutraliza um veneno."
      ],
      complexity: "simple"
    }
  ],
  Patrulheiro: [
    {
      id: "ranger-favored-enemy",
      name: "Inimigo Favorito",
      level: 1,
      shortDescription: "Vantagem em testes de Sobrevivência para rastrear um tipo de inimigo e aprende seu idioma.",
      fullDescription: "Você estudou muito para caçar um tipo específico de criatura (ex: bestas, dragões, mortos-vivos ou humanoides).",
      mechanicalEffects: [
        "Vantagem em testes de Sabedoria (Sobrevivência) para rastrear o inimigo.",
        "Vantagem em testes de Inteligência para recordar informações sobre eles.",
        "Aprende um idioma falado pelo inimigo favorito."
      ],
      complexity: "simple"
    },
    {
      id: "ranger-natural-explorer",
      name: "Explorador Natural",
      level: 1,
      shortDescription: "Especialista na navegação e sobrevivência em um tipo de terreno natural (floresta, montanha, pântano, etc.).",
      fullDescription: "Você é particularmente familiar com um tipo de ambiente natural, não podendo se perder facilmente e viajando furtivamente em ritmo normal.",
      mechanicalEffects: [
        "O grupo não é retardado por terreno difícil natural na viagem.",
        "Forragear produz o dobro de comida e água no terreno favorito."
      ],
      complexity: "simple"
    }
  ],
  Ladino: [
    {
      id: "rogue-expertise",
      name: "Especialização",
      level: 1,
      shortDescription: "Dobra seu bônus de proficiência em duas perícias à sua escolha ou ferramentas de ladrão.",
      fullDescription: "Escolha duas de suas proficiências em perícias ou uma perícia e ferramentas de ladrão. Seu bônus de proficiência é dobrado para qualquer teste com elas.",
      mechanicalEffects: [
        "Bônus de proficiência dobrado (+4 no Nível 1 ao invés de +2) nas perícias escolhidas (ex: Furtividade, Percepção)."
      ],
      complexity: "simple"
    },
    {
      id: "rogue-sneak-attack",
      name: "Ataque Furtivo (1d6)",
      level: 1,
      shortDescription: "Causa 1d6 de dano extra 1x por turno quando tiver Vantagem no ataque ou aliado adjacente ao alvo.",
      fullDescription: "Você sabe como explorar a distração de um inimigo para atingir seus pontos vitais. Uma vez por turno, você pode causar dano extra a uma criatura que atingir com ataque usando arma com Acuidade ou à Distância.",
      mechanicalEffects: [
        "Dano extra = 1d6 no Nível 1 (aumenta a cada 2 níveis de Ladino).",
        "Requer Vantagem na jogada de ataque OU que outro inimigo do alvo esteja a 1,5m dele e você não tenha Desvantagem."
      ],
      example: "Se você atirar com um Arco Curto contra um goblin que está engajado em combate corpo a corpo com seu Guerreiro aliado, você rola o dano normal do arco + 1d6 de Ataque Furtivo.",
      complexity: "medium"
    },
    {
      id: "rogue-thieves-cant",
      name: "Gíria de Ladrão",
      level: 1,
      shortDescription: "Linguagem secreta em código falada pelo submundo do crime.",
      fullDescription: "Você aprendeu a Gíria de Ladrão, uma mistura de dialeto, jargão e código secreto que permite esconder mensagens em conversas aparentemente normais.",
      mechanicalEffects: [
        "Permite comunicação secreta com outros membros do submundo e leitura de sinais ocultos nas ruas."
      ],
      complexity: "simple"
    }
  ],
  Feiticeiro: [
    {
      id: "sorcerer-spellcasting",
      name: "Conjuração Inata",
      level: 1,
      shortDescription: "Você conjura magias arcanas através de magia inata no seu sangue, usando Carisma.",
      fullDescription: "Um evento mágico ou linhagem ancestral infundiu magia diretamente em sua alma. Você conhece 4 truques e 2 magias de 1º nível.",
      mechanicalEffects: [
        "Atributo de conjuração: Carisma (CD = 8 + bônus de proficiência + mod. de Carisma).",
        "Conhece 4 truques no Nível 1."
      ],
      complexity: "medium"
    },
    {
      id: "sorcerer-origin",
      name: "Origem de Feitiçaria (Nível 1)",
      level: 1,
      shortDescription: "Sua linhagem mágica (ex: Linhagem Dracônica ou Magia Selvagem) concede traços inatos únicos.",
      fullDescription: "Escolha a origem do seu poder arcano. Se escolher Linhagem Dracônica, você ganha +1 PV por nível e CA natural de 13 + Destreza.",
      mechanicalEffects: [
        "Linhagem Dracônica: +1 PV máximo por nível e CA = 13 + Destreza sem armadura.",
        "Magia Selvagem: Surtos de Magia Selvagem e Maré de Caos ao conjurar."
      ],
      complexity: "medium"
    }
  ],
  Bruxo: [
    {
      id: "warlock-pact-magic",
      name: "Magia de Pacto",
      level: 1,
      shortDescription: "Espaços de magia arcanos de alto impacto que se recarregam com um Descanso Curto.",
      fullDescription: "Sua pesquisa arcana e o pacto com um patrono concederam facilidade mágica. Seus espaços de magia são sempre do nível mais alto disponível e se recuperam em Descanso Curto.",
      mechanicalEffects: [
        "Atributo de conjuração: Carisma.",
        "Espaços de magia recuperam-se após Descanso Curto ou Longo."
      ],
      complexity: "medium"
    },
    {
      id: "warlock-patron",
      name: "Patrono Transcendental (Nível 1)",
      level: 1,
      shortDescription: "Sua entidade patrona (O Corruptor, A Arquifada ou O Grande Antigo) concede bênçãos exclusivas.",
      fullDescription: "Você forjou um pacto com um ser misterioso e poderoso que lhe concede características exclusivas no 1º nível.",
      mechanicalEffects: [
        "O Corruptor: Bênção do Sombrio concede PV temporários ao reduzir inimigos a 0 PV."
      ],
      complexity: "medium"
    }
  ],
  Mago: [
    {
      id: "wizard-spellcasting",
      name: "Grimório e Conjuração Arcana",
      level: 1,
      shortDescription: "Você conjura magias estudadas em seu Grimório usando Inteligência.",
      fullDescription: "Como um estudioso das artes arcanas, você possui um Grimório contendo magias que você registrou ao longo de seus estudos.",
      mechanicalEffects: [
        "Atributo de conjuração: Inteligência (CD = 8 + bônus de proficiência + mod. de Inteligência).",
        "Seu grimório começa com 6 magias de 1º nível; prepara diariamente Int + nível de Mago magias."
      ],
      complexity: "medium"
    },
    {
      id: "wizard-arcane-recovery",
      name: "Recuperação Arcana",
      level: 1,
      shortDescription: "Recupere espaços de magia gastos em um Descanso Curto (1x por dia).",
      fullDescription: "Você aprendeu a recuperar parte de sua energia mágica estudando seu grimório. Uma vez por dia, durante um descanso curto, você pode escolher espaços de magia gastos para recuperar.",
      mechanicalEffects: [
        "1x por dia em Descanso Curto.",
        "Recupera espaços de magia cuja soma de níveis seja igual ou inferior à metade do seu nível de Mago (arredondado para cima; no Nv. 1 = 1 espaço de 1º nível)."
      ],
      example: "Em um descanso curto após uma batalha, você abre seu grimório e recupera 1 espaço de magia de 1º nível gasto para lançar Mísseis Mágicos mais tarde.",
      complexity: "simple"
    }
  ]
};

/**
 * Retorna exclusivamente as características de nível 1 da classe informada.
 */
export function getClassFeatures(className: string): ClassFeatureItem[] {
  if (!className) return [];
  // Busca pela chave exata ou case-insensitive
  const exact = CLASS_LEVEL_1_FEATURES[className];
  if (exact) return exact;
  const foundKey = Object.keys(CLASS_LEVEL_1_FEATURES).find(
    k => k.toLowerCase() === className.toLowerCase()
  );
  return foundKey ? CLASS_LEVEL_1_FEATURES[foundKey] : [];
}

/**
 * Converte qualquer característica de classe ou subclasse para o formato RacialFeatureDetail do modal.
 */
export function getClassFeatureDetail(name: string, fallbackDesc?: string): RacialFeatureDetail {
  // Procura em CLASS_LEVEL_1_FEATURES
  for (const list of Object.values(CLASS_LEVEL_1_FEATURES)) {
    const feat = list.find(f => f.name.toLowerCase() === name.toLowerCase() || f.id === name);
    if (feat) {
      return {
        id: feat.id,
        name: feat.name,
        shortDescription: feat.shortDescription,
        fullDescription: feat.fullDescription,
        mechanicalEffects: feat.mechanicalEffects,
        example: feat.example,
        complexity: feat.complexity
      };
    }
  }

  return {
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name: name,
    shortDescription: fallbackDesc || "Característica ou especialização marcial/arcana da classe no CodexD20.",
    fullDescription: fallbackDesc ? `${fallbackDesc}\n\nEsta característica confere habilidades, manobras ou magias exclusivas para o seu personagem na 5ª Edição de Dungeons & Dragons.` : undefined,
    mechanicalEffects: [
      "Característica oficial de Classe / Subclasse (D&D 5E)."
    ],
    complexity: "medium"
  };
}
