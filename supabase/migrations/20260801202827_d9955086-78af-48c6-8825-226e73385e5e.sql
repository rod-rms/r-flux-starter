CREATE TABLE public.perfis_usuario (
  id uuid NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  nome text NOT NULL DEFAULT '',
  papel text NOT NULL DEFAULT 'Analista de Processos',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.perfis_usuario TO authenticated;
GRANT ALL ON public.perfis_usuario TO service_role;

ALTER TABLE public.perfis_usuario ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios veem o proprio perfil" ON public.perfis_usuario
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Usuarios criam o proprio perfil" ON public.perfis_usuario
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuarios atualizam o proprio perfil" ON public.perfis_usuario
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuarios removem o proprio perfil" ON public.perfis_usuario
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TRIGGER trg_perfis_usuario_updated_at
  BEFORE UPDATE ON public.perfis_usuario
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.perfis_usuario (user_id, nome, papel)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'nome', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'papel', 'Analista de Processos')
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();