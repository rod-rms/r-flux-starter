import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { analisarTranscricao } from '../../services/motorIA'

const ETAPAS_PROCESSAMENTO = [
  'Lendo a transcrição enviada…',
  'Identificando participantes e áreas…',
  'Reconhecendo atividades e verbos de ação…',
  'Identificando pontos de decisão…',
  'Detectando sistemas e artefatos mencionados…',
  'Consolidando o fluxo preliminar…',
]

export default function ProcessamentoIA() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const atualizarProjeto = useProjetoStore((s) => s.atualizarProjeto)
  const aplicarResultadoIA = useProjetoStore((s) => s.aplicarResultadoIA)
  const navegar = useNavigate()

  const [processando, setProcessando] = useState(false)
  const [etapaAtual, setEtapaAtual] = useState(0)

  if (!projeto || !id) return null

  const semTranscricao = projeto.transcricoes.length === 0
  const jaProcessado = projeto.elementos.length > 0

  function iniciarAnalise() {
    if (!id || !projeto) return
    setProcessando(true)
    atualizarProjeto(id, { status: 'em_analise_pela_ia' })
    setEtapaAtual(0)

    let passo = 0
    const intervalo = setInterval(() => {
      passo += 1
      setEtapaAtual(passo)
      if (passo >= ETAPAS_PROCESSAMENTO.length) {
        clearInterval(intervalo)
        const textoCompleto = projeto.transcricoes.map((t) => t.texto).join('\n\n')
        const resultado = analisarTranscricao(textoCompleto, projeto.nomeProcesso)
        aplicarResultadoIA(id, resultado)
        setProcessando(false)
        navegar(`/projetos/${id}/revisao`)
      }
    }, 550)
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Processamento pela IA</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        A IA vai ler a transcrição e os documentos de apoio e gerar um fluxo preliminar. Nesta versão, a extração usa
        um motor de regras determinístico (não um modelo de linguagem externo) — sempre que não tiver confiança
        suficiente, ela cria uma pendência em vez de inventar uma informação.
      </p>

      {semTranscricao ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
          <p className="text-sm text-ink-soft">É preciso adicionar uma transcrição antes de iniciar a análise.</p>
          <Link to={`/projetos/${id}/fontes`} className="mt-3 inline-block text-sm font-medium text-signal hover:underline">
            Adicionar transcrição
          </Link>
        </div>
      ) : (
        <div className="mt-8 max-w-xl rounded-2xl border border-line bg-surface p-8">
          {!processando ? (
            <>
              <ResumoFonte quantidade={projeto.transcricoes.length} documentos={projeto.documentos.length} />
              <button
                onClick={iniciarAnalise}
                className="mt-6 w-full rounded-lg bg-signal px-5 py-3 text-sm font-medium text-white transition hover:bg-signal-strong"
              >
                {jaProcessado ? 'Reprocessar fluxo com a IA' : 'Iniciar análise da IA'}
              </button>
              {jaProcessado && (
                <p className="mt-2 text-center text-xs text-amber">
                  Já existe um fluxo gerado. Reprocessar substitui os elementos gerados pela IA — ajustes manuais já feitos serão perdidos.
                </p>
              )}
            </>
          ) : (
            <div>
              <div className="mb-5 flex justify-center">
                <RoletaCarregando />
              </div>
              <ul className="space-y-2.5">
                {ETAPAS_PROCESSAMENTO.map((texto, i) => (
                  <li key={texto} className="flex items-center gap-2.5 text-sm">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                        i < etapaAtual ? 'bg-green text-white' : i === etapaAtual ? 'bg-signal text-white animate-flux-pulse' : 'bg-surface-sunken text-ink-faint'
                      }`}
                    >
                      {i < etapaAtual ? '✓' : i + 1}
                    </span>
                    <span className={i <= etapaAtual ? 'text-ink' : 'text-ink-faint'}>{texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ResumoFonte({ quantidade, documentos }: { quantidade: number; documentos: number }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="rounded-lg bg-surface-sunken px-4 py-3 text-center">
        <p className="font-display text-xl font-semibold text-ink">{quantidade}</p>
        <p className="text-xs text-ink-faint">transcrição(ões)</p>
      </div>
      <div className="rounded-lg bg-surface-sunken px-4 py-3 text-center">
        <p className="font-display text-xl font-semibold text-ink">{documentos}</p>
        <p className="text-xs text-ink-faint">documento(s) de apoio</p>
      </div>
    </div>
  )
}

function RoletaCarregando() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" className="animate-spin" style={{ animationDuration: '1.4s' }}>
      <circle cx="24" cy="24" r="19" stroke="#E4E3DF" strokeWidth="4" fill="none" />
      <path d="M24 5 A19 19 0 0 1 43 24" stroke="#F83818" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}
