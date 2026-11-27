# Auditoria Completa de Regras, Somas e Dados de D&D 5e — CodexD20

Análise minuciosa do motor de regras, banco de dados (`pt-BR`), cálculos automáticos e interações de habilidades do **CodexD20**, comparando cada fórmula e tabela do código com as regras oficiais de **Dungeons & Dragons 5ª Edição** (*Livro do Jogador 2014 / SRD 5.1*, *Guia de Xanathar*, *Caldeirão de Tasha* e *Mordenkainen: Monstros do Multiverso*).

> [!IMPORTANT]
> **Diagnóstico Direto:** A base estrutural (modificadores de atributos, tabela de bônus de proficiência, Point Buy de 27 pontos, progressão de slots de conjuradores plenos/meio/terço/Bruxo e 322 magias traduzidas) está **correta**. Contudo, encontramos **erros críticos nas somas ao rolar dados, talentos e habilidades passivas que são apenas texto e não entram nas contas, duplicações de subclasses/itens/traços raciais e regras de combate/descanso incompletas**.

---

## 1. Painel Geral: O que está Certo vs. O que está Errado nas Somas

| Sistema / Regra 5e | Fórmula Oficial D&D 5e | Como está hoje no CodexD20 | Status |
| :--- | :--- | :--- | :--- |
| **Modificador de Atributo** | $\lfloor (\text{Valor} - 10) / 2 \rfloor$ | Calculado corretamente em todo o sistema. | Correto |
| **Bônus de Proficiência** | $\lceil \text{Nível} / 4 \rceil + 1$ (`+2` a `+6`) | Correto do nível 1 ao 20. | Correto |
| **Compra de Pontos (Point Buy)** | `27` pts, base `8–15`, custos oficiais | Correto (`8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9`). | Correto |
| **CA Base / Armaduras / Bárbaro / Monge** | Leve `+DES`, Média `+min(2,DES)`, Pesada fixa; Bárbaro aceita escudo, Monge não | Correto para armaduras básicas, Tortle (`17`), Loxodon (`12+CON`), Thri-kreen (`13+DES`), Warforged (`+1`) e Estilo Defesa (`+1`). **Faltam** Feiticeiro Dracônico (`13+DES`) e Talentos de CA. | Parcial |
| **Rolagem de Perícias (Aba Códice)** | `1d20 + mod` (só soma `+prof` se proficiente) | **ERRADO AO ROLAR:** O painel exibe o valor certo, mas ao clicar para rolar soma `+profBonus` **em todas as perícias, mesmo sem proficiência**! | **Bug Crítico** |
| **Rolagem de Salvaguardas (Aba Códice)** | `1d20 + mod` (só soma `+prof` nos 2 TRs da classe) | **ERRADO AO ROLAR:** Ao clicar para rolar, soma `+profBonus` **nos 6 atributos**, mesmo nos 4 não-proficientes! | **Bug Crítico** |
| **Ataques com Armas à Distância** | Bestas, Funda, Zarabatana e Arcos usam **sempre `DES`** | **ERRADO:** Bestas/Funda/Zarabatana estão somando **`FOR`**! E Arcos usam `max(DES, FOR)` em vez de apenas `DES`. | **Bug Crítico** |
| **Acuidade (Finesse) e Armas de Monge** | `max(FOR, DES)` em Acuidade (incl. Cimitarra/Dardo) e Armas de Monge | **ERRADO:** Faltam **Cimitarra** e **Dardo** em Acuidade; Monge com Cajado/Lança está usando `FOR` em vez de `max(FOR, DES)`. | **Bug Crítico** |
| **Dado de Dano das Armas Iniciais** | Adaga `1d4`, Maça/Cimitarra/Espada Curta `1d6`, Machado Grande `1d12`, Espada Grande `2d6` | **ERRADO:** Kits iniciais vêm sem campo `bonus` (virando todos `1d8` ao equipar e mostrando `1dundefined` na mochila); Espada Grande rola `1d12` em vez de `2d6`. | **Bug Crítico** |
| **Talentos (Feats) nas Somas** | `Alerta` (`+5` Inic.), `Observador` (`+5` Perc. Passiva), `Robusto` (`+2 PV/nv`), Meio-talentos (`+1` atrib.) | **NÃO SOMAM NADA:** A ficha salva objetos `{ name, desc }`, mas as funções checam `feats.includes("Alerta")` (string), dando sempre `false`! | **Bug Crítico** |
| **Descanso Curto** | Recupera Dados de Vida + Pacto (Bruxo), Ki (Monge), Forma Selvagem, Canalizar Divindade, Bardo nv 5+ | **INCOMPLETO:** Só restaura recursos do Guerreiro; modal de gastar Dados de Vida não existe no JSX. | **Bug Crítico** |

