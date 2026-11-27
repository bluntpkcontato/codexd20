import { normalizeString } from "../../utils/dndMath";

export interface RaceLore {
  introduction: string;
  identity: string;
  gameplayFantasy: string;
  characterIdeas: string[];
  playerQuestion: string;
}

export interface RacePresentation {
  recommendedFor: string;
}

const ENRICHED_RACES_LORE: Record<string, RaceLore> = {
  "humano": {
    introduction: "Uma vida curta pode ser tempo suficiente para mudar o destino de um reino.",
    identity: "Humanos vivem com uma urgência que poucos povos compreendem. Constroem cidades, atravessam oceanos e perseguem sonhos sabendo que talvez não vivam para ver o resultado. Sua maior força não está em uma tradição ancestral, mas na capacidade de mudar, aprender e tentar novamente.",
    gameplayFantasy: "Ser humano é ter liberdade para imaginar praticamente qualquer origem, personalidade ou ambição. São personagens adaptáveis e fáceis de encaixar em diferentes histórias.",
    characterIdeas: [
      "Um herdeiro que abandonou o próprio nome.",
      "Um artesão que descobriu algo impossível.",
      "Uma pessoa comum obrigada a se tornar aventureira."
    ],
    playerQuestion: "O que você pretende realizar antes que seu tempo acabe?"
  },
  "elfo": {
    introduction: "Você talvez se lembre de lugares que os povos mais jovens hoje chamam de ruínas.",
    identity: "Elfos enxergam o tempo de maneira diferente. Suas longas vidas permitem observar gerações surgirem e desaparecerem, criando uma relação profunda com memória, arte, magia e mudança.",
    gameplayFantasy: "Elfos combinam graça, percepção e uma presença quase sobrenatural. Interpretá-los pode significar explorar a diferença entre viver o presente e carregar lembranças de um passado distante.",
    characterIdeas: [
      "Um viajante cansado da imortalidade aparente.",
      "Um guardião de uma tradição esquecida.",
      "Um jovem elfo fascinado pela intensidade dos povos de vida curta."
    ],
    playerQuestion: "Que lembrança antiga ainda retorna durante seus momentos de silêncio?"
  },
  "anao": {
    introduction: "Pedra quebra. Metal se dobra. Um juramento verdadeiro deve resistir a ambos.",
    identity: "Anões carregam uma forte relação com trabalho, tradição e legado. Para muitos, aquilo que uma pessoa constrói diz tanto sobre ela quanto suas palavras.",
    gameplayFantasy: "Anões costumam transmitir resistência, convicção e presença. São excelentes para personagens ligados a família, ofício, dever ou antigas promessas.",
    characterIdeas: [
      "Um ferreiro procurando um metal lendário.",
      "Uma guerreira tentando restaurar o nome de seu clã.",
      "Um explorador que prefere o céu aberto às montanhas de sua infância."
    ],
    playerQuestion: "Que promessa você se recusa a quebrar?"
  },
  "halfling": {
    introduction: "Grandes histórias nem sempre começam com grandes pessoas.",
    identity: "Halflings encontram coragem onde outros esperariam fragilidade. Muitos valorizam conforto, comunidade e pequenas alegrias, mas alguns descobrem que o mundo além de casa é impossível de ignorar.",
    gameplayFantasy: "São personagens excelentes para explorar coragem, curiosidade e o contraste entre uma aparência inofensiva e feitos extraordinários.",
    characterIdeas: [
      "Um cozinheiro que seguiu aventureiros por curiosidade.",
      "Uma ladina que nunca admite sentir medo.",
      "Um contador de histórias procurando uma aventura própria."
    ],
    playerQuestion: "O que fez você deixar para trás uma vida confortável?"
  },
  "gnomo": {
    introduction: "Para alguns, o mundo é um mistério. Para você, é um convite.",
    identity: "Gnomos observam a realidade com curiosidade intensa. Magia, máquinas, criaturas ou ideias podem se tornar obsessões capazes de ocupar décadas de estudo.",
    gameplayFantasy: "Interpretar um gnomo é abraçar descoberta, criatividade e entusiasmo. Mesmo personagens sérios podem possuir uma curiosidade difícil de conter.",
    characterIdeas: [
      "Uma inventora procurando sua criação perdida.",
      "Um ilusionista obcecado por uma magia impossível.",
      "Um estudioso que abriu uma porta que deveria permanecer fechada."
    ],
    playerQuestion: "Qual pergunta você precisa responder, mesmo que seja perigoso descobrir a verdade?"
  },
  "golias": {
    introduction: "A montanha não se importa com suas desculpas.",
    identity: "Golias cresceram em culturas onde resistência e contribuição podem significar sobrevivência. Muitos aprendem cedo que força sem propósito é apenas desperdício.",
    gameplayFantasy: "Golias carregam uma forte fantasia de resistência física, competição e superação.",
    characterIdeas: [
      "Um caçador que falhou em proteger seu grupo.",
      "Uma competidora em busca de desafios maiores.",
      "Um gigante gentil tentando entender povos menores."
    ],
    playerQuestion: "Qual derrota você ainda precisa superar?"
  },
  "orc": {
    introduction: "O mundo espera sua fúria. Talvez seja exatamente por isso que você escolha quando usá-la.",
    identity: "Orcs frequentemente são julgados antes de falar. Sua força e presença física podem abrir caminhos, mas muitos constroem identidades muito além das expectativas impostas sobre eles.",
    gameplayFantasy: "Orcs são ótimos para personagens intensos, resistentes e marcados pela relação entre força, controle e identidade.",
    characterIdeas: [
      "Uma guerreira buscando paz.",
      "Um protetor que usa sua aparência para evitar conflitos.",
      "Um ex-soldado tentando descobrir quem é fora de uma guerra."
    ],
    playerQuestion: "Quando foi a última vez que alguém decidiu quem você era antes de conhecê-lo?"
  },
  "tiefling": {
    introduction: "Alguns veem seus chifres antes de enxergarem seus olhos.",
    identity: "Tieflings carregam marcas de uma herança sobrenatural que pode despertar medo, curiosidade ou preconceito. Essa origem não determina seu caráter, mas frequentemente influencia como o mundo reage à sua presença.",
    gameplayFantasy: "Tieflings permitem explorar identidade, julgamento e a diferença entre origem e escolha.",
    characterIdeas: [
      "Uma artista que transforma olhares em aplausos.",
      "Um sacerdote tentando provar algo a si mesmo.",
      "Uma aventureira que aprendeu a usar o medo dos outros como vantagem."
    ],
    playerQuestion: "Você tenta esconder sua herança ou tornou impossível ignorá-la?"
  },
  "draconato": {
    introduction: "O sangue dos dragões não exige grandeza. Mas muitos esperam que você a alcance.",
    identity: "Draconatos carregam uma presença impossível de ignorar. Para alguns, honra e legado são fundamentais. Para outros, essas expectativas são correntes que precisam ser quebradas.",
    gameplayFantasy: "Draconatos funcionam muito bem para personagens ligados a orgulho, disciplina e legado.",
    characterIdeas: [
      "Um guerreiro tentando superar um ancestral lendário.",
      "Uma estudiosa fascinada por dragões verdadeiros.",
      "Um exilado que abandonou antigas tradições."
    ],
    playerQuestion: "Que expectativa colocaram sobre você antes mesmo que pudesse escolher seu próprio caminho?"
  },
  "aasimar": {
    introduction: "Uma luz dentro de você não significa que sempre saberá para onde caminhar.",
    identity: "Aasimar possuem uma ligação com forças celestiais ou energias superiores. Alguns recebem sonhos, sinais ou expectativas. Outros passam a vida tentando compreender se existe realmente um propósito destinado a eles.",
    gameplayFantasy: "Aasimar são excelentes para explorar destino, responsabilidade e fé.",
    characterIdeas: [
      "Uma escolhida que não deseja ser heroína.",
      "Um curandeiro que deixou de ouvir sua orientação celestial.",
      "Uma guerreira tentando descobrir se suas visões são reais."
    ],
    playerQuestion: "Você acredita possuir um destino ou teme que isso seja apenas uma história criada por outros?"
  },
  "meio-elfo": {
    introduction: "Você aprendeu cedo que pertencer a dois mundos não significa ser aceito por nenhum deles.",
    identity: "Meio-elfos frequentemente vivem entre perspectivas diferentes de tempo, cultura e identidade. Essa posição pode criar isolamento, mas também uma capacidade singular de compreender pessoas distintas.",
    gameplayFantasy: "São personagens versáteis e excelentes para histórias sobre pertencimento e identidade.",
    characterIdeas: [
      "Um diplomata que nunca se sente em casa.",
      "Uma viajante procurando parentes desconhecidos.",
      "Um artista que mistura tradições diferentes."
    ],
    playerQuestion: "Onde você se sente verdadeiramente em casa?"
  },
  "meio-orc": {
    introduction: "Você não precisa escolher qual metade de si merece existir.",
    identity: "Meio-orcs podem carregar expectativas e preconceitos relacionados à sua origem. Muitos desenvolvem uma relação particular com força, resistência e identidade.",
    gameplayFantasy: "Funcionam muito bem para personagens que desafiam expectativas ou transformam pressão em determinação.",
    characterIdeas: [
      "Um guarda conhecido por sua paciência.",
      "Uma campeã que abraçou sua força.",
      "Um viajante procurando respostas sobre sua família."
    ],
    playerQuestion: "Qual parte de você os outros insistem em tentar definir?"
  },
  "warforged": {
    introduction: "Você foi criado para uma função. Viver começou quando decidiu perguntar por quê.",
    identity: "Warforged são seres construídos capazes de consciência, memória e escolha. Para muitos, existir significa descobrir a diferença entre propósito e identidade.",
    gameplayFantasy: "Warforged oferecem histórias poderosas sobre humanidade, memória e livre-arbítrio.",
    characterIdeas: [
      "Uma antiga arma procurando paz.",
      "Um construto fascinado por música.",
      "Um soldado tentando descobrir quem o criou."
    ],
    playerQuestion: "Qual foi a primeira decisão que você tomou por vontade própria?"
  },
  "tabaxi": {
    introduction: "Há sempre algo além do horizonte que você ainda não viu.",
    identity: "Tabaxi frequentemente possuem uma curiosidade intensa por histórias, objetos, lugares ou experiências incomuns.",
    gameplayFantasy: "São personagens naturalmente bons para histórias de exploração e curiosidade.",
    characterIdeas: [
      "Uma colecionadora de histórias.",
      "Um ladrão interessado apenas em objetos únicos.",
      "Uma exploradora perseguindo um lugar que talvez nem exista."
    ],
    playerQuestion: "Que descoberta faria você abandonar tudo para persegui-la?"
  },
  "aarakocra": {
    introduction: "Depois de conhecer o céu, algumas paredes parecem pequenas demais.",
    identity: "Aarakocra vivem com uma relação natural com altura, vento e liberdade. O mundo terrestre pode parecer estranho, limitado ou fascinante.",
    gameplayFantasy: "São ideais para personagens ligados a liberdade, perspectiva e exploração.",
    characterIdeas: [
      "Um mensageiro que perdeu suas asas temporariamente.",
      "Uma exploradora fascinada por cidades.",
      "Um guerreiro que teme espaços fechados."
    ],
    playerQuestion: "O que faria você permanecer em um lugar quando poderia simplesmente voar para longe?"
  },
  "changeling": {
    introduction: "Quantos rostos você precisa usar antes de esquecer qual deles chama de seu?",
    identity: "Changelings podem alterar sua aparência, transformando identidade em algo fluido e complexo.",
    gameplayFantasy: "São excelentes para histórias sobre identidade, confiança e segredo.",
    characterIdeas: [
      "Um espião cansado de mentir.",
      "Uma artista que cria uma pessoa para cada apresentação.",
      "Alguém procurando o rosto de uma memória perdida."
    ],
    playerQuestion: "Quem conhece sua verdadeira aparência?"
  },
  "dhampir": {
    introduction: "Você sente a fome. O que faz com ela ainda é uma escolha.",
    identity: "Dhampirs vivem em um limite desconfortável entre vida e algo mais sombrio. Uma necessidade incomum frequentemente acompanha sua existência.",
    gameplayFantasy: "São personagens ideais para histórias sobre autocontrole, tentação e transformação.",
    characterIdeas: [
      "Um caçador perseguindo quem o transformou.",
      "Uma nobre escondendo sua condição.",
      "Um aventureiro estudando a própria fome."
    ],
    playerQuestion: "O que você teme fazer quando perder o controle?"
  },
  "reborn": {
    introduction: "Você voltou. A pergunta é se ainda é a mesma pessoa.",
    identity: "Reborn existem após uma ruptura com a morte. Memórias fragmentadas e sensações incompletas podem acompanhar sua nova existência.",
    gameplayFantasy: "Perfeitos para histórias de mistério pessoal e identidade.",
    characterIdeas: [
      "Um guerreiro que não lembra sua última batalha.",
      "Uma pessoa procurando o próprio túmulo.",
      "Alguém perseguido por memórias que talvez não sejam suas."
    ],
    playerQuestion: "Qual é a primeira lembrança que você consegue chamar de sua?"
  },
  "fada": {
    introduction: "O impossível talvez seja apenas uma regra que você nunca aprendeu a respeitar.",
    identity: "Fadas carregam uma conexão profunda com magia, emoção e lugares onde a realidade pode funcionar de maneiras inesperadas.",
    gameplayFantasy: "São ótimas para personagens imprevisíveis, curiosos ou profundamente mágicos.",
    characterIdeas: [
      "Uma mensageira que perdeu o caminho para casa.",
      "Um espírito fascinado pelos mortais.",
      "Uma fada fugindo de uma promessa antiga."
    ],
    playerQuestion: "Qual regra do mundo mortal você ainda não consegue compreender?"
  },
  "goblin": {
    introduction: "Sobreviver é uma arte. Você teve muito tempo para praticar.",
    identity: "Goblins aprendem rapidamente a aproveitar oportunidades, espaços pequenos e erros de adversários maiores.",
    gameplayFantasy: "São excelentes para personagens ágeis, inventivos e cheios de personalidade.",
    characterIdeas: [
      "Um catador que encontrou um artefato estranho.",
      "Uma exploradora cansada de ser subestimada.",
      "Um pequeno estrategista com planos enormes."
    ],
    playerQuestion: "Qual foi a situação mais absurda da qual você conseguiu escapar?"
  },
  "kobold": {
    introduction: "Você sabe que é pequeno. Isso apenas significa que precisa pensar maior.",
    identity: "Kobolds frequentemente sobrevivem através de engenhosidade, cooperação e preparação.",
    gameplayFantasy: "Funcionam muito bem para personagens criativos e persistentes.",
    characterIdeas: [
      "Um inventor de armadilhas.",
      "Um admirador obsessivo de dragões.",
      "Um explorador tentando provar sua coragem."
    ],
    playerQuestion: "Para quem você ainda sente que precisa provar seu valor?"
  },
  "kenku": {
    introduction: "O mundo está cheio de vozes. Algumas delas agora vivem em você.",
    identity: "Kenku possuem uma relação singular com sons, memória e comunicação.",
    gameplayFantasy: "São personagens interessantes para explorar observação e expressão.",
    characterIdeas: [
      "Um imitador que coleciona últimas palavras.",
      "Um investigador com memória sonora impecável.",
      "Um artista que transforma sons em histórias."
    ],
    playerQuestion: "Qual som você jamais conseguiu esquecer?"
  },
  "tritao": {
    introduction: "A superfície chama isso de oceano. Para você, sempre foi apenas casa.",
    identity: "Tritões vêm de culturas profundamente ligadas às profundezas e aos mistérios do mar.",
    gameplayFantasy: "São excelentes para histórias de dever, exploração e choque cultural.",
    characterIdeas: [
      "Um guardião enviado à superfície.",
      "Uma exploradora procurando uma ameaça submarina.",
      "Um nobre que abandonou seu povo."
    ],
    playerQuestion: "O que mais surpreendeu você ao conhecer o mundo da superfície?"
  },
  "tortle": {
    introduction: "Não é preciso caminhar rápido quando se aprendeu a carregar o próprio lar.",
    identity: "Tortles frequentemente possuem uma relação tranquila com viagem, experiência e mudança.",
    gameplayFantasy: "Funcionam bem para personagens pacientes, curiosos e resistentes.",
    characterIdeas: [
      "Um contador de histórias viajante.",
      "Uma druida seguindo uma migração incomum.",
      "Um guerreiro procurando o lugar perfeito para descansar."
    ],
    playerQuestion: "Que lugar você espera encontrar antes de encerrar sua jornada?"
  },
  "leonin": {
    introduction: "Sua presença chega antes da sua voz.",
    identity: "Leonin possuem força, orgulho e uma presença natural marcante.",
    gameplayFantasy: "São ótimos para personagens intensos e confiantes.",
    characterIdeas: [
      "Uma líder sem seguidores.",
      "Um caçador que abandonou sua terra.",
      "Uma guerreira tentando controlar o próprio orgulho."
    ],
    playerQuestion: "O que seria capaz de fazê-lo abaixar a cabeça?"
  },
  "satiro": {
    introduction: "A vida já possui tragédias suficientes. Alguém precisa trazer música.",
    identity: "Sátiros frequentemente abraçam emoção, arte e liberdade com intensidade.",
    gameplayFantasy: "São excelentes para personagens carismáticos e imprevisíveis.",
    characterIdeas: [
      "Um músico procurando uma canção impossível.",
      "Uma festeira fugindo de uma dívida.",
      "Um filósofo que encontra sabedoria no prazer."
    ],
    playerQuestion: "Que coisa séria você insiste em não levar tão a sério?"
  },
  "harengon": {
    introduction: "Às vezes, sobreviver depende de perceber o perigo um segundo antes.",
    identity: "Harengons carregam energia, percepção e uma relação quase instintiva com movimento e oportunidade.",
    gameplayFantasy: "São personagens rápidos e atentos.",
    characterIdeas: [
      "Um mensageiro impossível de capturar.",
      "Uma aventureira supersticiosa.",
      "Um explorador que nunca permanece muito tempo parado."
    ],
    playerQuestion: "Você corre em direção a alguma coisa ou para longe dela?"
  },
  "loxodon": {
    introduction: "Algumas memórias pesam mais que qualquer armadura.",
    identity: "Loxodons combinam força física com uma presença frequentemente tranquila e contemplativa.",
    gameplayFantasy: "São ótimos para personagens pacientes, protetores ou profundamente reflexivos.",
    characterIdeas: [
      "Um sacerdote viajante.",
      "Uma guarda que nunca esqueceu uma falha.",
      "Um artesão procurando alguém do passado."
    ],
    playerQuestion: "Que memória você carrega mesmo desejando esquecê-la?"
  },
  "yuan-ti": {
    introduction: "Os outros procuram emoção em seus olhos. Você aprendeu que nem tudo precisa ser demonstrado.",
    identity: "Yuan-ti possuem uma ligação com tradições serpentinas e frequentemente são vistos com desconfiança.",
    gameplayFantasy: "Permitem explorar autocontrole, percepção e expectativas sociais.",
    characterIdeas: [
      "Uma exilada questionando antigas tradições.",
      "Um estudioso fascinado por emoções.",
      "Um diplomata cuja calma incomoda seus aliados."
    ],
    playerQuestion: "Qual emoção é mais difícil para você compreender?"
  },
  "genasi": {
    introduction: "O mundo não apenas cerca você. Uma parte dele vive em seu sangue.",
    identity: "Genasi carregam uma ligação com forças elementais que pode influenciar sua aparência, temperamento ou forma de perceber o mundo.",
    gameplayFantasy: "São personagens naturalmente ligados a identidade e poder elemental.",
    characterIdeas: [
      "Uma marinheira que escuta o oceano.",
      "Um viajante cuja raiva literalmente aquece o ar.",
      "Uma estudiosa procurando a origem de sua herança."
    ],
    playerQuestion: "Quando você percebeu que havia algo elemental dentro de você?"
  },
  "githyanki": {
    introduction: "Você foi criado para uma guerra que talvez nunca tenha escolhido.",
    identity: "Githyanki carregam uma cultura marcada por disciplina, conflito e sobrevivência.",
    gameplayFantasy: "São excelentes para histórias sobre dever e libertação.",
    characterIdeas: [
      "Um soldado que desertou.",
      "Uma guerreira procurando um propósito próprio.",
      "Um explorador fascinado por mundos desconhecidos."
    ],
    playerQuestion: "Quem você seria se ninguém esperasse que lutasse?"
  },
  "githzerai": {
    introduction: "Controle não é ausência de caos. É permanecer inteiro dentro dele.",
    identity: "Githzerai cultivam disciplina mental e domínio interior diante de forças imprevisíveis.",
    gameplayFantasy: "Funcionam muito bem para personagens introspectivos e disciplinados.",
    characterIdeas: [
      "Um monge questionando seus ensinamentos.",
      "Uma estudiosa da mente.",
      "Um viajante tentando compreender emoções impulsivas."
    ],
    playerQuestion: "Que pensamento você teme não conseguir controlar?"
  },
  "plasmoide": {
    introduction: "Para você, forma nunca significou identidade.",
    identity: "Plasmoides possuem corpos fluidos e uma relação incomum com anatomia e aparência.",
    gameplayFantasy: "São personagens excelentes para explorar perspectivas realmente não humanas.",
    characterIdeas: [
      "Um pesquisador fascinado por esqueletos.",
      "Um viajante aprendendo expressões faciais.",
      "Uma criatura tentando compreender roupas."
    ],
    playerQuestion: "Que hábito das criaturas sólidas você considera mais estranho?"
  },
  "thri-kreen": {
    introduction: "O silêncio nunca foi ausência de comunicação.",
    identity: "Thri-kreen possuem uma percepção e forma de interação profundamente diferentes das de muitos humanoides.",
    gameplayFantasy: "São ideais para personagens alienígenas e observadores.",
    characterIdeas: [
      "Um caçador separado de seu grupo.",
      "Uma exploradora tentando compreender linguagem falada.",
      "Um guardião guiado por um instinto antigo."
    ],
    playerQuestion: "Qual comportamento dos outros povos você ainda observa sem compreender?"
  },
  "owlin": {
    introduction: "A noite revela coisas que o dia insiste em esconder.",
    identity: "Owlins possuem uma ligação natural com voo, silêncio e observação.",
    gameplayFantasy: "Funcionam muito bem para personagens cautelosos e curiosos.",
    characterIdeas: [
      "Uma vigia que viu algo proibido.",
      "Um estudioso noturno.",
      "Uma mensageira que prefere não ser percebida."
    ],
    playerQuestion: "Que segredo você descobriu apenas porque estava acordado quando todos dormiam?"
  },
  "shifter": {
    introduction: "Há algo selvagem dentro de você. O desafio nunca foi apagá-lo.",
    identity: "Shifters carregam traços bestiais que podem emergir em momentos de tensão ou necessidade.",
    gameplayFantasy: "São excelentes para explorar instinto e autocontrole.",
    characterIdeas: [
      "Um caçador tentando dominar seus sentidos.",
      "Uma guarda que confia demais em seus instintos.",
      "Um viajante procurando outros como ele."
    ],
    playerQuestion: "Quando você confia mais no seu instinto do que na sua razão?"
  },
  "kalashtar": {
    introduction: "Alguns sonhos terminam ao despertar. Os seus talvez estejam apenas começando.",
    identity: "Kalashtar possuem uma relação profunda com mente, sonhos e uma presença espiritual incomum.",
    gameplayFantasy: "São ótimos para personagens ligados a introspecção e mistério.",
    characterIdeas: [
      "Uma intérprete de sonhos.",
      "Um guerreiro atormentado por visões.",
      "Uma viajante procurando alguém visto apenas enquanto dormia."
    ],
    playerQuestion: "Qual sonho você teme que seja uma memória?"
  },
  "centauro": {
    introduction: "Estradas foram feitas para aqueles que precisam delas.",
    identity: "Centauros possuem uma profunda relação com movimento, espaço e liberdade.",
    gameplayFantasy: "São personagens marcantes, físicos e ligados à jornada.",
    characterIdeas: [
      "Uma exploradora de terras distantes.",
      "Um guardião de uma rota antiga.",
      "Um viajante que nunca dorme duas noites no mesmo lugar."
    ],
    playerQuestion: "O que poderia convencê-lo a permanecer?"
  },
  "minotauro": {
    introduction: "Todos acreditam saber onde o monstro está. Poucos perguntam quem construiu o labirinto.",
    identity: "Minotauros possuem força e presença intimidadora, frequentemente carregando expectativas relacionadas à violência.",
    gameplayFantasy: "São excelentes para explorar força, identidade e autocontrole.",
    characterIdeas: [
      "Um guerreiro pacifista.",
      "Uma navegadora guiada por um senso incomum de direção.",
      "Um ex-prisioneiro que odeia portas fechadas."
    ],
    playerQuestion: "Que labirinto você ainda tenta abandonar?"
  },
  "firbolg": {
    introduction: "A floresta não precisa de reis para saber como crescer.",
    identity: "Firbolgs frequentemente possuem uma relação profunda com natureza, comunidade e equilíbrio.",
    gameplayFantasy: "São ótimos para personagens tranquilos, protetores e pouco interessados em poder.",
    characterIdeas: [
      "Um guardião procurando uma floresta perdida.",
      "Uma druida conhecendo cidades pela primeira vez.",
      "Um gigante gentil perseguindo quem destruiu seu lar."
    ],
    playerQuestion: "O que faria você abandonar a paz para lutar?"
  },
  "bugbear": {
    introduction: "Ser grande não significa precisar ser visto.",
    identity: "Bugbears combinam força física com uma capacidade surpreendente de silêncio e paciência.",
    gameplayFantasy: "São personagens excelentes para subverter expectativas.",
    characterIdeas: [
      "Um caçador extremamente paciente.",
      "Um guarda-costas silencioso.",
      "Um aventureiro que prefere evitar qualquer esforço desnecessário."
    ],
    playerQuestion: "O que consegue fazer você agir imediatamente?"
  },
  "hobgoblin": {
    introduction: "Disciplina pode construir impérios. Também pode construir prisões.",
    identity: "Hobgoblins frequentemente valorizam ordem, competência e cooperação.",
    gameplayFantasy: "São ótimos para personagens estratégicos e ligados a dever.",
    characterIdeas: [
      "Um oficial que perdeu sua unidade.",
      "Uma estrategista trabalhando com aventureiros caóticos.",
      "Um soldado questionando antigas ordens."
    ],
    playerQuestion: "Qual foi a primeira ordem que você decidiu não obedecer?"
  }
};

