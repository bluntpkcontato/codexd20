-- ====================================================================
-- CODEX D20 - SUPABASE SETUP SCRIPT
-- Execute todo este código no "SQL Editor" do seu Supabase.
-- ====================================================================

-- 1. Profiles Table (User metadata)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Characters Table (alinhada com normalizeCharacterPayload do CodexD20)
CREATE TABLE IF NOT EXISTS public.characters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  race TEXT,
  race_name TEXT,
  class_name TEXT,
  char_class TEXT,
  subclass TEXT DEFAULT '',
  max_hp INTEGER DEFAULT 10 NOT NULL,
  current_hp INTEGER DEFAULT 10 NOT NULL,
  armor_class INTEGER DEFAULT 10,
  proficiency_bonus INTEGER DEFAULT 2,
  stats JSONB DEFAULT '{}'::jsonb,
  data JSONB DEFAULT '{}'::jsonb,
  skills JSONB DEFAULT '[]'::jsonb,
  proficiencies JSONB DEFAULT '[]'::jsonb,
  proficient_skills JSONB DEFAULT '[]'::jsonb,
  "savingThrows" JSONB DEFAULT '[]'::jsonb,
  saving_throws JSONB DEFAULT '[]'::jsonb,
  equipment JSONB DEFAULT '[]'::jsonb,
  inventory JSONB DEFAULT '[]'::jsonb,
  spells JSONB DEFAULT '[]'::jsonb,
  feats JSONB DEFAULT '[]'::jsonb,
  features JSONB DEFAULT '[]'::jsonb,
  languages JSONB DEFAULT '[]'::jsonb,
  tools JSONB DEFAULT '[]'::jsonb,
  vehicles JSONB DEFAULT '[]'::jsonb,
  background_feature JSONB DEFAULT '{}'::jsonb,
  lore TEXT DEFAULT '',
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Migração idempotente caso a tabela characters já tenha sido criada por uma versão anterior (ex: supabase_schema.sql)
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS race TEXT;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS race_name TEXT;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS class_name TEXT;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS char_class TEXT;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS subclass TEXT DEFAULT '';
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS max_hp INTEGER DEFAULT 10;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS current_hp INTEGER DEFAULT 10;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS armor_class INTEGER DEFAULT 10;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS proficiency_bonus INTEGER DEFAULT 2;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS stats JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS data JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS skills JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS proficiencies JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS proficient_skills JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS "savingThrows" JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS saving_throws JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS equipment JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS inventory JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS spells JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS feats JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS features JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS languages JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS tools JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS vehicles JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS background_feature JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS lore TEXT DEFAULT '';
ALTER TABLE public.characters ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 3. Campaigns Table
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  invite_code TEXT UNIQUE NOT NULL,
  master_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Campaign Members Table
CREATE TABLE IF NOT EXISTS public.campaign_members (
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  role TEXT DEFAULT 'player', -- 'master' ou 'player'
  joined_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (campaign_id, user_id)
);

-- 5. Campaign Messages Table (Chat)
CREATE TABLE IF NOT EXISTS public.campaign_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  character_name TEXT,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'text', -- 'text', 'roll', 'system'
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Campaign Notes Table
CREATE TABLE IF NOT EXISTS public.campaign_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE UNIQUE,
  title TEXT NOT NULL DEFAULT 'Notas da Sessão',
  content TEXT DEFAULT '',
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Campaign Treasury Table
CREATE TABLE IF NOT EXISTS public.campaign_treasury (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE UNIQUE,
  gold INTEGER DEFAULT 0,
  silver INTEGER DEFAULT 0,
  copper INTEGER DEFAULT 0,
  platinum INTEGER DEFAULT 0,
  electrum INTEGER DEFAULT 0,
  items JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- Enable Supabase Realtime para chat, notas e tesouro
-- ====================================================================
DO $$
BEGIN
  -- Pode dar notice se já existir, é seguro ignorar
  ALTER PUBLICATION supabase_realtime ADD TABLE public.campaign_messages;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.campaign_notes;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.campaign_treasury;
EXCEPTION WHEN duplicate_object THEN
  -- Faz nada
END
$$;

-- ====================================================================
-- Configuração do Storage (Imagens de Personagens)
-- ====================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('character-images', 'character-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policies for Storage (Allow authenticated users to upload, anyone to read)
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Auth Upload" ON storage.objects;
DROP POLICY IF EXISTS "Auth Update" ON storage.objects;
DROP POLICY IF EXISTS "Auth Delete" ON storage.objects;
DROP POLICY IF EXISTS "Owners can update character images" ON storage.objects;
DROP POLICY IF EXISTS "Owners can delete character images" ON storage.objects;

CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'character-images');
CREATE POLICY "Auth Upload" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'character-images' AND auth.uid()::text = owner_id);
CREATE POLICY "Owners can update character images" ON storage.objects FOR UPDATE
  USING (bucket_id = 'character-images' AND auth.uid()::text = owner_id)
  WITH CHECK (bucket_id = 'character-images' AND auth.uid()::text = owner_id);
