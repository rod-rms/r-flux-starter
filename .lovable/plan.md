# Corrigir preview em branco do R-FLUX (usando as chaves fornecidas)

## Diagnóstico (confirmado)

O preview carrega, mas a tela fica totalmente em branco — não é um problema de imagens. O console do navegador mostra o erro fatal:

```
PAGEERROR: supabaseUrl is required.
```

O cliente em `src/integrations/supabase/client.ts` lê `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, mas não existe `.env` no projeto (o código veio do GitHub sem as variáveis). Sem elas o app quebra antes de renderizar qualquer coisa.

O usuário forneceu as chaves do projeto Supabase existente (`vqpzjayfuxyjwipzqfue`).

## Plano

1. **Criar `.env`** na raiz com as 3 variáveis fornecidas:
   - `VITE_SUPABASE_PROJECT_ID=vqpzjayfuxyjwipzqfue`
   - `VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_H67aUZ7jxZEPPuZ2xG4J9w_zUNATp9t`
   - `VITE_SUPABASE_URL=https://vqpzjayfuxyjwipzqfue.supabase.co`
   (São chaves publishable, seguras para o frontend.)
2. **Reiniciar o dev server** para o Vite carregar as variáveis.
3. **Validar no preview com navegador automatizado**: confirmar que o `PAGEERROR` sumiu, que a tela de login renderiza e que as telas internas carregam.
4. **Verificar o banco**: conferir se as tabelas que o código espera (`perfis_usuario`, `sessoes_convidado`, projetos, etc., conforme `src/integrations/supabase/types.ts`) existem nesse projeto; se faltar algo, criar a migração correspondente.

## Detalhes técnicos

- Nenhuma chave secreta de serviço é necessária no frontend; a chave publishable é pública por design.
- Se o backend for um projeto Lovable Cloud existente, a edge function `guest-session` e o bucket `documentos-projeto` já devem existir; valido isso na etapa 4.