const RACES_PRESENTATION: Record<string, RacePresentation> = {
  "humano": { recommendedFor: "jogadores que buscam versatilidade total, customização livre de atributos e adaptabilidade rápida." },
  "elfo": { recommendedFor: "jogadores que preferem mobilidade, percepção aguçada e afinidade com magia ou natureza." },
  "anao": { recommendedFor: "jogadores que valorizam alta resistência física, combate defensivo e ligação com tradições robustas." },
  "halfling": { recommendedFor: "jogadores que odeiam falhas críticas (1 natural) e preferem agilidade e furtividade." },
  "gnomo": { recommendedFor: "jogadores interessados em bônus mentais altos contra magias, artifícios e ilusões arcanas." },
  "golias": { recommendedFor: "jogadores que buscam alta absorção de dano físico e personagens imponentes das montanhas." },
  "orc": { recommendedFor: "jogadores focados em combatentes físicos de alta mobilidade agressiva e grande poder de carga." },
  "tiefling": { recommendedFor: "jogadores que querem resistência ao fogo, conjuração infernal nativa e alto carisma místico." },
  "draconato": { recommendedFor: "jogadores que desejam ataques de área elemental (sopro) e resistência a danos específicos." },
  "aasimar": { recommendedFor: "jogadores interessados em habilidades de cura, resistências sagradas e guias angelicais." },
  "meio-elfo": { recommendedFor: "jogadores que querem cobrir várias perícias e buscam talentos carismáticos e flexíveis." },
  "meio-orc": { recommendedFor: "jogadores que buscam resistir a golpes fatais com 1 HP e dar danos críticos severos." },
  "warforged": { recommendedFor: "jogadores defensivos que gostam de bônus constantes em CA e resistências a venenos/sono." },
  "tabaxi": { recommendedFor: "jogadores focados em batedores de velocidade explosiva, escalada rápida e alta curiosidade." },
  "aarakocra": { recommendedFor: "jogadores que desejam velocidade de voo nativa rápida e controle tridimensional do campo de batalha." },
  "changeling": { recommendedFor: "jogadores focados em disfarces perfeitos, intriga social e espionagem furtiva." },
  "dhampir": { recommendedFor: "jogadores que buscam mobilidade vertical (escalar paredes) e cura através de mordidas vampíricas." },
  "reborn": { recommendedFor: "jogadores que gostam de temas góticos de mortos-vivos com vantagem em salvaguardas contra a morte." },
  "fada": { recommendedFor: "jogadores interessados em personagens voadores pequenos com conjuração caótica e travessa feérica." },
  "goblin": { recommendedFor: "jogadores que querem realizar ações bônus de fuga e causar dano extra a inimigos maiores." },
  "kobold": { recommendedFor: "jogadores focados em trabalho coordenado de matilha para ganhar vantagens de ataque constantemente." },
  "kenku": { recommendedFor: "jogadores que gostam de desafios divertidos de interpretação por mímica e falsificação utilitária." },
  "tritao": { recommendedFor: "jogadores interessados em combate aquático completo e magias de controle de névoa e água." },
  "tortle": { recommendedFor: "jogadores que preferem ignorar o uso de armaduras usando uma carapaça rígida de CA base 17." },
  "leonin": { recommendedFor: "jogadores focados em controle de área pelo medo (rugido) e combatentes felinos velozes." },
  "satiro": { recommendedFor: "jogadores que querem alta resistência contra feitiços arcanos e mobilidade de saltos feéricos." },
  "harengon": { recommendedFor: "jogadores que buscam saltar sem sofrer ataques de oportunidade e ter alta iniciativa na batalha." },
  "loxodon": { recommendedFor: "jogadores que querem calcular CA pela constituição e usar a tromba para interagir com o ambiente." },
  "yuan-ti": { recommendedFor: "jogadores que desejam vantagem total contra feitiços e imunidade completa a venenos." },
  "genasi": { recommendedFor: "jogadores interessados em resistências elementais e conjurações místicas baseadas no plano elemental." },
  "githyanki": { recommendedFor: "jogadores focados em guerreiros de inteligência com espada de duas mãos e salto psiônico." },
  "githzerai": { recommendedFor: "jogadores que valorizam imunidades mentais robustas e criação de barreiras psiônicas protetoras." },
  "plasmoide": { recommendedFor: "jogadores interessados em personagens amorfos sem ossos capazes de se espremer por fendas." },
  "thri-kreen": { recommendedFor: "jogadores que querem combater com duas armas usando braços secundários e ter carapaça camaleônica." },
  "owlin": { recommendedFor: "jogadores focados em voo nativo completamente silencioso nas sombras e percepção noturna." },
  "shifter": { recommendedFor: "jogadores que desejam bônus de HP temporário ativando transformações bestiais parciais." },
  "kalashtar": { recommendedFor: "jogadores interessados em suporte de comunicação telepática e resistências a dano mental psíquico." },
  "centauro": { recommendedFor: "jogadores que gostam de combatentes de alto deslocamento físico e cargas potentes de investida." },
  "minotauro": { recommendedFor: "jogadores focados em ataques perfurantes de chifres e controle físico para empurrar oponentes." },
  "firbolg": { recommendedFor: "jogadores que gostam de gigantes sutis e druídicos com habilidades de invisibilidade e magia natural." },
  "bugbear": { recommendedFor: "jogadores que buscam alcance estendido em ataques corpo a corpo e dano surpresa furtivo massivo." },
  "hobgoblin": { recommendedFor: "jogadores focados em suporte tático cooperativo liderando e ajudando as jogadas dos amigos." }
};

