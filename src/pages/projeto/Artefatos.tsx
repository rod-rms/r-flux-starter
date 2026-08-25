import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { rotuloCategoriaArtefato, type CategoriaArtefato } from '../../types/process'

const CATEGORIAS = Object.keys(rotuloCategoriaArtefato) as CategoriaArtefato[]

export default function Artefatos() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const adicionarArtefato = useProjetoStore((s) => s.adicionarArtefato)
  const removerArtefato = useProjetoStore((s) => s.removerArtefato)
  const atualizarArtefato = useProjetoStore((s) => s.atualizarArtefato)
  const vincularArtefato = useProjetoStore((s) => s.vincularArtefato)
  const desvincularArtefato = useProjetoStore((s) => s.desvincularArtefato)

  const [nome, setNome] = useState('')
  const [categoria, setCategoria] = useState<CategoriaArtefato>('procedimento')
  const [classificacao, setClassificacao] = useState<'entrada' | 'saida' | 'evidencia' | 'referencia'>('referencia')
  const [descricao, setDescricao] = useState('')
  const [origem, setOrigem] = useState('')
  const [responsavel, setResponsavel] = useState('')

  if (!projeto || !id) return null

  const atividades = projeto.elementos.filter((e) => e.tipo === 'atividade')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nome.trim()) return
    adicionarArtefato(id!, {
      nome,
      categoria,
      classificacao,
      descricao: descricao || undefined,
      origemUrlOuArquivo: origem || undefined,
      responsavel: responsavel || undefined,
      dataCriacao: new Date().toISOString().slice(0, 10),
      dataAtualizacao: new Date().toISOString().slice(0, 10),
      status: 'ativo',
    })
    setNome('')
    setDescricao('')
    setOrigem('')
    setResponsavel('')
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Biblioteca de artefatos</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        Documentos, planilhas, formulários e evidências vinculados às etapas do processo. Um artefato não é uma
        atividade do fluxo — é uma referência ligada a uma ou mais atividades.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-sm font-semibold text-ink">Registrar novo artefato</h2>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do artefato" className={estiloInput} required />
          <select value={categoria} onChange={(e) => setCategoria(e.target.value as CategoriaArtefato)} className={estiloInput}>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {rotuloCategoriaArtefato[c]}
              </option>
            ))}
          </select>
          <select value={classificacao} onChange={(e) => setClassificacao(e.target.value as typeof classificacao)} className={estiloInput}>
            <option value="entrada">Documento de entrada</option>
            <option value="saida">Documento de saída</option>
            <option value="evidencia">Evidência</option>
            <option value="referencia">Referência</option>
          </select>
          <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descrição (opcional)" rows={2} className={estiloInput} />
          <input value={origem} onChange={(e) => setOrigem(e.target.value)} placeholder="Link ou caminho do arquivo (opcional)" className={estiloInput} />
          <input value={responsavel} onChange={(e) => setResponsavel(e.target.value)} placeholder="Responsável (opcional)" className={estiloInput} />
          <button type="submit" className="w-full rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white hover:bg-signal-strong">
            Registrar artefato
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {projeto.artefatos.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center text-sm text-ink-faint">
              Nenhum artefato registrado ainda.
            </div>
          )}
          {projeto.artefatos.map((a) => (
            <div key={a.id} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink">{a.nome}</p>
                    <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[11px] text-ink-faint">{rotuloCategoriaArtefato[a.categoria]}</span>
                    <span className="rounded-full bg-signal-soft px-2 py-0.5 text-[11px] text-signal">{a.classificacao}</span>
                  </div>
                  {a.descricao && <p className="mt-1 text-xs text-ink-soft">{a.descricao}</p>}
                  {a.origemUrlOuArquivo && <p className="mt-1 truncate text-xs text-ink-faint">{a.origemUrlOuArquivo}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <select
                    value={a.status}
                    onChange={(e) => atualizarArtefato(id!, a.id, { status: e.target.value as typeof a.status })}
                    className="rounded-md border border-line px-2 py-1 text-xs"
                  >
                    <option value="ativo">Ativo</option>
                    <option value="desatualizado">Desatualizado</option>
                    <option value="obrigatorio_pendente">Obrigatório pendente</option>
                  </select>
                  <button onClick={() => removerArtefato(id!, a.id)} className="text-xs text-ink-faint hover:text-red">
                    Remover
                  </button>
                </div>
              </div>

              <div className="mt-3 border-t border-line pt-3">
                <p className="mb-1.5 text-xs font-medium text-ink-soft">Vinculado a</p>
                <div className="flex flex-wrap gap-1.5">
                  {a.elementosVinculados.map((elId) => {
                    const el = atividades.find((at) => at.id === elId)
                    if (!el) return null
                    return (
                      <span key={elId} className="flex items-center gap-1 rounded-full bg-surface-sunken px-2 py-1 text-[11px] text-ink">
                        {el.nome}
                        <button onClick={() => desvincularArtefato(id!, a.id, elId)} className="text-ink-faint hover:text-red">
                          ✕
                        </button>
                      </span>
                    )
                  })}
                </div>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) vincularArtefato(id!, a.id, e.target.value)
                    e.target.value = ''
                  }}
                  className="mt-2 rounded-md border border-line px-2 py-1 text-xs"
                >
                  <option value="">+ Vincular a uma atividade…</option>
                  {atividades
                    .filter((at) => !a.elementosVinculados.includes(at.id))
                    .map((at) => (
                      <option key={at.id} value={at.id}>
                        {at.nome}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const estiloInput =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft'
