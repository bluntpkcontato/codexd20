---
name: combat_tracker_builder
description: Auxilia no desenvolvimento de painéis de combate, iniciativa e controle de estados da 5E.
---

# combat_tracker_builder

Esta habilidade orienta o agente na construção de sistemas de combate, rastreadores de iniciativa e painéis de controle de turnos para o CodexD20.

## ⚔️ Regras de Combate D&D 5e para Implementação
1. **Iniciativa:** Rolagem de `1d20 + modificador de Destreza`. Ordenação decrescente de turnos.
2. **Condições Ativas:** Suportar estados como *Caído (Prone)*, *Envenenado (Poisoned)*, *Inconsciente (Unconscious)* e aplicar desvantagens/vantagens nas jogadas de dados apropriadas.
3. **Turnos e Rodadas:** Rastrear a rodada atual e quem é o personagem ativo no combate.

## 🎨 Design System para Combate
- Utilizar a estética dark fantasy premium e elegante com bordas douradas e fundos pretos translúcidos (`backdrop-blur`).
- Fornecer micro-animações claras para transições de turnos.
- Exibir barras de HP interativas com transições suaves de cor (verde para vermelho).