const RACES_TRAITS: Record<string, { name: string; desc: string }[]> = {
  "humano": [
    { name: "Adaptabilidade Primal", desc: "Proficiência em uma perícia à sua escolha e um talento adicional no nível 1." },
    { name: "Ambição Humana", desc: "Aptidão inata para aprender novos idiomas e se aclimatar a qualquer cultura." }
  ],
  "elfo": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra a até 18 metros como se fosse luz plena e, na escuridão, como se fosse penumbra." },
    { name: "Ancestralidade Feérica", desc: "Vantagem em salvaguardas contra ser encantado e imunidade a magia de sono." },
    { name: "Sentidos Aguçados", desc: "Proficiência natural na perícia Percepção." },
    { name: "Transe", desc: "Não dormem. Em vez disso, meditam profundamente por 4 horas para obter o descanso de 8 horas." }
  ],
  "anao": [
    { name: "Resiliência Anã", desc: "Vantagem em testes de resistência contra veneno e resistência a dano de veneno." },
    { name: "Treinamento de Combate", desc: "Proficiência com machados de batalha, machadinhas, martelos leves e martelos de guerra." },
    { name: "Proficiência com Ferramentas", desc: "Proficiência com ferramentas de artesão à sua escolha entre ferramentas de ferreiro, cervejeiro ou pedreiro." },
    { name: "Especialização em Rochas", desc: "Adiciona o dobro do bônus de proficiência em testes de História relacionados à origem de trabalhos em pedra." },
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão total a até 18 metros." }
  ],
  "halfling": [
    { name: "Sorte Inata", desc: "Ao tirar 1 natural em um d20, você pode rolar o dado novamente." },
    { name: "Bravura", desc: "Vantagem em salvaguardas contra ficar amedrontado." },
    { name: "Agilidade Halfling", desc: "Capacidade de se mover pelo espaço de qualquer criatura de tamanho maior." }
  ],
  "gnomo": [
    { name: "Esperteza Gnômica", desc: "Vantagem em testes de Inteligência, Sabedoria e Carisma contra magia." },
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." }
  ],
  "golias": [
    { name: "Resistência da Pedra", desc: "Use sua reação para reduzir o dano sofrido em 1d12 + modificador de Constituição." },
    { name: "Poderoso", desc: "Conta como uma categoria de tamanho maior para determinar capacidade de carga." },
    { name: "Nascido nas Montanhas", desc: "Aclimatado a grandes altitudes e naturalmente adaptado a climas frios." }
  ],
  "orc": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Investida Agressiva", desc: "Pode se mover até seu deslocamento em direção a um inimigo como uma ação bônus." },
    { name: "Poder Físico", desc: "Proficiência na perícia Intimidação e capacidade de carga ampliada." }
  ],
  "tiefling": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Resistência Infernal", desc: "Resistência natural a dano de fogo." },
    { name: "Legado Sombrio", desc: "Conhecimento inato de magias de fogo e truques de ilusão e taumaturgia." }
  ],
  "draconato": [
    { name: "Sopro Elemental", desc: "Canaliza energia destrutiva (fogo, eletricidade, etc) em uma área cônica ou linha." },
    { name: "Resistência de Dragão", desc: "Resistência a dano do mesmo tipo elemental do seu sopro." }
  ],
  "aasimar": [
    { name: "Mãos Curadoras", desc: "Como ação, toque uma criatura para restaurar pontos de vida." },
    { name: "Resistência Celestial", desc: "Resistência a dano necrótico e radiante." }
  ],
  "meio-elfo": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Versatilidade", desc: "Proficiência em duas perícias adicionais à sua escolha." },
    { name: "Ancestralidade Feérica", desc: "Vantagem contra ser encantado e imunidade a magia de sono." }
  ],
  "meio-orc": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Ameaçador", desc: "Proficiência natural na perícia Intimidação." },
    { name: "Resistência Implacável", desc: "Ao cair para 0 HP, você pode escolher ficar com 1 HP em vez disso (uma vez por descanso longo)." },
    { name: "Ataques Selvagens", desc: "Adiciona um dado de dano extra em acertos críticos com armas corpo a corpo." }
  ],
  "warforged": [
    { name: "Proteção Integrada", desc: "+1 de bônus permanente na Classe de Armadura (CA)." },
    { name: "Resiliência do Construto", desc: "Imunidade a doenças, vantagem contra veneno e não precisa dormir, comer ou respirar." }
  ],
  "tabaxi": [
    { name: "Agilidade Felina", desc: "Pode dobrar seu deslocamento por um turno (recarrega ao ficar parado)." },
    { name: "Garras", desc: "Seus ataques desarmados causam dano cortante." }
  ],
  "aarakocra": [
    { name: "Voo", desc: "Você possui velocidade de voo de 15 metros, desde que não use armadura média ou pesada." },
    { name: "Garras Afiadas", desc: "Ataques desarmados causam 1d4 de dano cortante." }
  ],
  "changeling": [
    { name: "Aparência Fluida", desc: "Como ação, você pode mudar sua forma física e tamanho para combinar com outro humanoide." },
    { name: "Instintos de Metamorfo", desc: "Proficiência em Enganação e Intuição." }
  ],
  "dhampir": [
    { name: "Andarilho das Trevas", desc: "Deslocamento de 10m e pode escalar paredes como uma aranha (sem usar as mãos)." },
    { name: "Mordida Vampírica", desc: "Ataque corpo-a-corpo que restaura HP equivalente ao dano causado." }
  ],
  "reborn": [
    { name: "Natureza Imortal", desc: "Vantagem em testes de morte, e não precisa comer, beber ou respirar." },
    { name: "Conhecimento de Vidas Passadas", desc: "Adiciona 1d6 a testes de perícias baseados em vagas memórias do passado." }
  ],
  "fada": [
    { name: "Magia Feérica", desc: "Aprende Fogo Feérico e Aumentar/Reduzir." },
    { name: "Voo", desc: "Você possui velocidade de voo de 9 metros (desde que não use armadura pesada)." }
  ],
  "goblin": [
    { name: "Fuga Ágil", desc: "Você pode Desengajar ou Esconder-se como ação bônus." },
    { name: "Fúria do Baixinho", desc: "Causa dano extra a criaturas maiores que você uma vez por turno." }
  ],
  "kobold": [
    { name: "Táticas de Matilha", desc: "Vantagem em ataques se um aliado estiver a 1,5m do alvo." },
    { name: "Súplica Grotesca", desc: "Você implora e distrai inimigos próximos para dar vantagem aos seus aliados." }
  ],
  "kenku": [
    { name: "Mímica", desc: "Pode imitar perfeitamente sons e vozes que já ouviu." },
    { name: "Especialista em Falsificação", desc: "Vantagem para criar cópias falsas de documentos e itens." }
  ],
  "tritao": [
    { name: "Anfíbio", desc: "Pode respirar ar e água livremente." },
    { name: "Controle sobre Ar e Água", desc: "Aprende magias de manipulação de água, como Neblina e Muralha de Água." }
  ],
  "tortle": [
    { name: "Defesa Natural", desc: "Sua carapaça lhe confere uma Classe de Armadura natural de 17." },
    { name: "Recolher-se", desc: "Pode se esconder no casco, ganhando +4 na CA e vantagem em salvaguardas de Força e Constituição." }
  ],
  "leonin": [
    { name: "Rugido Assustador", desc: "Como ação bônus, pode forçar criaturas ao seu redor a fazer um teste para não ficarem amedrontadas." },
    { name: "Garras", desc: "Ataques desarmados causam dano cortante e você tem velocidade base de 10,5m." }
  ],
  "satiro": [
    { name: "Resistência Mágica", desc: "Vantagem em todos os testes de resistência contra magias e outros efeitos mágicos." },
    { name: "Saltos Feéricos", desc: "Adiciona 1d8 à distância dos seus saltos." }
  ],
  "harengon": [
    { name: "Salto de Coelho", desc: "Como ação bônus, pode pular sem provocar ataques de oportunidade." },
    { name: "Prontidão Harengon", desc: "Adiciona seu bônus de Proficiência à sua Iniciativa." }
  ],
  "loxodon": [
    { name: "Tromba Loxodon", desc: "Sua tromba pode agarrar itens, abrir portas e realizar ataques desarmados." },
    { name: "Armadura Natural", desc: "Sua CA é calculada por 12 + seu modificador de Constituição em vez de Destreza." }
  ],
  "yuan-ti": [
    { name: "Resistência Mágica", desc: "Vantagem em testes de resistência contra magia." },
    { name: "Resiliência Venenosa", desc: "Imunidade a dano de veneno e à condição Envenenado." }
  ],
  "genasi": [
    { name: "Herança Elemental", desc: "Resistência a um tipo elemental dependendo da sua origem (Fogo, Frio, Relâmpago ou Ácido)." },
    { name: "Magia Inata", desc: "Acesso a feitiços utilitários relacionados ao seu elemento natural." }
  ],
  "githyanki": [
    { name: "Poder Psiônico", desc: "Pode conjurar Mãos Mágicas invisíveis, Salto e Passo Nebuloso usando apenas a mente." },
    { name: "Treinamento Astral", desc: "Proficiência com espadas longas e espadas grandes." }
  ],
  "githzerai": [
    { name: "Mente Impenetrável", desc: "Vantagem em testes de resistência contra ficar amedrontado e enfeitiçado." },
    { name: "Disciplina Psiônica", desc: "Pode conjurar Mãos Mágicas invisíveis e Escudo Arcano mentalmente." }
  ],
  "plasmoide": [
    { name: "Forma Amorfa", desc: "Vantagem para escapar de agarrões e pode se espremer em espaços de até 2,5cm." },
    { name: "Prender a Respiração", desc: "Pode ficar sem respirar por até 1 hora seguida." }
  ],
  "thri-kreen": [
    { name: "Carapaça Camaleônica", desc: "Pode mudar a cor da sua armadura natural para ter vantagem em Furtividade." },
    { name: "Braços Secundários", desc: "Você tem braços menores extras para manipular objetos leves e armas com propriedade Ligeira." }
  ],
  "owlin": [
    { name: "Plumas Silenciosas", desc: "Proficiência na perícia Furtividade." },
    { name: "Voo", desc: "Você possui velocidade de voo igual à sua velocidade de caminhada." }
  ],
  "shifter": [
    { name: "Transformação", desc: "Como ação bônus, adota uma forma bestial, recebendo HP temporário e habilidades ofensivas/defensivas bônus." },
    { name: "Instintos Aguçados", desc: "Proficiência em Acrobacia, Percepção ou Sobrevivência." }
  ],
  "kalashtar": [
    { name: "Vínculo Mental", desc: "Pode falar telepaticamente com qualquer criatura que você veja num raio de 18 metros." },
    { name: "Disciplina de Espírito", desc: "Vantagem em testes de resistência de Sabedoria." }
  ],
  "centauro": [
    { name: "Investida", desc: "Causa dano bônus com ataques corpo-a-corpo após mover-se velozmente até o alvo." },
    { name: "Cascos", desc: "Você possui ataques desarmados perigosos baseados em sua força física." }
  ],
  "minotauro": [
    { name: "Chifres", desc: "Ataques desarmados que causam 1d6 de dano perfurante." },
    { name: "Arremetida com Chifres", desc: "Pode tentar empurrar o oponente como Ação Bônus ao acertá-lo com ataques." }
  ],
  "firbolg": [
    { name: "Magia dos Firbolg", desc: "Pode lançar magias de Detecção de Magia e Disfarce-se ilusório." },
    { name: "Passo Escondido", desc: "Pode se tornar invisível até o final do seu turno como Ação Bônus." }
  ],
  "bugbear": [
    { name: "Braços Longos", desc: "Seus ataques corpo-a-corpo possuem 1,5m de alcance adicional no seu turno." },
    { name: "Ataque Surpresa", desc: "Causa muito dano extra no primeiro turno do combate a qualquer um que ainda não agiu." }
  ],
  "hobgoblin": [
    { name: "Trabalho em Equipe", desc: "Usar a ação de Ajuda para melhorar rolagens aliadas confere benefícios táticos secundários poderosos." },
    { name: "Salvaguarda do Destino", desc: "Pode adicionar bônus gigantes em jogadas falhas se os aliados estiverem olhando." }
  ]
};

