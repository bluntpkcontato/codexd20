# Raio-X Completo — CodexD20

Diagnóstico técnico de ponta a ponta do projeto **CodexD20** (`codex-d20`), cobrindo arquitetura, banco de dados (Supabase/PostgreSQL), backend Python, rotas Next.js, fidelidade às regras de **D&D 5e (2014)**, segurança, performance e manutenibilidade.

> [!IMPORTANT]
> **Resumo Executivo:** O CodexD20 já possui uma identidade visual *dark fantasy* forte, ótimo motor matemático de regras 5e testado (`51/52` testes passando e `tsc --noEmit` limpo) e excelente cobertura de conteúdo em `pt-BR`. Porém, o modo `mockSupabase` forçado em `localhost` mascarou **3 bloqueadores críticos de produção** (incompatibilidade entre o payload de criação de personagem e o SQL do Supabase, falha `401` nas rotas de IA em ambiente local com `.env.local`, e quebra de RLS no envio de feedback).

---

## 1. Visão Geral da Arquitetura Atual

Na prática, o projeto vive uma **transição arquitetural incompleta**: o app já migrou quase 100% para **Next.js 16 (App Router) + Supabase**, mas ainda mantém um servidor **FastAPI (`backend/`)** legado iniciado pelo `iniciar_codex.bat` que **não é chamado por nenhum componente do frontend**.

```mermaid
flowchart TD
    Browser["Cliente Web (Next.js 16 + React 19)"]
    MockSB["mockSupabase (localStorage em localhost)"]
    RealSB["Supabase Cloud (Auth + Postgres + Storage)"]
    NextAPI["Next.js API Routes (/api/chat, /api/assistant, /api/feedback)"]
    Gemini["Google Gemini API + Oráculo Local Fallback"]
    LegacyPy["Backend FastAPI Legado (porta 8000 - Órfão)"]

    Browser -->|"hostname === localhost"| MockSB
    Browser -->|"Produção / Tunnel"| RealSB
    Browser --> NextAPI
    NextAPI -->|"Valida Bearer Token"| RealSB
    NextAPI --> Gemini
    Browser -.->|"Rewrite /api/backend/* configurado, mas 0 chamadas"| LegacyPy
```

### Indicadores de Saúde do Repositório

