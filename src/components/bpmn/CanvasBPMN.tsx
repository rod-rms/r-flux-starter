import { useMemo, useRef, useState } from 'react'
import type { AvisoValidacaoBPMN, ElementoProcesso, Projeto } from '../../types/process'
import { ALTURA_RAIA, TOPO_CABECALHO } from '../../services/layoutBPMN'

const LARGURA_ROTULO_RAIA = 170

interface CanvasBPMNProps {
  projeto: Projeto
  selecionadoId: string | null
  fluxoSelecionadoId: string | null
  modoConexao: boolean
  primeiroNoConexao: string | null
  zoom: number
  onSelecionarElemento: (id: string) => void
  onSelecionarFluxo: (id: string) => void
  onMoverElemento: (id: string, x: number, y: number) => void
  onCliqueVazio: () => void
}

export default function CanvasBPMN({
  projeto,
  selecionadoId,
  fluxoSelecionadoId,
  modoConexao,
  primeiroNoConexao,
  zoom,
  onSelecionarElemento,
  onSelecionarFluxo,
  onMoverElemento,
  onCliqueVazio,
}: CanvasBPMNProps) {
  const raias = useMemo(() => calcularRaias(projeto), [projeto])
  const avisosPorElemento = useMemo(() => agruparAvisosPorElemento(projeto.avisos), [projeto.avisos])

  const [posicoesTemp, setPosicoesTemp] = useState<Record<string, { x: number; y: number }>>({})

  const arrasto = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number; moveu: boolean; ultimaPos?: { x: number; y: number } } | null>(
    null,
  )

  const largura = Math.max(1100, ...projeto.elementos.map((e) => e.x + 220))
  const altura = TOPO_CABECALHO + raias.length * ALTURA_RAIA + 20

  function posicaoAtual(el: ElementoProcesso) {
    return posicoesTemp[el.id] ?? { x: el.x, y: el.y }
  }

  function iniciarArrasto(e: React.MouseEvent, el: ElementoProcesso) {
    if (modoConexao) return
    e.stopPropagation()
    arrasto.current = { id: el.id, startX: e.clientX, startY: e.clientY, origX: el.x, origY: el.y, moveu: false }
    window.addEventListener('mousemove', moverArrasto)
    window.addEventListener('mouseup', soltarArrasto)
  }

  function moverArrasto(e: MouseEvent) {
    const a = arrasto.current
    if (!a) return
    const dx = (e.clientX - a.startX) / zoom
    const dy = (e.clientY - a.startY) / zoom
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) a.moveu = true
    const novaPos = { x: a.origX + dx, y: a.origY + dy }
    a.ultimaPos = novaPos
    setPosicoesTemp((p) => ({ ...p, [a.id]: novaPos }))
  }

  function soltarArrasto() {
    const a = arrasto.current
    window.removeEventListener('mousemove', moverArrasto)
    window.removeEventListener('mouseup', soltarArrasto)
    if (!a) return
    if (a.moveu && a.ultimaPos) {
      onMoverElemento(a.id, Math.round(a.ultimaPos.x), Math.round(a.ultimaPos.y))
    } else if (!a.moveu) {
      onSelecionarElemento(a.id)
    }
    setPosicoesTemp((p) => {
      const cp = { ...p }
      delete cp[a.id]
      return cp
    })
    arrasto.current = null
  }

  return (
    <div className="h-full w-full overflow-auto bg-paper" onClick={onCliqueVazio}>
      <div style={{ width: largura * zoom, height: altura * zoom }}>
        <svg
          width={largura}
          height={altura}
          viewBox={`0 0 ${largura} ${altura}`}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
        >
          <defs>
            <marker id="seta" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#52525B" />
            </marker>
            <marker id="seta-selecionada" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#F83818" />
            </marker>
          </defs>

          {/* Raias */}
          {raias.map((raia, i) => (
            <g key={raia.id}>
              <rect
                x={0}
                y={TOPO_CABECALHO + i * ALTURA_RAIA}
                width={largura}
                height={ALTURA_RAIA}
                fill={i % 2 === 0 ? '#FFFFFF' : '#FAF9F7'}
                stroke="#E4E3DF"
              />
              <rect
                x={0}
                y={TOPO_CABECALHO + i * ALTURA_RAIA}
                width={LARGURA_ROTULO_RAIA}
                height={ALTURA_RAIA}
                fill="#F1F1EE"
                stroke="#E4E3DF"
              />
              <text
                x={16}
                y={TOPO_CABECALHO + i * ALTURA_RAIA + ALTURA_RAIA / 2}
                fontSize={12.5}
                fontWeight={600}
                fill="#171717"
                dominantBaseline="middle"
              >
                {truncarTexto(raia.nome, 20)}
              </text>
            </g>
          ))}
          <rect x={0} y={0} width={largura} height={TOPO_CABECALHO} fill="#171717" />
          <text x={16} y={TOPO_CABECALHO / 2} fontSize={13} fontWeight={600} fill="#FAF9F7" dominantBaseline="middle">
            {projeto.pools[0]?.nome ?? projeto.nomeProcesso}
          </text>

          {/* Fluxos de sequência */}
          {projeto.fluxosSequencia.map((f) => {
            const origemEl = projeto.elementos.find((e) => e.id === f.origemId)
            const destinoEl = projeto.elementos.find((e) => e.id === f.destinoId)
            if (!origemEl || !destinoEl) return null
            const p1 = posicaoAtual(origemEl)
            const p2 = posicaoAtual(destinoEl)
            const selecionado = fluxoSelecionadoId === f.id
            return (
              <g key={f.id}>
                <line
                  x1={p1.x + larguraElemento(origemEl) / 2}
                  y1={p1.y}
                  x2={p2.x - larguraElemento(destinoEl) / 2}
                  y2={p2.y}
                  stroke="transparent"
                  strokeWidth={14}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelecionarFluxo(f.id)
                  }}
                  className="cursor-pointer"
                />
                <line
                  x1={p1.x + larguraElemento(origemEl) / 2}
                  y1={p1.y}
                  x2={p2.x - larguraElemento(destinoEl) / 2}
                  y2={p2.y}
                  stroke={selecionado ? '#F83818' : '#52525B'}
                  strokeWidth={selecionado ? 2.5 : 1.5}
                  markerEnd={selecionado ? 'url(#seta-selecionada)' : 'url(#seta)'}
                  pointerEvents="none"
                />
                {f.rotulo && (
                  <g pointerEvents="none">
                    <rect
                      x={(p1.x + p2.x) / 2 - f.rotulo.length * 3.6 - 4}
                      y={(p1.y + p2.y) / 2 - 9}
                      width={f.rotulo.length * 7.2 + 8}
                      height={16}
                      fill="#FAF9F7"
                    />
                    <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2} fontSize={11} fill="#171717" textAnchor="middle" dominantBaseline="middle">
                      {f.rotulo}
                    </text>
                  </g>
                )}
              </g>
            )
          })}

          {/* Elementos */}
          {projeto.elementos.map((el) => {
            const pos = posicaoAtual(el)
            const selecionado = selecionadoId === el.id
            const noConexao = primeiroNoConexao === el.id
            const temAviso = avisosPorElemento.get(el.id)
            return (
              <g
                key={el.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onMouseDown={(e) => iniciarArrasto(e, el)}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelecionarElemento(el.id)
                }}
                className="cursor-pointer"
              >
                <ElementoSvg elemento={el} selecionado={selecionado} destacadoConexao={noConexao} />
                {temAviso && (
                  <circle cx={larguraElemento(el) / 2 - 4} cy={-alturaElemento(el) / 2 + 4} r={5.5} fill={temAviso === 'erro' ? '#C23B34' : '#B4740E'} />
                )}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

function larguraElemento(e: ElementoProcesso): number {
  if (e.tipo === 'atividade') return 160
  if (e.tipo === 'gateway') return 56
  return 44
}
function alturaElemento(e: ElementoProcesso): number {
  if (e.tipo === 'atividade') return 74
  if (e.tipo === 'gateway') return 56
  return 44
}

function ElementoSvg({ elemento, selecionado, destacadoConexao }: { elemento: ElementoProcesso; selecionado: boolean; destacadoConexao: boolean }) {
  const corBorda = destacadoConexao ? '#F83818' : selecionado ? '#F83818' : '#171717'
  const larguraBorda = selecionado || destacadoConexao ? 2.5 : 1.5
  const tracejado = destacadoConexao ? '4 3' : undefined

  if (elemento.tipo === 'evento') {
    const dobrado = elemento.tipoEvento !== 'inicio' && elemento.tipoEvento !== 'fim'
    return (
      <g>
        <circle r={22} fill="#FFFFFF" stroke={corBorda} strokeWidth={elemento.tipoEvento === 'fim' ? 3.5 : larguraBorda} strokeDasharray={tracejado} />
        {dobrado && <circle r={17} fill="none" stroke={corBorda} strokeWidth={1.2} />}
        {elemento.tipoEvento === 'intermediario_mensagem' && (
          <path d="M-9,-5 L0,2 L9,-5 M-9,-5 H9 V6 H-9 Z" stroke={corBorda} strokeWidth={1.2} fill="none" />
        )}
        {elemento.tipoEvento === 'intermediario_timer' && (
          <path d="M0,-10 V0 L6,4 M0,-10 A10 10 0 1 1 -0.1 -10" stroke={corBorda} strokeWidth={1.2} fill="none" />
        )}
        <RotuloElemento texto={elemento.nome} y={34} />
      </g>
    )
  }

  if (elemento.tipo === 'gateway') {
    return (
      <g>
        <rect x={-28} y={-28} width={56} height={56} fill="#FFFFFF" stroke={corBorda} strokeWidth={larguraBorda} strokeDasharray={tracejado} transform="rotate(45)" />
        <text textAnchor="middle" dominantBaseline="middle" fontSize={20} fontWeight={600} fill={corBorda}>
          {elemento.tipoGateway === 'paralelo' ? '+' : '✕'}
        </text>
        <RotuloElemento texto={elemento.pergunta} y={42} />
      </g>
    )
  }

  const icone = { tarefa_usuario: 'U', tarefa_manual: 'M', tarefa_servico: 'S', tarefa_generica: 'T' }[elemento.tipoAtividade]
  return (
    <g>
      <rect x={-80} y={-37} width={160} height={74} rx={10} fill="#FFFFFF" stroke={corBorda} strokeWidth={larguraBorda} strokeDasharray={tracejado} />
      <rect x={-80} y={-37} width={20} height={20} rx={4} fill="#F1F1EE" stroke="#E4E3DF" />
      <text x={-70} y={-27} fontSize={10} fontWeight={700} textAnchor="middle" dominantBaseline="middle" fill="#52525B">
        {icone}
      </text>
      <TextoQuebrado texto={elemento.nome} largura={150} />
    </g>
  )
}

function RotuloElemento({ texto, y }: { texto: string; y: number }) {
  return (
    <text textAnchor="middle" fontSize={11} fill="#171717" y={y}>
      {truncarTexto(texto, 26)}
    </text>
  )
}

function TextoQuebrado({ texto, largura }: { texto: string; largura: number }) {
  const palavras = texto.split(' ')
  const linhas: string[] = []
  let atual = ''
  const maxCaracteresPorLinha = Math.floor(largura / 6.2)
  for (const palavra of palavras) {
    if ((atual + ' ' + palavra).trim().length > maxCaracteresPorLinha) {
      if (atual) linhas.push(atual)
      atual = palavra
    } else {
      atual = (atual + ' ' + palavra).trim()
    }
    if (linhas.length === 3) break
  }
  if (atual && linhas.length < 3) linhas.push(atual)
  const linhasFinal = linhas.slice(0, 3)

  return (
    <>
      {linhasFinal.map((linha, i) => (
        <text
          key={i}
          x={0}
          y={(i - (linhasFinal.length - 1) / 2) * 13 + 6}
          textAnchor="middle"
          fontSize={11.5}
          fontWeight={500}
          fill="#171717"
        >
          {linha}
        </text>
      ))}
    </>
  )
}

function truncarTexto(t: string, max: number): string {
  return t.length > max ? t.slice(0, max - 1) + '…' : t
}

interface Raia {
  id: string
  nome: string
}

function calcularRaias(projeto: Projeto): Raia[] {
  const ordemParticipantes = projeto.participantesProcesso.map((p) => ({ id: p.nome, nome: p.nome }))
  const idsConhecidos = new Set(ordemParticipantes.map((r) => r.id))
  const extras: Raia[] = []
  for (const el of projeto.elementos) {
    if (!idsConhecidos.has(el.laneId) && !extras.some((r) => r.id === el.laneId)) {
      extras.push({ id: el.laneId, nome: el.laneId })
    }
  }
  const todas = [...ordemParticipantes, ...extras]
  return todas.length > 0 ? todas : [{ id: 'raia-padrao', nome: 'Processo' }]
}

function agruparAvisosPorElemento(avisos: AvisoValidacaoBPMN[]): Map<string, 'erro' | 'alerta'> {
  const mapa = new Map<string, 'erro' | 'alerta'>()
  for (const a of avisos) {
    if (!a.elementoId) continue
    if (a.tipo === 'erro') mapa.set(a.elementoId, 'erro')
    else if (a.tipo === 'alerta' && mapa.get(a.elementoId) !== 'erro') mapa.set(a.elementoId, 'alerta')
  }
  return mapa
}