// Traços que pertencem à raça inteira.  Mantê-los aqui evita que uma sub-raça
// pareça ganhar algo que todos os membros do povo já possuem.
const COMMON_RACE_TRAIT_DETAILS: Record<string, { name: string; desc: string }[]> = {
  "humano": [
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e outro idioma à sua escolha." }
  ],
  "halfling": [
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e Halfling." }
  ],
  "gnomo": [
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e Gnômico." }
  ],
  "draconato": [
    { name: "Ancestralidade Dracônica", desc: "Escolha a ascendência de seu draconato. Ela determina o tipo de dano de seu sopro e de sua resistência." },
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e Dracônico." }
  ],
  "aasimar": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Portador da Luz", desc: "Você conhece o truque Luz; Carisma é seu atributo de conjuração para ele." },
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e Celestial." }
  ],
  "warforged": [
    { name: "Descanso de Sentinela", desc: "Em repouso, permanece consciente e imóvel por pelo menos 6 horas, em vez de dormir." },
    { name: "Projeto Especializado", desc: "Você recebe uma perícia e uma proficiência com ferramenta à sua escolha." }
  ],
  "tabaxi": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra a até 18 metros como luz plena e, na escuridão, como penumbra." },
    { name: "Talento Felino", desc: "Você tem proficiência em Percepção e Furtividade." }
  ],
  "aarakocra": [
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum, Aarakocra e Auran." }
  ],
  "changeling": [
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e dois outros idiomas à sua escolha." }
  ],
  "dhampir": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra a até 18 metros como luz plena e, na escuridão, como penumbra." },
    { name: "Natureza Vampírica", desc: "Sua mordida pode fortalecer você ou restaurar seus pontos de vida, conforme o uso escolhido do traço." }
  ],
  "reborn": [
    { name: "Natureza Sem Morte", desc: "Você tem vantagem em salvaguardas contra doença e veneno e resistência a dano de veneno. Não precisa comer, beber, respirar ou dormir." }
  ],
  "fada": [
    { name: "Tipo Feérico", desc: "Você é considerado um Feérico, além de Humanoide, para efeitos de regras." }
  ],
  "goblin": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Ancestralidade Feérica", desc: "Você tem vantagem contra ser encantado e não pode ser adormecido por magia." }
  ],
  "kobold": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Legado Kobold", desc: "Escolha uma herança kobold, que representa treinamento dracônico, ofício ou magia menor." }
  ],
  "kenku": [
    { name: "Lembrança Kenku", desc: "Você pode recorrer a uma experiência passada para obter vantagem em uma perícia em que tenha proficiência, limitado por descanso longo." }
  ],
  "tritao": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Comunicação Emotiva", desc: "Você pode transmitir ideias simples a uma besta, monstruosidade ou elemental que possa ver, desde que ela tenha deslocamento de natação." }
  ],
  "tortle": [
    { name: "Prender a Respiração", desc: "Você consegue prender a respiração por até 1 hora." },
    { name: "Intuição Natural", desc: "Você tem proficiência em uma perícia ligada à natureza, escolhida na criação." }
  ],
  "leonin": [
    { name: "Instintos de Caçador", desc: "Você possui proficiência em uma perícia escolhida entre Atletismo, Intimidação, Percepção ou Sobrevivência." },
    { name: "Indomável", desc: "Você tem vantagem em testes de resistência contra ser amedrontado." }
  ],
  "satiro": [
    { name: "Tipo Feérico", desc: "Você é considerado um Feérico, além de Humanoide, para efeitos de regras." },
    { name: "Folião", desc: "Você tem proficiência em Performance e Persuasão e pode usar instrumentos musicais como foco de conjuração." }
  ],
  "harengon": [
    { name: "Sentidos Leporinos", desc: "Você tem proficiência em Percepção." }
  ],
  "loxodon": [
    { name: "Constituição Poderosa", desc: "Você conta como uma categoria de tamanho maior para determinar a capacidade de carga e o peso que pode empurrar, arrastar ou levantar." },
    { name: "Olfato Aguçado", desc: "Você tem vantagem em testes de Sabedoria (Percepção) que dependam do olfato." }
  ],
  "yuan-ti": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." }
  ],
  "genasi": [
    { name: "Idiomas", desc: "Você fala, lê e escreve Comum e Primordial." }
  ],
  "githyanki": [
    { name: "Resiliência Psíquica", desc: "Você tem resistência a dano psíquico." },
    { name: "Conhecimento Astral", desc: "Após um descanso longo, você pode obter proficiência temporária em uma perícia escolhida." }
  ],
  "githzerai": [
    { name: "Resiliência Psíquica", desc: "Você tem resistência a dano psíquico." },
    { name: "Disciplina Mental", desc: "Você tem vantagem em salvaguardas para evitar ou encerrar as condições enfeitiçado e amedrontado." }
  ],
  "plasmoide": [
    { name: "Resiliência Natural", desc: "Você tem resistência a dano ácido e venenoso e vantagem em salvaguardas contra envenenamento." },
    { name: "Moldar-se", desc: "Você pode ajustar apêndices e aparência sem mudar seu equipamento ou sua categoria de tamanho." }
  ],
  "thri-kreen": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Revitalização Sem Sono", desc: "Você não precisa dormir e pode permanecer consciente durante um descanso longo." }
  ],
  "owlin": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 36 metros." }
  ],
  "shifter": [
    { name: "Visão no Escuro", desc: "Enxerga na penumbra e na escuridão a até 18 metros." },
    { name: "Instintos Bestiais", desc: "Você tem proficiência em uma perícia associada a seus instintos animais." }
  ],
  "kalashtar": [
    { name: "Mente Dupla", desc: "Você tem vantagem em todas as salvaguardas de Sabedoria." },
    { name: "Separado dos Sonhos", desc: "Você é imune à magia Sono e não pode ser colocado para dormir por magia." }
  ],
  "centauro": [
    { name: "Tipo Feérico", desc: "Você é considerado um Feérico, além de Humanoide, para efeitos de regras." },
    { name: "Constituição Equina", desc: "Escalar custa movimento extra e uma subida que exija mãos e pés é particularmente difícil para você." }
  ],
  "minotauro": [
    { name: "Memória Labiríntica", desc: "Você sempre sabe a direção ao norte e tem vantagem em testes para não se perder em labirintos." }
  ],
  "firbolg": [
    { name: "Constituição Poderosa", desc: "Você conta como uma categoria de tamanho maior para carga, empurrar, arrastar e levantar." }
  ],
  "bugbear": [
    { name: "Ancestralidade Feérica", desc: "Você tem vantagem contra ser encantado e não pode ser adormecido por magia." },
    { name: "Constituição Poderosa", desc: "Você conta como uma categoria de tamanho maior para capacidade de carga." }
  ],
  "hobgoblin": [
    { name: "Ancestralidade Feérica", desc: "Você tem vantagem contra ser encantado e não pode ser adormecido por magia." }
  ]
};

