import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { BadgeStatusPergunta } from '../../components/comum/Badges'
import type { PerguntaIA, StatusPergunta } from '../../types/process'

const FILTROS: { valor: StatusPergunta | 'todas'; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'aberta', rotulo: 'Abertas' },
  { valor: 'atribuida', rotulo: 'Atribuídas' },
  { valor: 'respondida', rotulo: 'Respondidas' },
  { valor: 'aplicada_ao_fluxo', rotulo: 'Aplicadas ao fluxo' },
  { valor: 'nao_aplicavel', rotulo: 'Não aplicáveis' },
]

function campoAlvoSugerido(pergunta: string): 'responsavelPapel' | 'sistemaUtilizado' | null {
  if (pergunta.toLowerCase().includes('responsável')) return 'responsavelPapel'
  if (pergunta.toLowerCase().includes('sistema')) return 'sistemaUtilizado'
  return null
}

export default function Pendencias() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const responderPergunta = useProjetoStore((s) => s.responderPergunta)
  const atribuirPergunta = useProjetoStore((s) => s.atribuirPergunta)
  const atualizarStatusPergunta = useProjetoStore((s) => s.atualizarStatusPergunta)
  const atualizarElemento = useProjetoStore((s) => s.atualizarElemento)
  const usuario = useProjetoStore((s) => s.usuarioAtual)

  const [filtro, setFiltro] = useState<StatusPergunta | 'todas'>('todas')
  const [respostas, setRespostas] = useState<Record<string, string>>({})

  const perguntasFiltradas = useMemo(() => {
    if (!projeto) return []
    return filtro === 'todas' ? projeto.perguntas : projeto.perguntas.filter((p) => p.status === filtro)
  }, [projeto, filtro])

  if (!projeto || !id) return null

  function enviarResposta(pergunta: PerguntaIA) {
    const texto = respostas[pergunta.id]?.trim()
    if (!texto) return
    responderPergunta(id!, pergunta.id, texto, usuario.nome)
  }

  function aplicarAoFluxo(pergunta: PerguntaIA) {
    const campo = campoAlvoSugerido(pergunta.pergunta)
    if (campo && pergunta.elementoId && pergunta.resposta) {
      atualizarElemento(id!, pergunta.elementoId, { [campo]: pergunta.resposta } as any)
    }
    atualizarStatusPergunta(id!, pergunta.id, 'aplicada_ao_fluxo')
  }

  const abertas = projeto.perguntas.filter((p) => p.status === 'aberta').length

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Pendências e perguntas da IA</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        Sempre que a IA não teve confiança suficiente para afirmar um fato, ela registrou uma pergunta aqui, em vez de
        assumir uma resposta. {abertas > 0 ? `${abertas} pergunta(s) ainda sem resposta.` : 'Todas as perguntas foram tratadas.'}
      </p>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            onClick={() => setFiltro(f.valor)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filtro === f.valor ? 'border-signal bg-signal text-white' : 'border-line text-ink-soft hover:border-signal hover:text-signal'
            }`}
          >
            {f.rotulo}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {perguntasFiltradas.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center text-sm text-ink-faint">
            Nenhuma pendência nesse filtro.
          </div>
        )}

        {perguntasFiltradas.map((p) => {
          const campoAlvo = campoAlvoSugerido(p.pergunta)
          return (
            <div key={p.id} className="rounded-xl border border-line bg-surface p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  {p.elementoNome && <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{p.elementoNome}</p>}
                  <p className="mt-0.5 font-medium text-ink">{p.pergunta}</p>
                  {p.fonteTrecho && <p className="mt-1.5 border-l-2 border-line-strong pl-2.5 text-xs italic text-ink-faint">"{p.fonteTrecho}"</p>}
                </div>
                <BadgeStatusPergunta status={p.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select
                  value={p.atribuidoPara ?? ''}
                  onChange={(e) => atribuirPergunta(id, p.id, e.target.value)}
                  className="rounded-md border border-line px-2.5 py-1.5 text-xs text-ink"
                >
                  <option value="">Atribuir para…</option>
                  {[...projeto.participantesReuniao, usuario.nome].map((nome) => (
                    <option key={nome} value={nome}>
                      {nome}
                    </option>
                  ))}
                </select>
                <select
                  value={p.status}
                  onChange={(e) => atualizarStatusPergunta(id, p.id, e.target.value as StatusPergunta)}
                  className="rounded-md border border-line px-2.5 py-1.5 text-xs text-ink"
                >
                  <option value="aberta">Aberta</option>
                  <option value="atribuida">Atribuída</option>
                  <option value="respondida">Respondida</option>
                  <option value="aplicada_ao_fluxo">Aplicada ao fluxo</option>
                  <option value="nao_aplicavel">Não aplicável</option>
                  <option value="pendente_de_validacao">Pendente de validação</option>
                </select>
                {p.elementoId && (
                  <Link to={`/projetos/${id}/editor`} className="text-xs font-medium text-signal hover:underline">
                    Ver no editor BPMN →
                  </Link>
                )}
              </div>

              {p.resposta ? (
                <div className="mt-3 rounded-lg bg-surface-sunken px-3 py-2.5 text-sm">
                  <p className="text-ink">{p.resposta}</p>
                  <p className="mt-1 text-xs text-ink-faint">
                    respondido por {p.respondidoPor} {p.respondidoEm && `em ${new Date(p.respondidoEm).toLocaleDateString('pt-BR')}`}
                  </p>
                  {campoAlvo && p.elementoId && p.status !== 'aplicada_ao_fluxo' && (
                    <button
                      onClick={() => aplicarAoFluxo(p)}
                      className="mt-2 rounded-md bg-signal px-3 py-1.5 text-xs font-medium text-white hover:bg-signal-strong"
                    >
                      Aplicar esta resposta ao fluxo
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <input
                    value={respostas[p.id] ?? ''}
                    onChange={(e) => setRespostas((r) => ({ ...r, [p.id]: e.target.value }))}
                    placeholder="Digite a resposta…"
                    className="flex-1 rounded-md border border-line px-3 py-2 text-sm focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                  <button
                    onClick={() => enviarResposta(p)}
                    className="rounded-md bg-signal px-3.5 py-2 text-xs font-medium text-white hover:bg-signal-strong"
                  >
                    Responder
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
