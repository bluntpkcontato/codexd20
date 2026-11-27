import { normalizeString } from "../../utils/dndMath";

export interface ClassLore {
  introduction: string;
  identity: string;
  gameplayFantasy: string;
  characterIdeas: string[];
  playerQuestion: string;
}

export interface ClassPresentation {
  profile: string;
  summary: string;
  recommendedFor: string;
  armors?: string;
  weapons?: string;
  savingThrows?: string[];
}

export interface FightingStyleOption {
  id: string;
  name: string;
  description: string;
}

export const FIGHTING_STYLES: FightingStyleOption[] = [
  { id: "archery", name: "Arqueria", description: "+2 de bônus nas jogadas de ataque com armas à distância." },
  { id: "defense", name: "Defesa", description: "+1 de bônus na Classe de Armadura (CA) enquanto estiver usando armadura." },
  { id: "dueling", name: "Duelismo", description: "+2 de bônus no dano ao empunhar uma arma de ataque em uma mão e nenhuma outra arma." },
  { id: "great_weapon", name: "Combate com Armas Grandes", description: "Ao rolar 1 ou 2 no dano com arma de duas mãos, você pode rolar novamente aquele dado." },
  { id: "protection", name: "Proteção", description: "Quando um inimigo atacar um aliado a até 1,5m, use sua reação com o escudo para impor desvantagem no ataque." },
  { id: "two_weapon", name: "Combate com Duas Armas", description: "Ao combater com duas armas, adicione seu modificador de atributo ao dano do segundo ataque." },
];

