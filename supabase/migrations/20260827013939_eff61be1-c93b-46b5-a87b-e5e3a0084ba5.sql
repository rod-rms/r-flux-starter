CREATE TABLE public.sessoes_convidado (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_hash text NOT NULL,
  iniciado_em timestamp with time zone NOT NULL DEFAULT now(),
  expira_em timestamp with time zone NOT NULL,
  encerrado_em timestamp with time zone,
  bloqueio_ate timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

GRANT ALL ON public.sessoes_convidado TO service_role;

ALTER TABLE public.sessoes_convidado ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_sessoes_convidado_user_id ON public.sessoes_convidado(user_id);
CREATE INDEX idx_sessoes_convidado_ip_hash ON public.sessoes_convidado(ip_hash);
CREATE INDEX idx_sessoes_convidado_expira_em ON public.sessoes_convidado(expira_em);

CREATE TRIGGER trg_sessoes_convidado_updated_at
  BEFORE UPDATE ON public.sessoes_convidado
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.limpar_sessoes_convidado_expiradas()
RETURNS TABLE(user_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT s.id, s.user_id
    FROM public.sessoes_convidado s
    WHERE s.expira_em < now() AND s.encerrado_em IS NULL
  LOOP
    -- Apaga arquivos enviados pelo convidado
    DELETE FROM storage.objects
    WHERE bucket_id = 'documentos-projeto'
      AND path LIKE r.user_id || '/%';

    -- Apaga projetos (e, em cascata, todos os registros filhos)
    DELETE FROM public.projetos WHERE user_id = r.user_id;

    -- Marca sessão como encerrada e inicia bloqueio de 4h
    UPDATE public.sessoes_convidado
    SET encerrado_em = now(),
        bloqueio_ate = now() + interval '4 hours',
        updated_at = now()
    WHERE id = r.id;

    user_id := r.user_id;
    RETURN NEXT;
  END LOOP;
  RETURN;
END;
$$;

GRANT EXECUTE ON FUNCTION public.limpar_sessoes_convidado_expiradas() TO service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule(
      'limpar-sessoes-convidado',
      '*/5 * * * *',
      'SELECT public.limpar_sessoes_convidado_expiradas()'
    );
  END IF;
END $$;
