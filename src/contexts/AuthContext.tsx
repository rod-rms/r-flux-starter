import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../integrations/supabase/client'
import { useProjetoStore } from '../store/useProjetoStore'

export interface PerfilUsuario {
  id: string
  user_id: string
  nome: string
  papel: string
}

interface ContextoAuth {
  session: Session | null
  user: User | null
  perfil: PerfilUsuario | null
  carregando: boolean
  ehConvidado: boolean
  expiraEm: Date | null
  entrar: (email: string, senha: string) => Promise<{ erro?: string }>
  cadastrar: (email: string, senha: string, nome: string, papel: string) => Promise<{ erro?: string; confirmarEmail?: boolean }>
  sair: () => Promise<void>
  entrarComoConvidado: () => Promise<{ erro?: string }>
  recuperarSenha: (email: string) => Promise<{ erro?: string }>
}

const AuthContext = createContext<ContextoAuth | undefined>(undefined)

const GUEST_FUNCTION = 'guest-session'
const GUEST_TIMEOUT_MS = 30 * 60 * 1000

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [ehConvidado, setEhConvidado] = useState(false)
  const [expiraEm, setExpiraEm] = useState<Date | null>(null)

  const definirUsuario = useProjetoStore((s) => s.definirUsuario)
  const definirAutenticado = useProjetoStore((s) => s.definirAutenticado)

  const expiraEmRef = useRef<Date | null>(null)
  expiraEmRef.current = expiraEm

  const verificarConvidado = useCallback(async (sess: Session | null) => {
    const anon = !!(sess?.user as unknown as { is_anonymous?: boolean })?.is_anonymous
    setEhConvidado(anon)
    if (anon && sess) {
      try {
        const { data } = await supabase.functions.invoke(GUEST_FUNCTION, {
          body: { action: 'status' },
        })
        if (data?.expirado) {
          setExpiraEm(null)
        } else if (data?.expira_em) {
          const d = new Date(data.expira_em)
          setExpiraEm(d)
        } else {
          // fallback local se servidor não retornar
          setExpiraEm(new Date(Date.now() + GUEST_TIMEOUT_MS))
        }
      } catch {
        setExpiraEm(new Date(Date.now() + GUEST_TIMEOUT_MS))
      }
    } else {
      setExpiraEm(null)
    }
  }, [])

  const finalizarConvidado = useCallback(async () => {
    try {
      await supabase.functions.invoke(GUEST_FUNCTION, { body: { action: 'end' } })
    } catch {
      // ignora — limpeza no servidor também ocorre por timeout
    }
    await supabase.auth.signOut()
    setPerfil(null)
    setEhConvidado(false)
    setExpiraEm(null)
    definirAutenticado(false)
  }, [definirAutenticado])

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_evento: string, novaSessao: Session | null) => {
      setSession(novaSessao)
      setUser(novaSessao?.user ?? null)
      definirAutenticado(!!novaSessao)
      setCarregando(false)
      if (novaSessao?.user) {
        setTimeout(() => {
          carregarPerfil(novaSessao.user.id)
          verificarConvidado(novaSessao)
        }, 0)
      } else {
        setPerfil(null)
        setEhConvidado(false)
        setExpiraEm(null)
      }
    })

    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      setSession(data.session)
      setUser(data.session?.user ?? null)
      definirAutenticado(!!data.session)
      setCarregando(false)
      if (data.session?.user) {
        carregarPerfil(data.session.user.id)
        verificarConvidado(data.session)
      }
    })

    return () => sub.subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verificarConvidado])

  useEffect(() => {
    if (!ehConvidado || !expiraEm) return
    const id = setInterval(() => {
      if (!expiraEmRef.current || expiraEmRef.current.getTime() <= Date.now()) {
        clearInterval(id)
        finalizarConvidado()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [ehConvidado, expiraEm, finalizarConvidado])

  async function carregarPerfil(userId: string) {
    const { data } = await supabase
      .from('perfis_usuario')
      .select('id, user_id, nome, papel')
      .eq('user_id', userId)
      .maybeSingle()

    if (data) {
      setPerfil(data as PerfilUsuario)
      definirUsuario(data.nome || 'Usuário', data.papel)
    }
  }

  async function entrar(email: string, senha: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) return { erro: traduzirErro(error.message) }
    return {}
  }

  async function cadastrar(email: string, senha: string, nome: string, papel: string) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: senha,
      options: {
        emailRedirectTo: window.location.origin,
        data: { nome, papel },
      },
    })
    if (error) return { erro: traduzirErro(error.message) }
    return { confirmarEmail: !data.session }
  }

  async function recuperarSenha(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    })
    if (error) return { erro: traduzirErro(error.message) }
    return {}
  }

  async function entrarComoConvidado() {
    const { data: start, error: startErr } = await supabase.functions.invoke(GUEST_FUNCTION, {
      body: { action: 'start' },
    })
    if (startErr) return { erro: 'Não foi possível iniciar a sessão de convidado. Tente novamente.' }
    if (!start?.allowed) return { erro: start?.reason || 'Acesso como convidado não disponível no momento.' }

    const { data: signData, error: signError } = await supabase.auth.signInAnonymously({
      options: { data: { nome: 'Convidado', papel: 'Convidado' } },
    })
    if (signError || !signData.session) {
      return { erro: traduzirErro(signError?.message || 'Falha no login anônimo') }
    }

    const { data: reg, error: regErr } = await supabase.functions.invoke(GUEST_FUNCTION, {
      body: { action: 'register' },
    })
    if (regErr || !reg?.expira_em) {
      await supabase.auth.signOut()
      return { erro: 'Não foi possível registrar a sessão de convidado. Tente novamente.' }
    }

    setExpiraEm(new Date(reg.expira_em))
    setEhConvidado(true)
    return {}
  }

  async function sair() {
    if (ehConvidado && session) {
      await finalizarConvidado()
      return
    }
    await supabase.auth.signOut()
    setPerfil(null)
    definirAutenticado(false)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        perfil,
        carregando,
        ehConvidado,
        expiraEm,
        entrar,
        cadastrar,
        sair,
        entrarComoConvidado,
        recuperarSenha,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

function traduzirErro(mensagem: string) {
  if (mensagem.includes('Invalid login credentials')) return 'E-mail ou senha inválidos.'
  if (mensagem.includes('already registered')) return 'Este e-mail já possui cadastro. Faça login.'
  if (mensagem.includes('Password should be')) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (mensagem.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.'
  if (mensagem.includes('anonymous sign-ins are disabled')) return 'Acesso como convidado está desativado no momento.'
  if (mensagem.includes('over_email_send_rate_limit')) return 'Limite de envio de e-mail atingido. Tente novamente mais tarde.'
  if (mensagem.includes('user not found')) return 'E-mail não encontrado.'
  return mensagem
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de AuthProvider')
  return ctx
}
