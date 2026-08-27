import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { useAuth } from '../../contexts/AuthContext'
import {
  baixarArquivo,
  gerarBpmnXml,
  gerarCsvArtefatos,
  gerarCsvPendencias,
  gerarCsvResponsabilidades,
  gerarRelatorioTextual,
  gerarSvgDiagrama,
} from '../../services/exportacao'

export default function Exportar() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const criarVersao = useProjetoStore((s) => s.criarVersao)
  const usuario = useProjetoStore((s) => s.usuarioAtual)
  const { ehConvidado } = useAuth()

  const [resumoVersao, setResumoVersao] = useState('')
  const [oficial, setOficial] = useState(false)
  const [gerandoPng, setGerandoPng] = useState(false)

  if (!projeto || !id) return null
  if (ehConvidado) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <h1 className="font-display text-lg font-semibold text-ink">Exportação indisponível</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
          Usuários convidados não podem exportar arquivos. Crie uma conta para liberar esse recurso.
        </p>
      </div>
    )
  }

  const slug = projeto.nomeProcesso.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'processo'

  function exportarPng() {
    setGerandoPng(true)
    const svgTexto = gerarSvgDiagrama(projeto!)
    const svgBlob = new Blob([svgTexto], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width * 2
      canvas.height = img.height * 2
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.scale(2, 2)
        ctx.drawImage(img, 0, 0)
        canvas.toBlob((blob) => {
          if (blob) {
            const pngUrl = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = pngUrl
            a.download = `${slug}.png`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(pngUrl)
          }
          setGerandoPng(false)
        })
      }
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  function registrarVersao() {
    if (!resumoVersao.trim()) return
    criarVersao(id!, resumoVersao.trim(), usuario.nome, oficial)
    setResumoVersao('')
    setOficial(false)
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Exportação</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        A exportação em BPMN preserva os elementos estruturados e as conexões — não é apenas uma imagem do diagrama.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CartaoExportacao
            titulo="BPMN 2.0 XML"
            descricao="Elementos, raias e conexões estruturados, prontos para abrir em outra ferramenta de modelagem."
            acao="Baixar .bpmn"
            onClick={() => baixarArquivo(gerarBpmnXml(projeto), `${slug}.bpmn`, 'application/xml')}
          />
          <CartaoExportacao
            titulo="Diagrama (SVG)"
            descricao="Imagem vetorial do diagrama atual, para apresentações e documentos."
            acao="Baixar .svg"
            onClick={() => baixarArquivo(gerarSvgDiagrama(projeto), `${slug}.svg`, 'image/svg+xml')}
          />
          <CartaoExportacao titulo="Diagrama (PNG)" descricao="Imagem rasterizada do diagrama atual, em alta resolução." acao={gerandoPng ? 'Gerando…' : 'Baixar .png'} onClick={exportarPng} desabilitado={gerandoPng} />
          <CartaoExportacao
            titulo="Relatório textual"
            descricao="Objetivo, escopo, etapas, decisões, sistemas, exceções e pendências em um único documento."
            acao="Baixar .md"
            onClick={() => baixarArquivo(gerarRelatorioTextual(projeto), `${slug}-relatorio.md`, 'text/markdown')}
          />
          <CartaoExportacao
            titulo="Matriz de responsabilidade"
            descricao="Atividade, responsável, área, sistema e status de validação."
            acao="Baixar .csv"
            onClick={() => baixarArquivo(gerarCsvResponsabilidades(projeto), `${slug}-responsabilidades.csv`, 'text/csv')}
          />
          <CartaoExportacao
            titulo="Inventário de artefatos"
            descricao="Artefatos vinculados, categoria, classificação e elementos relacionados."
            acao="Baixar .csv"
            onClick={() => baixarArquivo(gerarCsvArtefatos(projeto), `${slug}-artefatos.csv`, 'text/csv')}
          />
          <CartaoExportacao
            titulo="Pendências e perguntas da IA"
            descricao="Todas as perguntas registradas, com status e respostas."
            acao="Baixar .csv"
            onClick={() => baixarArquivo(gerarCsvPendencias(projeto), `${slug}-pendencias.csv`, 'text/csv')}
          />
        </div>

        <div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-sm font-semibold text-ink">Registrar versão</h2>
            <p className="mt-1 text-xs text-ink-faint">Registra um snapshot quantitativo do estado atual do processo.</p>
            <textarea
              value={resumoVersao}
              onChange={(e) => setResumoVersao(e.target.value)}
              rows={2}
              placeholder="Resumo da mudança…"
              className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
            />
            <label className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
              <input type="checkbox" checked={oficial} onChange={(e) => setOficial(e.target.checked)} />
              Marcar como versão oficial
            </label>
            <button onClick={registrarVersao} className="mt-3 w-full rounded-lg bg-signal px-4 py-2 text-sm font-medium text-white hover:bg-signal-strong">
              Registrar versão
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {[...projeto.versoes].reverse().map((v) => (
              <div key={v.id} className="rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink">Versão {v.numero}{v.oficial && ' · oficial'}</span>
                  <span className="text-ink-faint">{new Date(v.data).toLocaleDateString('pt-BR')}</span>
                </div>
                <p className="mt-1 text-ink-soft">{v.resumoMudanca}</p>
                <p className="mt-1 text-ink-faint">
                  {v.resumoQuantitativo.atividades} atividades · {v.resumoQuantitativo.decisoes} decisões · {v.resumoQuantitativo.artefatos} artefatos ·{' '}
                  {v.resumoQuantitativo.perguntasAbertas} pendências abertas
                </p>
              </div>
            ))}
            {projeto.versoes.length === 0 && <p className="text-xs text-ink-faint">Nenhuma versão registrada ainda.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function CartaoExportacao({
  titulo,
  descricao,
  acao,
  onClick,
  desabilitado,
}: {
  titulo: string
  descricao: string
  acao: string
  onClick: () => void
  desabilitado?: boolean
}) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-line bg-surface p-4">
      <div>
        <p className="font-medium text-ink">{titulo}</p>
        <p className="mt-1 text-xs text-ink-soft">{descricao}</p>
      </div>
      <button
        onClick={onClick}
        disabled={desabilitado}
        className="mt-3 self-start rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-signal hover:text-signal disabled:opacity-50"
      >
        {acao}
      </button>
    </div>
  )
}
