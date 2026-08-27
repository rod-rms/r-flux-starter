import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { rotuloStatusProjeto } from '../../types/process'
import BannerConvidado from '../comum/BannerConvidado'

interface Etapa {
  numero: number
  rotulo: string
  caminho: string
  concluida: (p: ReturnType<typeof useProjetoStore.getState>['projetos'][number]) => boolean
}

const ETAPAS: Etapa[] = [
  { numero: 1, rotulo: 'Fontes da reunião', caminho: 'fontes', concluida: (p) => p.transcricoes.length > 0 || p.documentos.length > 0 },
  { numero: 2, rotulo: 'Revisar transcrição', caminho: 'transcricao', concluida: (p) => p.transcricoes.length > 0 },
  { numero: 3, rotulo: 'Processamento pela IA', caminho: 'processamento', concluida: (p) => p.elementos.length > 0 },
  { numero: 4, rotulo: 'Revisar informações extraídas', caminho: 'revisao', concluida: (p) => p.elementos.length > 0 },
  { numero: 5, rotulo: 'Editor BPMN', caminho: 'editor', concluida: (p) => p.elementos.length > 0 },
  {
    numero: 6,
    rotulo: 'Pendências e perguntas da IA',
    caminho: 'pendencias',
    concluida: (p) => p.perguntas.length > 0 && p.perguntas.every((q) => q.status !== 'aberta'),
  },
  { numero: 7, rotulo: 'Biblioteca de artefatos', caminho: 'artefatos', concluida: (p) => p.artefatos.length > 0 },
  { numero: 8, rotulo: 'Validação do processo', caminho: 'validacao', concluida: (p) => p.status === 'aprovado' || p.status === 'publicado' },
  { numero: 9, rotulo: 'Exportação', caminho: 'exportar', concluida: (p) => p.versoes.length > 0 },
]

export default function LayoutProjeto() {
  const { id } = useParams<{ id: string }>()
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const navegar = useNavigate()

  if (!projeto) {
    return (
      <div className="mx-auto max-w-xl py-24 text-center">
        <p className="text-ink-soft">Projeto não encontrado.</p>
        <button onClick={() => navegar('/projetos')} className="mt-4 text-sm font-medium text-signal hover:underline">
          Voltar para a lista de projetos
        </button>
      </div>
    )
  }

  const perguntasAbertas = projeto.perguntas.filter((q) => q.status === 'aberta').length

  return (
    <div className="grid min-h-screen grid-cols-[260px_1fr] bg-paper">
      <aside className="flex flex-col border-r border-line bg-ink text-paper">
        <div className="border-b border-white/10 px-5 py-4">
          <Link to="/projetos" className="flex items-center gap-2 font-display text-sm font-semibold">
            <svg width="18" height="18" viewBox="0 0 32 32">
              <circle cx="8" cy="10" r="2.6" fill="#F7F7F7" />
              <circle cx="8" cy="22" r="2.6" fill="#F7F7F7" />
              <rect x="14" y="14" width="6" height="6" rx="1.2" fill="#F83818" />
              <path d="M8 10 L8 22 M8 10 H16 M8 22 H16" stroke="#F7F7F7" strokeWidth="1.6" fill="none" />
              <path d="M20 17 H25" stroke="#F83818" strokeWidth="1.6" />
              <circle cx="26.5" cy="17" r="1.6" fill="#F83818" />
            </svg>
            R-FLUX
          </Link>
        </div>

        <div className="px-5 py-4">
          <p className="truncate font-display text-sm font-semibold text-paper" title={projeto.nomeProcesso}>
            {projeto.nomeProcesso}
          </p>
          <p className="mt-0.5 truncate text-xs text-white/50">{projeto.areaMapeada}</p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${projeto.progresso}%` }} />
          </div>
          <p className="mt-1.5 text-[11px] text-white/50">{rotuloStatusProjeto[projeto.status]}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <Link
            to={`/projetos/${projeto.id}`}
            className="mb-1 flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
          >
            Visão geral do projeto
          </Link>
          <p className="mb-1 mt-3 px-2.5 text-[11px] font-medium uppercase tracking-wide text-white/35">Jornada de mapeamento</p>
          <ul className="space-y-0.5">
            {ETAPAS.map((etapa) => {
              const ok = etapa.concluida(projeto)
              return (
                <li key={etapa.caminho}>
                  <NavLink
                    to={`/projetos/${projeto.id}/${etapa.caminho}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition ${
                        isActive ? 'bg-signal text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                            isActive ? 'bg-white/25 text-white' : ok ? 'bg-green text-white' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {ok && !isActive ? '✓' : etapa.numero}
                        </span>
                        <span className="flex-1">{etapa.rotulo}</span>
                        {etapa.caminho === 'pendencias' && perguntasAbertas > 0 && (
                          <span className="rounded-full bg-amber px-1.5 py-0.5 text-[10px] font-semibold text-white">{perguntasAbertas}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 px-5 py-3">
          <Link to="/projetos" className="text-xs text-white/50 hover:text-white">
            ← Todos os projetos
          </Link>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col overflow-hidden">
        <BannerConvidado />
        <Outlet />
      </div>
    </div>
  )
}