const ENRICHED_CLASSES_LORE: Record<string, ClassLore> = {
  barbaro: {
    introduction: "“Há uma força dentro de mim que as muralhas, as correntes e o medo jamais conseguiram conter.”",
    identity: "Bárbaros são combatentes movidos por instinto, resistência e intensidade. Alguns foram criados em povos distantes das grandes cidades; outros descobriram sua fúria em guerras, arenas ou momentos de perda.",
    gameplayFantasy: "Como Bárbaro, você ocupa a linha de frente, suporta golpes severos e transforma a Fúria em força ofensiva. Suas decisões costumam girar em torno de posicionamento, proteção dos aliados e escolha do momento certo para liberar seu poder.",
    characterIdeas: [
      "Um guardião tribal que carrega o último símbolo de uma comunidade destruída.",
      "Uma antiga gladiadora que luta para conquistar uma vida que pertença somente a ela.",
      "Um andarilho cujo temperamento feroz contrasta com uma inesperada delicadeza fora de combate."
    ],
    playerQuestion: "O que desperta sua fúria, e o que ainda consegue acalmá-la?"
  },
  bardo: {
    introduction: "“Toda história muda quem a escuta. A história certa, contada na hora certa, pode mudar um reino.”",
    identity: "Bardos transformam arte, memória e presença em poder. Podem ser músicos itinerantes, diplomatas, cronistas, atores, espiões ou estudiosos de tradições orais esquecidas.",
    gameplayFantasy: "Como Bardo, você alterna entre apoiar aliados, controlar inimigos, resolver situações sociais e improvisar soluções. Sua versatilidade permite ocupar o espaço de que o grupo mais precisa a cada cena.",
    characterIdeas: [
      "Uma cronista que registra feitos heroicos, mas esconde o próprio passado.",
      "Um artista de corte exilado após transformar um segredo real em canção.",
      "Uma contadora de histórias que procura o verso perdido de uma composição capaz de alterar memórias."
    ],
    playerQuestion: "Qual história você conta com frequência, e qual parte dela nunca revela?"
  },
  clerigo: {
    introduction: "“Minha fé não elimina a dúvida; ela me dá força para continuar mesmo quando a resposta não vem.”",
    identity: "Clérigos são agentes de uma divindade, filosofia sagrada ou força cósmica. Sua devoção pode nascer de tradição, revelação, obrigação, gratidão ou de uma relação difícil com aquilo que veneram.",
    gameplayFantasy: "Como Clérigo, você combina proteção, cura e magia ofensiva. A escolha do Domínio Divino define sua identidade mecânica e narrativa desde o primeiro nível, influenciando armamentos, poderes e deveres.",
    characterIdeas: [
      "Uma sacerdotisa enviada para investigar por que suas preces começaram a receber respostas contraditórias.",
      "Um curandeiro de campanha que perdeu a fé na instituição, mas não na divindade.",
      "Um guardião de relíquias obrigado a abandonar o templo quando uma delas despertou."
    ],
    playerQuestion: "Que sinal fez você acreditar que sua divindade ou ideal realmente o havia escolhido?"
  },
  druida: {
    introduction: "“A floresta não é silenciosa. Ela apenas fala numa língua que as cidades esqueceram.”",
    identity: "Druidas preservam o equilíbrio entre civilização, natureza e forças primordiais. Nem todos vivem isolados: alguns protegem plantações, rios urbanos, rotas migratórias ou comunidades ameaçadas por mudanças antinaturais.",
    gameplayFantasy: "Como Druida, você usa magia versátil para controlar terreno, curar e explorar. A Forma Selvagem surge no segundo nível, portanto sua jornada inicial enfatiza conhecimento natural, preparação de magias e vínculo com o mundo vivo.",
    characterIdeas: [
      "Um protetor de pântanos que acompanha uma criatura migratória vista como presságio.",
      "Uma botânica urbana que descobriu uma raiz impossível crescendo sob a capital.",
      "Um emissário de um círculo druídico encarregado de decidir se uma nova cidade deve sobreviver."
    ],
    playerQuestion: "Que lugar natural você considera sagrado, e o que faria para protegê-lo?"
  },
  guerreiro: {
    introduction: "“O aço em minhas mãos não é apenas uma arma; é a extensão da minha vontade e o selo do meu destino.”",
    identity: "Mestres de armas e veteranos de combate, guerreiros combinam técnica perfeita com disciplina tática. Podem ser cavaleiros honrados, mercenários calejados ou defensores de fronteiras.",
    gameplayFantasy: "Como Guerreiro, você costuma ter presença constante no combate físico e ampla liberdade para escolher suas armas, armaduras e estilos marciais.",
    characterIdeas: [
      "Um soldado veterano que busca novas causas após o fim de uma campanha militar.",
      "Um duelista viajante determinado a testar suas habilidades contra campeões de todas as terras.",
      "Um protetor juramentado cuja missão atual exige cruzar reinos desconhecidos."
    ],
    playerQuestion: "Qual batalha ou desafio do passado definiu sua postura diante do combate?"
  },
  monge: {
    introduction: "“Disciplina não é ausência de emoção; é escolher qual emoção terá poder sobre o próximo movimento.”",
    identity: "Monges treinam corpo e mente até que movimento, intenção e percepção se tornem inseparáveis. Mosteiros são uma origem comum, mas também existem escolas itinerantes, tradições familiares e mestres solitários.",
    gameplayFantasy: "Como Monge, você luta sem depender de armaduras, combina mobilidade com ataques precisos e usa Destreza ou Força conforme seu estilo. No segundo nível, o Ki amplia suas opções táticas.",
    characterIdeas: [
      "Uma discípula enviada para recuperar uma técnica roubada de sua escola.",
      "Um lutador de rua que desenvolveu disciplina própria observando animais e adversários.",
      "Um antigo monge que abandonou o mosteiro após descobrir a verdadeira origem de seus ensinamentos."
    ],
    playerQuestion: "Qual princípio de sua disciplina é mais difícil de seguir quando ninguém está observando?"
  },
  paladino: {
    introduction: "“Meu poder não vem da certeza de que vencerei, mas da decisão de permanecer quando seria mais fácil recuar.”",
    identity: "Paladinos extraem poder da convicção e dos juramentos que orientam suas ações. Podem servir a deuses, ordens ou ideais pessoais, mas sua força nasce do compromisso sustentado por escolhas concretas.",
    gameplayFantasy: "Como Paladino, você começa como combatente resistente, com Sentido Divino e Cura pelas Mãos. A conjuração surge no segundo nível e o Juramento Sagrado é formalizado no terceiro, fazendo da progressão parte importante de sua história.",
    characterIdeas: [
      "Uma cavaleira que jurou proteger a família de um antigo inimigo.",
      "Um peregrino que ainda busca as palavras exatas do juramento que deseja assumir.",
      "Um ex-agente de uma ordem severa tentando descobrir se justiça e obediência são realmente a mesma coisa."
    ],
    playerQuestion: "Que promessa você se recusa a quebrar, mesmo que mantê-la custe tudo?"
  },
  patrulheiro: {
    introduction: "“Fronteiras não são linhas em mapas. São lugares onde alguém precisa perceber o perigo antes que ele chegue.”",
    identity: "Patrulheiros são caçadores, guias e defensores especializados em sobreviver longe de rotas seguras. Seu conhecimento nasce da experiência: rastros, clima, terreno e comportamento de criaturas são parte de sua linguagem.",
    gameplayFantasy: "Como Patrulheiro, você combina perícias de exploração com combate marcial preciso. A conjuração começa no segundo nível; no primeiro, Inimigo Favorito e Explorador Natural estabelecem sua especialização e vínculo com o mundo.",
    characterIdeas: [
      "Uma batedora que encontrou pegadas de uma criatura considerada extinta.",
      "Um guia de caravanas assombrado pela única expedição que não conseguiu salvar.",
      "Um caçador que passou a proteger a mesma espécie que antes perseguia."
    ],
    playerQuestion: "Qual ameaça você aprendeu a reconhecer antes de qualquer outra pessoa?"
  },
  mago: {
    introduction: "“O universo é regido por fórmulas e mistérios. Eu sou aquele que decifra as equações da realidade.”",
    identity: "Estudiosos dedicados às artes arcanas, magos aprendem a manipular as energias mágicas por meio de estudo rigoroso, anotações meticulosas e experimentos persistentes. Seus grimórios guardam o poder de alterar o tempo, o espaço e a matéria.",
    gameplayFantasy: "Como Mago, você inicia sua jornada com uma gama versátil de truques e magias prontas, focando no planejamento e na utilidade estratégica dentro e fora dos combates.",
    characterIdeas: [
      "Um escriba de biblioteca que descobriu uma fórmula antiga nas margens de um tomo arquivado.",
      "Um aprendiz errante determinado a provar que a teoria arcana pode ser aplicada no mundo real.",
      "Um colecionador de pergaminhos que viaja em busca de segredos perdidos de dinastias passadas."
    ],
    playerQuestion: "Qual foi a primeira magia ou efeito arcano que você conseguiu conjurar, e o que sentiu nesse momento?"
  },
  ladino: {
    introduction: "“A melhor fechadura é aquela que ninguém sabe que foi aberta. O melhor golpe é aquele que ninguém vê chegando.”",
    identity: "Especialistas em passar despercebidos, ladinos dependem de sua agilidade, inteligência e astúcia para superar obstáculos. Sejam espiões leais ou caçadores de tesouros em ruínas, eles dominam a arte de encontrar fraquezas.",
    gameplayFantasy: "Como Ladino, você se destaca em ataques furtivos de alta precisão, infiltrações discretas e no uso de uma ampla variedade de ferramentas e perícias técnicas.",
    characterIdeas: [
      "Um batedor militar especializado em reconhecimento de terreno hostil e armadilhas.",
      "Um chaveiro autônomo que decidiu testar suas habilidades em fechaduras mais desafiadoras.",
      "Um investigador de rua focado em resolver mistérios que a guarda local prefere ignorar."
    ],
    playerQuestion: "Quem ou o que motivou você a dominar a arte de agir sob as sombras e evitar confrontos diretos?"
  },
  feiticeiro: {
    introduction: "“Outros estudam a magia ou imploram por ela. Em mim, ela respira.”",
    identity: "Feiticeiros carregam magia inata, herdada de uma linhagem, despertada por um evento extraordinário ou provocada por contato com forças sobrenaturais. Poder e identidade raramente podem ser separados.",
    gameplayFantasy: "Como Feiticeiro, você conhece menos magias que um Mago, mas conjura de forma espontânea e intensamente pessoal. Sua Origem de Feitiçaria é escolhida no primeiro nível; a Metamagia chega no terceiro.",
    characterIdeas: [
      "Uma herdeira dracônica cuja família tentou esconder os sinais de sua linhagem.",
      "Um sobrevivente de uma tempestade arcana que agora altera a realidade sem compreender como.",
      "Um jovem prodígio perseguido por uma ordem que considera seu nascimento uma profecia."
    ],
    playerQuestion: "Quando sua magia se manifestou pela primeira vez, quem passou a enxergar você de maneira diferente?"
  },
  bruxo: {
    introduction: "“Todo poder tem um preço. O perigo começa quando ninguém explica em que moeda a dívida será cobrada.”",
    identity: "Bruxos obtêm conhecimento e poder por meio de um pacto com uma entidade extraordinária. A relação pode ser de serviço, barganha, estudo, engano ou até resistência contra o próprio patrono.",
    gameplayFantasy: "Como Bruxo, você escolhe o Patrono no primeiro nível e usa espaços de Magia de Pacto que retornam após descansos curtos. Suas futuras Invocações tornam a classe altamente personalizável.",
    characterIdeas: [
      "Um pesquisador que acreditava conversar com um espírito menor e descobriu tarde demais o que realmente respondeu.",
      "Uma emissária feérica obrigada a cumprir tarefas cujos significados nunca são explicados.",
      "Um caçador de cultistas que aceitou poder de uma entidade para derrotar os próprios seguidores dela."
    ],
    playerQuestion: "O que seu patrono ofereceu que você não conseguiu recusar?"
  },
  artifice: {
    introduction: "“A magia não é um dom místico intocável; é uma engrenagem esperando pelas ferramentas certas.”",
    identity: "Artífices são mestres da invenção arcana que canalizam feitiços através de engenhocas, elixires, armaduras rúnicas e ferramentas de artesão. Para eles, toda relíquia ou mecanismo pode ser aprimorado com infusões precisas.",
    gameplayFantasy: "Como Artífice, você combina conjuração preparada baseada em Inteligência desde o primeiro nível com suporte tático, armaduras médias, escudos e Infusões Mágicas versáteis que fortalecem o equipamento de todo o grupo.",
    characterIdeas: [
      "Uma relojoeira exilada que guarda o núcleo energético de um autômato senciente.",
      "Um ferreiro de campanha que aprendeu a gravar sigilos arcanos em escudos quebrados.",
      "Uma alquimista itinerante em busca de reagentes raros nas profundezas de masmorras antigas."
    ],
    playerQuestion: "Qual invenção inacabada você carrega consigo, e o que acontecerá quando ela finalmente funcionar?"
  }
};