CREATE POLICY "Owners can delete character images" ON storage.objects FOR DELETE
  USING (bucket_id = 'character-images' AND auth.uid()::text = owner_id);

-- ====================================================================
-- RLS (Row Level Security) - Segurança Básica
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_treasury ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Todo usuário logado pode ler, apenas o próprio edita
DROP POLICY IF EXISTS "Profiles are viewable by everyone." ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;

CREATE POLICY "Profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Characters: Usuário lê/escreve apenas os seus
DROP POLICY IF EXISTS "Users can view own characters." ON public.characters;
DROP POLICY IF EXISTS "Party members can view characters." ON public.characters;
DROP POLICY IF EXISTS "Users can create characters." ON public.characters;
DROP POLICY IF EXISTS "Users can update own characters." ON public.characters;
DROP POLICY IF EXISTS "Users can delete own characters." ON public.characters;

CREATE POLICY "Users can view own characters." ON public.characters FOR SELECT USING (auth.uid() = user_id);
-- Permite que MESTRES vejam personagens de campanhas que participam (simplificação)
CREATE POLICY "Party members can view characters." ON public.characters FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.campaign_members cm1
    JOIN public.campaign_members cm2 ON cm1.campaign_id = cm2.campaign_id
    WHERE cm1.character_id = public.characters.id AND cm2.user_id = auth.uid()
  )
);
CREATE POLICY "Users can create characters." ON public.characters FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own characters." ON public.characters FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own characters." ON public.characters FOR DELETE USING (auth.uid() = user_id);

-- 3. Campaigns: Apenas o mestre ou membros ativos visualizam a campanha (protege invite_code)
DROP POLICY IF EXISTS "Anyone can view campaigns." ON public.campaigns;
DROP POLICY IF EXISTS "Members and master can view campaigns." ON public.campaigns;
DROP POLICY IF EXISTS "Users can create campaigns." ON public.campaigns;
DROP POLICY IF EXISTS "Only master can update campaign." ON public.campaigns;

CREATE POLICY "Members and master can view campaigns." ON public.campaigns FOR SELECT USING (
  auth.uid() = master_id OR EXISTS (
    SELECT 1 FROM public.campaign_members cm
    WHERE cm.campaign_id = public.campaigns.id AND cm.user_id = auth.uid()
  )
);
CREATE POLICY "Users can create campaigns." ON public.campaigns FOR INSERT WITH CHECK (auth.uid() = master_id);
CREATE POLICY "Only master can update campaign." ON public.campaigns FOR UPDATE USING (auth.uid() = master_id);

-- 4. Campaign Members: Membros da campanha veem a mesa; inserção direta impede escalonamento de role='master'
DROP POLICY IF EXISTS "Anyone can view members." ON public.campaign_members;
DROP POLICY IF EXISTS "Campaign members can view roster." ON public.campaign_members;
DROP POLICY IF EXISTS "Users can join." ON public.campaign_members;
DROP POLICY IF EXISTS "Master can add self as master." ON public.campaign_members;
DROP POLICY IF EXISTS "Users can leave." ON public.campaign_members;

