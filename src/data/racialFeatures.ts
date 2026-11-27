export type ComplexityType = "simple" | "medium" | "complex";

export interface RacialFeatureDetail {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription?: string;
  mechanicalEffects?: string[];
  example?: string;
  complexity: ComplexityType;
}

export const normalizeFeatureName = (name: string): string => {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ");
};

export const RACIAL_FEATURES_DB: Record<string, Omit<RacialFeatureDetail, "name">> = {
  "sensibilidade a luz solar": {
    id: "sunlight_sensitivity",
    shortDescription: "Luz solar direta atrapalha sua visão e seus ataques.",
    fullDescription: "Enquanto você, o alvo do seu ataque ou o que você tenta perceber estiver sob luz solar direta, você tem desvantagem nas jogadas de ataque e em testes de Sabedoria (Percepção) que dependam da visão.",
    mechanicalEffects: [
      "Desvantagem em ataques sob luz solar direta nas condições descritas.",
      "Desvantagem em Percepção baseada em visão sob luz solar direta."
    ],
    example: "Ao lutar ao meio-dia contra um inimigo exposto ao sol, você rola duas vezes o ataque e usa o resultado menor.",
    complexity: "medium"
  },
  // --- EXISTING ---
  "visao no escuro": {
    id: "darkvision",
    shortDescription: "Enxerga melhor em ambientes escuros.",
    fullDescription: "Você enxerga em luz fraca como se fosse luz plena dentro de determinado alcance. No escuro total, você enxerga como se fosse luz fraca, mas sem distinguir cores.",
    mechanicalEffects: [
      "Adiciona Visão no Escuro aos sentidos do personagem.",
      "Alcance: 18 metros."
    ],
    example: "Se o grupo entrar em uma caverna escura, seu personagem ainda consegue perceber formas, criaturas e caminhos próximos sem precisar de tochas.",
    complexity: "simple"
  },
  "resiliencia ana": {
    id: "dwarven_resilience",
    shortDescription: "Vantagem contra venenos e resistência a dano de veneno.",
    fullDescription: "Você tem vantagem em testes de resistência contra veneno e possui resistência contra dano de veneno.",
    mechanicalEffects: [
      "Adiciona vantagem em salvaguardas contra veneno.",
      "Adiciona resistência a dano de veneno."
    ],
    example: "Quando uma criatura tentar envenenar seu personagem, ele rola a salvaguarda com vantagem. Se sofrer dano venenoso, esse dano é reduzido pela metade.",
    complexity: "medium"
  },
  "legado sombrio": {
    id: "infernal_legacy",
    shortDescription: "Você aprende magias raciais conforme avança de nível.",
    fullDescription: "Sua herança infernal concede acesso a magias específicas em determinados níveis. Essas magias podem ser usadas conforme as regras da habilidade racial.",
    mechanicalEffects: [
      "Adiciona o truque Taumaturgia no nível 1.",
      "Adiciona Repreensão Infernal no nível 3 (1x/descanso longo).",
      "Adiciona Escuridão no nível 5 (1x/descanso longo).",
      "O atributo de conjuração para essas magias é Carisma."
    ],
    example: "Ao alcançar o nível 3, seu personagem ganha acesso à magia Repreensão Infernal para castar uma vez por descanso longo usando seu Carisma, sem gastar espaços de magia de sua classe.",
    complexity: "complex"
  },
  "adaptabilidade primal": {
    id: "primal_adaptability",
    shortDescription: "Proficiência em uma perícia à sua escolha e um talento adicional no nível 1.",
    fullDescription: "A versatilidade dos humanos permite que comecem sua jornada com treinamento especializado e aptidões extras representadas por um talento no início da carreira.",
    mechanicalEffects: [
      "Permite escolher 1 perícia adicional para ser proficiente.",
      "Permite selecionar 1 talento extra de nível 1."
    ],
    example: "Seu humano pode começar com proficiência em Atletismo e o talento Líder Inspirador desde o nível 1.",
    complexity: "medium"
  },
  "ancestralidade feerica": {
    id: "fey_ancestry",
    shortDescription: "Vantagem contra ser encantado e imunidade a sono mágico.",
    fullDescription: "Sua herança feérica protege sua mente contra manipulações mentais comuns e impede que magias forcem você a dormir.",
    mechanicalEffects: [
      "Vantagem em salvaguardas para resistir a ser encantado.",
      "Imunidade a magias e efeitos que coloquem você para dormir."
    ],
    example: "Se um mago inimigo conjurar a magia Riso Histérico ou Sono, você terá vantagem no teste contra o encantamento ou será totalmente imune ao sono.",
    complexity: "medium"
  },
  "transe": {
    id: "trance",
    shortDescription: "Meditação profunda de 4 horas substitui o sono de 8 horas.",
    fullDescription: "Elfos não precisam dormir. Em vez disso, eles meditam profundamente, permanecendo semiconscientes, por 4 horas por dia. Isso dá os mesmos benefícios de um descanso longo humano de 8 horas.",
    mechanicalEffects: [
      "Reduz o tempo de descanso longo de 8 horas para 4 horas.",
      "O personagem permanece parcialmente consciente dos arredores durante a meditação."
    ],
    example: "Enquanto o grupo dorme por 8 horas, você medita por 4 horas e pode fazer a guarda das outras 4 horas sem sofrer exaustão.",
    complexity: "simple"
  },
  "sorte inata": {
    id: "lucky",
    shortDescription: "Ao tirar 1 no d20, você pode rolar novamente.",
    fullDescription: "Quando você obtiver um 1 natural na jogada de ataque, teste de habilidade ou teste de resistência, você pode rolar o dado novamente e deve usar o novo resultado.",
    mechanicalEffects: [
      "Permite rolar novamente qualquer resultado 1 natural no d20 (ataque, perícia, salvaguarda)."
    ],
    example: "Se você rolar um d20 para atacar e tirar 1 (uma falha crítica automática), a Sorte Inata permite que você role novamente aquele dado para tentar obter um acerto.",
    complexity: "simple"
  },
  "bravura": {
    id: "brave",
    shortDescription: "Vantagem contra ficar amedrontado.",
    fullDescription: "Sua coragem halfling concede vantagem em testes de resistência para evitar ficar sob a condição amedrontado.",
    mechanicalEffects: [
      "Vantagem em salvaguardas contra a condição amedrontado (fear/frightened)."
    ],
    example: "Ao enfrentar um dragão com Presença Aterradora, você rola seu teste de resistência com vantagem para não ficar paralisado de medo.",
    complexity: "simple"
  },
  "sopro elemental": {
    id: "breath_weapon",
    shortDescription: "Canaliza energia destrutiva baseada na sua cor de dragão.",
    fullDescription: "Você pode usar sua ação para exalar energia destrutiva. Sua ancestralidade dracônica determina o tamanho, formato e tipo de dano do sopro.",
    mechanicalEffects: [
      "Ação para causar dano elemental em área (cônica de 4.5m ou linha de 9m).",
      "O dano escala com o nível do personagem.",
      "Alvos podem tentar uma salvaguarda para reduzir o dano pela metade."
    ],
    example: "Um draconato vermelho pode soprar um cone de fogo que atinge múltiplos inimigos agrupados à sua frente.",
    complexity: "complex"
  },
  "resistencia de dragao": {
    id: "draconic_resistance",
    shortDescription: "Resistência a dano do mesmo tipo do seu sopro.",
    fullDescription: "Suas escamas dracônicas são resistentes ao elemento herdado de sua linhagem ancestral.",
    mechanicalEffects: [
      "Concede resistência a um tipo de dano específico (Fogo, Frio, Ácido, Veneno ou Eletricidade)."
    ],
    example: "Um draconato de ouro sofre apenas metade de qualquer dano de fogo recebido (como de uma magia Bola de Fogo).",
    complexity: "simple"
  },
  "maos curadoras": {
    id: "healing_hands",
    shortDescription: "Toque para restaurar pontos de vida.",
    fullDescription: "Com um toque, você pode canalizar energia celestial para curar os ferimentos de uma criatura.",
    mechanicalEffects: [
      "Uma ação para curar uma criatura tocada.",
      "Quantidade de cura é igual ao seu nível por uso (1x por descanso longo)."
    ],
    example: "Como um Aasimar de nível 5, você pode usar sua ação para curar exatamente 5 pontos de vida de um aliado caído.",
    complexity: "simple"
  },
  "resistencia celestial": {
    id: "celestial_resistance",
    shortDescription: "Resistência a dano necrótico e radiante.",
    fullDescription: "Sua centelha divina protege seu corpo contra a decomposição de energias necróticas e o calor extremo da luz pura radiante.",
    mechanicalEffects: [
      "Concede resistência a dano necrótico.",
      "Concede resistência a dano radiante."
    ],
    example: "Se for atingido por um efeito ou ataque de energia necrótica, você sofre apenas metade do dano.",
    complexity: "simple"
  },
  "resistencia implacavel": {
    id: "relentless_endurance",
    shortDescription: "Fica com 1 HP em vez de cair para 0 HP.",
    fullDescription: "Quando você é reduzido a 0 pontos de vida por dano mas não morre imediatamente, você pode optar por ficar com 1 ponto de vida em vez disso.",
    mechanicalEffects: [
      "Evita inconsciência ao cair a 0 HP, deixando o personagem com 1 HP (1x por descanso longo)."
    ],
    example: "Um inimigo acerta um golpe que zeraria seus pontos de vida, mas sua Resistência Implacável mantém você de pé com 1 HP para continuar lutando.",
    complexity: "medium"
  },

  // --- SUBRACE SPECIFIC TRAITS ---
  "pes ligeiros (+1.5m deslocamento)": {
    id: "fleet_of_foot",
    shortDescription: "+1.5m de bônus no seu deslocamento base.",
    fullDescription: "Sua velocidade física e pés ligeiros permitem que você se mova mais rápido que outros elfos comuns.",
    mechanicalEffects: [
      "Aumenta o deslocamento base em 1.5 metros."
    ],
    example: "Seu deslocamento de caminhada aumenta de 9 metros para 10.5 metros por turno.",
    complexity: "simple"
  },
  "pes ligeiros": {
    id: "fleet_of_foot_base",
    shortDescription: "+1.5m de bônus no seu deslocamento base.",
    fullDescription: "Sua velocidade física e pés ligeiros permitem que você se mova mais rápido que outros elfos comuns.",
    mechanicalEffects: [
      "Aumenta o deslocamento base em 1.5 metros."
    ],
    example: "Seu deslocamento de caminhada aumenta de 9 metros para 10.5 metros por turno.",
    complexity: "simple"
  },
  "idioma extra": {
    id: "extra_language",
    shortDescription: "Aprende um idioma adicional à sua escolha.",
    fullDescription: "Devido a sua vivência ou educação multicultural, você aprende a falar, ler e escrever uma língua extra.",
    mechanicalEffects: [
      "Ganha proficiência em 1 idioma adicional livre."
    ],
    example: "Você pode escolher falar o idioma Anão, Gigante ou Orc para se comunicar melhor em suas aventuras.",
    complexity: "simple"
  },
  "proficiencia extra": {
    id: "extra_proficiency",
    shortDescription: "Ganhe proficiência em uma perícia extra.",
    fullDescription: "Sua adaptabilidade permite que você comece sua jornada treinado em uma perícia à sua escolha.",
    mechanicalEffects: [
      "Proficiência em 1 perícia livre de sua escolha."
    ],
    example: "Você pode selecionar proficiência em Furtividade ou Atletismo para complementar sua classe.",
    complexity: "simple"
  },
  "talento ao nivel 1": {
    id: "variant_human_feat",
    shortDescription: "Ganha um Talento adicional no nível 1.",
    fullDescription: "A versatilidade dos humanos variantes permite que iniciem sua jornada com um Talento, fornecendo uma aptidão ou especialização mecânica única.",
    mechanicalEffects: [
      "Permite selecionar 1 Talento livre no nível 1."
    ],
    example: "Você começa com o talento 'Iniciante Arcano' ou 'Combatente de Duas Armas' desde o início do jogo.",
    complexity: "complex"
  },
  "1 truque de mago a escolha": {
    id: "high_elf_cantrip",
    shortDescription: "Aprende um truque livre da lista de Mago.",
    fullDescription: "Você conhece um truque de sua escolha da lista de magias de Mago. Inteligência é o atributo usado para conjurá-lo.",
    mechanicalEffects: [
      "Aprende 1 truque de Mago livre de sua escolha.",
      "Atributo de conjuração usado: Inteligência."
    ],
    example: "Você escolhe aprender o truque Prestidigitação ou Mãos Mágicas, podendo usá-los à vontade sem gastar espaços de magia.",
    complexity: "medium"
  },
  "truque de mago a escolha": {
    id: "high_elf_cantrip_base",
    shortDescription: "Aprende um truque livre da lista de Mago.",
    fullDescription: "Você conhece um truque de sua escolha da lista de magias de Mago. Inteligência é o atributo usado para conjurá-lo.",
    mechanicalEffects: [
      "Aprende 1 truque de Mago livre de sua escolha.",
      "Atributo de conjuração usado: Inteligência."
    ],
    example: "Você escolhe aprender o truque Prestidigitação ou Mãos Mágicas, podendo usá-los à vontade sem gastar espaços de magia.",
    complexity: "medium"
  },
  "magia drow inata": {
    id: "drow_magic",
    shortDescription: "Aprende magias drows de escuridão e chamas.",
    fullDescription: "Sua herança de elfo negro concede magias inatas. Você conhece o truque Globos de Luz, a magia Fogo Feérico no nível 3, e Escuridão no nível 5.",
    mechanicalEffects: [
      "Aprende o truque Globos de Luz no nível 1.",
      "Aprende Fogo Feérico no nível 3 (1x por descanso longo).",
      "Aprende Escuridão no nível 5 (1x por descanso longo).",
      "O atributo de conjuração usado é Carisma."
    ],
    example: "No nível 5, você pode invocar uma esfera de escuridão total para cegar inimigos ou cobrir a fuga do grupo.",
    complexity: "complex"
  },
  "treinamento com armas elficas": {
    id: "elf_weapon_training",
    shortDescription: "Proficiência com espadas e arcos.",
    fullDescription: "Você tem proficiência com espada longa, espada curta, arco longo e arco curto.",
    mechanicalEffects: [
      "Proficiência com espada longa, espada curta, arco longo e arco curto."
    ],
    example: "Como mago elfo, você pode usar um arco longo para atacar à distância somando seu bônus de proficiência na jogada.",
    complexity: "simple"
  },
  "treinamento com armaduras leves/medias": {
    id: "dwarven_armor_training",
    shortDescription: "Proficiência com armaduras leves e médias.",
    fullDescription: "Você tem proficiência com armaduras leves e armaduras médias devido ao treinamento tradicional das montanhas.",
    mechanicalEffects: [
      "Proficiência com armaduras leves e médias."
    ],
    example: "Seu mago anão da montanha pode vestir um gibão de peles ou brunea média sem sofrer penalidades de conjuração de magias.",
    complexity: "medium"
  },
  "resistencia contra veneno": {
    id: "poison_resistance",
    shortDescription: "Vantagem contra venenos e resistência a dano venenoso.",
    fullDescription: "Sua compleição física robusta torna você altamente resiliente a toxinas de qualquer tipo.",
    mechanicalEffects: [
      "Vantagem em testes de resistência contra ser envenenado.",
      "Resistência a dano de veneno (recebe apenas metade de dano desse tipo)."
    ],
    example: "Se for atingido por uma armadilha de dardos envenenados, você rola a salvaguarda com vantagem e divide por dois qualquer dano de veneno.",
    complexity: "medium"
  },
    // --- ADDITIONAL UNIQUE TRAITS ---
  "salto de coelho": {
    id: "rabbit_hop",
    shortDescription: "Ação bônus para pular sem provocar ataques de oportunidade.",
    fullDescription: "Você pode usar sua ação bônus para pular uma distância em pés igual a cinco vezes seu bônus de proficiência. Esse movimento não provoca ataques de oportunidade.",
    mechanicalEffects: [
      "Ação bônus para pular 5x seu bônus de proficiência sem provocar ataques de oportunidade."
    ],
    example: "Encurralado por inimigos, você usa sua ação bônus para dar um salto de coelho de 3 metros, escapando sem sofrer nenhum ataque de oportunidade.",
    complexity: "medium"
  },
  "prontidao harengon": {
    id: "harengon_trigger",
    shortDescription: "Adiciona bônus de proficiência à Iniciativa.",
    fullDescription: "Sua agilidade e reflexos de coelho permitem que você aja rapidamente ao início de um combate.",
    mechanicalEffects: [
      "Soma seu bônus de proficiência às jogadas de iniciativa."
    ],
    example: "Ao rolar iniciativa para começar uma batalha, você soma seu modificador de Destreza + seu bônus de proficiência.",
    complexity: "simple"
  },
  "tromba loxodon": {
    id: "loxodon_trunk",
    shortDescription: "Tromba versátil para interagir com objetos e realizar ataques desarmados.",
    fullDescription: "Sua tromba pode carregar até 5 vezes seu modificador de Força, realizar ações de manipular objetos e servir como arma natural para ataques desarmados.",
    mechanicalEffects: [
      "Permite interações físicas, empunhar tochas/armas leves ou agarrar usando a tromba."
    ],
    example: "Com as duas mãos segurando um escudo e uma espada, você usa sua tromba para abrir uma porta ou segurar uma tocha.",
    complexity: "medium"
  },
  "armadura natural": {
    id: "natural_armor_loxodon",
    shortDescription: "CA base de 12 + modificador de Constituição.",
    fullDescription: "Sua pele grossa e resistente protege você contra ataques. Sua Classe de Armadura (CA) se torna 12 + seu modificador de Constituição em vez de Destreza.",
    mechanicalEffects: [
      "Classe de Armadura básica calculada como 12 + Modificador de Constituição (incompatível com outras armaduras)."
    ],
    example: "Se seu bônus de CON é +3, sua CA inicial sem usar armadura alguma é 15.",
    complexity: "medium"
  },
  "resiliencia venenosa": {
    id: "poison_resilience_yuanti",
    shortDescription: "Imunidade a venenos e à condição Envenenado.",
    fullDescription: "Sua fisiologia serpentina torna você imune a toxinas e efeitos debilitantes de envenenamento.",
    mechanicalEffects: [
      "Imunidade a dano de veneno.",
      "Imunidade à condição Envenenado."
    ],
    example: "Você pode beber veneno propositalmente ou ser mordido por víboras sem sofrer nenhum efeito nocivo.",
    complexity: "simple"
  },
  "heranca elemental": {
    id: "elemental_heritage",
    shortDescription: "Resistência elemental baseada no seu elemento.",
    fullDescription: "Sua conexão com os planos elementais confere resistência a um tipo de dano dependendo de sua subraça (Fogo, Frio, Ácido ou Relâmpago).",
    mechanicalEffects: [
      "Resistência a dano baseado no elemento correspondente."
    ],
    example: "Um Genasi do Fogo possui resistência a dano de fogo; um Genasi da Água possui resistência a dano de ácido.",
    complexity: "simple"
  },
  "poder psionico": {
    id: "psionic_power_githyanki",
    shortDescription: "Conjura truques mentais e magias usando psiônica.",
    fullDescription: "Você conhece o truque Mãos Mágicas (invisível). Nos níveis 3 e 5, você aprende Salto e Passo Nebuloso, conjurando-os sem componentes materiais.",
    mechanicalEffects: [
      "Aprende Mãos Mágicas (invisível).",
      "Aprende Salto no nível 3 (1x/descanso longo).",
      "Aprende Passo Nebuloso no nível 5 (1x/descanso longo).",
      "Inteligência é o atributo de conjuração."
    ],
    example: "Você usa sua mente para puxar uma chave invisivelmente a 9 metros de distância sem falar ou mexer as mãos.",
    complexity: "complex"
  },
  "treinamento astral": {
    id: "astral_training",
    shortDescription: "Proficiência com espadas e armaduras leves.",
    fullDescription: "Você tem proficiência com espadas curtas, espadas longas, espadas grandes e armaduras leves devido ao treinamento militar astral.",
    mechanicalEffects: [
      "Proficiência com espada curta, espada longa, espada grande e armaduras leves."
    ],
    example: "Como um mago githyanki, você pode lutar empunhando uma espada grande e usando armadura de couro batido.",
    complexity: "medium"
  },
  "mente impenetravel": {
    id: "mental_discipline",
    shortDescription: "Vantagem contra ficar amedrontado e enfeitiçado.",
    fullDescription: "Sua mente blindada e disciplinada oferece resistência contra invasões psíquicas e manipulações mentais.",
    mechanicalEffects: [
      "Vantagem em testes de resistência contra ficar amedrontado (frightened) ou enfeitiçado (charmed)."
    ],
    example: "Um vampiro tenta enfeitiçar você usando o olhar. Você faz o teste de resistência com vantagem.",
    complexity: "simple"
  },
  "disciplina psionica": {
    id: "psionic_discipline_githzerai",
    shortDescription: "Mãos Mágicas mental e Escudo Arcano.",
    fullDescription: "Sua disciplina mental concede a habilidade de manipular objetos e se defender usando telecinese.",
    mechanicalEffects: [
      "Aprende Mãos Mágicas (invisível).",
      "Aprende Escudo Arcano no nível 3 (1x/descanso longo).",
      "Aprende Detectar Pensamentos no nível 5 (1x/descanso longo)."
    ],
    example: "Quando prestes a ser atingido por um golpe, você conjura mentalmente a magia Escudo Arcano para ganhar +5 na CA.",
    complexity: "complex"
  },
  "forma amorfa": {
    id: "amorphous_shape",
    shortDescription: "Vantagem contra agarres e passa em frestas estreitas.",
    fullDescription: "Seu corpo de plasma gelatinoso permite que você se esprema por frestas de até 2,5 cm de largura, além de dar vantagem para escapar de agarres.",
    mechanicalEffects: [
      "Vantagem em testes para escapar de agarrões ou amarras.",
      "Pode passar por espaços estreitos de até 2,5 cm (desde que não esteja carregando nada)."
    ],
    example: "Você escapa de amarras de corda deslizando seu corpo ou passa por baixo de uma porta trancada para explorar o outro lado.",
    complexity: "medium"
  },
  "carapaca camaleonica": {
    id: "chameleon_carapace",
    shortDescription: "Muda a cor do corpo para ganhar vantagem em Furtividade.",
    fullDescription: "Sua carapaça de quitina pode se misturar com os arredores, concedendo vantagem em testes de Furtividade.",
    mechanicalEffects: [
      "Vantagem em testes de Destreza (Furtividade) se não estiver usando armadura pesada."
    ],
    example: "Você encosta na parede de pedra cinza e sua pele assume a mesma cor, facilitando uma emboscada silenciosa.",
    complexity: "medium"
  },
  "bracos secundarios": {
    id: "secondary_arms",
    shortDescription: "Manipula objetos leves com braços extras.",
    fullDescription: "Você tem um par de braços menores que podem abrir portas, segurar escudos pequenos ou empunhar armas leves.",
    mechanicalEffects: [
      "Você pode manipular objetos leves ou empunhar armas com a propriedade Ligeira usando seus braços secundários."
    ],
    example: "Você pode segurar uma tocha e um escudo com seus braços principais enquanto usa os braços menores para recarregar uma besta de mão.",
    complexity: "complex"
  },
  "transformacao": {
    id: "shifting",
    shortDescription: "Ação bônus para adotar forma bestial temporária.",
    fullDescription: "Como ação bônus, você assume características selvagens de sua herança licantrópica. Ganha HP temporário e bônus específicos (como mais CA ou velocidade) dependendo da sua linhagem.",
    mechanicalEffects: [
      "Ação bônus: Assume forma bestial por 1 minuto. Ganha HP temporário igual a 2x seu bônus de proficiência + bônus de subraça (1x por descanso longo)."
    ],
    example: "No início da luta, você assume a forma selvagem, recebendo HP temporário para resistir aos golpes na linha de frente.",
    complexity: "complex"
  },
  "vinculo mental": {
    id: "mind_link",
    shortDescription: "Telepatia de até 18 metros.",
    fullDescription: "Você pode se comunicar telepaticamente com qualquer criatura que consiga ver em um raio de 18 metros.",
    mechanicalEffects: [
      "Telepatia com alcance de 18 metros. A criatura não precisa compartilhar seu idioma para entender, mas deve saber pelo menos uma língua."
    ],
    example: "Você avisa silenciosamente seu companheiro furtivo sobre o movimento dos guardas sem fazer nenhum barulho audível.",
    complexity: "medium"
  },
  "investida": {
    id: "charge_centaur",
    shortDescription: "Ataque de cascos bônus após correr em direção ao alvo.",
    fullDescription: "Se você se mover pelo menos 9 metros em linha reta em direção a uma criatura e atingi-la com um ataque corpo-a-corpo no mesmo turno, você pode usar uma ação bônus para desferir um ataque de cascos contra ela.",
    mechanicalEffects: [
      "Ação bônus de ataque de cascos após mover-se 9m em linha reta e acertar um golpe."
    ],
    example: "Você corre em alta velocidade contra o mago inimigo, atinge-o com sua lança e imediatamente desfere um chute de cascos usando sua ação bônus.",
    complexity: "medium"
  },
  "cascos": {
    id: "hooves",
    shortDescription: "Ataque desarmado com cascos causa 1d6 + FOR.",
    fullDescription: "Seus cascos traseiros são armas naturais poderosas, permitindo que você realize ataques desarmados letais.",
    mechanicalEffects: [
      "Ataque desarmado causa 1d6 + modificador de Força de dano de concussão."
    ],
    example: "Se estiver desarmado ou encurralado, você pode desferir patadas que causam 1d6 de dano contundente em vez de 1 ponto de soco comum.",
    complexity: "simple"
  },
  "chifres": {
    id: "horns_minotaur",
    shortDescription: "Chifres causam 1d6 + FOR de dano perfurante.",
    fullDescription: "Seus chifres pontiagudos são armas naturais eficientes que você pode usar para dar chifradas.",
    mechanicalEffects: [
      "Ataque desarmado com chifres causa 1d6 + modificador de Força de dano perfurante."
    ],
    example: "Você desfere uma cabeçada poderosa contra um guarda inimigo, perfurando a armadura dele com seus chifres.",
    complexity: "simple"
  },
  "arremetida com chifres": {
    id: "goring_rush",
    shortDescription: "Empurra oponentes usando chifres após atacar.",
    fullDescription: "Logo após atingir uma criatura com um ataque usando a ação de Correr (Dash) ou após atacar, você pode tentar empurrar o alvo a até 3 metros de distância como ação bônus.",
    mechanicalEffects: [
      "Ação bônus para empurrar criatura a 3 metros (teste de resistência de Força CD 8 + bônus de proficiência + FOR)."
    ],
    example: "Você ataca o guerreiro inimigo que está defendendo a ponte e usa os chifres para empurrá-lo direto no precipício.",
    complexity: "medium"
  },
  "passo escondido": {
    id: "hidden_step",
    shortDescription: "Torna-se invisível temporariamente como ação bônus.",
    fullDescription: "Como ação bônus, você pode se tornar magicamente invisível até o início do seu próximo turno ou até atacar, rolar dano ou forçar alguém a fazer teste de resistência.",
    mechanicalEffects: [
      "Ação bônus: Invisibilidade temporária até o início do seu próximo turno (usos por descanso longo igual ao bônus de proficiência)."
    ],
    example: "Cercado por guardas, você usa o Passo Escondido para sumir diante dos olhos deles e se reposicionar de forma segura.",
    complexity: "medium"
  },
  "bracos longos": {
    id: "long_limbs",
    shortDescription: "+1.5m de alcance em ataques corpo-a-corpo no seu turno.",
    fullDescription: "Quando você realiza um ataque corpo-a-corpo no seu turno, o alcance do seu ataque aumenta em 1.5 metros.",
    mechanicalEffects: [
      "+1.5 metros de alcance (reach) em ataques corpo-a-corpo desferidos no seu turno."
    ],
    example: "Empunhando uma espada comum (alcance 1.5m), você consegue golpear um inimigo posicionado a 3 metros de distância de você.",
    complexity: "medium"
  },
  "ataque surpresa": {
    id: "surprise_attack",
    shortDescription: "Causa +2d6 de dano em oponentes surpresos.",
    fullDescription: "Se você atingir uma criatura com um ataque no primeiro turno de combate e ela ainda não tiver agido na iniciativa, seu ataque causa 2d6 de dano extra.",
    mechanicalEffects: [
      "+2d6 de dano extra em ataques contra inimigos que ainda não agiram no primeiro turno de combate."
    ],
    example: "Você vence a iniciativa e dispara uma flecha contra o guarda desatento. A flecha causa o dano padrão da arma + 2d6 adicionais.",
    complexity: "medium"
  },
  "trabalho em equipe": {
    id: "fey_gift",
    shortDescription: "Ação de ajudar aliada concede bônus secundários.",
    fullDescription: "Você é treinado para atuar em sintonia com seus aliados. Ao usar a ação de Ajuda, você concede vantagens adicionais ao aliado auxiliado.",
    mechanicalEffects: [
      "Aprimora a ação de Ajuda: Concede bônus de velocidade, CA temporária ou HP temporário ao aliado (limite por descanso longo igual ao bônus de proficiência)."
    ],
    example: "Você ajuda o ladino a atacar e, graças ao Trabalho em Equipe, ele também ganha +3 de Classe de Armadura temporária.",
    complexity: "complex"
  },
  "salvaguarda do destino": {
    id: "saving_throw_fortune",
    shortDescription: "Adiciona bônus a jogadas falhas se aliados estiverem vendo.",
    fullDescription: "Sua determinação em não falhar na frente de seu clã permite que você adicione um bônus igual ao número de aliados visíveis a um teste de habilidade, ataque ou resistência falho.",
    mechanicalEffects: [
      "Adiciona +1 por aliado visível (máximo +5) em uma rolagem falha de d20 (1x por descanso curto/longo)."
    ],
    example: "Você erra uma salvaguarda importante por 3 pontos. Como há 3 aliados olhando para você, você soma +3 ao teste, convertendo o erro em sucesso.",
    complexity: "complex"
  },
    // --- REMAINING TRAITS & VARIANTS ---
  "magia inata": {
    id: "innate_magic_genasi",
    shortDescription: "Acesso a feitiços utilitários relacionados ao seu elemento natural.",
    fullDescription: "Sua centelha elemental permite conjurar feitiços mágicos relacionados ao seu plano de origem.",
    mechanicalEffects: [
      "Aprende magias adicionais conforme avança de nível baseado em seu elemento."
    ],
    example: "Um Genasi do Fogo pode conjurar a magia Produzir Chama livremente.",
    complexity: "medium"
  },
  "prender a respiracao": {
    id: "hold_breath",
    shortDescription: "Fica sem respirar por até 1 hora.",
    fullDescription: "Sua fisiologia excepcional permite que você prenda a respiração por longos períodos.",
    mechanicalEffects: [
      "Pode prender a respiração por até 1 hora."
    ],
    example: "Útil para atravessar rios profundos ou resistir a fumaças tóxicas temporariamente.",
    complexity: "simple"
  },
  "prender folego (1 hora)": {
    id: "hold_breath_variant",
    shortDescription: "Fica sem respirar por até 1 hora.",
    fullDescription: "Sua fisiologia excepcional permite que você prenda a respiração por até 1 hora.",
    mechanicalEffects: [
      "Pode prender a respiração por até 1 hora."
    ],
    example: "Você pode caminhar sob a água ou em câmaras sem oxigênio sem sofrer asfixia.",
    complexity: "simple"
  },
  "plumas silenciosas": {
    id: "silent_feathers",
    shortDescription: "Proficiência na perícia Furtividade.",
    fullDescription: "Suas asas e penas são desenhadas para voo silencioso, concedendo proficiência inata em Furtividade.",
    mechanicalEffects: [
      "Proficiência na perícia Furtividade."
    ],
    example: "Ao tentar passar despercebido por guardas, você adiciona seu bônus de proficiência ao teste de Destreza (Furtividade).",
    complexity: "simple"
  },
  "instintos agucados": {
    id: "natural_tracker",
    shortDescription: "Proficiência em perícias de sobrevivência ou sentidos.",
    fullDescription: "Seus instintos bestiais aguçados dão proficiência em perícias relacionadas ao rastreamento e percepção.",
    mechanicalEffects: [
      "Proficiência em Percepção, Sobrevivência ou Atletismo."
    ],
    example: "Você adiciona seu bônus de proficiência a testes de Sobrevivência para rastrear pegadas na floresta.",
    complexity: "simple"
  },
  "disciplina de espirito": {
    id: "mental_discipline_kalashtar",
    shortDescription: "Vantagem em testes de resistência de Sabedoria.",
    fullDescription: "Sua alma Kalashtar compartilhada com um espírito de luz protege sua mente de abalos.",
    mechanicalEffects: [
      "Vantagem em salvaguardas de Sabedoria."
    ],
    example: "Se for alvo de um efeito de medo ou confusão mental que exija salvaguarda de Sabedoria, você rola com vantagem.",
    complexity: "simple"
  },
  "magia dos firbolg": {
    id: "firbolg_magic",
    shortDescription: "Conjura Detecção de Magia e Disfarce-se.",
    fullDescription: "Você pode usar sua magia Firbolg para se ocultar ou detectar a presença de magia.",
    mechanicalEffects: [
      "Pode conjurar Detectar Magia e Disfarçar-se (1x por descanso curto/longo). Atributo: Sabedoria."
    ],
    example: "Você usa sua ação para se disfarçar como um elfo comum para caminhar na aldeia sem levantar suspeitas.",
    complexity: "medium"
  },
  "resistencia de pedra (reduz dano por 1d12 + con)": {
    id: "stones_endurance_alt",
    shortDescription: "Reação para reduzir dano sofrido em 1d12 + CON.",
    fullDescription: "Você canaliza a solidez das montanhas para ignorar o impacto físico de um golpe.",
    mechanicalEffects: [
      "Como reação, reduz o dano sofrido em 1d12 + modificador de Constituição (1x por descanso curto/longo)."
    ],
    example: "Você gasta sua reação ao ser golpeado por um machado, reduzindo drasticamente o dano sofrido.",
    complexity: "medium"
  },
  "garras gato": {
    id: "garras_gato",
    shortDescription: "Ataques desarmados causam dano cortante.",
    fullDescription: "Suas garras afiadas podem ser usadas para desferir golpes desarmados letais.",
    mechanicalEffects: [
      "Ataques desarmados causam 1d4 + modificador de Força de dano cortante."
    ],
    example: "Você arranha os oponentes causando 1d4 + FOR de dano mesmo sem empunhar nenhuma arma.",
    complexity: "simple"
  },
  "alma radiante (asas de luz e voo)": {
    id: "radiant_soul",
    shortDescription: "Asas de luz divina que concedem voo temporário.",
    fullDescription: "Como ação, você libera a energia divina interna, ganhando asas de luz, velocidade de voo e dano radiante bônus em seus ataques.",
    mechanicalEffects: [
      "Ação: Ganha velocidade de voo de 9m por 1 minuto.",
      "Causa dano radiante extra igual ao seu nível uma vez por turno em ataques/magias (1x por descanso longo)."
    ],
    example: "Você abre asas cintilantes, levanta voo acima dos inimigos e atinge o chefe deles com dano sagrado extra.",
    complexity: "complex"
  },
  "casca dura (ca base 17 fixa)": {
    id: "shell_defense_armor",
    shortDescription: "Carapaça natural fixa sua CA básica em 17.",
    fullDescription: "Sua carapaça de Tortle é extremamente resistente, servindo como uma armadura natural permanente de CA 17.",
    mechanicalEffects: [
      "Classe de Armadura básica fixada em 17. Incompatível com armaduras físicas comuns."
    ],
    example: "Mesmo sem usar nenhuma armadura comum, você mantém CA 17 fixa.",
    complexity: "medium"
  },
  "investida adrenalina": {
    id: "adrenalin_rush",
    shortDescription: "Ação bônus para se mover até um inimigo.",
    fullDescription: "Você pode usar sua ação bônus para correr em direção a uma criatura hostil.",
    mechanicalEffects: [
      "Permite mover-se até seu deslocamento em direção a um inimigo hostil como ação bônus."
    ],
    example: "Você corre em direção ao mago inimigo e desfere um ataque com sua espada no mesmo turno.",
    complexity: "medium"
  },
  "furia resoluta": {
    id: "relentless_fury",
    shortDescription: "Fica com 1 HP em vez de cair para 0 HP.",
    fullDescription: "Sua determinação orc permite ignorar golpes que derrubariam outros aventureiros.",
    mechanicalEffects: [
      "Se cair para 0 HP mas não morrer, fica com 1 HP (1x por descanso longo)."
    ],
    example: "Um inimigo causa dano suficiente para zerar seu HP, mas sua Fúria mantém você ativo com 1 HP.",
    complexity: "medium"
  },
  "resistencia radiante/necrotica": {
    id: "celestial_resistance_alt",
    shortDescription: "Resistência a dano necrótico e radiante.",
    fullDescription: "Sua herança celestial protege seu corpo contra a decomposição de energias necróticas e o calor radiante.",
    mechanicalEffects: [
      "Resistência a dano necrótico e radiante."
    ],
    example: "Você sofre apenas metade do dano de ataques de energia necrótica ou luz purificadora radiante.",
    complexity: "simple"
  },
  "resistencia a fogo": {
    id: "fire_resistance_subrace",
    shortDescription: "Resistência natural a dano de fogo.",
    fullDescription: "Sua herança infernal blinda seu corpo contra chamas intensas, reduzindo qualquer dano de fogo sofrido.",
    mechanicalEffects: [
      "Resistência a dano de fogo (metade do dano recebido)."
    ],
    example: "Ao ser atingido pela magia Bola de Fogo ou por um sopro de Dragão Vermelho, você divide o dano sofrido por dois.",
    complexity: "simple"
  },
  "truque taumaturgia inato": {
    id: "thaumaturgy_innate",
    shortDescription: "Aprende o truque Taumaturgia de forma inata.",
    fullDescription: "Você conhece o truque Taumaturgia e pode conjurá-lo mentalmente usando Carisma.",
    mechanicalEffects: [
      "Aprende o truque Taumaturgia. Atributo de conjuração: Carisma."
    ],
    example: "Você faz seus olhos brilharem ou a terra tremer levemente para assustar guardas locais.",
    complexity: "simple"
  },
  "truque maos magicas inato": {
    id: "mage_hand_innate",
    shortDescription: "Aprende o truque Mãos Mágicas de forma inata.",
    fullDescription: "Você conhece o truque Mãos Mágicas e pode conjurá-lo mentalmente usando Carisma.",
    mechanicalEffects: [
      "Aprende o truque Mãos Mágicas. Atributo de conjuração: Carisma."
    ],
    example: "Você cria uma mão espectral flutuante para pegar um copo a 9 metros de distância.",
    complexity: "simple"
  },
  "sopro de fogo (cone 4.5m)": {
    id: "breath_weapon_fire",
    shortDescription: "Sopro de fogo em cone de 4.5 metros.",
    fullDescription: "Você pode exalar fogo destrutivo contra seus inimigos.",
    mechanicalEffects: [
      "Ação: Exala chamas em cone de 4.5 metros. Dano escala com nível."
    ],
    example: "Você sopra chamas atingindo três goblins agrupados à sua frente.",
    complexity: "complex"
  },
  "sopro de eletricidade (linha 9m)": {
    id: "breath_weapon_lightning",
    shortDescription: "Sopro de eletricidade em linha de 9 metros.",
    fullDescription: "Você pode exalar uma linha destrutiva de energia elétrica.",
    mechanicalEffects: [
      "Ação: Exala raios em linha de 9 metros por 1.5 metros de largura."
    ],
    example: "Você dispara um relâmpago azul que atinge múltiplos inimigos enfileirados no corredor.",
    complexity: "complex"
  },
  "resistencia a eletrico": {
    id: "lightning_resistance",
    shortDescription: "Resistência natural a dano elétrico.",
    fullDescription: "Suas escamas azuis protegem seu corpo contra choques e relâmpagos.",
    mechanicalEffects: [
      "Resistência a dano elétrico (metade do dano elétrico recebido)."
    ],
    example: "Você sofre apenas metade do dano ao ser atingido por uma magia Relâmpago.",
    complexity: "simple"
  },
  "constituiçao poderosa": {
    id: "powerful_build_alt",
    shortDescription: "Conta como uma categoria de tamanho maior para carga.",
    fullDescription: "Sua musculatura colossal permite erguer, empurrar ou carregar o dobro de peso normal.",
    mechanicalEffects: [
      "Dobro da capacidade de carga e peso máximo de erguer/arrastar."
    ],
    example: "Você carrega baús e rochas pesadas com muito mais facilidade que outros aventureiros.",
    complexity: "simple"
  },
  "constituição poderosa": {
    id: "powerful_build_alt2",
    shortDescription: "Conta como uma categoria de tamanho maior para carga.",
    fullDescription: "Sua musculatura colossal permite erguer, empurrar ou carregar o dobro de peso normal.",
    mechanicalEffects: [
      "Dobro da capacidade de carga e peso máximo de erguer/arrastar."
    ],
    example: "Você carrega baús e rochas pesadas com muito mais facilidade que outros aventureiros.",
    complexity: "simple"
  },
  "instintos de gato": {
    id: "cat_talents",
    shortDescription: "Proficiência em Percepção e Furtividade.",
    fullDescription: "Sua herança felina concede proficiência inata nas perícias Percepção e Furtividade.",
    mechanicalEffects: [
      "Proficiência nas perícias Percepção e Furtividade."
    ],
    example: "Você adiciona seu bônus de proficiência a testes para se esconder nas sombras ou escutar barulhos.",
    complexity: "simple"
  },
    // --- SUBRACE TAG VARIANTS ---
  "robustez ana (+1 hp por nivel)": {
    id: "dwarven_toughness_variant",
    shortDescription: "+1 ponto de vida máximo por nível.",
    fullDescription: "Sua vitalidade excepcional de Anão da Colina concede vigor físico aprimorado, aumentando seus pontos de vida permanentemente.",
    mechanicalEffects: [
      "+1 ponto de vida máximo por nível do personagem."
    ],
    example: "Ao alcançar o nível 4, você terá 4 pontos de vida máximos a mais que um personagem anão padrão da montanha.",
    complexity: "simple"
  },
  "visao no escuro 18m": {
    id: "darkvision_18m",
    shortDescription: "Enxerga melhor em ambientes escuros.",
    fullDescription: "Você enxerga em luz fraca como se fosse luz plena dentro de um alcance de 18 metros. No escuro total, você enxerga como se fosse luz fraca, mas sem distinguir cores.",
    mechanicalEffects: [
      "Adiciona Visão no Escuro aos sentidos do personagem.",
      "Alcance: 18 metros."
    ],
    example: "Se o grupo entrar em uma caverna escura, seu personagem ainda consegue perceber formas, criaturas e caminhos próximos sem precisar de tochas.",
    complexity: "simple"
  },
  "constituicao poderosa": {
    id: "powerful_build_variant",
    shortDescription: "Conta como uma categoria de tamanho maior para carga.",
    fullDescription: "Sua musculatura colossal permite erguer, empurrar ou carregar o dobro de peso normal.",
    mechanicalEffects: [
      "Dobro da capacidade de carga e peso máximo de erguer/arrastar."
    ],
    example: "Você carrega baús e rochas pesadas com muito mais facilidade que outros aventureiros.",
    complexity: "simple"
  },
  "versatilidade em pericias (2 pericias a escolha)": {
    id: "skill_versatility_variant",
    shortDescription: "Proficiência em duas perícias de sua escolha.",
    fullDescription: "Sua herança híbrida permite que você escolha treinar em duas perícias quaisquer à sua escolha.",
    mechanicalEffects: [
      "Proficiência em duas perícias de sua escolha."
    ],
    example: "Durante a criação de ficha, você escolhe ganhar proficiência em Furtividade e Prestidigitação livres.",
    complexity: "simple"
  },
  "protecao integrada (+1 ca fixa)": {
    id: "integrated_protection_variant",
    shortDescription: "+1 de bônus na Classe de Armadura (CA).",
    fullDescription: "Sua armadura é embutida diretamente no seu corpo metálico/fibroso de Warforged, fornecendo proteção passiva inabalável.",
    mechanicalEffects: [
      "+1 de bônus permanente na Classe de Armadura (CA)."
    ],
    example: "Sua Classe de Armadura básica (sem armadura) passa a ser 11 + modificador de Destreza.",
    complexity: "simple"
  },
  "agilidade felina (dobra velocidade)": {
    id: "feline_agility_variant",
    shortDescription: "Dobra seu deslocamento por um turno.",
    fullDescription: "Sua fisiologia felina permite surtos de velocidade. Você pode dobrar seu deslocamento no combate. Após o uso, você deve passar um turno de combate sem se mover (0m) para recarregar.",
    mechanicalEffects: [
      "Dobra o deslocamento atual por 1 turno (requer 1 turno parado para recarregar)."
    ],
    example: "Se seu deslocamento é 9m, você ativa a habilidade para correr 18m em um único turno, correndo livremente no campo de batalha.",
    complexity: "medium"
  },
  "cascos (1d6 + for)": {
    id: "hooves_variant",
    shortDescription: "Ataque desarmado com cascos causa 1d6 + FOR.",
    fullDescription: "Seus cascos traseiros são armas naturais poderosas, permitindo que você realize ataques desarmados contundentes letais.",
    mechanicalEffects: [
      "Ataque desarmado causa 1d6 + modificador de Força de dano de concussão."
    ],
    example: "Se estiver desarmado ou encurralado, você pode desferir patadas que causam 1d6 de dano contundente.",
    complexity: "simple"
  },
  "garras (1d4)": {
    id: "claws_variant_1d4",
    shortDescription: "Ataques desarmados causam dano cortante.",
    fullDescription: "Suas garras afiadas podem ser usadas para desferir golpes desarmados letais.",
    mechanicalEffects: [
      "Seus ataques desarmados causam 1d4 + modificador de Força de dano cortante."
    ],
    example: "Desarmado em uma cela de prisão, você pode arranhar os guardas causando 1d4 + FOR de dano.",
    complexity: "simple"
  },
    // --- NEW ENRICHMENTS ---
  "ambicao humana": {
    id: "human_ambition",
    shortDescription: "Aptidão inata para aprender novos idiomas e culturas.",
    fullDescription: "Sua adaptabilidade inata permite que você absorva dialetos e comportamentos com extrema facilidade.",
    mechanicalEffects: [
      "Adiciona um idioma adicional livre de sua escolha."
    ],
    example: "Você pode selecionar o idioma Élfico ou Anão no nível 1 para negociar com mercadores de outras regiões.",
    complexity: "simple"
  },
  "sentidos agucados": {
    id: "keen_senses",
    shortDescription: "Proficiência natural na perícia Percepção.",
    fullDescription: "Como elfo, sua visão e audição são extremamente apuradas, concedendo proficiência inata em Percepção.",
    mechanicalEffects: [
      "Proficiência na perícia Percepção."
    ],
    example: "Você adiciona seu bônus de proficiência a testes para escutar passos de goblins se aproximando ou notar uma passagem secreta.",
    complexity: "simple"
  },
  "treinamento de combate": {
    id: "dwarven_combat_training",
    shortDescription: "Proficiência com machados e martelos tradicionais.",
    fullDescription: "Treinamento tradicional militar que confere maestria em machados de batalha, machadinhas, martelos leves e martelos de guerra.",
    mechanicalEffects: [
      "Proficiência com machados de batalha, machadinhas, martelos leves e martelos de guerra."
    ],
    example: "Mesmo jogando de Mago, você pode desferir ataques com um machado de batalha somando seu bônus de proficiência na jogada de acerto.",
    complexity: "simple"
  },
  "agilidade halfling": {
    id: "halfling_nimbleness",
    shortDescription: "Move-se pelo espaço de criaturas maiores.",
    fullDescription: "Seu tamanho pequeno permite que você passe correndo ou se esquive pelo mesmo espaço físico ocupado por criaturas de tamanho maior.",
    mechanicalEffects: [
      "Pode mover-se pelo espaço de qualquer criatura de tamanho Médio ou maior."
    ],
    example: "Você pode passar por baixo das pernas de um Ogro ou de um aliado Humano durante o combate para se reposicionar taticamente.",
    complexity: "medium"
  },
  "esperteza gnomica": {
    id: "gnome_cunning",
    shortDescription: "Vantagem contra magia em salvaguardas mentais.",
    fullDescription: "Sua mente afiada e sua natureza mágica protegem você contra magias que afetam seu intelecto ou sua força de vontade.",
    mechanicalEffects: [
      "Vantagem em testes de resistência de Inteligência, Sabedoria e Carisma contra magias."
    ],
    example: "Se um conjurador inimigo lançar a magia Riso Histérico (Sabedoria), você rola o dado de resistência duas vezes e escolhe o melhor resultado.",
    complexity: "medium"
  },
  "resistencia infernal": {
    id: "hellish_resistance",
    shortDescription: "Resistência natural a dano de fogo.",
    fullDescription: "Sua herança infernal blinda seu corpo contra chamas intensas, reduzindo qualquer dano de fogo sofrido.",
    mechanicalEffects: [
      "Resistência a dano de fogo (metade do dano recebido)."
    ],
    example: "Ao ser atingido pela magia Bola de Fogo ou por um sopro de Dragão Vermelho, você divide o dano sofrido por dois.",
    complexity: "simple"
  },
  "ataques selvagens": {
    id: "savage_attacks",
    shortDescription: "Rola um dado de dano extra em acertos críticos corpo-a-corpo.",
    fullDescription: "Ao desferir um acerto crítico com uma arma corpo-a-corpo, você pode rolar um dos dados de dano da arma uma vez adicional e somá-lo ao total.",
    mechanicalEffects: [
      "Rola 1 dado de dano adicional da arma em acertos críticos corpo-a-corpo."
    ],
    example: "Se você usa uma espadona (2d6) e consegue um crítico, você rola 4d6 (do crítico comum) + 1d6 (do Ataque Selvagem), totalizando 5d6.",
    complexity: "medium"
  },
  "protecao integrada": {
    id: "integrated_protection",
    shortDescription: "+1 permanente na Classe de Armadura (CA).",
    fullDescription: "Sua armadura é embutida diretamente no seu corpo metálico/fibroso de Warforged, fornecendo proteção passiva inabalável.",
    mechanicalEffects: [
      "+1 de bônus permanente na Classe de Armadura (CA)."
    ],
    example: "Sua Classe de Armadura básica (sem armadura) passa a ser 11 + modificador de Destreza.",
    complexity: "simple"
  },
  "resiliencia do construto": {
    id: "construct_resilience",
    shortDescription: "Vantagem contra envenenamento e imunidades biológicas.",
    fullDescription: "Você é um ser artificial vivo. Você não precisa comer, beber, respirar ou dormir, além de possuir vantagem contra envenenamento, resistência a veneno e imunidade a doenças.",
    mechanicalEffects: [
      "Vantagem em salvaguardas contra veneno.",
      "Resistência a dano de veneno.",
      "Imunidade a doenças.",
      "Não necessita comer, beber, respirar ou dormir."
    ],
    example: "Você pode caminhar no fundo do oceano sem se afogar ou atravessar uma nuvem de gás venenoso com muito menos riscos.",
    complexity: "medium"
  },
  "resistencia da pedra": {
    id: "stones_endurance",
    shortDescription: "Reação para reduzir dano sofrido em 1d12 + CON.",
    fullDescription: "Você canaliza a solidez das montanhas para ignorar o impacto físico de um golpe.",
    mechanicalEffects: [
      "Como reação, reduz o dano sofrido em 1d12 + modificador de Constituição (1x por descanso curto/longo)."
    ],
    example: "Um Orc atinge você com um golpe de 10 de dano. Você gasta sua reação, rola um d12 e tira 6 + 3 (seu bônus de CON) = 9. Você sofre apenas 1 de dano.",
    complexity: "medium"
  },
  "poderoso": {
    id: "powerful_build",
    shortDescription: "Conta como uma categoria de tamanho maior para carga.",
    fullDescription: "Sua musculatura e estatura colossais permitem que você carregue, empurre, erga ou arraste pesos massivos como se fosse uma criatura Grande.",
    mechanicalEffects: [
      "Sua capacidade de carga e peso máximo de empurrar/erguer são dobrados."
    ],
    example: "Você consegue carregar na mochila o equivalente ao dobro do peso padrão de outros aventureiros sem ficar sobrecarregado.",
    complexity: "simple"
  },
  "investida agressiva": {
    id: "aggressive",
    shortDescription: "Ação bônus para mover-se até um inimigo.",
    fullDescription: "Você pode usar sua ação bônus para se mover até seu deslocamento em direção a uma criatura hostil que você possa ver.",
    mechanicalEffects: [
      "Permite mover-se até seu deslocamento em direção a um inimigo usando uma Ação Bônus."
    ],
    example: "No seu turno, você usa a ação bônus para correr 9 metros até o arqueiro inimigo e depois usa sua ação principal para atacá-lo com sua espada.",
    complexity: "medium"
  },
  "poder fisico": {
    id: "menacing",
    shortDescription: "Proficiência na perícia Intimidação.",
    fullDescription: "Sua presença física imponente e intimidadora concede proficiência automática em Intimidação.",
    mechanicalEffects: [
      "Proficiência na perícia Intimidação."
    ],
    example: "Ao tentar interrogar um informante, você adiciona seu bônus de proficiência ao teste de Carisma (Intimidação).",
    complexity: "simple"
  },
  "versatilidade": {
    id: "skill_versatility",
    shortDescription: "Proficiência em duas perícias de sua escolha.",
    fullDescription: "Sua natureza meio-elfa confere adaptabilidade intelectual e prática, permitindo escolher treinamento em quaisquer duas habilidades.",
    mechanicalEffects: [
      "Proficiência em duas perícias de sua escolha."
    ],
    example: "Durante a criação de ficha, você escolhe ganhar proficiência em Furtividade e Prestidigitação livres.",
    complexity: "simple"
  },
  "agilidade felina": {
    id: "feline_agility",
    shortDescription: "Dobra seu deslocamento por um turno.",
    fullDescription: "Sua fisiologia felina permite surtos de velocidade. Você pode dobrar seu deslocamento no combate. Após o uso, você deve passar um turno de combate sem se mover (0m) para recarregar a habilidade.",
    mechanicalEffects: [
      "Dobra o deslocamento atual por 1 turno (requer 1 turno parado para recarregar)."
    ],
    example: "Se seu deslocamento é 9m, você ativa a habilidade para correr 18m em um único turno, correndo livremente no campo de batalha.",
    complexity: "medium"
  },
  "garras": {
    id: "claws",
    shortDescription: "Ataques desarmados causam dano cortante.",
    fullDescription: "Suas garras afiadas podem ser usadas para desferir golpes desarmados letais.",
    mechanicalEffects: [
      "Seus ataques desarmados causam 1d4 (ou 1d6 para Leonin) + modificador de Força de dano cortante."
    ],
    example: "Desarmado em uma cela de prisão, você pode arranhar os guardas causando 1d4 + FOR de dano em vez de apenas 1 de dano de soco comum.",
    complexity: "simple"
  },
  "voo": {
    id: "flight",
    shortDescription: "Velocidade de voo inata.",
    fullDescription: "Suas asas permitem que você voe livremente pelo ar. Você não pode voar se estiver usando armadura média ou pesada.",
    mechanicalEffects: [
      "Velocidade de voo de 9m (Fada) ou 15m (Aarakocra).",
      "Requer armadura leve ou nenhuma para voar."
    ],
    example: "Você pode voar por cima de um abismo ou de uma muralha de castelo para facilitar a travessia do grupo.",
    complexity: "medium"
  },
  "garras afiadas": {
    id: "talons",
    shortDescription: "Garras causam 1d4 + FOR de dano cortante.",
    fullDescription: "Suas garras de rapina são armas naturais afiadas, tornando seus ataques desarmados muito perigosos.",
    mechanicalEffects: [
      "Seus ataques desarmados causam 1d4 + modificador de Força de dano cortante."
    ],
    example: "Você ataca um inimigo desarmado usando seus pés de garras afiadas para rasgar a armadura dele.",
    complexity: "simple"
  },
  "aparencia fluida": {
    id: "shapechanger",
    shortDescription: "Altera sua forma física e voz como uma ação.",
    fullDescription: "Como ação, você pode mudar sua forma física, rosto, gênero, peso e voz para se parecer com qualquer outro humanoide de tamanho médio. Suas roupas e itens não mudam.",
    mechanicalEffects: [
      "Ação para metamorfosear-se em outro humanoide médio (sem alterar atributos ou equipamentos)."
    ],
    example: "Você assume a aparência exata de um guarda inimigo que acabou de nocautear para infiltrar-se em um acampamento militar.",
    complexity: "complex"
  },
  "instintos de metamorfo": {
    id: "changelings_instincts",
    shortDescription: "Proficiência em Enganação e Intuição.",
    fullDescription: "Sua mente adaptável concede aptidão social nata nas perícias Enganação e Intuição.",
    mechanicalEffects: [
      "Proficiência nas perícias Enganação e Intuição."
    ],
    example: "Você rola testes de Enganação com seu bônus de proficiência para mentir sobre sua identidade.",
    complexity: "simple"
  },
  "andarilho das trevas": {
    id: "spider_climb",
    shortDescription: "Escalar paredes mantendo as mãos livres.",
    fullDescription: "Você ganha deslocamento de escalada. A partir do nível 3, você pode escalar superfícies verticais e tetos mantendo suas mãos totalmente livres para lutar ou conjurar.",
    mechanicalEffects: [
      "Deslocamento de escalada igual ao de caminhada.",
      "Pode se mover de ponta-cabeça e em paredes mantendo as mãos livres (nível 3+)."
    ],
    example: "Você sobe nas paredes de uma caverna e ataca os inimigos lá embaixo com seu arco enquanto está de pé no teto.",
    complexity: "medium"
  },
  "mordida vampirica": {
    id: "vampiric_bite",
    shortDescription: "Mordida que drena vida e concede bônus.",
    fullDescription: "Sua mordida com presas é uma arma natural que causa dano perfurante. Quando você está com menos de metade do HP, a mordida pode curar você ou dar bônus na próxima jogada.",
    mechanicalEffects: [
      "Ataque natural de mordida (1d4 + CON de dano).",
      "Se estiver com menos de metade da vida, recupera HP igual ao dano ou adiciona o dano como bônus em um teste (limite: modificador de CON por descanso longo)."
    ],
    example: "Com apenas 5 HP, você morde um guarda inimigo, causa 6 de dano e recupera 6 pontos de vida imediatamente.",
    complexity: "complex"
  },
  "natureza imortal": {
    id: "deathless_nature",
    shortDescription: "Vantagem em testes de morte e imunidades biológicas.",
    fullDescription: "Você retornou do túmulo. Você não precisa comer, beber, respirar ou dormir, e possui vantagem em salvaguardas contra morte.",
    mechanicalEffects: [
      "Vantagem em testes de resistência contra a morte.",
      "Vantagem contra envenenamento e resistência a dano de veneno.",
      "Não necessita comer, beber, respirar ou dormir."
    ],
    example: "Ao cair a 0 HP, você rola os dados de salvaguarda de morte com vantagem, reduzindo drasticamente o risco de morrer definitivamente.",
    complexity: "medium"
  },
  "conhecimento de vidas passadas": {
    id: "knowledge_from_a_past_life",
    shortDescription: "Adiciona 1d6 a testes de perícias.",
    fullDescription: "Memórias vagas de suas vidas anteriores retornam para ajudar você. Você pode adicionar um d6 em um teste de perícia falho.",
    mechanicalEffects: [
      "Adiciona 1d6 a um teste de perícia (usos por descanso longo igual ao seu bônus de proficiência)."
    ],
    example: "Você falhou em um teste de História por apenas 2 pontos. Você ativa esta habilidade, rola um d6, tira 4 e transforma a falha em sucesso.",
    complexity: "medium"
  },
  "magia feerica": {
    id: "fey_magic",
    shortDescription: "Aprende Fogo Feérico e Aumentar/Reduzir.",
    fullDescription: "Sua conexão com o plano das fadas concede magias ilusórias e de alteração de tamanho inatas.",
    mechanicalEffects: [
      "Aprende o truque Chama Sagrada no nível 1.",
      "Aprende Fogo Feérico no nível 3 (1x/descanso longo).",
      "Aprende Aumentar/Reduzir no nível 5 (1x/descanso longo)."
    ],
    example: "Ao alcançar o nível 3, você pode conjurar Fogo Feérico uma vez por dia para dar vantagem aos ataques de todo o seu grupo contra inimigos invisíveis.",
    complexity: "complex"
  },
  "fuga agil": {
    id: "nimble_escape",
    shortDescription: "Desengajar ou Esconder-se como ação bônus.",
    fullDescription: "Sua estatura pequena e covardia natural ensinam a você como fugir ou se ocultar do perigo com extrema rapidez.",
    mechanicalEffects: [
      "Pode usar a ação de Desengajar ou Esconder-se como uma Ação Bônus em cada um de seus turnos."
    ],
    example: "Após golpear um inimigo com sua adaga, você usa a ação bônus de Desengajar para recuar sem sofrer ataques de oportunidade dele.",
    complexity: "medium"
  },
  "furia do baixinho": {
    id: "fury_of_the_small",
    shortDescription: "Dano extra contra criaturas maiores que você.",
    fullDescription: "Quando você atinge uma criatura com um ataque ou magia e ela é maior que você, pode somar seu nível ao dano.",
    mechanicalEffects: [
      "Soma seu nível ao dano contra alvos de tamanho maior (1x por descanso curto ou longo)."
    ],
    example: "Como um goblin de nível 5 atacando um urso-coruja (Grande), você ativa a habilidade e causa +5 de dano extra no seu golpe.",
    complexity: "medium"
  },
  "taticas de matilha": {
    id: "pack_tactics",
    shortDescription: "Vantagem em ataques se aliados estiverem perto do alvo.",
    fullDescription: "Você é treinado para lutar em grupo. Você ganha vantagem nas jogadas de ataque contra um alvo se tiver pelo menos um aliado a até 1,5m do alvo.",
    mechanicalEffects: [
      "Vantagem nas jogadas de ataque contra um alvo se houver um aliado ativo a até 1,5m dele."
    ],
    example: "Seu aliado guerreiro está engajado corpo a corpo com um guarda. Você ataca esse mesmo guarda e rola o dado de ataque com vantagem.",
    complexity: "medium"
  },
  "suplica grotesca": {
    id: "grovel_cower_and_beg",
    shortDescription: "Distrai inimigos para dar vantagem aos aliados.",
    fullDescription: "Como ação, você finge covardia e implora misericórdia, distraindo inimigos próximos até o fim do seu próximo turno. Seus aliados ganham vantagem em ataques contra eles.",
    mechanicalEffects: [
      "Ação: Concede vantagem nas jogadas de ataque de seus aliados contra inimigos a até 3 metros de você (1x por descanso curto/longo)."
    ],
    example: "Você chora e pede clemência. Os inimigos riem da sua fraqueza, permitindo que seus aliados façam ataques com vantagem pelas costas deles.",
    complexity: "complex"
  },
  "mimica": {
    id: "mimicry",
    shortDescription: "Imita perfeitamente qualquer som ou voz.",
    fullDescription: "Você pode imitar qualquer som ou voz que tenha ouvido. Ouvintes podem desmascarar a imitação se vencerem seu teste de Carisma (Enganação) com Sabedoria (Intuição).",
    mechanicalEffects: [
      "Pode imitar qualquer som/voz ouvido.",
      "Teste resistido de Carisma (Enganação) para convencer o ouvinte."
    ],
    example: "Você imita o som de moedas de ouro caindo para atrair um guarda para fora do posto de vigia.",
    complexity: "medium"
  },
  "especialista em falsificacao": {
    id: "expert_forgery",
    shortDescription: "Vantagem para copiar caligrafias e documentos.",
    fullDescription: "Sua habilidade kenku permite copiar perfeitamente escritas, assinaturas e selos de documentos.",
    mechanicalEffects: [
      "Vantagem em testes para falsificar documentos escritos ou selos."
    ],
    example: "Você cria uma carta de trânsito livre falsa assinada pelo barão local com vantagem no teste de falsificação.",
    complexity: "simple"
  },
  "anfibio": {
    id: "amphibious",
    shortDescription: "Respira no ar e sob a água livremente.",
    fullDescription: "Seu corpo é adaptado para sobreviver em ambientes terrestres e aquáticos com igual perfeição.",
    mechanicalEffects: [
      "Respira ar e água.",
      "Velocidade de natação igual ao seu deslocamento."
    ],
    example: "Você pode mergulhar em um poço profundo para puxar uma alavanca submersa sem o risco de se afogar.",
    complexity: "simple"
  },
  "controle sobre ar e agua": {
    id: "control_air_and_water",
    shortDescription: "Aprende Névoa, lufada de vento e Muralha de Água.",
    fullDescription: "Sua conexão com as profundezas permite manipular correntes de ar e água através de magias inatas.",
    mechanicalEffects: [
      "Aprende Névoa no nível 1.",
      "Aprende Lufada de Vento no nível 3 (1x/descanso longo).",
      "Aprende Muralha de Água no nível 5 (1x/descanso longo)."
    ],
    example: "Ao alcançar o nível 3, você pode conjurar Lufada de Vento para empurrar um inimigo em direção a um precipício.",
    complexity: "complex"
  },
  "defesa natural": {
    id: "natural_armor",
    shortDescription: "Carapaça natural fixa sua CA básica em 17.",
    fullDescription: "Sua carapaça de Tortle é incrivelmente rígida. Sua Classe de Armadura básica é 17. Você não se beneficia de armaduras comuns, mas pode usar escudos.",
    mechanicalEffects: [
      "Classe de Armadura básica fixada em 17 (incompatível com armaduras físicas, mas aceita escudos)."
    ],
    example: "Jogando como mago de Tortle, você inicia com CA 17 sem gastar espaços de magia ou depender de Destreza.",
    complexity: "medium"
  },
  "recolher-se": {
    id: "shell_defense",
    shortDescription: "Esconde-se na carapaça ganhando +4 na CA.",
    fullDescription: "Como ação, você se recolhe no casco. Enquanto estiver recolhido, ganha +4 na CA e vantagem em salvaguardas de Força e Constituição, mas fica caído, seu deslocamento se torna 0 e tem desvantagem em salvaguardas de Destreza.",
    mechanicalEffects: [
      "Ação para recolher-se: +4 na CA, vantagem em salvaguardas de FOR/CON.",
      "Fica Caído, desvantagem em salvaguardas de DES, deslocamento 0."
    ],
    example: "Ao ser emboscado por arqueiros, você se recolhe no casco, subindo sua CA para 21 até que seus aliados venham ajudar.",
    complexity: "complex"
  },
  "rugido assustador": {
    id: "daunting_roar",
    shortDescription: "Ação bônus para amedrontar inimigos próximos.",
    fullDescription: "Como ação bônus, você solta um rugido aterrorizante. Inimigos a até 9 metros devem fazer um teste de Sabedoria ou ficarão amedrontados por 1 turno.",
    mechanicalEffects: [
      "Ação Bônus: Força salvaguarda de SAB (CD 8 + proficiência + CON) ou inimigos ficam Amedrontados até o fim do seu próximo turno (1x por descanso curto/longo)."
    ],
    example: "Você ruge no meio da batalha, forçando o goblin à sua frente a ficar com medo, impedindo que ele se aproxime ou ataque você com facilidade.",
    complexity: "complex"
  },
  "resistencia magica": {
    id: "magic_resistance",
    shortDescription: "Vantagem em testes de resistência contra magias.",
    fullDescription: "Sua natureza feérica ou mística oferece uma blindagem natural contra encantamentos e sortilégios.",
    mechanicalEffects: [
      "Vantagem em todas as salvaguardas contra magias e efeitos mágicos."
    ],
    example: "Quando um feiticeiro inimigo conjura Bola de Fogo ou Sugestão contra você, você faz o teste de resistência rolando dois dados e escolhendo o maior.",
    complexity: "medium"
  },
  "saltos feericos": {
    id: "mirthful_leaps",
    shortDescription: "Adiciona 1d8 à distância dos saltos.",
    fullDescription: "Sua natureza ágil de sátiro permite que você salte distâncias surpreendentes.",
    mechanicalEffects: [
      "Sempre que saltar, rola 1d8 e adiciona o resultado em pés à distância do salto."
    ],
    example: "Para cruzar um fosso de espinhos, você faz o salto padrão e rola 1d8 extra para garantir que alcançará a outra extremidade com segurança.",
    complexity: "medium"
  },
  "robustez ana": {
    id: "dwarven_toughness",
    shortDescription: "+1 ponto de vida máximo por nível.",
    fullDescription: "Sua vitalidade excepcional de Anão da Colina concede vigor físico aprimorado, aumentando seus pontos de vida permanentemente.",
    mechanicalEffects: [
      "+1 ponto de vida máximo por nível do personagem."
    ],
    example: "Ao alcançar o nível 4, você terá 4 pontos de vida máximos a mais que um personagem anão padrão da montanha.",
    complexity: "simple"
  },
  "furtividade natural": {
    id: "naturally_stealthy",
    shortDescription: "Esconde-se atrás de aliados ou inimigos maiores.",
    fullDescription: "Você é tão pequeno que consegue tentar se ocultar no meio do combate usando o corpo de criaturas maiores como escudo visual.",
    mechanicalEffects: [
      "Permite usar a ação de Esconder-se mesmo quando estiver sendo obscurecido apenas por uma criatura de tamanho Médio ou maior."
    ],
    example: "Você corre para trás do guerreiro Humano aliado e usa sua ação bônus para se Esconder, preparando um ataque furtivo.",
    complexity: "medium"
  },
  "mascara da natureza": {
    id: "mask_of_the_wild",
    shortDescription: "Esconde-se em fenômenos naturais leves.",
    fullDescription: "Você pode tentar se esconder mesmo quando estiver apenas levemente obscurecido por folhagens, chuva forte, neve caindo, neblina ou outro fenômeno natural.",
    mechanicalEffects: [
      "Permite usar a ação de Esconder-se quando levemente obscurecido por condições naturais (névoa, chuva, folhagem)."
    ],
    example: "Em uma floresta sob chuva leve, você usa a ação de Esconder-se no meio dos arbustos para surpreender patrulhas inimigas.",
    complexity: "medium"
  },
  "visao no escuro superior": {
    id: "superior_darkvision",
    shortDescription: "Enxerga na escuridão a até 36 metros.",
    fullDescription: "Sua adaptação ao Subterrâneo (Underdark) dobra o alcance de sua visão no escuro padrão.",
    mechanicalEffects: [
      "Visão no Escuro ampliada para 36 metros de alcance."
    ],
    example: "Enquanto outros enxergam apenas formas borradas a 18 metros, você monitora perfeitamente o túnel da caverna até 36 metros.",
    complexity: "simple"
  },
  "visao no escuro superior (24m)": {
    id: "superior_darkvision_24",
    shortDescription: "Enxerga na escuridão a até 24 metros.",
    fullDescription: "Sua adaptação à escuridão subterrânea confere um alcance estendido para sua visão no escuro.",
    mechanicalEffects: [
      "Visão no Escuro ampliada para 24 metros de alcance."
    ],
    example: "Você enxerga ameaças no escuro antes que elas entrem no campo de visão padrão de 18 metros do restante do grupo.",
    complexity: "simple"
  },
  "ilusionista natural": {
    id: "natural_illusionist",
    shortDescription: "Aprende o truque Ilusão Menor.",
    fullDescription: "Sua afinidade inata com a magia feérica concede o conhecimento permanente do truque Ilusão Menor.",
    mechanicalEffects: [
      "Aprende o truque Ilusão Menor. Inteligência é o atributo de conjuração deste truque."
    ],
    example: "Você cria o som de passos falsos se aproximando de um guarda para fazê-lo olhar na direção oposta à que você vai passar.",
    complexity: "simple"
  },
  "geringonca mecanica": {
    id: "tinker",
    shortDescription: "Cria pequenos dispositivos mecânicos funcionais.",
    fullDescription: "Você pode gastar tempo e materiais para construir até três pequenos dispositivos mecânicos (um acendedor de fogo, um brinquedo mecânico ou uma caixa de música).",
    mechanicalEffects: [
      "Permite construir e possuir até 3 pequenos brinquedos/dispositivos mecânicos ativos simultaneamente."
    ],
    example: "Você liga um brinquedo mecânico de corda que anda e faz barulho para distrair um cão de guarda enquanto você invade a mansão.",
    complexity: "complex"
  },
  "falar com feras pequenas": {
    id: "speak_with_small_beasts",
    shortDescription: "Comunica ideias simples com pequenos animais.",
    fullDescription: "Através de sons e gestos, você pode comunicar ideias simples para feras pequenas ou menores (como esquilos, ratos e pássaros).",
    mechanicalEffects: [
      "Permite comunicar-se verbalmente e interpretar reações de animais de tamanho Pequeno ou Miúdo."
    ],
    example: "Você oferece um pedaço de queijo a um camundongo e pergunta a direção por onde os guardas da masmorra passaram.",
    complexity: "medium"
  },
  "conhecimento de artifice": {
    id: "artificers_lore",
    shortDescription: "Dobra proficiência em testes de itens mágicos/alquímicos.",
    fullDescription: "Sua afinidade com engenharia dobra seu bônus de proficiência em testes de História relacionados a itens mágicos, dispositivos mecânicos ou alquímicos.",
    mechanicalEffects: [
      "Dobra o bônus de proficiência em testes de História (Inteligência) sobre dispositivos tecnológicos ou mágicos."
    ],
    example: "Ao examinar as runas de um relógio de sol arcano antigo, você rola Inteligência (História) somando o dobro do seu bônus de proficiência.",
    complexity: "medium"
  },
  "camuflagem de pedra": {
    id: "stone_camouflage",
    shortDescription: "Vantagem em testes de Furtividade em terreno rochoso.",
    fullDescription: "Você possui uma habilidade natural de se misturar às rochas e superfícies minerais das cavernas profundas.",
    mechanicalEffects: [
      "Vantagem em testes de Destreza (Furtividade) realizados para se esconder em terreno rochoso ou subterrâneo."
    ],
    example: "Ao tentar passar despercebido por patrulhas drow em um túnel rochoso, você rola Furtividade com dois dados e escolhe o melhor.",
    complexity: "simple"
  },
  "resiliencia duergar": {
    id: "duergar_resilience",
    shortDescription: "Vantagem contra ilusões e feitiços, além de resistência a veneno.",
    fullDescription: "Forjados no sofrimento psíquico das profundezas, os duergas possuem uma mente blindada contra truques e um corpo resistente a toxinas.",
    mechanicalEffects: [
      "Vantagem em salvaguardas contra ilusões e contra ser enfeitiçado ou paralisado.",
      "Vantagem em salvaguardas contra veneno e resistência a dano de veneno."
    ],
    example: "Se um devorador de mentes tentar paralisá-lo ou um feiticeiro tentar encantá-lo, você realiza o teste de resistência com vantagem.",
    complexity: "medium"
  },
  "magia duergar": {
    id: "duergar_magic",
    shortDescription: "Capacidade inata de Aumentar tamanho e ficar Invisível.",
    fullDescription: "A partir do 3º nível, você pode conjurar a magia Aumentar/Reduzir em si mesmo sem gastar componentes. A partir do 5º nível, pode conjurar Invisibilidade em si mesmo.",
    mechanicalEffects: [
      "Nível 3: Aumentar/Reduzir (apenas em si mesmo, 1x por descanso longo ou gastando espaços).",
      "Nível 5: Invisibilidade (apenas em si mesmo, 1x por descanso longo ou gastando espaços).",
      "Atributo de conjuração: Inteligência, Sabedoria ou Carisma (à sua escolha)."
    ],
    example: "Em combate, você ativa seu poder inato para dobrar de tamanho e causar +1d4 de dano extra em todos os ataques corpo a corpo.",
    complexity: "complex"
  },
  "passo feerico": {
    id: "fey_step",
    shortDescription: "Teleporte feérico como ação bônus até 9 metros.",
    fullDescription: "Com um pensamento, você desaparece em uma névoa mágica e reaparece em um espaço desocupado que possa ver a até 9 metros de distância.",
    mechanicalEffects: [
      "Ação Bônus para teleportar até 9 metros num espaço visível.",
      "Usos iguais ao bônus de proficiência por descanso longo.",
      "A partir do nível 3, ganha efeitos extras dependendo da sua Estação Feérica atual (Outono, Inverno, Primavera ou Verão)."
    ],
    example: "Você usa Passo Feérico como ação bônus para atravessar um penhasco e reaparecer atrás das linhas inimigas.",
    complexity: "medium"
  },
  "bencao da rainha dos corvos": {
    id: "blessing_of_the_raven_queen",
    shortDescription: "Teleporte sombrio com resistência a todo tipo de dano.",
    fullDescription: "Você se dissolve em um enxame fantasmagórico de corvos sombrios, teleportando-se a até 9 metros de distância como ação bônus.",
    mechanicalEffects: [
      "Teleporte de 9 metros como Ação Bônus (usos = bônus de proficiência por descanso longo).",
      "A partir do nível 3, após teleportar você ganha resistência a TODOS os tipos de dano até o início do seu próximo turno."
    ],
    example: "Ao ser cercado por inimigos, você se dissipa em corvos e surge em segurança, reduzindo qualquer dano sofrido no turno inimigo pela metade.",
    complexity: "complex"
  },
  "crianca do mar": {
    id: "child_of_the_sea",
    shortDescription: "Respiração aquática, deslocamento de natação e resistência marinha.",
    fullDescription: "Seu corpo é perfeitamente adaptado à pressão e à vida nas profundezas dos oceanos.",
    mechanicalEffects: [
      "Pode respirar ar e água fluentemente.",
      "Deslocamento de natação igual a 9 metros.",
      "Resistência a dano de frio."
    ],
    example: "Você mergulha em um lago subterrâneo sem precisar de poções ou magias para respirar e avança nadando rapidamente.",
    complexity: "simple"
  },
  "fala silenciosa": {
    id: "silent_speech",
    shortDescription: "Telepatia até 9 metros com qualquer criatura inteligente.",
    fullDescription: "Você pode falar mentalmente com qualquer criatura que consiga ver a até 9 metros de distância.",
    mechanicalEffects: [
      "Alcance telepático de 9 metros.",
      "O alvo precisa compreender pelo menos um idioma, mas não precisa ser o mesmo que o seu."
    ],
    example: "Durante uma missão de espionagem, você transmite instruções silenciosas ao seu companheiro ladino sem emitir nenhum som.",
    complexity: "simple"
  }
};

export function hasUsefulFeatureDetails(feature: RacialFeatureDetail | null): boolean {
  return Boolean(
    feature?.fullDescription ||
    feature?.example ||
    (Array.isArray(feature?.mechanicalEffects) && feature.mechanicalEffects.length > 0)
  );
}

export const getFeatureDetail = (name: string, fallbackDesc: string): RacialFeatureDetail => {
  const normalized = normalizeFeatureName(name);
  const dbEntry = RACIAL_FEATURES_DB[normalized];
  if (dbEntry) {
    return {
      id: dbEntry.id,
      name,
      shortDescription: dbEntry.shortDescription,
      fullDescription: dbEntry.fullDescription,
      mechanicalEffects: dbEntry.mechanicalEffects,
      example: dbEntry.example,
      complexity: dbEntry.complexity
    };
  }
  return {
    id: `custom_${normalized}`,
    name,
    shortDescription: fallbackDesc,
    complexity: "simple"
  };
};
