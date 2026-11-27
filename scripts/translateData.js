const fs = require('fs/promises');
const path = require('path');

const DICT_CLASSES = {
  "barbarian": "Bárbaro",
  "bard": "Bardo",
  "cleric": "Clérigo",
  "druid": "Druida",
  "fighter": "Guerreiro",
  "monk": "Monge",
  "paladin": "Paladino",
  "ranger": "Patrulheiro",
  "rogue": "Ladino",
  "sorcerer": "Feiticeiro",
  "warlock": "Bruxo",
  "wizard": "Mago"
};

const DICT_RACES = {
  "human": "Humano",
  "elf": "Elfo",
  "dwarf": "Anão",
  "halfling": "Halfling",
  "tiefling": "Tiefling",
  "gnome": "Gnomo",
  "half-elf": "Meio-Elfo",
  "half-orc": "Meio-Orc",
  "dragonborn": "Draconato"
};

const DICT_SPELLS = {
  "acid-arrow": "Flecha Ácida de Melf",
  "acid-splash": "Espirro de Ácido",
  "aid": "Ajuda",
  "alarm": "Alarme",
  "alter-self": "Alterar-se",
  "animal-friendship": "Amizade Animal",
  "animal-messenger": "Mensageiro Animal",
  "animal-shapes": "Formas Animais",
  "animate-dead": "Animar Mortos",
  "animate-objects": "Animar Objetos",
  "antilife-shell": "Carapaça Antivida",
  "antimagic-field": "Campo Antimagia",
  "antipathy-sympathy": "Antipatia/Simpatia",
  "astral-projection": "Projeção Astral",
  "augury": "Augúrio",
  "awaken": "Despertar",
  "bane": "Perdição",
  "banishment": "Banimento",
  "barkskin": "Pele de Árvore",
  "beacon-of-hope": "Farol de Esperança",
  "bestow-curse": "Rogar Praga",
  "black-tentacles": "Tentáculos Negros de Evard",
  "blade-barrier": "Barreira de Lâminas",
  "bless": "Abençoar",
  "blight": "Definhamento",
  "blindness-deafness": "Cegueira/Surdez",
  "blink": "Lampejo",
  "blur": "Desfoque",
  "burning-hands": "Mãos Flamejantes",
  "call-lightning": "Convocação de Relâmpagos",
  "calm-emotions": "Acalmar Emoções",
  "chain-lightning": "Corrente de Relâmpagos",
  "charm-person": "Enfeitiçar Pessoa",
  "chill-touch": "Toque Arrepiante",
  "circle-of-death": "Círculo da Morte",
  "clairvoyance": "Clarividência",
  "clone": "Clone",
  "cloudkill": "Nuvem Mortal",
  "color-spray": "Leque de Cores",
  "command": "Comando",
  "commune": "Comunhão",
  "commune-with-nature": "Comunhão com a Natureza",
  "comprehend-languages": "Compreender Idiomas",
  "cone-of-cold": "Cone de Frio",
  "confusion": "Confusão",
  "conjure-animals": "Conjurar Animais",
  "conjure-celestial": "Conjurar Celestial",
  "conjure-elemental": "Conjurar Elemental",
  "conjure-fey": "Conjurar Ser Fada",
  "conjure-minor-elementals": "Conjurar Elementais Menores",
  "conjure-woodland-beings": "Conjurar Seres da Floresta",
  "contact-other-plane": "Contatar Outro Plano",
  "contagion": "Contágio",
  "contingency": "Contingência",
  "create-food-and-water": "Criar Comida e Água",
  "create-undead": "Criar Mortos-Vivos",
  "create-or-destroy-water": "Criar ou Destruir Água",
  "cure-wounds": "Curar Ferimentos",
  "darkness": "Escuridão",
  "darkvision": "Visão no Escuro",
  "daylight": "Luz do Dia",
  "death-ward": "Salvaguarda contra a Morte",
  "delayed-blast-fireball": "Bola de Fogo Controlada",
  "demiplane": "Demiplano",
  "detect-evil-and-good": "Detectar o Bem e o Mal",
  "detect-magic": "Detectar Magia",
  "detect-poison-and-disease": "Detectar Veneno e Doença",
  "detect-thoughts": "Detectar Pensamentos",
  "dimension-door": "Porta Dimensional",
  "disguise-self": "Disfarçar-se",
  "disintegrate": "Desintegrar",
  "dispel-evil-and-good": "Dissipar o Bem e o Mal",
  "dispel-magic": "Dissipar Magia",
  "divination": "Adivinhação",
  "divine-favor": "Favor Divino",
  "divine-word": "Palavra Divina",
  "dominate-beast": "Dominar Besta",
  "dominate-monster": "Dominar Monstro",
  "dominate-person": "Dominar Pessoa",
  "dream": "Sonho",
  "earthquake": "Terremoto",
  "eldritch-blast": "Rajada Mística",
  "enhance-ability": "Aprimorar Habilidade",
  "enlarge-reduce": "Ampliar/Reduzir",
  "entangle": "Constrição",
  "enthrall": "Cativar",
  "etherealness": "Forma Etérea",
  "expeditious-retreat": "Recuo Acelerado",
  "eyebite": "Mordida de Olho",
  "fabricate": "Fabricar",
  "faerie-fire": "Fogo das Fadas",
  "fear": "Medo",
  "feather-fall": "Queda Suave",
  "feeblemind": "Estupidez",
  "find-familiar": "Encontrar Familiar",
  "find-steed": "Encontrar Montaria",
  "find-traps": "Detectar Armadilhas",
  "find-the-path": "Encontrar o Caminho",
  "finger-of-death": "Dedo da Morte",
  "fire-bolt": "Raio de Fogo",
  "fire-shield": "Escudo de Fogo",
  "fire-storm": "Tempestade de Fogo",
  "fireball": "Bola de Fogo",
  "flame-blade": "Lâmina Flamejante",
  "flame-strike": "Coluna de Chamas",
  "flaming-sphere": "Esfera Flamejante",
  "fly": "Voo",
  "fog-cloud": "Nuvem de Névoa",
  "forbiddance": "Interdição",
  "forcecage": "Gaiola de Força",
  "foresight": "Previsão",
  "freedom-of-movement": "Movimentação Livre",
  "gaseous-form": "Forma Gasosa",
  "gate": "Portal",
  "geas": "Missão",
  "gentle-repose": "Repouso Suave",
  "giant-insect": "Inseto Gigante",
  "glibness": "Lábia",
  "globe-of-invulnerability": "Globo de Invulnerabilidade",
  "glyph-of-warding": "Glifo de Proteção",
  "goodberry": "Fruta de Bons Frutos",
  "grease": "Graxa",
  "greater-invisibility": "Invisibilidade Maior",
  "greater-restoration": "Restauração Maior",
  "guards-and-wards": "Guardas e Protetores",
  "guidance": "Orientação",
  "guiding-bolt": "Fogo Guia",
  "gust-of-wind": "Rajada de Vento",
  "hallow": "Consagrar",
  "hallucinatory-terrain": "Terreno Alucinatório",
  "harm": "Dano",
  "haste": "Velocidade",
  "heal": "Curar",
  "healing-word": "Palavra de Cura",
  "heat-metal": "Esquentar Metal",
  "heroes-feast": "Banquete dos Heróis",
  "heroism": "Heroísmo",
  "hold-beast": "Imobilizar Besta",
  "hold-monster": "Imobilizar Monstro",
  "hold-person": "Imobilizar Pessoa",
  "holy-aura": "Aura Sagrada",
  "hunters-mark": "Marca do Caçador",
  "hypnotic-pattern": "Padrão Hipnótico",
  "ice-storm": "Tempestade de Gelo",
  "identify": "Identificar",
  "illusory-script": "Escrita Ilusória",
  "imprisonment": "Aprisionamento",
  "incendiary-cloud": "Nuvem Incendiária",
  "inflict-wounds": "Infligir Ferimentos",
  "insect-plague": "Praga de Insetos",
  "instant-summoning": "Invocação Instantânea de Drawmij",
  "intellect-fortress": "Fortaleza Intelectual",
  "invisibility": "Invisibilidade",
  "jump": "Salto",
  "knock": "Arrombamento",
  "legend-lore": "Lendas e Histórias",
  "lesser-restoration": "Restauração Menor",
  "levitate": "Levitação",
  "light": "Luz",
  "lightning-bolt": "Relâmpago",
  "locate-animals-or-plants": "Localizar Animais ou Plantas",
  "locate-creature": "Localizar Criatura",
  "locate-object": "Localizar Objeto",
  "longstrider": "Passos Largos",
  "mage-armor": "Armadura Arcana",
  "mage-hand": "Mão Arcana",
  "magic-circle": "Círculo Mágico",
  "magic-jar": "Recipiente Mágico",
  "magic-missile": "Mísseis Mágicos",
  "magic-mouth": "Boca Mágica",
  "magic-weapon": "Arma Mágica",
  "magnificent-mansion": "Mansão Magnífica de Mordenkainen",
  "major-image": "Imagem Maior",
  "mass-cure-wounds": "Curar Ferimentos em Massa",
  "mass-heal": "Cura em Massa",
  "mass-healing-word": "Palavra de Cura em Massa",
  "mass-suggestion": "Sugestão em Massa",
  "maze": "Labirinto",
  "meld-into-stone": "Mesclar-se à Rocha",
  "mending": "Remendar",
  "message": "Mensagem",
  "mind-blank": "Mente Vazia",
  "minor-illusion": "Ilusão Menor",
  "mirage-arcane": "Miragem Arcana",
  "mirror-image": "Reflexos",
  "mislead": "Desorientar",
  "misty-step": "Passo Nebuloso",
  "modify-memory": "Modificar Memória",
  "moonbeam": "Raio Lunar",
  "move-earth": "Mover Terra",
  "non-detection": "Não-Detecção",
  "pass-without-trace": "Passos sem Pegadas",
  "passwall": "Transpor Paredes",
  "phantom-steed": "Montaria Fantasmagórica",
  "planar-binding": "Ligação Planar",
  "planar-ally": "Aliado Planar",
  "plane-shift": "Deslocamento de Plano",
  "plant-growth": "Crescimento de Plantas",
  "poison-spray": "Borrifo de Veneno",
  "polymorph": "Polimorfismo",
  "power-word-kill": "Palavra de Poder Matar",
  "power-word-pain": "Palavra de Poder Dor",
  "power-word-stun": "Palavra de Poder Atordoar",
  "prayer-of-healing": "Prece de Cura",
  "prestidigitation": "Prestidigitação",
  "prismatic-spray": "Leque Prismático",
  "prismatic-wall": "Muralha Prismática",
  "private-sanctum": "Santuário Privado",
  "produce-flame": "Produzir Chama",
  "project-image": "Projetar Imagem",
  "protection-from-energy": "Proteção contra Energia",
  "protection-from-evil-and-good": "Proteção contra o Mal e o Bem",
  "protection-from-poison": "Proteção contra Veneno",
  "purify-food-and-drink": "Purificar Comida e Bebida",
  "raise-dead": "Reviver os Mortos",
  "ray-of-enfeeblement": "Raio de Enfraquecimento",
  "ray-of-frost": "Raio de Gelo",
  "regenerate": "Regenerar",
  "reincarnate": "Reencarnar",
  "remove-curse": "Remover Maldição",
  "resilient-sphere": "Esfera Resiliente de Otiluke",
  "resistance": "Resistência",
  "resurrect-dead": "Ressurreição",
  "reverse-gravity": "Gravidade Reversa",
  "revivify": "Revivificar",
  "sacred-flame": "Chama Sagrada",
  "sanctuary": "Santuário",
  "scrying": "Espreitar",
  "searing-smite": "Golpe Ardente",
  "see-invisibility": "Ver Invisibilidade",
  "seeming": "Aparência",
  "sending": "Enviar Mensagem",
  "sequester": "Isolar",
  "shapechange": "Alterar Forma",
  "shatter": "Despedaçar",
  "shield": "Escudo",
  "shield-of-faith": "Escudo da Fé",
  "shillelagh": "Bordão Mágico (Shillelagh)",
  "shocking-grasp": "Toque Chocante",
  "silence": "Silêncio",
  "silent-image": "Imagem Silenciosa",
  "simulacrum": "Simulacro",
  "sleep": "Sono",
  "sleet-storm": "Tempestade de Granizo",
  "slow": "Lentidão",
  "speak-with-animals": "Falar com Animais",
  "speak-with-dead": "Falar com os Mortos",
  "speak-with-plants": "Falar com Plantas",
  "spider-climb": "Patas de Aranha",
  "spike-growth": "Crescimento de Espinhos",
  "spirit-guardians": "Guardiões Espirituais",
  "spiritual-weapon": "Arma Espiritual",
  "stinking-cloud": "Nuvem Fétida",
  "stone-shape": "Moldar Rocha",
  "stoneskin": "Pele de Pedra",
  "storm-of-venenge": "Tempestade da Vingança",
  "suggestion": "Sugestão",
  "sunbeam": "Raio de Sol",
  "sunburst": "Explosão Solar",
  "swift-quiver": "Aljava Veloz",
  "symbol": "Símbolo",
  "tashas-hideous-laughter": "Riso Histérico de Tasha",
  "telekinesis": "Telecinésia",
  "telepathy": "Telepatia",
  "teleport": "Teletransporte",
  "teleportation-circle": "Círculo de Teletransporte",
  "tensers-floating-disk": "Disco Flutuante de Tenser",
  "thunderwave": "Onda Trovejante",
  "time-stop": "Parada do Tempo",
  "tiny-hut": "Cabana de Tiny",
  "tongues": "Idiomas",
  "transport-via-plants": "Transporte por Plantas",
  "tree-stride": "Passo Arbóreo",
  "true-polymorph": "Polimorfismo Verdadeiro",
  "true-resurrection": "Ressurreição Verdadeira",
  "true-strike": "Golpe Certeiro",
  "unseen-servant": "Servo Invisível",
  "vampiric-touch": "Toque Vampírico",
  "vicious-mockery": "Zombaria Viciosa",
  "wall-of-fire": "Muralha de Fogo",
  "wall-of-force": "Muralha de Força",
  "wall-of-ice": "Muralha de Gelo",
  "wall-of-stone": "Muralha de Pedra",
  "wall-of-thorns": "Muralha de Espinhos",
  "warding-bond": "Vínculo de Proteção",
  "water-breathing": "Respirar na Água",
  "water-walk": "Caminhar na Água",
  "web": "Teia",
  "weird": "Estranho",
  "wind-walk": "Caminhar no Vento",
  "wind-wall": "Muralha de Vento",
  "wish": "Desejo",
  "word-of-recall": "Palavra de Retorno",
  "zone-of-truth": "Zona da Verdade"
};

