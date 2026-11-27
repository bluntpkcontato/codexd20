---
name: sheet_testing_automation
description: Automação e execução de testes de regras e fluxos de criação de personagens.
---

# sheet_testing_automation

Esta habilidade orienta o agente na execução e criação de testes de validação para o CodexD20, focando na integridade das regras da 5ª Edição e no comportamento da interface do usuário.

## 🧪 Áreas Críticas para Testes
1. **Cálculos de HP e CA:** Verificar se modificadores de constituição/destreza afetam o HP/CA iniciais corretamente.
2. **Defesa sem Armadura:** Validar se a CA de Bárbaros e Monges calcula os atributos corretos na criação.
3. **Peculiaridades de Raças/Subraças:** 
   - Anão da Colina ganha +1 HP por nível.
   - Tortle tem CA fixa de 17.
   - Warforged ganha +1 CA.

## 🛠️ Execução de Testes TypeScript
Utilizar TypeScript Compiler para checagem estática antes de qualquer build de produção:
```powershell
cd frontend
npx tsc --noEmit
```

## 🔄 Simulação Manual de Fluxos
- Testar a criação de personagem seguindo todas as etapas e conferindo se a ficha final gerada no `localStorage` bate com os dados simulados.
