import { Link, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { BadgeConfianca, BadgeTipoAviso } from '../../components/comum/Badges'
import { rotuloTipoOportunidade } from '../../types/process'

export default function RevisarInformacoesExtraidas() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const atualizarParticipante = useProjetoStore((s) => s.atualizarParticipante)
  const renomearParticipante = useProjetoStore((s) => s.renomearParticipante)

  if (!projeto || !id) return null

  if (projeto.elementos.length === 0) {
    return (
      <div className="flex-1 px-8 py-8">
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
          <p className="text-sm text-ink-soft">Ainda não há um fluxo gerado pela IA para revisar.</p>
          <Link to={`/projetos/${id}/processamento`} className="mt-3 inline-block text-sm font-medium text-signal hover:underline">
            Ir para o processamento pela IA
          </Link>
        </div>
      </div>
    )
  }

  const sistemas = projeto.participantesProcesso.filter((p) => p.tipo === 'sistema')
  const pessoas = projeto.participantesProcesso.filter((p) => p.tipo !== 'sistema')

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Revisar informações extraídas</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        Confirme o contexto, os participantes e os sistemas antes de seguir para o editor visual. O que estiver marcado
        como interpretação da IA pode ser corrigido a qualquer momento.
      </p>

      {projeto.contextoProcesso && (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Contexto do processo (interpretação da IA)</h2>
            <BadgeConfianca nivel={projeto.contextoProcesso.confianca} />
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-faint">Objetivo provável</dt>
              <dd className="mt-0.5 text-sm text-ink">{projeto.contextoProcesso.objetivo}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-faint">Gatilho identificado</dt>
              <dd className="mt-0.5 text-sm text-ink">{projeto.contextoProcesso.gatilho}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-ink-faint">Resultado esperado</dt>
              <dd className="mt-0.5 text-sm text-ink">{projeto.contextoProcesso.resultadoEsperado}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-sm font-semibold text-ink">Participantes e papéis identificados</h2>
          <p className="mt-1 text-xs text-ink-faint">Confirme se o nome de cada raia está correto — isso vira diretamente a raia (lane) no BPMN.</p>
          <ul className="mt-4 space-y-2">
            {pessoas.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2">
                <input
                  value={p.nome}
                  onChange={(e) => renomearParticipante(id, p.id, e.target.value)}
                  className="flex-1 border-none bg-transparent text-sm text-ink focus:outline-none"
                />
                <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[11px] text-ink-faint">{p.tipo}</span>
                <label className="flex items-center gap-1.5 text-xs text-ink-soft">
                  <input
                    type="checkbox"
                    checked={p.confirmado}
                    onChange={(e) => atualizarParticipante(id, p.id, { confirmado: e.target.checked })}
                  />
                  Confirmado
                </label>
              </li>
            ))}
            {pessoas.length === 0 && <p className="text-xs text-ink-faint">Nenhum participante identificado.</p>}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-sm font-semibold text-ink">Sistemas identificados</h2>
          <p className="mt-1 text-xs text-ink-faint">Sistemas mencionados como executores automáticos de alguma etapa.</p>
          <ul className="mt-4 space-y-2">
            {sistemas.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2">
                <input
                  value={s.nome}
                  onChange={(e) => renomearParticipante(id, s.id, e.target.value)}
                  className="flex-1 border-none bg-transparent text-sm text-ink focus:outline-none"
                />
                <span className="rounded-full bg-violet-soft px-2 py-0.5 text-[11px] text-violet">sistema</span>
              </li>
            ))}
            {sistemas.length === 0 && <p className="text-xs text-ink-faint">Nenhum sistema identificado com confiança suficiente.</p>}
          </ul>

          {projeto.oportunidadesMelhoria.length > 0 && (
            <div className="mt-6">
              <h3 className="font-display text-sm font-semibold text-ink">Oportunidades de melhoria observadas</h3>
              <p className="mt-1 text-xs text-ink-faint">
                Não fazem parte do fluxo AS-IS aprovado — são observações à parte, para uma eventual proposta futura.
              </p>
              <ul className="mt-3 space-y-2">
                {projeto.oportunidadesMelhoria.map((o) => (
                  <li key={o.id} className="rounded-lg border border-amber/20 bg-amber-soft px-3 py-2 text-xs text-ink">
                    <span className="font-medium">{rotuloTipoOportunidade[o.tipo]}:</span> {o.descricao}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {projeto.avisos.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-sm font-semibold text-ink">Avisos gerais da análise</h2>
          <ul className="mt-3 space-y-2">
            {projeto.avisos.map((a) => (
              <li key={a.id} className="flex items-start gap-3 rounded-lg border border-line px-3 py-2.5 text-sm">
                <BadgeTipoAviso tipo={a.tipo} />
                <div>
                  <p className="font-medium text-ink">{a.titulo}</p>
                  <p className="mt-0.5 text-ink-soft">{a.descricao}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <Link to={`/projetos/${id}/editor`} className="rounded-lg bg-signal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong">
          Ir para o Editor BPMN →
        </Link>
      </div>
    </div>
  )
}
