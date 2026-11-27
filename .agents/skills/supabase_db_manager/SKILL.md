---
name: supabase_db_manager
description: Gerenciamento do esquema do banco de dados PostgreSQL/Supabase e fallback SQLite.
---

# supabase_db_manager

Esta habilidade ensina o agente a interagir com as definições de banco de dados do Supabase e SQLite no CodexD20, aplicando regras de segurança (RLS), sincronizando dados e testando conexões offline.

## 💾 Esquemas de Referência
- `supabase_schema.sql` e `supabase_setup.sql`: Contêm as definições de tabelas, triggers e RLS na nuvem.
- `backend/database.py`: Contém a lógica de fallback dinâmico para SQLite em memória caso o PostgreSQL esteja indisponível.

## 🛡️ Row Level Security (RLS) no Supabase
- Toda tabela relacionada ao usuário (ex: `characters`, `spellbooks`, `campaigns`) deve possuir RLS ativado.
- Regra básica de acesso: `auth.uid() = user_id`.

## ⚙️ Diretrizes para Sincronização Local (SQLite)
Ao trabalhar no modo de fallback SQLite:
1. Certifique-se de que os dados padrão (como magias e classes) sejam populados usando scripts equivalentes ou fallbacks locais.
2. Não tente rodar queries específicas de Postgres (como operadores JSONB complexos) sem prover um tratamento seguro para SQLite.
