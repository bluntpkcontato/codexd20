import { Character } from '../types/dnd';

export const mockBarbarian: Character = {
  id: 'char_1',
  name: 'Gharok, o Implacável',
  race: 'Meio-Orc',
  dndClass: 'Bárbaro',
  subclass: 'Caminho do Berserker',
  level: 5,
  xp: 6500,
  nextLevelXp: 14000,
  
  hpMax: 55,
  hpCurrent: 42,
  hpTemp: 0,
  armorClass: 16,
  initiative: 2,
  speed: 12, // meters
  passivePerception: 14,
  inspiration: true,
  hitDice: { total: 5, current: 5, face: 12 },
  
  proficiencyBonus: 3,
  
  abilities: {
    FOR: { label: 'Força', value: 18, mod: 4, savingThrowProficiency: true },
    DES: { label: 'Destreza', value: 14, mod: 2, savingThrowProficiency: false },
    CON: { label: 'Constituição', value: 16, mod: 3, savingThrowProficiency: true },
    INT: { label: 'Inteligência', value: 8, mod: -1, savingThrowProficiency: false },
    SAB: { label: 'Sabedoria', value: 12, mod: 1, savingThrowProficiency: false },
    CAR: { label: 'Carisma', value: 10, mod: 0, savingThrowProficiency: false },
  },
  
  skills: [
    { name: 'Atletismo', ability: 'FOR', proficient: true },
    { name: 'Intimidação', ability: 'CAR', proficient: true },
    { name: 'Percepção', ability: 'SAB', proficient: true },
    { name: 'Sobrevivência', ability: 'SAB', proficient: true },
  ],
  
  weapons: [
    {
      id: 'w1',
      name: 'Machado Grande',
      type: 'Marcial',
      attackType: 'Corpo a Corpo',
      damageDice: '1d12',
      damageType: 'Cortante',
      properties: ['Pesada', 'Duas Mãos'],
      attackBonus: 7, // FOR (4) + Prof (3)
      damageBonus: 4, // FOR (4) + Rage (later)
    },
    {
      id: 'w2',
      name: 'Azagaia',
      type: 'Simples',
      attackType: 'Distância',
      damageDice: '1d6',
      damageType: 'Perfurante',
      properties: ['Arremesso'],
      attackBonus: 7,
      damageBonus: 4,
    }
  ],
  
  features: [
    {
      id: 'f1',
      name: 'Fúria',
      description: 'Em combate, você luta com ferocidade primal. Você recebe vantagem em testes de Força e resiste a dano contundente, perfurante e cortante.',
      uses: { total: 3, expended: 1, resetOn: 'Long' }
    },
    {
      id: 'f2',
      name: 'Ataque Descuidado',
      description: 'Você pode jogar de lado toda a preocupação com a defesa para atacar com desespero feroz.'
    }
  ]
};

export const mockWizard: Character = {
  id: 'char_2',
  name: 'Elaris Ventonobre',
  race: 'Alto Elfo',
  dndClass: 'Mago',
  subclass: 'Escola de Evocação',
  level: 5,
  xp: 6500,
  nextLevelXp: 14000,
  
  hpMax: 32,
  hpCurrent: 32,
  hpTemp: 0,
  armorClass: 12, // 15 with Mage Armor
  initiative: 2,
  speed: 9,
  passivePerception: 14,
  inspiration: false,
  hitDice: { total: 5, current: 3, face: 6 },
  
  proficiencyBonus: 3,
  
  abilities: {
    FOR: { label: 'Força', value: 8, mod: -1, savingThrowProficiency: false },
    DES: { label: 'Destreza', value: 14, mod: 2, savingThrowProficiency: false },
    CON: { label: 'Constituição', value: 14, mod: 2, savingThrowProficiency: false },
    INT: { label: 'Inteligência', value: 18, mod: 4, savingThrowProficiency: true },
    SAB: { label: 'Sabedoria', value: 12, mod: 1, savingThrowProficiency: true },
    CAR: { label: 'Carisma', value: 10, mod: 0, savingThrowProficiency: false },
  },
  
  skills: [
    { name: 'Arcanismo', ability: 'INT', proficient: true },
    { name: 'História', ability: 'INT', proficient: true },
    { name: 'Investigação', ability: 'INT', proficient: true },
    { name: 'Percepção', ability: 'SAB', proficient: true },
  ],
  
  weapons: [
    {
      id: 'w3',
      name: 'Adaga',
      type: 'Simples',
      attackType: 'Corpo a Corpo',
      damageDice: '1d4',
      damageType: 'Perfurante',
      properties: ['Acuidade', 'Arremesso'],
      attackBonus: 5, // DES (2) + Prof (3)
      damageBonus: 2,
    }
  ],
  
  features: [
    {
      id: 'f3',
      name: 'Recuperação Arcana',
      description: 'Uma vez por dia quando você termina um descanso curto, você pode escolher espaços de magia gastos para recuperar.',
      uses: { total: 1, expended: 0, resetOn: 'Long' }
    },
    {
      id: 'f4',
      name: 'Esculpir Magias',
      description: 'Você pode criar bolsões de segurança nos efeitos de suas magias de evocação.'
    }
  ],
  
  spellcasting: {
    ability: 'INT',
    spellSaveDC: 15, // 8 + Prof (3) + INT (4)
    spellAttackBonus: 7, // Prof (3) + INT (4)
    slots: [
      { level: 1, total: 4, expended: 1 },
      { level: 2, total: 3, expended: 0 },
      { level: 3, total: 2, expended: 1 },
    ],
    spells: [
      {
        id: 'sp1', level: 0, name: 'Raio de Fogo', school: 'Evocação', castingTime: '1 Ação', range: '36 metros', components: ['V', 'S'], duration: 'Instantâneo', description: 'Você arremessa um cisco de fogo na direção de uma criatura.', damage: '2d10 Fogo'
      },
      {
        id: 'sp2', level: 0, name: 'Mãos Mágicas', school: 'Conjuração', castingTime: '1 Ação', range: '9 metros', components: ['V', 'S'], duration: '1 minuto', description: 'Uma mão espectral e flutuante aparece no ponto que você escolher.'
      },
      {
        id: 'sp3', level: 1, name: 'Mísseis Mágicos', school: 'Evocação', castingTime: '1 Ação', range: '36 metros', components: ['V', 'S'], duration: 'Instantâneo', description: 'Você cria três dardos brilhantes.', damage: '3 x 1d4+1 Energia'
      },
      {
        id: 'sp4', level: 1, name: 'Escudo Arcano', school: 'Abjuração', castingTime: '1 Reação', range: 'Pessoal', components: ['V', 'S'], duration: '1 turno', description: 'Uma barreira invisível de força mágica aparece e protege você. Ganha +5 CA.'
      },
      {
        id: 'sp5', level: 3, name: 'Bola de Fogo', school: 'Evocação', castingTime: '1 Ação', range: '45 metros', components: ['V', 'S', 'M'], duration: 'Instantâneo', description: 'Um veio brilhante lampeja do seu dedo e explode.', damage: '8d6 Fogo', savingThrow: 'DES'
      }
    ]
  }
};
