-- CODEX D20 - Supabase Initial Schema (V5)
-- Execute isso no SQL Editor do seu projeto Supabase.

-- 1. Cria a tabela de Perfis
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilita Row Level Security para Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Perfis visíveis publicamente." ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Usuários podem atualizar seus próprios perfis." ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Trigger para criar perfil automaticamente no SignUp
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (new.id, new.raw_user_meta_data->>'username');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. Cria a tabela de Personagens (Characters)
CREATE TABLE public.characters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  race TEXT NOT NULL,
  class_name TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  data JSONB DEFAULT '{}'::jsonb, -- Guarda todos os stats extras
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS para Characters: o usuário só vê e edita os PRÓPRIOS heróis.
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus próprios personagens" ON public.characters
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar seus próprios personagens" ON public.characters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus próprios personagens" ON public.characters
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus próprios personagens" ON public.characters
  FOR DELETE USING (auth.uid() = user_id);

-- 3. Tabela de Beta Feedback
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

CREATE POLICY "Anyone can insert feedback" ON public.beta_feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Only authenticated users can view feedback" ON public.beta_feedback FOR SELECT USING (auth.role() = 'authenticated');

