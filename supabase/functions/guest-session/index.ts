import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'

const BodySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start') }),
  z.object({ action: z.literal('register') }),
  z.object({ action: z.literal('end') }),
  z.object({ action: z.literal('status') }),
])

const MINUTOS_SESSAO = 30
const HORAS_BLOQUEIO = 4

function getSupabaseService() {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
}

type SupabaseService = ReturnType<typeof getSupabaseService>

function getToken(req: Request): string | null {
  const auth = req.headers.get('authorization')
  if (!auth) return null
  const [scheme, token] = auth.split(' ')
  return scheme === 'Bearer' && token ? token : null
}

async function getIpHash(req: Request): Promise<string> {
  const forwarded = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || ''
  const ip = forwarded.split(',')[0].trim()
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip || 'unknown'))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function errorResponse(message: string, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

async function apagarPastaStorage(supabase: SupabaseService, prefix: string) {
  const { data: list, error } = await supabase.storage.from('documentos-projeto').list(prefix)
  if (error || !list) return
  const files: string[] = []
  const folders: string[] = []
  for (const item of list) {
    if ((item as { id?: string | null }).id == null) {
      folders.push(item.name)
    } else {
      files.push(`${prefix}/${item.name}`)
    }
  }
  if (files.length) {
    await supabase.storage.from('documentos-projeto').remove(files)
  }
  for (const folder of folders) {
    await apagarPastaStorage(supabase, `${prefix}/${folder}`)
  }
}

async function apagarUsuarioCompletamente(supabase: SupabaseService, userId: string) {
  await apagarPastaStorage(supabase, userId)
  await supabase.from('perfis_usuario').delete().eq('user_id', userId)
  const bloqueioAte = new Date(Date.now() + HORAS_BLOQUEIO * 60 * 60 * 1000).toISOString()
  await supabase
    .from('sessoes_convidado')
    .update({ encerrado_em: new Date().toISOString(), bloqueio_ate: bloqueioAte })
    .eq('user_id', userId)
  await supabase.auth.admin.deleteUser(userId).catch(() => {})
}

async function limparSessoesExpiradas(supabase: SupabaseService) {
  const { data: rows, error } = await supabase.rpc('limpar_sessoes_convidado_expiradas')
  if (error) throw error
  if (!rows) return
  for (const row of rows as { user_id: string }[]) {
    await apagarUsuarioCompletamente(supabase, row.user_id).catch(() => {})
  }
}

async function getAnonymousUser(supabase: SupabaseService, token: string) {
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) return null
  const user = data.user as { id: string; is_anonymous?: boolean }
  if (!user.is_anonymous) return null
  return user
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  let body: { action?: string } = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }

  const parsed = BodySchema.safeParse(body)
  if (!parsed.success) {
    return errorResponse('Requisição inválida', 400)
  }
  const { action } = parsed.data

  const supabase = getSupabaseService()

  try {
    if (action === 'start') {
      await limparSessoesExpiradas(supabase)
      const ipHash = await getIpHash(req)
      const { data: sessaoAtiva } = await supabase
        .from('sessoes_convidado')
        .select('encerrado_em, bloqueio_ate')
        .or('encerrado_em.is.null,bloqueio_ate.gt.now()')
        .eq('ip_hash', ipHash)
        .maybeSingle()

      if (sessaoAtiva) {
        if (!sessaoAtiva.encerrado_em) {
          return json({ allowed: false, reason: 'Já existe uma sessão de convidado ativa para este dispositivo/rede.' })
        }
        const bloqueio = new Date(sessaoAtiva.bloqueio_ate).getTime()
        const agora = Date.now()
        if (bloqueio > agora) {
          const restanteMin = Math.max(1, Math.ceil((bloqueio - agora) / 60000))
          return json({
            allowed: false,
            reason: `Este dispositivo/rede só pode usar o modo convidado novamente em ${restanteMin} min.`,
            minutesRemaining: restanteMin,
          })
        }
      }
      return json({ allowed: true })
    }

    if (action === 'register') {
      const token = getToken(req)
      if (!token) return errorResponse('Token ausente', 401)
      const user = await getAnonymousUser(supabase, token)
      if (!user) return errorResponse('Sessão de convidado inválida', 401)
      const ipHash = await getIpHash(req)
      const expira = new Date(Date.now() + MINUTOS_SESSAO * 60 * 1000).toISOString()
      const { error } = await supabase.from('sessoes_convidado').insert({
        user_id: user.id,
        ip_hash: ipHash,
        expira_em: expira,
      })
      if (error) {
        if (error.message.includes('duplicate key')) {
          await supabase.from('sessoes_convidado').update({ expira_em: expira }).eq('user_id', user.id)
          return json({ expira_em: expira })
        }
        throw error
      }
      return json({ expira_em: expira })
    }

    if (action === 'end') {
      const token = getToken(req)
      if (!token) return errorResponse('Token ausente', 401)
      const user = await getAnonymousUser(supabase, token)
      if (!user) return errorResponse('Sessão de convidado inválida', 401)
      await apagarUsuarioCompletamente(supabase, user.id)
      return json({ ok: true })
    }

    if (action === 'status') {
      const token = getToken(req)
      if (!token) return errorResponse('Token ausente', 401)
      const user = await getAnonymousUser(supabase, token)
      if (!user) return errorResponse('Sessão de convidado inválida', 401)
      const { data: sessao } = await supabase
        .from('sessoes_convidado')
        .select('expira_em, encerrado_em')
        .eq('user_id', user.id)
        .maybeSingle()
      if (!sessao || sessao.encerrado_em) {
        return json({ expirado: true })
      }
      if (new Date(sessao.expira_em).getTime() <= Date.now()) {
        await apagarUsuarioCompletamente(supabase, user.id)
        return json({ expirado: true })
      }
      return json({ expira_em: sessao.expira_em })
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno'
    console.error('guest-session error:', message)
    return errorResponse(message, 500)
  }

  return errorResponse('Ação desconhecida', 400)
})
