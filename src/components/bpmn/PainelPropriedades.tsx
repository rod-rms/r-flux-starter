import { useState } from 'react'
import type { Artefato, ElementoProcesso, FluxoSequencia, PerguntaIA, StatusValidacaoElemento, TipoAtividade, TipoEvento, TipoGateway } from '../../types/process'
import { rotuloStatusElemento } from '../../types/process'
import { BadgeConfianca } from '../comum/Badges'

interface PainelPropriedadesProps {
  elemento: ElementoProcesso | null
  fluxo: FluxoSequencia | null
  artefatos: Artefato[]
  perguntas: PerguntaIA[]
  autorAtual: string
  onAtualizarElemento: (patch: Partial<ElementoProcesso>) => void
  onExcluirElemento: () => void
  onAtualizarFluxo: (patch: Partial<FluxoSequencia>) => void
  onExcluirFluxo: () => void
  onVincularArtefato: (artefatoId: string) => void
  onDesvincularArtefato: (artefatoId: string) => void
  onAdicionarComentario: (texto: string) => void
  onVerEvidencia: () => void
  onFechar: () => void
}

const estiloInput =
  'w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal'

export default function PainelPropriedades(props: PainelPropriedadesProps) {
  const { elemento, fluxo, onFechar } = props

  if (!elemento && !fluxo) {
    return (
      <aside className="flex w-80 shrink-0 flex-col border-l border-line bg-surface p-5">
        <p className="text-sm text-ink-faint">Selecione um elemento ou uma conexão no diagrama para ver e editar suas propriedades.</p>
      </aside>
    )
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col overflow-y-auto border-l border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="font-display text-sm font-semibold text-ink">Propriedades</h2>
        <button onClick={onFechar} className="text-ink-faint hover:text-ink">
          ✕
        </button>
      </div>
      <div className="flex-1 space-y-4 p-4">
        {fluxo ? <PainelFluxo {...props} fluxo={fluxo} /> : elemento && <PainelElemento {...props} elemento={elemento} />}
      </div>
    </aside>
  )
}

function PainelFluxo({ fluxo, onAtualizarFluxo, onExcluirFluxo }: PainelPropriedadesProps) {
  if (!fluxo) return null
  return (
    <div className="space-y-4">
      <Campo label="Condição de saída (rótulo)">
        <input
          value={fluxo.rotulo ?? ''}
          onChange={(e) => onAtualizarFluxo({ rotulo: e.target.value || undefined })}
          placeholder='Ex.: "Sim", "Não", "Aprovado"'
          className={estiloInput}
        />
      </Campo>
      <button onClick={onExcluirFluxo} className="w-full rounded-md border border-red/30 px-3 py-2 text-xs font-medium text-red hover:bg-red-soft">
        Excluir esta conexão
      </button>
    </div>
  )
}

