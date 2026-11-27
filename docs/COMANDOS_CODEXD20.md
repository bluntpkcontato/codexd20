# 🛡️ Comandos Gerais - Codex D20

Aqui está o guia rápido com os comandos essenciais para iniciar, gerenciar e rodar o seu projeto do Codex D20.

## 🚀 Como Iniciar o App Facilmente (Atalhos)
Você não precisa digitar código se não quiser. Basta dar um duplo clique nos arquivos `.bat` que criamos na pasta raiz do projeto:

- **`iniciar_codex.bat`**: Inicia o projeto localmente apenas para você. Ele abre o banco de dados/backend e o frontend, e abre o navegador sozinho.
- **`iniciar_online.bat`**: Inicia o projeto e também gera um link do Cloudflare (ex: `https://palavra-aleatoria.trycloudflare.com`) para você mandar para os jogadores entrarem na sua mesa pela internet.

---

## 💻 Comandos Manuais (Via Terminal / Prompt)

Se preferir usar o terminal (VS Code, PowerShell, Prompt de Comando), lembre-se sempre de estar na pasta do projeto (`C:\Users\blunt\OneDrive\Documentos\codex-d20`).

### 1. Iniciar o Frontend (Next.js / Site)
Se você for alterar código de interface e testar:
```bash
cd frontend
npm run dev
```
*(O site ficará disponível em http://localhost:3000)*

### 1.1 Iniciar o Frontend (Modo Produção Turbo)
Se o modo desenvolvedor (`npm run dev`) travar no Windows, você pode rodar a versão super estável de produção:
```bash
cd frontend
npm run build
npm run start -p 3000
```

### 2. Iniciar o Backend (IA / Python)
O backend controla as interações com o "Codex" (Chatbot).
```bash
cd backend
call venv\Scripts\activate.bat
uvicorn main:app --reload
```
*(A API ficará rodando em http://127.0.0.1:8000)*

### 3. Criar Link para Jogadores (Cloudflare)
Com o Frontend (React) já rodando na porta 3000, abra um *segundo terminal* e digite:
```bash
cd frontend
npx --yes cloudflared tunnel --url http://localhost:3000
```
*Procure o link verde que terminará em `.trycloudflare.com` e mande para a galera.*

---

## 🔧 Manutenção e Dependências

### Atualizar/Instalar pacotes do Frontend
Caso clone o projeto ou baixe alguma atualização nova:
```bash
cd frontend
npm install
```

### Banco de Dados (Supabase)
Atualmente o app utiliza o Supabase na Nuvem (modo offline usa localStorage/fallback).
Para limpar o cache do Next.js (caso alguma imagem ou página esteja travada com uma versão antiga):
```bash
cd frontend
Remove-Item -Recurse -Force .next
```
