import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { transcricaoExemplo } from '../../services/motorIA'

const TIPOS_DOCUMENTO = [
  'Procedimento', 'Instrução de trabalho', 'Política', 'Planilha', 'Formulário', 'Checklist',
  'Manual', 'Print de sistema', 'Relatório', 'Outro',
]

export default function AdicionarFontes() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const adicionarTranscricao = useProjetoStore((s) => s.adicionarTranscricao)
  const adicionarDocumento = useProjetoStore((s) => s.adicionarDocumento)
  const removerDocumento = useProjetoStore((s) => s.removerDocumento)
  const navegar = useNavigate()

  const [nomeReuniao, setNomeReuniao] = useState(projeto?.nomeProcesso ? `Reunião — ${projeto.nomeProcesso}` : '')
  const [data, setData] = useState(new Date().toISOString().slice(0, 10))
  const [participantes, setParticipantes] = useState(projeto?.participantesReuniao.join(', ') ?? '')
  const [texto, setTexto] = useState('')

  const [nomeDoc, setNomeDoc] = useState('')
  const [tipoDoc, setTipoDoc] = useState(TIPOS_DOCUMENTO[0])
  const [descDoc, setDescDoc] = useState('')

  if (!projeto || !id) return null

  function usarExemplo() {
    setNomeReuniao(transcricaoExemplo.nomeReuniao)
    setData(transcricaoExemplo.data)
    setParticipantes(transcricaoExemplo.participantes.join(', '))
    setTexto(transcricaoExemplo.texto)
  }

  function salvarTranscricao() {
    if (!texto.trim()) return
    adicionarTranscricao(id, {
      nomeReuniao: nomeReuniao || 'Reunião de mapeamento',
      data,
      participantes: participantes.split(',').map((p) => p.trim()).filter(Boolean),
      texto,
    })
    navegar(`/projetos/${id}/transcricao`)
  }

  function adicionarDoc(e: React.FormEvent) {
    e.preventDefault()
    if (!nomeDoc.trim()) return
    adicionarDocumento(id, { nome: nomeDoc, tipo: tipoDoc, descricao: descDoc || undefined })
    setNomeDoc('')
    setDescDoc('')
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Adicionar transcrição e documentos</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Cole o texto de uma transcrição, ata ou reunião. Nesta versão, o áudio é representado como texto colado —
        a arquitetura já está preparada para receber um serviço de transcrição real no futuro.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-line bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Transcrição ou ata da reunião</h2>
            <button onClick={usarExemplo} type="button" className="rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:border-signal hover:text-signal">
              Usar transcrição de exemplo
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Nome da reunião</label>
              <input value={nomeReuniao} onChange={(e) => setNomeReuniao(e.target.value)} className={estiloInput} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Data</label>
              <input type="date" value={data} onChange={(e) => setData(e.target.value)} className={estiloInput} />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-ink">Participantes</label>
            <input
              value={participantes}
              onChange={(e) => setParticipantes(e.target.value)}
              placeholder="Nome (Área), Nome (Área)"
              className={estiloInput}
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-ink">
              Texto da transcrição <span className="text-red">*</span>
            </label>
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={14}
              placeholder={'Cole aqui o texto da reunião. Se possível, mantenha o formato "Nome (Área): fala", para melhorar a identificação de participantes.'}
              className={`${estiloInput} font-mono text-xs leading-relaxed`}
            />
            <p className="mt-1 text-xs text-ink-faint">{texto.length.toLocaleString('pt-BR')} caracteres</p>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={salvarTranscricao}
              disabled={!texto.trim()}
              className="rounded-lg bg-signal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              Salvar e revisar transcrição
            </button>
          </div>
        </div>

        <div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-sm font-semibold text-ink">Documentos de apoio</h2>
            <p className="mt-1 text-xs text-ink-faint">
              Procedimentos, planilhas, prints e políticas relacionados a este processo. Serão tratados como referência, não como fato confirmado.
            </p>

            <form onSubmit={adicionarDoc} className="mt-4 space-y-3">
              <input
                value={nomeDoc}
                onChange={(e) => setNomeDoc(e.target.value)}
                placeholder="Nome do documento"
                className={estiloInput}
              />
              <select value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value)} className={estiloInput}>
                {TIPOS_DOCUMENTO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                value={descDoc}
                onChange={(e) => setDescDoc(e.target.value)}
                placeholder="Descrição (opcional)"
                className={estiloInput}
              />
              <button
                type="submit"
                className="w-full rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-signal hover:text-signal"
              >
                Registrar documento
              </button>
            </form>

            <div className="mt-4 space-y-2">
              {projeto.documentos.length === 0 && <p className="text-xs text-ink-faint">Nenhum documento registrado ainda.</p>}
              {projeto.documentos.map((d) => (
                <div key={d.id} className="flex items-start justify-between rounded-lg border border-line px-3 py-2 text-sm">
                  <div>
                    <p className="font-medium text-ink">{d.nome}</p>
                    <p className="text-xs text-ink-faint">{d.tipo}</p>
                  </div>
                  <button onClick={() => removerDocumento(id, d.id)} className="text-xs text-ink-faint hover:text-red">
                    Remover
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const estiloInput =
  'w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft'
