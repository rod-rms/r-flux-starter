import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const PAPEIS = ['Analista de Processos', 'Especialista da área', 'Dono do processo', 'Administrador']

export default function Login() {
  const { entrar, cadastrar, entrarComoConvidado, recuperarSenha, session, carregando, ehConvidado } = useAuth()
  const navegar = useNavigate()
  const [modo, setModo] = useState<'entrar' | 'cadastrar'>('entrar')
  const [nome, setNome] = useState('')
  const [papel, setPapel] = useState(PAPEIS[0])
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [mostrarRecuperacao, setMostrarRecuperacao] = useState(false)
  const [emailRecuperacao, setEmailRecuperacao] = useState('')

  useEffect(() => {
    if (!carregando && session) navegar('/projetos', { replace: true })
  }, [carregando, session, navegar])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setAviso(null)
    setEnviando(true)
    try {
      if (modo === 'entrar') {
        const { erro } = await entrar(email, senha)
        if (erro) return setErro(erro)
        navegar('/projetos', { replace: true })
      } else {
        const { erro, confirmarEmail } = await cadastrar(email, senha, nome.trim() || 'Analista convidado', papel)
        if (erro) return setErro(erro)
        if (confirmarEmail) {
          setAviso('Cadastro criado. Confirme o e-mail enviado para concluir o acesso.')
          setModo('entrar')
          return
        }
        navegar('/projetos', { replace: true })
      }
    } finally {
      setEnviando(false)
    }
  }

  async function handleRecuperarSenha(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setAviso(null)
    setEnviando(true)
    try {
      const { erro } = await recuperarSenha(emailRecuperacao)
      if (erro) return setErro(erro)
      setAviso('Se este e-mail estiver cadastrado, você receberá um link para redefinir a senha.')
      setMostrarRecuperacao(false)
      setEmailRecuperacao('')
    } finally {
      setEnviando(false)
    }
  }

  async function handleConvidado() {
    setErro(null)
    setAviso(null)
    setEnviando(true)
    try {
      const { erro } = await entrarComoConvidado()
      if (erro) return setErro(erro)
      navegar('/projetos', { replace: true })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-line shadow-2xl md:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-ink p-10 md:flex">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-paper">
            <LogoMarca />
            R-FLUX
          </div>
          <div>
            <SinaisEmTransformacao />
            <p className="mt-6 max-w-xs font-display text-2xl leading-snug text-paper">
              Da conversa desorganizada ao processo estruturado.
            </p>
            <p className="mt-3 max-w-xs text-sm text-ink-faint">
              Cole uma transcrição de reunião e receba um fluxo BPMN preliminar, com dúvidas e evidências já
              organizadas para sua revisão.
            </p>
          </div>
          <p className="text-xs text-ink-faint">Plataforma de mapeamento de processos assistida por IA · versão 1.0</p>
        </div>

        <div className="bg-surface p-8 md:p-10">
          <div className="mb-8 flex items-center gap-2 font-display text-lg font-semibold text-ink md:hidden">
            <LogoMarca escura />
            R-FLUX
          </div>
          <h1 className="font-display text-xl font-semibold text-ink">
            {modo === 'entrar' ? 'Entrar no projeto' : 'Criar sua conta'}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {modo === 'entrar'
              ? 'Acesse com seu e-mail e senha para continuar.'
              : 'Informe seu nome, papel no projeto e credenciais de acesso.'}
          </p>

          <div className="mt-5 inline-flex rounded-lg border border-line p-0.5">
            {(['entrar', 'cadastrar'] as const).map((m) => (
              <button
                key={m}
                type="button"
                disabled={m === 'cadastrar'}
                title={m === 'cadastrar' ? 'Criação de novas contas está temporariamente suspensa.' : undefined}
                onClick={() => {
                  if (m === 'cadastrar') return
                  setModo(m)
                  setErro(null)
                  setAviso(null)
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  m === 'cadastrar'
                    ? 'cursor-not-allowed text-ink-faint'
                    : modo === m
                      ? 'bg-signal text-white'
                      : 'text-ink-soft hover:text-ink'
                }`}
              >
                {m === 'entrar' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          {mostrarRecuperacao ? (
            <form onSubmit={handleRecuperarSenha} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">E-mail cadastrado</label>
                <input
                  type="email"
                  required
                  value={emailRecuperacao}
                  onChange={(e) => setEmailRecuperacao(e.target.value)}
                  placeholder="voce@empresa.com"
                  className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
                />
              </div>
              {erro && <p className="rounded-lg bg-signal-soft px-3 py-2 text-sm text-signal-strong">{erro}</p>}
              {aviso && <p className="rounded-lg border border-line px-3 py-2 text-sm text-ink-soft">{aviso}</p>}
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={enviando}
                  className="mt-2 flex-1 rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong disabled:opacity-60"
                >
                  {enviando ? 'Aguarde...' : 'Enviar link'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarRecuperacao(false)
                    setErro(null)
                    setAviso(null)
                  }}
                  className="mt-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:border-line-strong hover:text-ink"
                >
                  Voltar
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {modo === 'cadastrar' && (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">Nome</label>
                    <input
                      autoFocus
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex.: Ana Ferreira"
                      className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">Papel no projeto</label>
                    <select
                      value={papel}
                      onChange={(e) => setPapel(e.target.value)}
                      className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
                    >
                      {PAPEIS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@empresa.com"
                  className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-ink">Senha</label>
                  {modo === 'entrar' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarRecuperacao(true)
                        setErro(null)
                        setAviso(null)
                      }}
                      className="text-xs text-signal hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
                />
              </div>

              {erro && <p className="rounded-lg bg-signal-soft px-3 py-2 text-sm text-signal-strong">{erro}</p>}
              {aviso && <p className="rounded-lg border border-line px-3 py-2 text-sm text-ink-soft">{aviso}</p>}

              <button
                type="submit"
                disabled={enviando}
                className="mt-2 w-full rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong disabled:opacity-60"
              >
                {enviando ? 'Aguarde...' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
              </button>

              <div className="relative flex items-center justify-center py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-line" />
                </div>
                <span className="relative bg-surface px-2 text-xs text-ink-faint">ou</span>
              </div>

              <button
                type="button"
                onClick={handleConvidado}
                disabled={enviando || ehConvidado}
                className="w-full rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:border-line-strong hover:text-ink disabled:opacity-60"
              >
                {ehConvidado ? 'Convidado ativo' : 'Entrar como convidado'}
              </button>
              <p className="text-center text-[11px] text-ink-faint">
                Modo convidado: 30 minutos de uso, 1 projeto, sem exportação. Dados apagados ao sair.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function LogoMarca({ escura = false }: { escura?: boolean }) {
  const cor = escura ? '#171717' : '#F7F7F7'
  return (
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="gradeRcellLogin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F83818" />
          <stop offset="1" stopColor="#5840B0" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="10" r="2.6" fill={cor} />
      <circle cx="8" cy="22" r="2.6" fill={cor} />
      <rect x="14" y="14" width="6" height="6" rx="1.2" fill="url(#gradeRcellLogin)" />
      <path d="M8 10 L8 22 M8 10 H16 M8 22 H16" stroke={cor} strokeWidth="1.6" fill="none" />
      <path d="M20 17 H25" stroke="url(#gradeRcellLogin)" strokeWidth="1.6" />
      <circle cx="26.5" cy="17" r="1.6" fill="#5840B0" />
    </svg>
  )
}

function SinaisEmTransformacao() {
  return (
    <svg viewBox="0 0 320 90" className="h-16 w-full max-w-xs opacity-90">
      <path
        d="M4 45 C 20 10, 40 80, 55 45 C 65 20, 80 65, 92 45 C 100 30, 108 55, 116 45"
        stroke="#52525B"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M150 45 H190" stroke="#F83818" strokeWidth="1.6" />
      <circle cx="150" cy="45" r="6" fill="none" stroke="#F83818" strokeWidth="1.6" />
      <rect x="196" y="33" width="48" height="24" rx="4" fill="none" stroke="#F83818" strokeWidth="1.6" />
      <path d="M244 45 H266" stroke="#F83818" strokeWidth="1.6" />
      <rect x="266" y="31" width="20" height="20" rx="3" fill="none" stroke="#F83818" strokeWidth="1.6" transform="rotate(45 276 41)" />
      <path d="M296 41 H312" stroke="#F83818" strokeWidth="1.6" />
      <circle cx="312" cy="41" r="6" fill="#F83818" />
    </svg>
  )
}
