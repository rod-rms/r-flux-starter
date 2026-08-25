import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { v4 as uuid } from 'uuid'
import { useProjetoStore } from '../../store/useProjetoStore'
import { validarProcesso } from '../../services/validacaoBPMN'
import { yCentroRaia } from '../../services/layoutBPMN'
import CanvasBPMN from '../../components/bpmn/CanvasBPMN'
import PainelPropriedades from '../../components/bpmn/PainelPropriedades'
import ModalEvidencia from '../../components/bpmn/ModalEvidencia'
import { BadgeTipoAviso } from '../../components/comum/Badges'
import type { Atividade, EventoProcesso, Gateway } from '../../types/process'

export default function EditorBPMN() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const store = useProjetoStore()

  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)
  const [fluxoSelecionadoId, setFluxoSelecionadoId] = useState<string | null>(null)
  const [modoConexao, setModoConexao] = useState(false)
  const [primeiroNoConexao, setPrimeiroNoConexao] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [mostrarEvidencia, setMostrarEvidencia] = useState(false)
  const [mostrarQualidade, setMostrarQualidade] = useState(false)

  const avisosEstruturais = useMemo(() => (projeto ? validarProcesso(projeto) : []), [projeto])
  const todosAvisos = useMemo(() => [...(projeto?.avisos ?? []), ...avisosEstruturais], [projeto, avisosEstruturais])
  const erros = todosAvisos.filter((a) => a.tipo === 'erro').length
  const alertas = todosAvisos.filter((a) => a.tipo === 'alerta').length

  if (!projeto || !id) return null
  const proj = projeto

  const elementoSelecionado = projeto.elementos.find((e) => e.id === selecionadoId) ?? null
  const fluxoSelecionado = projeto.fluxosSequencia.find((f) => f.id === fluxoSelecionadoId) ?? null

  function limparSelecao() {
    setSelecionadoId(null)
    setFluxoSelecionadoId(null)
  }

  function aoSelecionarElemento(elId: string) {
    if (modoConexao) {
      if (!primeiroNoConexao) {
        setPrimeiroNoConexao(elId)
      } else if (primeiroNoConexao !== elId) {
        store.adicionarFluxo(id, primeiroNoConexao, elId)
        setPrimeiroNoConexao(null)
      }
      return
    }
    setFluxoSelecionadoId(null)
    setSelecionadoId(elId)
  }

  function aoSelecionarFluxo(fluxoId: string) {
    setSelecionadoId(null)
    setFluxoSelecionadoId(fluxoId)
  }

  function adicionarNovoElemento(tipo: 'atividade' | 'gateway' | 'evento') {
    const primeiraLane = proj.participantesProcesso[0]?.nome ?? 'Não identificado'
    const laneId = elementoSelecionado?.laneId ?? primeiraLane
    const indiceLane = Math.max(
      0,
      proj.participantesProcesso.findIndex((p) => p.nome === laneId),
    )
    const maiorX = Math.max(160, ...proj.elementos.map((e) => e.x))
    const base = {
      id: uuid(),
      poolId: 'pool-processo',
      laneId,
      x: maiorX + 220,
      y: yCentroRaia(indiceLane),
      confianca: 'alta' as const,
      status: 'ajustado_pelo_analista' as const,
      fontes: [],
      comentarios: [],
    }

    if (tipo === 'atividade') {
      const nova: Atividade = { ...base, tipo: 'atividade', nome: 'Nova atividade', tipoAtividade: 'tarefa_usuario', artefatosVinculados: [] }
      store.adicionarElemento(id, nova)
      setSelecionadoId(nova.id)
    } else if (tipo === 'gateway') {
      const novo: Gateway = { ...base, tipo: 'gateway', pergunta: 'Nova pergunta de decisão?', tipoGateway: 'exclusivo' }
      store.adicionarElemento(id, novo)
      setSelecionadoId(novo.id)
    } else {
      const novo: EventoProcesso = { ...base, tipo: 'evento', nome: 'Novo evento', tipoEvento: 'fim' }
      store.adicionarElemento(id, novo)
      setSelecionadoId(novo.id)
    }
  }

  function reorganizarDiagrama() {
    const entradas = new Map<string, string[]>()
    for (const f of proj.fluxosSequencia) {
      if (!entradas.has(f.destinoId)) entradas.set(f.destinoId, [])
      entradas.get(f.destinoId)!.push(f.origemId)
    }
    const saidas = new Map<string, string[]>()
    for (const f of proj.fluxosSequencia) {
      if (!saidas.has(f.origemId)) saidas.set(f.origemId, [])
      saidas.get(f.origemId)!.push(f.destinoId)
    }

    const nivel = new Map<string, number>()
    const inicio = proj.elementos.filter((e) => e.tipo === 'evento' && e.tipoEvento === 'inicio')
    const fila: string[] = inicio.map((e) => e.id)
    inicio.forEach((e) => nivel.set(e.id, 0))

    while (fila.length > 0) {
      const atualId = fila.shift()!
      const nivelAtual = nivel.get(atualId) ?? 0
      for (const prox of saidas.get(atualId) ?? []) {
        if (!nivel.has(prox) || nivel.get(prox)! < nivelAtual + 1) {
          nivel.set(prox, nivelAtual + 1)
          fila.push(prox)
        }
      }
    }

    for (const el of proj.elementos) {
      const n = nivel.get(el.id) ?? 0
      const idxLane = Math.max(
        0,
        proj.participantesProcesso.findIndex((p) => p.nome === el.laneId),
      )
      store.moverElemento(id, el.id, 160 + n * 220, yCentroRaia(idxLane))
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-2.5">
        <div className="flex items-center gap-1.5">
          <BotaoBarra onClick={() => adicionarNovoElemento('atividade')}>+ Atividade</BotaoBarra>
          <BotaoBarra onClick={() => adicionarNovoElemento('gateway')}>+ Gateway</BotaoBarra>
          <BotaoBarra onClick={() => adicionarNovoElemento('evento')}>+ Evento</BotaoBarra>
          <div className="mx-1.5 h-5 w-px bg-line" />
          <BotaoBarra
            onClick={() => {
              setModoConexao((m) => !m)
              setPrimeiroNoConexao(null)
            }}
            ativo={modoConexao}
          >
            {modoConexao ? (primeiroNoConexao ? 'Clique no elemento de destino…' : 'Clique na origem…') : 'Conectar elementos'}
          </BotaoBarra>
          <BotaoBarra onClick={reorganizarDiagrama}>Reorganizar</BotaoBarra>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMostrarQualidade((v) => !v)}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
              erros > 0 ? 'border-red/30 bg-red-soft text-red' : alertas > 0 ? 'border-amber/30 bg-amber-soft text-amber' : 'border-line text-ink-soft'
            }`}
          >
            {erros + alertas === 0 ? 'Sem alertas de validação' : `${erros} erro(s) · ${alertas} alerta(s)`}
          </button>
          <div className="mx-1.5 h-5 w-px bg-line" />
          <BotaoBarra onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}>−</BotaoBarra>
          <span className="w-10 text-center text-xs text-ink-soft">{Math.round(zoom * 100)}%</span>
          <BotaoBarra onClick={() => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)))}>+</BotaoBarra>
          <BotaoBarra onClick={() => setZoom(1)}>Redefinir</BotaoBarra>
        </div>
      </div>

      <div className="relative flex flex-1 overflow-hidden">
        <div className="relative flex-1">
          <CanvasBPMN
            projeto={projeto}
            selecionadoId={selecionadoId}
            fluxoSelecionadoId={fluxoSelecionadoId}
            modoConexao={modoConexao}
            primeiroNoConexao={primeiroNoConexao}
            zoom={zoom}
            onSelecionarElemento={aoSelecionarElemento}
            onSelecionarFluxo={aoSelecionarFluxo}
            onMoverElemento={(elId, x, y) => store.moverElemento(id, elId, x, y)}
            onCliqueVazio={limparSelecao}
          />

          {mostrarQualidade && (
            <div className="absolute right-3 top-3 max-h-[70vh] w-80 overflow-y-auto rounded-xl border border-line bg-surface p-4 shadow-lg">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-ink">Relatório de qualidade</h3>
                <button onClick={() => setMostrarQualidade(false)} className="text-ink-faint hover:text-ink">
                  ✕
                </button>
              </div>
              {todosAvisos.length === 0 ? (
                <p className="text-xs text-ink-faint">Nenhum problema estrutural encontrado no diagrama atual.</p>
              ) : (
                <ul className="space-y-2">
                  {todosAvisos.map((a) => (
                    <li
                      key={a.id}
                      className="cursor-pointer rounded-lg border border-line px-3 py-2 text-xs hover:border-signal"
                      onClick={() => a.elementoId && aoSelecionarElemento(a.elementoId)}
                    >
                      <BadgeTipoAviso tipo={a.tipo} />
                      <p className="mt-1 font-medium text-ink">{a.titulo}</p>
                      <p className="mt-0.5 text-ink-soft">{a.descricao}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <PainelPropriedades
          elemento={elementoSelecionado}
          fluxo={fluxoSelecionado}
          artefatos={projeto.artefatos}
          perguntas={projeto.perguntas}
          autorAtual={store.usuarioAtual.nome}
          onAtualizarElemento={(patch) => selecionadoId && store.atualizarElemento(id, selecionadoId, patch)}
          onExcluirElemento={() => {
            if (selecionadoId) {
              store.removerElemento(id, selecionadoId)
              setSelecionadoId(null)
            }
          }}
          onAtualizarFluxo={(patch) => fluxoSelecionadoId && store.atualizarFluxo(id, fluxoSelecionadoId, patch)}
          onExcluirFluxo={() => {
            if (fluxoSelecionadoId) {
              store.removerFluxo(id, fluxoSelecionadoId)
              setFluxoSelecionadoId(null)
            }
          }}
          onVincularArtefato={(artId) => selecionadoId && store.vincularArtefato(id, artId, selecionadoId)}
          onDesvincularArtefato={(artId) => selecionadoId && store.desvincularArtefato(id, artId, selecionadoId)}
          onAdicionarComentario={(texto) => selecionadoId && store.adicionarComentarioElemento(id, selecionadoId, texto)}
          onVerEvidencia={() => setMostrarEvidencia(true)}
          onFechar={limparSelecao}
        />
      </div>

      {mostrarEvidencia && elementoSelecionado && <ModalEvidencia elemento={elementoSelecionado} onFechar={() => setMostrarEvidencia(false)} />}
    </div>
  )
}

function BotaoBarra({ children, onClick, ativo }: { children: React.ReactNode; onClick: () => void; ativo?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition ${
        ativo ? 'bg-signal text-white' : 'border border-line text-ink-soft hover:border-signal hover:text-signal'
      }`}
    >
      {children}
    </button>
  )
}