| Verificação | Resultado Atual | Detalhes |
| :--- | :--- | :--- |
| **TypeScript (`tsc --noEmit`)** | Aprovado (`0` erros) | Tipagem compila sem falhas, mas com amplo uso de `any` desabilitado via diretivas. |
| **Testes Unitários (`vitest run`)** | `51` passando / **`1` falhando** | Falha em [noEmoji.test.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/noEmoji.test.ts#L1-L30) por `15` emojis em [battlemap/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/battlemap/page.tsx#L65-L68) e [monsters.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/data/monsters.ts#L167-L176). |
| **Linter (`npm run lint`)** | Falhando (**`149` erros**, `71` avisos) | Scripts CommonJS em `frontend/scripts/` fora do ignore, `no-explicit-any` e `set-state-in-effect`. |
| **Monólitos de UI** | Crítico em 2 páginas | [characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L1-L100) tem **3.470 linhas** (`184 KB`) e [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L1-L100) tem **2.529 linhas** (`150 KB`). |

---

## 2. Bugs Críticos (P0 — Quebram Funcionalidades Principais)

### 2.1. Dessincronia grave entre o `insert` de Personagens e os scripts SQL do Supabase
Existem **três definições diferentes** da tabela `characters` no projeto, e nenhuma aceita o objeto enviado pelo Wizard:
- [supabase_schema.sql](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/supabase_schema.sql#L35-L45) cria `characters` com `(id, user_id, name, race, class_name, level, data)`.
- [supabase_setup.sql](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/supabase_setup.sql#L15-L31) usa `CREATE TABLE IF NOT EXISTS` com `(id, user_id, name, level, race_name, class_name, char_class, stats, inventory, spells, feats, proficient_skills, image_url)` — **sem coluna `race`** e **sem se aplicar caso `supabase_schema.sql` tenha rodado antes**.
- Já [characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L1782-L1875) e [characterBuilder.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/characterBuilder.ts#L1-L22) enviam no `insert` colunas de topo inexistentes em ambos os SQLs: `race`, `subclass`, `max_hp`, `current_hp`, `armor_class`, `proficiency_bonus`, `skills`, `proficiencies`, `savingThrows`, `saving_throws`, `equipment`, `features`, `languages`, `tools`, `vehicles`, `background_feature` e `lore`.

> [!CAUTION]
> Em `localhost`, o `mockSupabase` salva qualquer JSON no `localStorage` sem validar colunas. Em produção (Vercel / Supabase real), o PostgREST rejeita o `insert` com erro `PGRST204` se qualquer uma dessas chaves de topo não existir como coluna real no banco.

### 2.2. Conflito `401 Unauthorized` no Chat e Assistente em `localhost`
- No navegador, [supabase.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/supabase.ts#L144-L154) força `mockSupabase` sempre que `window.location.hostname === 'localhost'`, mesmo com variáveis do Supabase preenchidas em `.env.local`.
- O `mockSupabase.auth.getSession()` ([supabase.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/supabase.ts#L22)) não gera `access_token`, então `getApiAuthHeaders()` envia `{}` (sem header `Authorization`).
- No servidor, [apiSecurity.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/server/apiSecurity.ts#L8-L29) lê `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` do `.env.local`, vê que estão configurados e **exige um Bearer token válido do Supabase**, retornando **`401 Autenticação necessária`** para `/api/chat` e `/api/assistant`.

### 2.3. Modelos de IA aposentados + Crash de inicialização no Backend Python
- [assistant/route.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/api/assistant/route.ts#L195-L201) e [backend/main.py](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/backend/main.py#L148) ainda apontam para `gemini-1.5-flash` (modelo descontinuado pela API Google, caindo sempre no `catch`/fallback), enquanto [chat/route.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/api/chat/route.ts#L206) usa `gemini-2.0-flash`.
- Em [backend/main.py](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/backend/main.py#L24-L29), `OpenAI(api_key=os.getenv("OPENAI_API_KEY"))` é instanciado no topo do módulo antes de checar se a chave existe — no SDK `openai >= 1.0`, se `OPENAI_API_KEY` estiver ausente, o processo FastAPI **quebra imediatamente no boot**.
- Em [backend/database.py](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/backend/database.py#L17-L19), o fallback `sqlite:///:memory:` não configura `StaticPool`, fazendo com que novas conexões SQLAlchemy enxerguem um banco em memória vazio sem as tabelas criadas no `create_all`.

### 2.4. Falha de RLS ao salvar Feedback Beta
- Em [supabase_setup.sql](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/supabase_setup.sql#L258-L263), a tabela `beta_feedback` é *write-only* para clientes (`INSERT` liberado, sem política de `SELECT`).
- Porém, [feedback/route.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/api/feedback/route.ts#L47-L51) executa `.insert([feedbackEntry]).select().single()`. Sem `SUPABASE_SERVICE_ROLE_KEY`, o PostgREST exige política `SELECT` para devolver a linha inserida, falhando silenciosamente no `console.warn`.
- Além disso, o modal pronto [BetaFeedbackModal.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/BetaFeedbackModal.tsx#L1-L60) tem **`0` importações** em todo o app — os testadores não têm botão na UI para abri-lo.

---

## 3. Auditoria de Regras D&D 5e (Bugs Funcionais na Mesa)

1. **Perícia "Atuação" ausente no Wizard + Triplo bug em "Adestrar/Lidar com Animais":**
   - Em [characters/new/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/new/page.tsx#L43-L61), `ALL_SKILLS` lista **17 perícias em vez das 18 oficiais** — falta **`Atuação` (`CAR`)**.
   - O Wizard e [skills.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/skills.ts#L16) usam o nome **`"Adestrar Animais"`**, mas a ficha em [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L61) usa **`"Lidar com Animais"`**. Resultado na ficha:
     1. A proficiência salva como `"Adestrar Animais"` nunca é reconhecida (`isProficient = false`) e some do filtro padrão *"Apenas proficientes"*.
     2. Ao exibir todas as perícias, `SKILL_ATTRIBUTE_MAP["Lidar com Animais"]` retorna `undefined` e cai no fallback `"FOR"` ([skills.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/rules/skills.ts#L36)), calculando o teste com **Força em vez de Sabedoria**.
2. **Cavaleiro Arcano e Trapaceiro Arcano ficam sem Espaços de Magia na ficha:**
   - [dndMath.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/utils/dndMath.ts#L739-L800) implementa perfeitamente `thirdCaster` quando recebe `(level, charClass, subclass)`.
   - Porém, ao carregar a ficha em [characters/\[id\]/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/characters/%5Bid%5D/page.tsx#L323), a chamada `getSpellSlotsByLevel(level, charClass)` **omite o 3º argumento `subclass`**, zerando todos os slots de 1/3 casters.
3. **Magias raciais com nomes bilíngues não casam com o `spells_pt.json`:**
   - Em [dndMath.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/utils/dndMath.ts#L846-L893), `getFixedRacialSpells` insere strings como `"Mão Arcana (Mage Hand)"`, `"Ilusão Menor (Minor Illusion)"` e `"Detectar Magia (Detect Magic)"` (além de conter *mojibake* UTF-8 como `EscuridÃ£o` nos comentários/chaves), enquanto `spells_pt.json` indexa apenas o nome em português (`"Mão Arcana"`, `"Ilusão Menor"`).
4. **Chatbot global desativado por engano em `/characters/new`:**
   - Em [GlobalChatbot.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/GlobalChatbot.tsx#L8-L12), a regex `/^\/characters\/[^/]+$/` casa com `/characters/new`, ocultando o Sábio Códice justamente durante a criação do personagem, onde não há `<DndChatbot />` local.

---

## 4. Segurança e Controle de Acesso (RLS)

> [!WARNING]
> As políticas de campanha em [supabase_setup.sql](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/supabase_setup.sql#L171-L183) permitem escalonamento de privilégio e vazamento de códigos de convite entre usuários autenticados.

- **Exposição de `invite_code` e entrada sem convite em campanhas:**
  - `USING (auth.role() = 'authenticated')` em `public.campaigns` permite a qualquer usuário logado listar todas as campanhas e ler seus `invite_code`s privados.
  - `WITH CHECK (auth.uid() = user_id)` em `public.campaign_members` permite inserir-se em qualquer `campaign_id` sem validar `invite_code` e ainda enviar `role = 'master'` no payload.
- **Allowlist de Beta exposta no cliente (`NEXT_PUBLIC_ALLOWED_EMAILS`):**
  - Em [login/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/login/page.tsx#L39-L44) e [register/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/register/page.tsx#L25-L30), a lista de e-mails convidados usa prefixo `NEXT_PUBLIC_`, vazando os e-mails no bundle JS público e podendo ser contornada chamando o endpoint do Supabase Auth diretamente. O bloqueio deve ficar em um *Auth Hook* / trigger `BEFORE INSERT ON auth.users`.
- **Rate limit em memória serverless:**
  - `rateLimits = new Map()` em [apiSecurity.ts](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/lib/server/apiSecurity.ts#L6) funciona localmente, mas reseta a cada instância fria em Vercel/serverless e confia cegamente no primeiro IP de `x-forwarded-for`.

---

## 5. Performance, Bundle, UX e Código Morto

- **1,37 MB de JSON de magias empacotado no cliente do Grimório:**
  - [spellbook/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/spellbook/page.tsx#L11-L12) é `"use client"` e importa simultaneamente `spells.json` (`968 KB`) e `spells_pt.json` (`403 KB`). Pré-mesclar um único catálogo enxuto em build ou paginar/filtrar via Server Component reduzirá drasticamente o JS inicial.
- **Favoritos do Grimório voláteis:**
  - Em [spellbook/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/spellbook/page.tsx#L88), `favorites` vive apenas em `useState([])` — ao atualizar ou trocar de rota, os favoritos desaparecem.
- **Fluxo duplicado de Cadastro (`/login` vs `/register`):**
  - [login/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/login/page.tsx#L17-L70) já possui modo `isSignUp` com suporte a `isLocalDev`, enquanto [register/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/register/page.tsx#L18-L45) duplica a tela, **não** trata `isLocalDev` da mesma forma e redireciona de volta para `/login` em vez de `/dashboard`.
- **Componentes e Módulos Órfãos / Incompletos:**
  - [DarkFantasySheet.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/character/DarkFantasySheet.tsx) (`0` referências) e [BetaFeedbackModal.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/components/BetaFeedbackModal.tsx) (`0` referências).
  - Tabelas completas de **Campanhas Realtime** (`campaigns`, `campaign_messages`, `campaign_notes`, `campaign_treasury`) já existem no SQL, mas não possuem telas conectadas no frontend (o [battlemap/page.tsx](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/frontend/src/app/battlemap/page.tsx#L15-L16) persiste apenas no `localStorage`).
  - A pasta `LLM DnD do CODEX DOS MLKS/` adiciona **~288 MB de PDFs** dentro do diretório do repositório sem entrada correspondente no [.gitignore](file:///c:/Users/blunt/OneDrive/Documentos/codex-d20/.gitignore#L1-L23).

---

## 6. Plano de Ação Recomendado (Priorizado)

> [!TIP]
> Resolver a **Fase 1** leva poucas alterações pontuais e já deixa todos os testes verdes, a criação/leitura de fichas 100% compatível com o Supabase em produção e as regras 5e sem perdas silenciosas.

| Fase | Escopo | Ações Principais |
| :--- | :--- | :--- |
| **Fase 1 — Correções Críticas (P0)** | Banco, Auth Local, Regras 5e e Testes | 1. Unificar `supabase_schema.sql` + `supabase_setup.sql` em uma migração única compatível com o payload normalizado de `characters` (ou encapsular campos extras em `stats`).<br>2. Substituir a trava hardcoded `hostname === 'localhost'` por flag explícita `NEXT_PUBLIC_USE_MOCK_SUPABASE=true` sincronizada entre cliente e `authorizeApiRequest`.<br>3. Padronizar `"Adestrar Animais"` na ficha, incluir `"Atuação"` no Wizard, passar `subclass` em `getSpellSlotsByLevel` e limpar nomes em `getFixedRacialSpells`.<br>4. Trocar emojis por ícones Lucide em `battlemap/page.tsx` e `monsters.ts` (fazendo `vitest` atingir `100%`) e atualizar `gemini-1.5-flash` para modelo ativo (`gemini-2.5-flash`). |
| **Fase 2 — Segurança & Limpeza Arquitetural (P1)** | RLS, Backend Legado e Lint | 1. Endurecer RLS de `campaigns`/`campaign_members` via RPC `join_campaign_by_code` (`SECURITY DEFINER`) e mover allowlist de e-mails para o servidor.<br>2. Corrigir `feedback/route.ts` (remover `.select()` no client anônimo) e montar `BetaFeedbackModal` no layout/dashboard.<br>3. Decidir destino do `backend/` Python (aposentar em favor das rotas Next.js ou isolar apenas para geração de imagem/IA pesada) e adicionar `LLM DnD do CODEX DOS MLKS/` ao `.gitignore`.<br>4. Ignorar `scripts/` CommonJS no `eslint.config.mjs` e zerar erros de lint. |
| **Fase 3 — Modularização & Multiplayer (P2)** | Performance, Código & Mesa Online | 1. Quebrar `characters/new/page.tsx` (`3.470` linhas) em 1 componente por etapa (`StepRace`, `StepClass`, `StepStats`, etc.) e `characters/[id]/page.tsx` (`2.529` linhas) em abas independentes.<br>2. Pré-compilar um JSON único e enxuto de magias em `pt-BR` e persistir favoritos do Grimório.<br>3. Conectar as tabelas `campaigns` + Supabase Realtime ao Dashboard e ao `battlemap` para sincronizar tokens, chat e rolagens entre Mestre e Jogadores. |
