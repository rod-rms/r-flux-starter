import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { useAuth } from '../../contexts/AuthContext'
import BannerConvidado from '../comum/BannerConvidado'

export default function ShellPrincipal() {
  const usuario = useProjetoStore((s) => s.usuarioAtual)
  const { sair } = useAuth()
  const navegar = useNavigate()

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link to="/projetos" className="flex items-center gap-2 font-display text-base font-semibold text-ink">
            <svg width="22" height="22" viewBox="0 0 32 32">
              <circle cx="8" cy="10" r="2.6" fill="#171717" />
              <circle cx="8" cy="22" r="2.6" fill="#171717" />
              <rect x="14" y="14" width="6" height="6" rx="1.2" fill="#F83818" />
              <path d="M8 10 L8 22 M8 10 H16 M8 22 H16" stroke="#171717" strokeWidth="1.6" fill="none" />
              <path d="M20 17 H25" stroke="#F83818" strokeWidth="1.6" />
              <circle cx="26.5" cy="17" r="1.6" fill="#F83818" />
            </svg>
            R-FLUX
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-medium text-ink">{usuario.nome}</p>
              <p className="text-xs text-ink-faint">{usuario.papel}</p>
            </div>
            <button
              onClick={async () => {
                await sair()
                navegar('/login')
              }}
              className="rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-line-strong hover:text-ink"
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      <BannerConvidado />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