const CLASSES_PRESENTATION: Record<string, ClassPresentation> = {
  barbaro: {
    profile: "Marcial",
    summary: "Combatedor furioso que canaliza sua raiva selvagem em pura resiliência e poder físico.",
    recommendedFor: "jogadores que buscam combate corpo a corpo agressivo, alta durabilidade e dano bruto devastador.",
    armors: "Armaduras Leves, Médias e Escudos",
    weapons: "Armas Simples e Marciais",
    savingThrows: ["FOR", "CON"]
  },
  bardo: {
    profile: "Suporte / Conjurador",
    summary: "Artista e manipulador que inspira aliados e confunde inimigos através de magia e carisma.",
    recommendedFor: "jogadores que querem versatilidade, habilidades sociais fortes, suporte e controle de grupo criativo.",
    armors: "Armaduras Leves",
    weapons: "Armas Simples, Bestas Leves, Espadas Curtas, Rapieiras, Espadas Longas",
    savingThrows: ["DES", "CAR"]
  },
  clerigo: {
    profile: "Conjurador / Suporte",
    summary: "Agente divino que traz cura, proteção e a ira de seu deus para a linha de frente.",
    recommendedFor: "jogadores que valorizam suporte de alta qualidade, magias de cura, buffs e resiliência em combate.",
    armors: "Armaduras Leves, Médias e Escudos",
    weapons: "Armas Simples",
    savingThrows: ["SAB", "CAR"]
  },
  druida: {
    profile: "Conjurador / Híbrido",
    summary: "Guardião da natureza que assume formas de feras e controla as forças naturais.",
    recommendedFor: "jogadores que querem utilidade com metamorfose, magias de controle de área e cura integrada.",
    armors: "Armaduras Leves, Médias e Escudos (não metálicos)",
    weapons: "Porretes, Adagas, Dardos, Javelins, Maças, Bordões, Cimitarras, Foices, Slings, Lanças",
    savingThrows: ["INT", "SAB"]
  },
  guerreiro: {
    profile: "Marcial",
    summary: "Especialista em armas e combate. Resistente, direto e adaptável.",
    recommendedFor: "jogadores que querem participar ativamente do combate e dominar diferentes estilos marciais.",
    armors: "Todas as Armaduras (Leves, Médias, Pesadas) e Escudos",
    weapons: "Armas Simples e Marciais",
    savingThrows: ["FOR", "CON"]
  },
  monge: {
    profile: "Marcial / Mobilidade",
    summary: "Lutador ágil que usa seu próprio corpo e sua energia interna (Ki) para desferir golpes rápidos.",
    recommendedFor: "jogadores que priorizam mobilidade extrema, múltiplos ataques por turno e controle tático corpo a corpo.",
    armors: "Nenhuma",
    weapons: "Armas Simples, Espadas Curtas",
    savingThrows: ["FOR", "DES"]
  },
  paladino: {
    profile: "Marcial / Conjurador",
    summary: "Guerreiro sagrado unido por um juramento inquebrável, mestre em proteção e golpes devastadores.",
    recommendedFor: "jogadores que buscam uma mistura equilibrada de combate físico pesado, buffs defensivos e alto dano concentrado.",
    armors: "Todas as Armaduras (Leves, Médias, Pesadas) e Escudos",
    weapons: "Armas Simples e Marciais",
    savingThrows: ["SAB", "CAR"]
  },
  patrulheiro: {
    profile: "Marcial / Conjurador",
    summary: "Caçador furtivo e guia de fronteira, mestre em rastreamento e combate à distância.",
    recommendedFor: "jogadores que gostam de exploração, ataques com arco ou duas armas e magias utilitárias da natureza.",
    armors: "Armaduras Leves, Médias e Escudos",
    weapons: "Armas Simples e Marciais",
    savingThrows: ["FOR", "DES"]
  },
  ladino: {
    profile: "Especialista",
    summary: "Mestre da infiltração, furtividade e precisão cirúrgica.",
    recommendedFor: "jogadores que gostam de táticas de flanqueamento, perícias utilitárias e ataques surpresa devastadores.",
    armors: "Armaduras Leves",
    weapons: "Armas Simples, Bestas Leves, Espadas Curtas, Rapieiras, Espadas Longas",
    savingThrows: ["DES", "INT"]
  },
  feiticeiro: {
    profile: "Conjurador",
    summary: "Conjurador inato cuja magia ferve em seu sangue, capaz de alterar suas magias com a Metamagia.",
    recommendedFor: "jogadores que querem flexibilidade mágica instantânea, alto dano elemental e personalização de conjuração.",
    armors: "Nenhuma",
    weapons: "Adagas, Dardos, Slings, Bordões, Bestas Leves",
    savingThrows: ["CON", "CAR"]
  },
  bruxo: {
    profile: "Conjurador",
    summary: "Buscador de mistérios que barganhou poder com uma entidade poderosa, mestre de truques repetitivos e invocações arcanas.",
    recommendedFor: "jogadores que buscam personalização única, magias poderosas que recarregam rápido e rajadas arcanas constantes.",
    armors: "Armaduras Leves",
    weapons: "Armas Simples",
    savingThrows: ["SAB", "CAR"]
  },
  mago: {
    profile: "Conjurador",
    summary: "Estudioso dos segredos do multiverso. Altamente versátil e mestre do controle arcano.",
    recommendedFor: "jogadores que preferem planejamento tático, magias complexas e soluções intelectuais.",
    armors: "Nenhuma",
    weapons: "Adagas, Dardos, Slings, Bordões, Bestas Leves",
    savingThrows: ["INT", "SAB"]
  },
  artifice: {
    profile: "Especialista / Conjurador",
    summary: "Inventor arcano que infunde magia em armas, armaduras e dispositivos engenhosos.",
    recommendedFor: "jogadores que gostam de customizar equipamentos, apoiar o grupo com utilidade tática e combinar defesa sólida com magia inteligente.",
    armors: "Armaduras Leves, Médias e Escudos",
    weapons: "Armas Simples, Bestas de Mão, Bestas Pesadas",
    savingThrows: ["CON", "INT"]
  }
};

export function getClassLore(className: string): ClassLore | null {
  const norm = normalizeString(className);
  return ENRICHED_CLASSES_LORE[norm] || null;
}

export function getClassPresentation(className: string): ClassPresentation | null {
  const norm = normalizeString(className);
  return CLASSES_PRESENTATION[norm] || null;
}
