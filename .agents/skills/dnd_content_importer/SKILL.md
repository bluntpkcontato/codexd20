---
name: dnd_content_importer
description: Permite buscar, traduzir e formatar magias, monstros e itens da 5E para o CodexD20.
---

# dnd_content_importer

Esta habilidade ensina o agente a importar dados adicionais de D&D 5ª Edição de fontes externas, traduzi-los de forma precisa para o português do Brasil (pt-BR) mantendo os termos do SRD 5.1, e inseri-los no CodexD20.

## 🗂️ Estrutura de Destino dos Arquivos
- **Magias:** `frontend/src/data/spells_pt.json` (Array de objetos com chaves `name_en`, `name_pt`, `level`, `school`, `classes`, etc.)
- **Características Raciais:** `frontend/src/data/racialFeatures.ts` (Record no `RACIAL_FEATURES_DB`)
- **Monstros e Itens:** Em futuras tabelas de referência JSON.

## ⚙️ Diretrizes de Importação e Tradução
1. **D&D 5e API:** Usar `https://www.dnd5eapi.co/api/` como referência padrão.
2. **Tradução Consistente:** Usar termos estabelecidos em `translateData.js`. 
   - *Exemplo:* "Spell Slots" -> "Espaços de Magia", "Saving Throw" -> "Salvaguarda" ou "Teste de Resistência", "Hit Dice" -> "Dados de Vida".
3. **Formatação de Dados:** Sempre gerar JSON perfeitamente indentado e válido.

## 🤖 Exemplo de Script Node.js de Suporte (Importação de Magia)
```javascript
// Exemplo conceitual para ler da 5e API e formatar
const fetchSpell = async (index) => {
  const res = await fetch(`https://www.dnd5eapi.co/api/spells/${index}`);
  const data = await res.json();
  return {
    name_en: data.name,
    level: data.level,
    school: data.school.name,
    // etc.
  };
};
```
