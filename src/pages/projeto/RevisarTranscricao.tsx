import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'

export default function RevisarTranscricao() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const atualizarTranscricao = useProjetoStore((s) => s.atualizarTranscricao)
  const [indice, setIndice] = useState(0)

  if (!projeto || !id) return null

  if (projeto.transcricoes.length === 0) {
    return (
      <div className="flex-1 px-8 py-8">
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
          <p className="text-sm text-ink-soft">Nenhuma transcrição foi adicionada ainda.</p>
          <Link to={`/projetos/${id}/fontes`} className="mt-3 inline-block text-sm font-medium text-signal hover:underline">
            Adicionar transcrição
          </Link>
        </div>
      </div>
    )
  }

  const transcricao = projeto.transcricoes[Math.min(indice, projeto.transcricoes.length - 1)]

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Revisar transcrição</h1>
          <p className="mt-1 text-sm text-ink-soft">Ajuste o texto antes da análise. O que estiver aqui é o que a IA vai interpretar.</p>
        </div>
        {projeto.transcricoes.length > 1 && (
          <select value={indice} onChange={(e) => setIndice(Number(e.target.value))} className="rounded-lg border border-line px-3 py-2 text-sm">
            {projeto.transcricoes.map((t, i) => (
              <option key={t.id} value={i}>
                {t.nomeReuniao}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-line bg-surface p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-display text-sm font-semibold text-ink">{transcricao.nomeReuniao}</p>
              <p className="text-xs text-ink-faint">{new Date(transcricao.data).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>
          <textarea
            value={transcricao.texto}
            onChange={(e) => atualizarTranscricao(id, transcricao.id, { texto: e.target.value })}
            rows={22}
            className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 font-mono text-xs leading-relaxed text-ink focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
          />
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-sm font-semibold text-ink">Participantes informados</h2>
            <ul className="mt-3 space-y-2">
              {transcricao.participantes.length === 0 && <li className="text-xs text-ink-faint">Nenhum participante informado.</li>}
              {transcricao.participantes.map((p, i) => (
                <li key={i} className="rounded-lg border border-line px-3 py-2 text-sm text-ink">
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-faint">
              A IA também tentará identificar participantes diretamente no texto, no formato "Nome (Área): fala".
            </p>
          </div>

          <Link
            to={`/projetos/${id}/processamento`}
            className="block rounded-lg bg-signal px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-signal-strong"
          >
            Continuar para a análise da IA →
          </Link>
        </div>
      </div>
    </div>
  )
}