CREATE POLICY "Campaign members can view roster." ON public.campaign_members FOR SELECT USING (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.campaigns c
    WHERE c.id = public.campaign_members.campaign_id AND c.master_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.campaign_members cm
    WHERE cm.campaign_id = public.campaign_members.campaign_id AND cm.user_id = auth.uid()
  )
);
CREATE POLICY "Master can add self as master." ON public.campaign_members FOR INSERT WITH CHECK (
  auth.uid() = user_id AND role = 'master' AND EXISTS (
    SELECT 1 FROM public.campaigns c
    WHERE c.id = public.campaign_members.campaign_id AND c.master_id = auth.uid()
  )
);
CREATE POLICY "Users can leave." ON public.campaign_members FOR DELETE USING (auth.uid() = user_id);

-- RPC segura para entrar em campanha validando invite_code sem expor a tabela inteira
CREATE OR REPLACE FUNCTION public.join_campaign_by_code(p_invite_code TEXT, p_character_id UUID DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  v_campaign_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autenticação necessária';
  END IF;

  SELECT id INTO v_campaign_id
  FROM public.campaigns
  WHERE invite_code = trim(p_invite_code)
  LIMIT 1;

  IF v_campaign_id IS NULL THEN
    RAISE EXCEPTION 'Código de convite inválido';
  END IF;

  INSERT INTO public.campaign_members (campaign_id, user_id, character_id, role)
  VALUES (v_campaign_id, auth.uid(), p_character_id, 'player')
  ON CONFLICT (campaign_id, user_id) DO UPDATE
    SET character_id = COALESCE(EXCLUDED.character_id, public.campaign_members.character_id);

  RETURN v_campaign_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Campaign Messages: Membros podem ler e escrever
DROP POLICY IF EXISTS "Members can view messages." ON public.campaign_messages;
DROP POLICY IF EXISTS "Members can insert messages." ON public.campaign_messages;

CREATE POLICY "Members can view messages." ON public.campaign_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_messages.campaign_id AND user_id = auth.uid())
);
CREATE POLICY "Members can insert messages." ON public.campaign_messages FOR INSERT WITH CHECK (
  auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_messages.campaign_id AND user_id = auth.uid())
);

-- 6. Campaign Notes: Membros podem ler e atualizar
DROP POLICY IF EXISTS "Members can view notes." ON public.campaign_notes;
DROP POLICY IF EXISTS "Members can update notes." ON public.campaign_notes;
DROP POLICY IF EXISTS "Members can insert notes." ON public.campaign_notes;

CREATE POLICY "Members can view notes." ON public.campaign_notes FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_notes.campaign_id AND user_id = auth.uid())
);
CREATE POLICY "Members can update notes." ON public.campaign_notes FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_notes.campaign_id AND user_id = auth.uid())
);
CREATE POLICY "Members can insert notes." ON public.campaign_notes FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_notes.campaign_id AND user_id = auth.uid())
);

-- 7. Campaign Treasury: Membros podem ler e atualizar
DROP POLICY IF EXISTS "Members can view treasury." ON public.campaign_treasury;
DROP POLICY IF EXISTS "Members can update treasury." ON public.campaign_treasury;
DROP POLICY IF EXISTS "Members can insert treasury." ON public.campaign_treasury;

CREATE POLICY "Members can view treasury." ON public.campaign_treasury FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_treasury.campaign_id AND user_id = auth.uid())
);
CREATE POLICY "Members can update treasury." ON public.campaign_treasury FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_treasury.campaign_id AND user_id = auth.uid())
);
CREATE POLICY "Members can insert treasury." ON public.campaign_treasury FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.campaign_members WHERE campaign_id = public.campaign_treasury.campaign_id AND user_id = auth.uid())
);

-- ====================================================================
-- TRIGGER PARA CRIAR PROFILE AUTOMATICAMENTE NO SIGNUP
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria o trigger na tabela de auth
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 8. Beta Feedback Table
CREATE TABLE IF NOT EXISTS public.beta_feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL,
  module TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  steps TEXT,
  user_name TEXT DEFAULT 'Beta Tester',
  status TEXT DEFAULT 'backlog',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.beta_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert feedback" ON public.beta_feedback;
DROP POLICY IF EXISTS "Only authenticated users can view feedback" ON public.beta_feedback;

CREATE POLICY "Anyone can insert feedback" ON public.beta_feedback FOR INSERT WITH CHECK (true);
-- Feedback remains write-only to clients. Read access should be granted only
-- through an authenticated administrative service.

-- Sucesso!