for (const [race, traits] of Object.entries(COMMON_RACE_TRAIT_DETAILS)) {
  const currentTraits = RACES_TRAITS[race] ?? (RACES_TRAITS[race] = []);
  for (const trait of traits) {
    if (!currentTraits.some((current) => normalizeString(current.name) === normalizeString(trait.name))) {
      currentTraits.push(trait);
    }
  }
}

// O humano padrÃ£o e o humano variante definem os prÃ³prios benefÃ­cios na
// linhagem selecionada. Eles nÃ£o devem receber um pacote comum na ficha.
RACES_TRAITS.humano = [];

// O catÃ¡logo mantÃm as versÃµes clÃ¡ssicas para goblin, kobold, bugbear e
// hobgoblin; por isso nÃ£o misturamos os traÃ§os alternativos de Multiverso
// com as caracterÃ­sticas dessas linhagens.
for (const race of ["goblin", "bugbear", "hobgoblin"]) {
  RACES_TRAITS[race] = RACES_TRAITS[race].filter(
    trait => normalizeString(trait.name) !== "ancestralidade feerica"
  );
}
RACES_TRAITS.kobold = RACES_TRAITS.kobold.filter(
  trait => normalizeString(trait.name) !== "legado kobold"
);
RACES_TRAITS.kobold.push({
  name: "Sensibilidade Ã  Luz Solar",
  desc: "Enquanto vocÃª, o alvo de seu ataque ou o que vocÃª tenta perceber estiver sob luz solar direta, vocÃª tem desvantagem na jogada de ataque e em testes de Sabedoria (PercepÃ§Ã£o) que dependam da visÃ£o."
});
RACES_TRAITS.bugbear.push(
  { name: "VisÃ£o no Escuro", desc: "Enxerga na penumbra e na escuridÃ£o a atÃ 18 metros." },
  { name: "ConstituiÃ§Ã£o Poderosa", desc: "Conta como uma categoria de tamanho maior para determinar sua capacidade de carga, e o peso que pode empurrar, arrastar ou levantar." }
);
RACES_TRAITS.centauro.push({
  name: "Afinidade Natural",
  desc: "VocÃª tem proficiÃªncia em uma perÃ­cia Ã  escolha entre Adestrar Animais, Natureza, PercepÃ§Ã£o ou SobrevivÃªncia."
});

