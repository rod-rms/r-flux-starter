CREATE POLICY "Nenhum acesso via Data API"
ON public.sessoes_convidado
AS RESTRICTIVE
FOR ALL
TO public
USING (false);

REVOKE ALL ON public.sessoes_convidado FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.limpar_sessoes_convidado_expiradas() FROM PUBLIC, anon, authenticated;

GRANT ALL ON public.sessoes_convidado TO service_role;
GRANT EXECUTE ON FUNCTION public.limpar_sessoes_convidado_expiradas() TO service_role;
