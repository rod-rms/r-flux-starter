import { Link } from 'react-router-dom'
import { useProjetoStore } from '../store/useProjetoStore'
import { useAuth } from '../contexts/AuthContext'
import { rotuloStatusProjeto } from '../types/process'

const CORES_STATUS: Record<string, string> = {
  nao_iniciado: 'bg-surface-sunken text-ink-faint',
  coleta_de_informacoes: 'bg-signal-soft text-signal',
  em_transcricao: 'bg-signal-soft text-signal',
  em_analise_pela_ia: 'bg-violet-soft text-violet',
  fluxo_preliminar_gerado: 'bg-violet-soft text-violet',
  em_revisao: 'bg-amber-soft text-amber',
  aguardando_esclarecimentos: 'bg-amber-soft text-amber',
  em_validacao: 'bg-amber-soft text-amber',
  ajustes_solicitados: 'bg-red-soft text-red',
  aprovado: 'bg-green-soft text-green',
  publicado: 'bg-green-soft text-green',
  arquivado: 'bg-surface-sunken text-ink-faint',
}

export default function ListaProjetos() {
  const projetos = useProjetoStore((s) => s.projetos)
  const { ehConvidado } = useAuth()
  const bloquearNovo = ehConvidado && projetos.length >= 1

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Projetos de mapeamento</h1>
          <p className="mt-1 text-sm text-ink-soft">Cada projeto reúne as fontes, o fluxo BPMN gerado e o histórico de validação de um processo.</p>
        </div>
        {bloquearNovo ? (
          <span
            className="cursor-not-allowed whitespace-nowrap rounded-lg bg-signal/40 px-4 py-2.5 text-sm font-medium text-white"
            title="Convidados podem criar apenas 1 projeto."
          >
            Novo projeto
          </span>
        ) : (
          <Link
            to="/projetos/novo"
            className="whitespace-nowrap rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong"
          >
            Novo projeto
          </Link>
        )}
      </div>

      {projetos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-20 text-center">
          <SemProjetosIlustracao />
          <h2 className="mt-6 font-display text-lg font-semibold text-ink">Nenhum projeto ainda</h2>
          <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
            Crie um projeto e cole a transcrição de uma reunião para gerar o primeiro fluxo BPMN preliminar.
          </p>
          {bloquearNovo ? (
            <span
              className="mt-5 cursor-not-allowed rounded-lg bg-signal/40 px-4 py-2.5 text-sm font-medium text-white"
              title="Convidados podem criar apenas 1 projeto."
            >
              Criar meu primeiro projeto
            </span>
          ) : (
            <Link to="/projetos/novo" className="mt-5 rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white hover:bg-signal-strong">
              Criar meu primeiro projeto
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projetos.map((p) => (
            <Link
              key={p.id}
              to={`/projetos/${p.id}`}
              className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-ink group-hover:text-signal">{p.nomeProcesso}</h3>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${CORES_STATUS[p.status]}`}>
                  {rotuloStatusProjeto[p.status]}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-faint">{p.areaMapeada}</p>
              <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{p.objetivoMapeamento || 'Sem objetivo descrito ainda.'}</p>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken">
                <div className="h-full rounded-full bg-signal" style={{ width: `${p.progresso}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-ink-faint">
                <span>{p.elementos.filter((e) => e.tipo === 'atividade').length} atividades</span>
                <span>{p.perguntas.filter((q) => q.status === 'aberta').length} pendências</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function SemProjetosIlustracao() {
  return (
    <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
      <circle cx="16" cy="40" r="7" stroke="#CFCECB" strokeWidth="2" />
      <path d="M23 40 H45" stroke="#CFCECB" strokeWidth="2" />
      <rect x="45" y="26" width="34" height="28" rx="5" stroke="#CFCECB" strokeWidth="2" />
      <path d="M79 40 H95" stroke="#CFCECB" strokeWidth="2" strokeDasharray="4 4" />
      <rect x="95" y="30" width="18" height="18" rx="3" stroke="#CFCECB" strokeWidth="2" transform="rotate(45 104 39)" />
    </svg>
  )
}