---

## 2. Somas Quebradas: Onde a Matemática está Errando

### 2.1. Perícias e Salvaguardas Não-Proficientes somando Proficiência ao Rolar
- **Onde ocorre:** [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L925-L940) (perícias) e [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L999-L1014) (salvaguardas).
- **Por que acontece:** `calculateSkillBonus` ([skills.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/skills.ts#L67-L74)) e `calculateSavingThrowBonus` ([savingThrows.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/savingThrows.ts#L44-L50)) retornam sempre `profBonus: +2` no objeto de resposta (mesmo quando `isProficient === false`). Ao clicar no botão, a ficha passa `prof: skillDetails.profBonus` sem checar `isProf ? skillDetails.profBonus : 0`, e `buildRollBreakdown` ([characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L474-L484)) recalcula o total somando `+2` indevidamente!
- **Efeito colateral no Bardo (Nv 2+):** A habilidade *Versatilidade (Jack of All Trades)* soma $+\lfloor \text{prof}/2 \rfloor$ nos testes não-proficientes no display, mas ao clicar para rolar é sobrescrita pelo bônus cheio de proficiência.

### 2.2. Ataques com Armas, Fúria e Estilos de Luta
Em [CombatAttacksPanel.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatAttacksPanel.tsx#L52-L108):
1. **Besta Leve, Besta Pesada, Besta de Mão, Funda e Zarabatana usam Força em vez de Destreza:** `isRanged` é detectado nas linhas `55–65`, mas a linha `85` calcula o modificador apenas com `isFinesse ? max(DES, FOR) : FOR`. Pela 5e, armas à distância (exceto armas de arremesso sem acuidade, como Azagaia/Machadinha que usam `FOR`) usam **obrigatoriamente `DES`** — e mesmo um Arco Longo não pode usar `FOR` se o personagem tiver `FOR > DES`. Além disso, está escrito `"fronda"` na linha `59`, enquanto no catálogo o item se chama `"Funda"`.
2. **Faltam Cimitarra, Dardo e Armas Marciais de Monge:** `"cimitarra"` e `"dardo"` não estão em `isFinesse`. E Monges não recebem `max(DES, FOR)` nem escalonamento do dado de Artes Marciais (`d4 -> d6 -> d8 -> d10`) ao atacar com Cajado/Lança/Espada Curta.
3. **Dano das Armas Iniciais vira `1d8` e Espada Grande vira `1d12`:**
   - Em [startingEquipment.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/startingEquipment.ts#L11-L25), nenhuma arma tem `bonus` nem `weight`/`amount` definidos (`{ name: "Machado Grande (Dano 1d12)", type: "Arma" }`). Na Mochila aparece `Arma • lbs • Qtd: • Dano 1dundefined` ([characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L1391-L1395)) e no ataque cai no fallback `1d8`!
   - Em [dndMath.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/utils/dndMath.ts#L305), **Espada Grande** tem `bonus: 12`, rolando `1d12` (1–12, média $6{,}5$) em vez de **`2d6`** (2–12, média $7{,}0$). Também falta o **Malho / Marreta (Maul, `2d6` contundente)**.
4. **Fúria do Bárbaro:** Soma `+2` até em ataques à distância ou com Destreza (na 5e exige ataque corpo a corpo usando **Força**) e não escala para `+3` no nível 9 nem `+4` no nível 16 ([CombatAttacksPanel.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatAttacksPanel.tsx#L100) e [CombatStatesPanel.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatStatesPanel.tsx#L142)).
5. **Estilo de Luta Duelo (`+2` dano):** Aplica `+2` mesmo quando o personagem equipa uma arma de **Duas Mãos** (Espada Grande, Machado Grande, Alabarda) ou **duas armas ao mesmo tempo** ([CombatAttacksPanel.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatAttacksPanel.tsx#L102)).

### 2.3. Habilidades e Talentos que NÃO estão entrando nas somas
1. **Todos os Talentos (`DND_FEATS`) estão desconectados da matemática:**
   - Na aba Talentos ([characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L1743-L1748)), o app salva o objeto inteiro `{ name: "Alerta", desc: "...", requirement: null }` em `character.feats` e nunca atualiza `characterFeats`.
   - Porém, [combat.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/combat.ts#L12-L13) (`feats.includes("Alerta")`) e [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L798) (`characterFeats.includes("Observador")`) procuram uma `string`, retornando sempre `false`!
   - Além de `Alerta` e `Observador`, talentos mecânicos listados no próprio catálogo não têm efeito algum nas fórmulas:
     - **Grande Saúde (Robusto / Tough):** deveria somar $+2 \times \text{nível}$ ao PV máximo.
     - **Mestre de Armaduras Médias:** deveria elevar o teto de Destreza na armadura média de `+2` para `+3`.
     - **Combatente de Duas Armas:** deveria somar `+1` na CA quando duas armas corpo a corpo estão equipadas.
     - **Andarilho (Célere / Mobile):** deveria somar `+3m` ao deslocamento.
     - **Guardião Resiliente (Resiliente):** deveria conceder `+1` no atributo escolhido + proficiência naquela Salvaguarda.
     - **Meio-talentos (`Atleta`, `Observador`, `Durável`, `Tocado por Fada/Sombras`, `Telecinético`, `Telepata`, `Mestre de Armaduras Pesadas`):** nenhum oferece escolha/aplicação do `+1` no atributo.
     - *Nota de curadoria:* `"Iniciativa Aguçada (+1 DES, +5 Iniciativa)"` em [dndMath.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/utils/dndMath.ts#L489) não é um talento oficial da 5e (duplica *Alerta* com *+1 DES* homebrew).
2. **Habilidades de Classe/Subclasse/Raça que não somam:**
   - **Feiticeiro — Linhagem Dracônica (*Resiliência Dracônica*):** não soma `+1 PV por nível` nem calcula `CA = 13 + DES` sem armadura.
   - **Harengon — Iniciativa no Combate:** o card mostra o valor com `+profBonus`, mas ao clicar para rolar em [CombatStatsGrid.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatStatsGrid.tsx#L48-L53) o `breakdown` esquece `harengonBonus`, reduzindo o resultado rolado!
   - **Bárbaro Nv 5+ (*Movimento Rápido*) e Monge Nv 2+ (*Movimento sem Armadura*):** não somam `+3m` (nem a progressão de `+3m` a `+9m` do Monge) no deslocamento.
   - **Paladino Nv 6+ (*Aura de Proteção*) e Monge Nv 14+ (*Alma de Diamante*):** não somam o modificador de Carisma nas salvaguardas do Paladino nem proficiência nas 6 salvaguardas do Monge.
   - **Mestre de Batalha Nv 10+ / 15+ / 18+:** dados de superioridade travados em `d8` (deveria virar `d10` no nv 10 e `d12` no nv 18) e máximo travado em `5` na ficha (deveria virar `6` no nv 15).
   - **Projeção de CA e Ataque na Etapa 4 do Wizard:** [characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L2253-L2262) cria `dummyCharacter` sem `fightingStyle`, então escolher `Defesa (+1 CA)` ou `Arquearia (+2 ataque)` na Etapa 2 não reflete na prévia da Etapa 4.

---

## 3. Repetições, Contradições e Dados Incorretos

1. **Subclasse Duplicada no Guerreiro:**
   - Em [dnd_expansion.json](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/dnd_expansion.json), **`"Mestre de Batalha"` aparece duas vezes** na lista `SUBCLASSES["Guerreiro"]` (10 entradas com 2 repetidas).
2. **Item Duplicado e Categoria Errada no Catálogo de Armas + Preços Falsos na Loja:**
   - Em [dndMath.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/utils/dndMath.ts#L317), **`"Besta leve"`** está cadastrada em `weapons_martial_ranged` (errado na 5e: Besta Leve é **Arma Simples à Distância**) e depois é inserida novamente em `weapons_simple_ranged` na linha `471`, aparecendo **duplicada** na loja da Mochila. Além disso, a linha `467` usa `"Javelin"` em inglês (enquanto o resto do app usa `"Azagaia"`).
   - Em [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L1300-L1313), `getEstimatedPrice()` ignora completamente o campo `item.price` já cadastrado em `DND_EQUIPMENT_CATALOG`, fazendo todas as poções custarem `50 PO` (até a *Poção de Cura Suprema* de `5.000 PO`) e armas custarem `dado * 2 PO`.
3. **Traços Raciais Duplicados e Mistura 2014 + Multiverso 2022 + Mojibake UTF-8:**
   - Em [races.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/lore/races.ts#L863-L875), há texto com encoding quebrado (`Sensibilidade Ã  Luz Solar`, `VisÃ£o no Escuro`, `ConstituiÃ§Ã£o Poderosa`), fazendo o **Bugbear** exibir `"Constituição Poderosa"` **duas vezes** (uma limpa da linha `832` e outra corrompida da linha `869`).
   - Ao salvar o personagem ([characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L1723-L1728)), o código concatena `RACE_DETAILS_ENRICHMENT[race].traits` (regras 2014 de `races.ts`) com `selectedSubrace.traits` (regras 2022 de [mordenkainen.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/mordenkainen.ts#L23-L41)). Como os nomes mudaram entre edições, o personagem recebe **ambas as versões repetidas/contraditórias**:
     - *Golias:* `Resistência da Pedra` + `Duro como Pedra` e `Poderoso` + `Pequeno Gigante`
     - *Orc:* `Investida Agressiva` + `Pico de Adrenalina` e `Poder Físico` + `Porte Poderoso`
     - *Kobold:* `Sensibilidade à Luz Solar` + `Táticas de Matilha` (2014) junto com `Grito Dracônico` + `Legado Kobold` (2022)
     - *Aasimar:* `Mãos Curadoras` + `Mãos Curativas`
     - *Kenku:* `Mímica` + `Mimetismo` e `Especialista em Falsificação` + `Especialista em Cópias`
     - *Firbolg:* `Passo Escondido` + `Passo Oculto`
   - Em [mordenkainen.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/mordenkainen.ts#L17), o ID está escrito `"satyr_padrao"`, mas em `dnd_expansion.json` o ID real é `"satiro_padrao"`, então o Sátiro nunca recebe o pacote de Mordenkainen.
4. **Perícia `"Performance"` em Inglês no Antecedente Artista e no Sátiro:**
   - Em [backgrounds.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/backgrounds.ts#L95) (*Artista*) e [races.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/lore/races.ts#L778) (*Sátiro*), a perícia está escrita `"Performance"` em vez de **`"Atuação"`**, fazendo com que a ficha não reconheça a proficiência em Atuação!
5. **Perícias Raciais Concedidas no Atacado por Substring (`includes`):**
   - Em [characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L1733-L1741), qualquer perícia citada num traço com a palavra `"profici"` é adicionada inteira. Por isso:
     - **Centauro** ganha **4 perícias grátis** (`Adestrar Animais`, `Natureza`, `Percepção` e `Sobrevivência`) quando deveria escolher **apenas 1**.
     - **Leonin** ganha **4 perícias grátis** em vez de **1**.
     - **Shifter** ganha **3 perícias grátis** em vez de **1**.
     - **Anão** ganha proficiência total em **História** por causa de *Especialização em Rochas* (que na 5e só se aplica a testes sobre alvenaria/pedra).
     - Enquanto isso, **Meio-Elfo** (`+2 perícias à escolha`), **Humano Variante** (`+1 perícia + 1 talento nv 1`), **Warforged**, **Tortle** e **Kenku** recebem **`0` perícias raciais** por falta de seletor.

---

## 4. Regras de Fluxo, Criação, Combate e Ficha Faltando

1. **23 Raças sem seletor visível de atributos na Etapa 1 + Botões sem trava de validação:**
   - Em [characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L785-L876), `renderFlexibleBonusSelectionBox()` só aparece na Etapa 1 quando `hasMultipleSubraces` é `true` (`subList.length > 1`). Para as **23 linhagens com sub-raça única** (Meio-Elfo, Warforged, Golias, Orc, Tabaxi, Tortle, Changeling, Goblin, Kobold, Harengon, Githyanki, etc.), a caixa não aparece na Etapa 1, e os botões internos das etapas (`Prosseguir para Classe`, `Escolher Antecedente`, `Definir Perícias`, `Batizar Herói`) não aplicam `getStepValidationMessage()`, permitindo avançar sem escolher atributos raciais, Estilo de Luta, Subclasse de Nível 1 ou Magias!
2. **Artífice incompleto na Criação:**
   - Embora tenha arte, kit inicial, progressão e 4 subclasses prontas, **Artífice** não consta em [classes_pt.json](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/classes_pt.json), não podendo ser escolhido no Wizard.
3. **Descanso Curto e Recursos de Combate:**
   - `handleShortRest` ([CombatRestPanel.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatRestPanel.tsx#L67-L94)) precisa restaurar **Magia de Pacto (Bruxo)**, **Pontos de Ki (Monge)**, **Forma Selvagem (Druida)**, **Canalizar Divindade (Clérigo/Paladino)** e **Inspiração Bárdica (Bardo nv 5+)**, além de renderizar o modal de rolagem de **Dados de Vida** (`1 dado + CON` por dado gasto).
   - *Retomar o Fôlego* ([CombatQuickActions.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/CombatQuickActions.tsx#L115-L144)) não gasta uso (`1/descanso curto ou longo`), permitindo cura infinita.
4. **Informações salvas mas invisíveis na Ficha ([characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx)):**
   - **Características Raciais, de Classe e Antecedente (`character.features`), Idiomas, Ferramentas e Lore:** são montados com cuidado no Wizard e no Level Up, mas não possuem seção de exibição na aba *Códice*.
   - **CD de Magia (`8 + prof + mod`) e Bônus de Ataque Mágico (`+prof + mod`):** não aparecem na aba *Grimório* da ficha; o filtro de círculos vai só até o **3º Círculo** (faltam `4º ao 9º`); e `.slice(0, 50)` esconde magias já aprendidas pelo personagem.
   - **Menus de Subclasse na aba Talentos:** `CombatResourcesPanel` envia o jogador para a aba *Talentos* para escolher *Manobras, Metamagias, Invocações Místicas, Runas e Infusões*, mas esses seletores ainda não foram renderizados lá — nem há seletor de **Incremento no Valor de Habilidade (`+2` ou `+1/+1` até máx. 20)** ao subir nos níveis 4, 8, 12, 16, 19.
   - **Contexto do Chatbot na Ficha:** [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L2546-L2549) lê `character.stats?.for` em minúsculo em vez de `FOR`, enviando sempre `10` em todos os atributos para o Sábio Códice.

---

## 5. Plano Recomendado para Deixar 100% Fiel ao D&D 5e

> [!TIP]
> Podemos corrigir todos esses pontos em **3 pacotes limpos e testados**, sem quebrar nenhuma ficha já criada:

1. **Pacote 1 — Matemática Exata & Rolagens (Prioridade Máxima):**
   - Corrigir rolagem de Perícias e Salvaguardas não-proficientes (preservando *Versatilidade* do Bardo nv 2+, *Aura de Proteção* do Paladino nv 6+ e *Alma de Diamante* do Monge nv 14+).
   - Corrigir motor de ataques (`DES` para armas à distância, `Acuidade` em Cimitarra/Dardo, `Artes Marciais` do Monge, dados reais + pesos nos kits iniciais, suporte a `2d6` na Espada Grande, escalonamento e restrição `FOR`/corpo-a-corpo da Fúria, validação de 1 mão no estilo Duelo e bônus de Harengon na rolagem de Iniciativa).
   - Conectar os **Talentos (`DND_FEATS`)** e **Resiliência Dracônica / Movimento Rápido / Movimento sem Armadura** às somas reais de CA, PV máximo, Iniciativa, Deslocamento, Salvaguardas e Percepção Passiva.
2. **Pacote 2 — Fim das Duplicações & Curadoria 5e:**
   - Remover duplicatas (`Mestre de Batalha`, `Besta leve`, `Bugbear` com mojibake), corrigir `"Performance"` -> `"Atuação"` e `"satyr_padrao"` -> `"satiro_padrao"`, usar `item.price` real na Loja e unificar traços raciais sem repetir versão 2014 + 2022.
   - Destravar o seletor de atributos raciais nas 23 raças de sub-raça única, substituir o `.includes` de perícias raciais por escolhas reais (1 perícia em Centauro/Leonin/Shifter, 2 em Meio-Elfo, 1 perícia + 1 talento em Humano Variante, substituição quando repetir antecedente) e incluir **Artífice** em `classes_pt.json`.
3. **Pacote 3 — Ficha Completa, Descansos & Progressão:**
   - Exibir **Características de Raça/Classe/Antecedente, Idiomas, Ferramentas e Lore** na aba Códice; exibir **CD de Magia, Ataque Mágico**, aba *"Minhas Magias"* e círculos `4º–9º` no Grimório; corrigir atributos maiúsculos no Chatbot.
   - Completar o **Descanso Curto** (Bruxo, Monge, Druida, Clérigo/Paladino, Bardo nv 5+, modal de Dados de Vida e limite de 1 uso em *Retomar o Fôlego*), adicionar opção de **Média Fixa ou Dado** no Level Up e habilitar seletores de **ASI (`+2` / `+1,+1`)** e escolhas de subclasse (Manobras, Metamagia, Invocações, Runas) na aba Talentos.
