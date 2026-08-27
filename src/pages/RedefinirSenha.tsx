import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../integrations/supabase/client'

const authWithUrl = supabase.auth as unknown as {
  getSessionFromURL: () => Promise<{ data: { session: Session | null }; error: AuthError | null }>
}

export default function RedefinirSenha() {
  const navegar = useNavigate()
  const [carregando, setCarregando] = useState(true)
  const [valido, setValido] = useState(false)
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    authWithUrl
      .getSessionFromURL()
      .then(({ data, error }) => {
        if (error || !data.session) {
          setErro('Link inválido ou expirado. Solicite uma nova redefinição de senha.')
          setValido(false)
        } else {
          setValido(true)
        }
      })
      .finally(() => setCarregando(false))
  }, [navegar])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setAviso(null)
    if (senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')
    if (senha !== confirmacao) return setErro('As senhas não coincidem.')
    setEnviando(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: senha })
      if (error) return setErro(traduzirErro(error.message))
      setAviso('Senha redefinida com sucesso. Redirecionando...')
      setTimeout(() => navegar('/projetos', { replace: true }), 1500)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 shadow-2xl">
        <h1 className="font-display text-xl font-semibold text-ink">Redefinir senha</h1>
        <p className="mt-1 text-sm text-ink-soft">Escolha uma nova senha para acessar o R-FLUX.</p>

        {carregando ? (
          <p className="mt-6 text-sm text-ink-soft">Verificando link...</p>
        ) : !valido ? (
          <div className="mt-6 rounded-lg bg-signal-soft px-3 py-2 text-sm text-signal-strong">
            {erro || 'Não foi possível validar o link de redefinição.'}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Nova senha</label>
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
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Confirmar nova senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                placeholder="Digite a senha novamente"
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
              />
            </div>
            {erro && <p className="rounded-lg bg-signal-soft px-3 py-2 text-sm text-signal-strong">{erro}</p>}
            {aviso && <p className="rounded-lg border border-line px-3 py-2 text-sm text-ink-soft">{aviso}</p>}
            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong disabled:opacity-60"
            >
              {enviando ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

function traduzirErro(mensagem: string) {
  if (mensagem.includes('Password should be')) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (mensagem.includes('same password')) return 'A nova senha não pode ser igual à anterior.'
  if (mensagem.includes('expired')) return 'Link expirado. Solicite uma nova redefinição.'
  return mensagem
}
