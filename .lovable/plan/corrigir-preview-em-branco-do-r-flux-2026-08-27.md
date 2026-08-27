# Corrigir preview em branco do R-FLUX

## Diagnóstico (confirmado)

O preview carrega, mas a tela fica totalmente em branco — não é um problema de imagens. O console do navegador mostra o erro fatal:

```
PAGEERROR: supabaseUrl is required.
```

O cliente em `src/integrations/supabase/client.ts` lê `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, mas **não existe arquivo `.env` no projeto** e o backend (Lovable Cloud) não está ativado neste ambiente. Como o app foi sincronizado via GitHub, o código veio, mas a conexão com o backend não — sem essas variáveis o app quebra antes de renderizar qualquer coisa (inclusive imagens e a tela de login).

## Plano

1. **Ativar o Lovable Cloud** — provisiona o backend (banco, autenticação, storage, functions) e injeta automaticamente `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, sem necessidade de conta externa.
2. **Recriar o esquema do banco** que o código espera, via migração:
   - Tabelas referenciadas pelo código: `perfis_usuario`, `sessoes_convidado` (e demais tabelas usadas em `src/pages/*` e `src/store/useProjetoStore.ts` — vou levantar todas a partir de `src/integrations/supabase/types.ts`).
   - Bucket de storage `documentos-projeto` (usado pela edge function `guest-session`).
   - Função RPC `limpar_sessoes_convidado_expiradas`.
   - GRANTs + RLS em todas as tabelas.
3. **Implantar a edge function** `supabase/functions/guest-session` (já existe no código).
4. **Validar no preview**: tela de login renderiza, login/sessão de convidado funcionam, e as telas internas aparecem.

## Detalhes técnicos

- A ativação do Cloud é feita pela ferramenta de integração; as env vars são gerenciadas pela plataforma (nada de chaves no código).
- O esquema será derivado de `src/integrations/supabase/types.ts` para garantir compatibilidade exata com o código existente.
- Após a migração, verifico com o navegador automatizado que o `PAGEERROR` desapareceu e que as páginas renderizam.