function PainelElemento(props: PainelPropriedadesProps) {
  const { elemento, artefatos, perguntas, onAtualizarElemento, onExcluirElemento, onVincularArtefato, onDesvincularArtefato, onAdicionarComentario, onVerEvidencia, autorAtual } =
    props
  const [novoComentario, setNovoComentario] = useState('')
  if (!elemento) return null

  const perguntasDoElemento = perguntas.filter((p) => p.elementoId === elemento.id)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <BadgeConfianca nivel={elemento.confianca} />
        <button onClick={onVerEvidencia} className="text-xs font-medium text-signal hover:underline" disabled={elemento.fontes.length === 0}>
          Ver evidência de origem
        </button>
      </div>

      <Campo label="Status de validação">
        <select
          value={elemento.status}
          onChange={(e) => onAtualizarElemento({ status: e.target.value as StatusValidacaoElemento })}
          className={estiloInput}
        >
          {Object.entries(rotuloStatusElemento).map(([v, r]) => (
            <option key={v} value={v}>
              {r}
            </option>
          ))}
        </select>
      </Campo>

      {elemento.tipo === 'atividade' && <CamposAtividade elemento={elemento} onAtualizar={onAtualizarElemento} />}
      {elemento.tipo === 'gateway' && <CamposGateway elemento={elemento} onAtualizar={onAtualizarElemento} />}
      {elemento.tipo === 'evento' && <CamposEvento elemento={elemento} onAtualizar={onAtualizarElemento} />}

      {elemento.tipo === 'atividade' && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Artefatos vinculados</p>
          <div className="space-y-1.5">
            {elemento.artefatosVinculados.map((aid) => {
              const art = artefatos.find((a) => a.id === aid)
              if (!art) return null
              return (
                <div key={aid} className="flex items-center justify-between rounded-md border border-line px-2.5 py-1.5 text-xs">
                  <span className="text-ink">{art.nome}</span>
                  <button onClick={() => onDesvincularArtefato(aid)} className="text-ink-faint hover:text-red">
                    remover
                  </button>
                </div>
              )
            })}
          </div>
          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) onVincularArtefato(e.target.value)
              e.target.value = ''
            }}
            className={`${estiloInput} mt-1.5`}
          >
            <option value="">+ Vincular artefato existente…</option>
            {artefatos
              .filter((a) => !elemento.artefatosVinculados.includes(a.id))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
          </select>
        </div>
      )}

      {perguntasDoElemento.length > 0 && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Pendências ligadas a este elemento</p>
          <ul className="space-y-1.5">
            {perguntasDoElemento.map((p) => (
              <li key={p.id} className="rounded-md border border-amber/20 bg-amber-soft px-2.5 py-1.5 text-xs text-ink">
                {p.pergunta}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <p className="mb-1.5 text-sm font-medium text-ink">Comentários</p>
        <div className="space-y-1.5">
          {elemento.comentarios.map((c) => (
            <div key={c.id} className="rounded-md border border-line px-2.5 py-1.5 text-xs">
              <div className="flex justify-between text-ink-faint">
                <span className="font-medium text-ink">{c.autor}</span>
                <span>{new Date(c.data).toLocaleDateString('pt-BR')}</span>
              </div>
              <p className="mt-0.5 text-ink">{c.texto}</p>
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1.5">
          <input
            value={novoComentario}
            onChange={(e) => setNovoComentario(e.target.value)}
            placeholder={`Comentar como ${autorAtual}…`}
            className={estiloInput}
          />
          <button
            onClick={() => {
              if (!novoComentario.trim()) return
              onAdicionarComentario(novoComentario.trim())
              setNovoComentario('')
            }}
            className="shrink-0 rounded-md bg-signal px-2.5 text-xs font-medium text-white hover:bg-signal-strong"
          >
            Enviar
          </button>
        </div>
      </div>

      <button onClick={onExcluirElemento} className="w-full rounded-md border border-red/30 px-3 py-2 text-xs font-medium text-red hover:bg-red-soft">
        Excluir elemento
      </button>
    </div>
  )
}

function CamposAtividade({ elemento, onAtualizar }: { elemento: Extract<ElementoProcesso, { tipo: 'atividade' }>; onAtualizar: (p: Partial<ElementoProcesso>) => void }) {
  return (
    <>
      <Campo label="Nome da atividade">
        <input value={elemento.nome} onChange={(e) => onAtualizar({ nome: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Tipo de tarefa">
        <select value={elemento.tipoAtividade} onChange={(e) => onAtualizar({ tipoAtividade: e.target.value as TipoAtividade })} className={estiloInput}>
          <option value="tarefa_usuario">Tarefa de usuário</option>
          <option value="tarefa_manual">Tarefa manual</option>
          <option value="tarefa_servico">Tarefa de serviço (sistema)</option>
          <option value="tarefa_generica">Tarefa genérica</option>
        </select>
      </Campo>
      <Campo label="Descrição">
        <textarea rows={2} value={elemento.descricao ?? ''} onChange={(e) => onAtualizar({ descricao: e.target.value })} className={estiloInput} />
      </Campo>
      <div className="grid grid-cols-2 gap-2">
        <Campo label="Responsável (papel)">
          <input value={elemento.responsavelPapel ?? ''} onChange={(e) => onAtualizar({ responsavelPapel: e.target.value })} className={estiloInput} />
        </Campo>
        <Campo label="Área responsável">
          <input value={elemento.responsavelArea ?? ''} onChange={(e) => onAtualizar({ responsavelArea: e.target.value })} className={estiloInput} />
        </Campo>
      </div>
      <Campo label="Sistema utilizado">
        <input value={elemento.sistemaUtilizado ?? ''} onChange={(e) => onAtualizar({ sistemaUtilizado: e.target.value })} className={estiloInput} />
      </Campo>
      <div className="grid grid-cols-2 gap-2">
        <Campo label="Entrada">
          <input value={elemento.entrada ?? ''} onChange={(e) => onAtualizar({ entrada: e.target.value })} className={estiloInput} />
        </Campo>
        <Campo label="Saída">
          <input value={elemento.saida ?? ''} onChange={(e) => onAtualizar({ saida: e.target.value })} className={estiloInput} />
        </Campo>
      </div>
      <Campo label="Regra de negócio">
        <textarea rows={2} value={elemento.regraNegocio ?? ''} onChange={(e) => onAtualizar({ regraNegocio: e.target.value })} className={estiloInput} />
      </Campo>
      <div className="grid grid-cols-2 gap-2">
        <Campo label="Frequência">
          <input value={elemento.frequencia ?? ''} onChange={(e) => onAtualizar({ frequencia: e.target.value })} className={estiloInput} />
        </Campo>
        <Campo label="Prazo">
          <input value={elemento.prazo ?? ''} onChange={(e) => onAtualizar({ prazo: e.target.value })} className={estiloInput} />
        </Campo>
      </div>
      <Campo label="Tempo estimado">
        <input value={elemento.tempoEstimado ?? ''} onChange={(e) => onAtualizar({ tempoEstimado: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Exceções">
        <textarea rows={2} value={elemento.excecao ?? ''} onChange={(e) => onAtualizar({ excecao: e.target.value })} className={estiloInput} />
      </Campo>
      <div className="grid grid-cols-2 gap-2">
        <Campo label="Riscos">
          <input value={elemento.risco ?? ''} onChange={(e) => onAtualizar({ risco: e.target.value })} className={estiloInput} />
        </Campo>
        <Campo label="Controles">
          <input value={elemento.controle ?? ''} onChange={(e) => onAtualizar({ controle: e.target.value })} className={estiloInput} />
        </Campo>
      </div>
      <Campo label="Indicador">
        <input value={elemento.indicador ?? ''} onChange={(e) => onAtualizar({ indicador: e.target.value })} className={estiloInput} />
      </Campo>
    </>
  )
}

function CamposGateway({ elemento, onAtualizar }: { elemento: Extract<ElementoProcesso, { tipo: 'gateway' }>; onAtualizar: (p: Partial<ElementoProcesso>) => void }) {
  return (
    <>
      <Campo label="Pergunta (condição de decisão)">
        <textarea rows={2} value={elemento.pergunta} onChange={(e) => onAtualizar({ pergunta: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Tipo de gateway">
        <select value={elemento.tipoGateway} onChange={(e) => onAtualizar({ tipoGateway: e.target.value as TipoGateway })} className={estiloInput}>
          <option value="exclusivo">Gateway exclusivo</option>
          <option value="paralelo">Gateway paralelo</option>
        </select>
      </Campo>
      <Campo label="Responsável pela decisão">
        <input value={elemento.responsavelDecisao ?? ''} onChange={(e) => onAtualizar({ responsavelDecisao: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Regra aplicada">
        <textarea rows={2} value={elemento.regraAplicada ?? ''} onChange={(e) => onAtualizar({ regraAplicada: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Exceções">
        <input value={elemento.excecao ?? ''} onChange={(e) => onAtualizar({ excecao: e.target.value })} className={estiloInput} />
      </Campo>
      <p className="text-xs text-ink-faint">As condições de saída (ex.: "Sim" / "Não") são editadas clicando em cada seta que sai deste gateway.</p>
    </>
  )
}

function CamposEvento({ elemento, onAtualizar }: { elemento: Extract<ElementoProcesso, { tipo: 'evento' }>; onAtualizar: (p: Partial<ElementoProcesso>) => void }) {
  return (
    <>
      <Campo label="Nome do evento">
        <input value={elemento.nome} onChange={(e) => onAtualizar({ nome: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Tipo de evento">
        <select value={elemento.tipoEvento} onChange={(e) => onAtualizar({ tipoEvento: e.target.value as TipoEvento })} className={estiloInput}>
          <option value="inicio">Evento inicial</option>
          <option value="fim">Evento final</option>
          <option value="intermediario_mensagem">Evento intermediário de mensagem</option>
          <option value="intermediario_timer">Evento intermediário de timer</option>
        </select>
      </Campo>
      <Campo label="Gatilho">
        <input value={elemento.gatilho ?? ''} onChange={(e) => onAtualizar({ gatilho: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Condição">
        <input value={elemento.condicao ?? ''} onChange={(e) => onAtualizar({ condicao: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Mensagem">
        <input value={elemento.mensagem ?? ''} onChange={(e) => onAtualizar({ mensagem: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Prazo">
        <input value={elemento.prazo ?? ''} onChange={(e) => onAtualizar({ prazo: e.target.value })} className={estiloInput} />
      </Campo>
      <Campo label="Resultado esperado">
        <input value={elemento.resultadoEsperado ?? ''} onChange={(e) => onAtualizar({ resultadoEsperado: e.target.value })} className={estiloInput} />
      </Campo>
    </>
  )
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-soft">{label}</label>
      {children}
    </div>
  )
}
