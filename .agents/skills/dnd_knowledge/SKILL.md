---
name: dnd_knowledge
description: Proporciona integração com a DnD 5E API, regras premium e expandidas de D&D, mapeamento de tradução em português (pt-BR) e manipulação do banco de dados do CodexD20.
---

# Habilidade de D&D 5E e Integração de Conteúdo

Esta habilidade capacita o agente a interagir fluentemente com regras oficiais do D&D 5e, consultar a API pública e gerenciar conteúdo expandido (incluindo Premium/Homebrew) no formato exigido pelo `codex-d20`.

## Estrutura da DnD 5E API
A API pública principal está disponível em: `https://www.dnd5eapi.co/api/`
Endpoints principais:
- Magias: `/api/spells` (e `/api/spells/{index}`)
- Classes: `/api/classes` (e `/api/classes/{index}`)
- Raças: `/api/races` (e `/api/races/{index}`)
- Subclasses: `/api/subclasses` (e `/api/subclasses/{index}`)
- Características: `/api/features`

### Exemplo de Estrutura de Magia na API:
```json
{
  "index": "acid-arrow",
  "name": "Acid Arrow",
  "desc": [
    "A shimmering green arrow streaks toward a target within range and bursts in a spray of acid..."
  ],
  "range": "90 feet",
  "components": ["V", "S", "M"],
  "material": "Powdered rhubarb leaf and an adder's stomach.",
  "ritual": false,
  "duration": "Instantaneous",
  "concentration": false,
  "casting_time": "1 action",
  "level": 2,
  "school": {
    "index": "evocation",
    "name": "Evocation"
  },
  "classes": [
    { "index": "wizard", "name": "Wizard" }
  ]
}
```

## Tratamento de Conteúdo Premium/Não-SRD
Como a API pública contém apenas material SRD (System Reference Document), dados premium adicionais (ex: magias de *Xanathar's Guide*, *Tasha's Cauldron*, subclasses específicas) devem ser consultados usando busca web ou definidos manualmente pelo agente.
- **Estrutura Esperada**: Toda magia premium ou customizada no `codex-d20` deve seguir a mesma estrutura que as do banco de dados para evitar inconsistências.
- **Tradução**: Nomes de escolas de magia, componentes e condições devem ser mapeados conforme o padrão oficial em português.

## Dicionário de Mapeamento Padrão (Inglês ➔ Português)

### Escolas de Magia (Magic Schools)
- `abjuration` ➔ Abjuração
- `conjuration` ➔ Conjuração
- `divination` ➔ Adivinhação
- `enchantment` ➔ Encantamento
- `evocation` ➔ Evocação
- `illusion` ➔ Ilusão
- `necromancy` ➔ Necromancia
- `transmutation` ➔ Transmutação

### Componentes de Magia
- `V` ➔ Verbal
- `S` ➔ Somático
- `M` ➔ Material

### Classes
- `barbarian` ➔ Bárbaro
- `bard` ➔ Bardo
- `cleric` ➔ Clérigo
- `druid` ➔ Druida
- `fighter` ➔ Guerreiro
- `monk` ➔ Monge
- `paladin` ➔ Paladino
- `ranger` ➔ Patrulheiro
- `rogue` ➔ Ladino
- `sorcerer` ➔ Feiticeiro
- `warlock` ➔ Bruxo
- `wizard` ➔ Mago

## Como Adicionar Magias e Grimórios
Ao auxiliar o usuário com o banco de dados `codex-d20`, garanta que:
1. Magias sejam salvas com os campos `name_en`, `name_pt`, `description_en` e `description_pt`.
2. As informações detalhadas da API sejam guardadas no campo `raw_data` no banco de dados para consulta do frontend, se aplicável.
3. Relações entre personagens, grimórios e magias preparadas sigam as chaves estrangeiras apropriadas.