// Populate the old RACE_DETAILS_ENRICHMENT structure dynamically for 100% backward compatibility
export const RACE_DETAILS_ENRICHMENT: Record<string, { quote: string; lore: string; traits: { name: string; desc: string }[] }> = {};

// We populate both original capitalized key (e.g., 'Humano', 'Meio-Elfo') and normalized keys (e.g., 'humano', 'meio-elfo')
const raceOriginalNames = [
  "Humano", "Elfo", "Anão", "Halfling", "Gnomo", "Golias", "Orc", "Tiefling",
  "Draconato", "Aasimar", "Meio-Elfo", "Meio-Orc", "Warforged", "Tabaxi", "Aarakocra",
  "Changeling", "Dhampir", "Reborn", "Fada", "Goblin", "Kobold", "Kenku", "Tritão",
  "Tortle", "Leonin", "Sátiro", "Harengon", "Loxodon", "Yuan-ti", "Genasi", "Githyanki",
  "Githzerai", "Plasmoide", "Thri-kreen", "Owlin", "Shifter", "Kalashtar", "Centauro",
  "Minotauro", "Firbolg", "Bugbear", "Hobgoblin"
];

for (const origName of raceOriginalNames) {
  const norm = normalizeString(origName);
  const loreData = ENRICHED_RACES_LORE[norm];
  const traitsData = RACES_TRAITS[norm];
  
  if (loreData && traitsData) {
    const enrichment = {
      quote: loreData.introduction,
      lore: loreData.identity,
      traits: traitsData
    };
    RACE_DETAILS_ENRICHMENT[origName] = enrichment;
    RACE_DETAILS_ENRICHMENT[norm] = enrichment;
  }
}

export function getRaceLore(raceName: string): RaceLore | null {
  const norm = normalizeString(raceName);
  return ENRICHED_RACES_LORE[norm] || null;
}

export function getRacePresentation(raceName: string): RacePresentation | null {
  const norm = normalizeString(raceName);
  return RACES_PRESENTATION[norm] || null;
}
