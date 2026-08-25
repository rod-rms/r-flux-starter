import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjetoStore } from '../store/useProjetoStore'

const PAPEIS = ['Analista de Processos', 'Especialista da área', 'Dono do processo', 'Administrador']

export default function Login() {
  const entrar = useProjetoStore((s) => s.entrar)
  const navegar = useNavigate()
  const [nome, setNome] = useState('')
  const [papel, setPapel] = useState(PAPEIS[0])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    entrar(nome.trim() || 'Analista convidado', papel)
    navegar('/projetos')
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
          <h1 className="font-display text-xl font-semibold text-ink">Entrar no projeto</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Ambiente de demonstração: informe seu nome e papel para continuar. Não é necessária senha.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong"
            >
              Entrar
            </button>
          </form>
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

// Elemento de assinatura visual do produto: uma linha que começa emaranhada
// (a conversa) e termina organizada em nós e conectores (o processo).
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