const SCHOOL_TRANSLATIONS = {
  "abjuration": "Abjuração",
  "conjuration": "Conjuração",
  "divination": "Adivinhação",
  "enchantment": "Encantamento",
  "evocation": "Evocação",
  "illusion": "Ilusão",
  "necromancy": "Necromancia",
  "transmutation": "Transmutação"
};

async function main() {
  const dataPath = path.join(__dirname, 'data');
  const outPath = path.join(__dirname, 'frontend', 'src', 'data');
  
  await fs.mkdir(outPath, { recursive: true });
  
  // 1. Process Spells
  const spellsRaw = await fs.readFile(path.join(dataPath, 'spells.json'), 'utf-8');
  const spells = JSON.parse(spellsRaw);
  
  const processedSpells = spells.map(sp => {
    const raw = sp.raw_data;
    const nameEn = sp.name_en;
    const key = raw.index;
    const namePt = DICT_SPELLS[key] || nameEn;
    const level = raw.level;
    const school = SCHOOL_TRANSLATIONS[raw.school?.index] || raw.school?.name || "Geral";
    
    // Extrar classes
    const classes = (raw.classes || []).map(c => DICT_CLASSES[c.index] || c.name);
    
    return {
      id: key,
      name_en: nameEn,
      name_pt: namePt,
      level,
      school,
      classes,
      range: raw.range,
      duration: raw.duration,
      casting_time: raw.casting_time,
      description: sp.description_en || (raw.desc ? raw.desc.join('\n') : "")
    };
  });
  
  await fs.writeFile(path.join(outPath, 'spells_pt.json'), JSON.stringify(processedSpells, null, 2), 'utf-8');
  console.log(`✅ Traduzidas e processadas ${processedSpells.length} magias para spells_pt.json`);
  
  // 2. Process Classes
  const classesRaw = await fs.readFile(path.join(dataPath, 'classes.json'), 'utf-8');
  const classes = JSON.parse(classesRaw);
  
  const processedClasses = classes.map(c => {
    const raw = c.raw_data;
    const namePt = DICT_CLASSES[raw.index] || raw.name;
    const hitDie = `d${raw.hit_die}`;
    
    // Mapear perícias permitidas
    let skillsCount = 2;
    let skillsPool = [];
    if (raw.proficiency_choices && raw.proficiency_choices[0]) {
      skillsCount = raw.proficiency_choices[0].choose;
      const opts = raw.proficiency_choices[0].from?.options || [];
      skillsPool = opts.map(o => o.item?.name?.replace("Skill: ", ""))
                       .filter(Boolean)
                       .map(name => {
                         // Translate skills names to Portuguese
                         const map = {
                           "Acrobatics": "Acrobacia", "Animal Handling": "Adestrar Animais", "Arcana": "Arcanismo",
                           "Athletics": "Atletismo", "Deception": "Enganação", "History": "História",
                           "Insight": "Intuição", "Intimidation": "Intimidação", "Investigation": "Investigação",
                           "Medicine": "Medicina", "Nature": "Natureza", "Perception": "Percepção",
                           "Performance": "Atuação", "Persuasion": "Persuasão", "Religion": "Religião",
                           "Sleight of Hand": "Prestidigitação", "Stealth": "Furtividade", "Survival": "Sobrevivência"
                         };
                         return map[name] || name;
                       });
    }
    
    return {
      id: raw.index,
      name: namePt,
      hitDie,
      primaryStat: (() => {
        const idx = raw.index;
        if (idx === 'wizard') return 'INT';
        if (['cleric', 'druid'].includes(idx)) return 'SAB';
        if (['bard', 'warlock', 'sorcerer'].includes(idx)) return 'CAR';
        if (['monk', 'ranger'].includes(idx)) return 'DES/SAB';
        if (idx === 'paladin') return 'FOR/CAR';
        if (idx === 'barbarian') return 'FOR';
        if (idx === 'rogue') return 'DES';
        return 'FOR/DES';
      })(),
      skillsCount,
      skillsPool,
      desc: c.description_en || `Classe lendária de D&D: ${namePt}`
    };
  });
  
  await fs.writeFile(path.join(outPath, 'classes_pt.json'), JSON.stringify(processedClasses, null, 2), 'utf-8');
  console.log(`✅ Processadas ${processedClasses.length} classes para classes_pt.json`);
}

main().catch(console.error);
