import type { Projeto, TipoAtividade } from '../types/process'

function escaparXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function slugId(prefix: string, id: string): string {
  return `${prefix}_${id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`
}

function tagAtividade(tipo: TipoAtividade): string {
  switch (tipo) {
    case 'tarefa_usuario':
      return 'userTask'
    case 'tarefa_manual':
      return 'manualTask'
    case 'tarefa_servico':
      return 'serviceTask'
    default:
      return 'task'
  }
}

const LARGURA: Record<string, number> = { evento: 44, atividade: 160, gateway: 56 }
const ALTURA: Record<string, number> = { evento: 44, atividade: 74, gateway: 56 }

/**
 * Gera BPMN 2.0 XML estruturado (elementos + BPMNDI) a partir do modelo de
 * dados do R-FLUX. Preserva a estrutura real do processo (seção 21 da
 * especificação): não é uma exportação apenas de imagem.
 */
export function gerarBpmnXml(projeto: Projeto): string {
  const processId = slugId('Processo', projeto.id)
  const idMap = new Map<string, string>()
  for (const e of projeto.elementos) idMap.set(e.id, slugId('el', e.id))
  for (const f of projeto.fluxosSequencia) idMap.set(f.id, slugId('fluxo', f.id))

  const lanesXml =
    projeto.participantesProcesso.length > 0
      ? `<laneSet id="${slugId('laneSet', projeto.id)}">
${projeto.participantesProcesso
  .map((part) => {
    const refs = projeto.elementos.filter((e) => e.laneId === part.nome).map((e) => `        <flowNodeRef>${idMap.get(e.id)}</flowNodeRef>`).join('\n')
    return `      <lane id="${slugId('lane', part.id)}" name="${escaparXml(part.nome)}">
${refs}
      </lane>`
  })
  .join('\n')}
    </laneSet>`
      : ''

  const elementosXml = projeto.elementos
    .map((e) => {
      const id = idMap.get(e.id)!
      if (e.tipo === 'evento') {
        if (e.tipoEvento === 'inicio') return `    <startEvent id="${id}" name="${escaparXml(e.nome)}" />`
        if (e.tipoEvento === 'fim') return `    <endEvent id="${id}" name="${escaparXml(e.nome)}" />`
        if (e.tipoEvento === 'intermediario_mensagem')
          return `    <intermediateCatchEvent id="${id}" name="${escaparXml(e.nome)}"><messageEventDefinition /></intermediateCatchEvent>`
        return `    <intermediateCatchEvent id="${id}" name="${escaparXml(e.nome)}"><timerEventDefinition /></intermediateCatchEvent>`
      }
      if (e.tipo === 'gateway') {
        const tag = e.tipoGateway === 'paralelo' ? 'parallelGateway' : 'exclusiveGateway'
        return `    <${tag} id="${id}" name="${escaparXml(e.pergunta)}" />`
      }
      const tag = tagAtividade(e.tipoAtividade)
      return `    <${tag} id="${id}" name="${escaparXml(e.nome)}" />`
    })
    .join('\n')

  const fluxosXml = projeto.fluxosSequencia
    .map((f) => {
      const id = idMap.get(f.id)!
      const origem = idMap.get(f.origemId)
      const destino = idMap.get(f.destinoId)
      if (!origem || !destino) return ''
      const nome = f.rotulo ? ` name="${escaparXml(f.rotulo)}"` : ''
      return `    <sequenceFlow id="${id}" sourceRef="${origem}" targetRef="${destino}"${nome} />`
    })
    .filter(Boolean)
    .join('\n')

  const shapesXml = projeto.elementos
    .map((e) => {
      const id = idMap.get(e.id)!
      const w = LARGURA[e.tipo]
      const h = ALTURA[e.tipo]
      return `      <bpmndi:BPMNShape bpmnElement="${id}" id="${id}_di">
        <dc:Bounds x="${(e.x - w / 2).toFixed(0)}" y="${(e.y - h / 2).toFixed(0)}" width="${w}" height="${h}" />
      </bpmndi:BPMNShape>`
    })
    .join('\n')

  const posPorId = new Map(projeto.elementos.map((e) => [e.id, { x: e.x, y: e.y }]))
  const edgesXml = projeto.fluxosSequencia
    .map((f) => {
      const id = idMap.get(f.id)!
      const origem = posPorId.get(f.origemId)
      const destino = posPorId.get(f.destinoId)
      if (!origem || !destino) return ''
      return `      <bpmndi:BPMNEdge bpmnElement="${id}" id="${id}_di">
        <di:waypoint x="${origem.x.toFixed(0)}" y="${origem.y.toFixed(0)}" />
        <di:waypoint x="${destino.x.toFixed(0)}" y="${destino.y.toFixed(0)}" />
      </bpmndi:BPMNEdge>`
    })
    .filter(Boolean)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
             xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
             xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
             targetNamespace="https://r-flux.app/bpmn"
             exporter="R-FLUX" exporterVersion="1.0">
  <process id="${processId}" name="${escaparXml(projeto.nomeProcesso)}" isExecutable="false">
${lanesXml}
${elementosXml}
${fluxosXml}
  </process>
  <bpmndi:BPMNDiagram id="diagrama_${processId}">
    <bpmndi:BPMNPlane bpmnElement="${processId}" id="plano_${processId}">
${shapesXml}
${edgesXml}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</definitions>
`
}

/** Visão textual do processo (seção 19.1 da especificação). */
export function gerarRelatorioTextual(projeto: Projeto): string {
  const atividades = projeto.elementos.filter((e) => e.tipo === 'atividade')
  const gateways = projeto.elementos.filter((e) => e.tipo === 'gateway')
  const sistemas = Array.from(new Set(atividades.map((a) => a.sistemaUtilizado).filter(Boolean)))
  const responsaveis = Array.from(new Set(atividades.map((a) => a.responsavelPapel || a.responsavelArea).filter(Boolean)))
  const excecoes = atividades.filter((a) => a.excecao).map((a) => a.excecao as string)

  const linhas: string[] = []
  linhas.push(`# ${projeto.nomeProcesso || projeto.nome}`)
  linhas.push('')
  linhas.push(`**Área mapeada:** ${projeto.areaMapeada || 'não informado'}`)
  linhas.push(`**Dono do processo:** ${projeto.donoDoProcesso || 'não informado'}`)
  linhas.push(`**Status:** ${projeto.status}`)
  linhas.push('')
  linhas.push('## Objetivo')
  linhas.push(projeto.contextoProcesso?.objetivo || projeto.objetivoMapeamento || 'Não informado.')
  linhas.push('')
  linhas.push('## Escopo')
  linhas.push(projeto.escopo || 'Não informado.')
  linhas.push('')
  linhas.push('## Gatilho')
  linhas.push(projeto.contextoProcesso?.gatilho || 'Não identificado.')
  linhas.push('')
  linhas.push('## Resultado esperado')
  linhas.push(projeto.contextoProcesso?.resultadoEsperado || 'Não identificado.')
  linhas.push('')
  linhas.push('## Responsáveis identificados')
  linhas.push(responsaveis.length ? responsaveis.map((r) => `- ${r}`).join('\n') : 'Nenhum responsável confirmado ainda.')
  linhas.push('')
  linhas.push('## Etapas principais')
  linhas.push(
    atividades.length
      ? atividades.map((a, i) => `${i + 1}. **${a.nome}** — responsável: ${a.responsavelPapel || a.responsavelArea || 'a confirmar'}${a.sistemaUtilizado ? `, sistema: ${a.sistemaUtilizado}` : ''} (confiança: ${a.confianca})`).join('\n')
      : 'Nenhuma atividade extraída ainda.',
  )
  linhas.push('')
  linhas.push('## Decisões')
  linhas.push(gateways.length ? gateways.map((g) => `- ${g.pergunta} (confiança: ${g.confianca})`).join('\n') : 'Nenhuma decisão identificada ainda.')
  linhas.push('')
  linhas.push('## Sistemas utilizados')
  linhas.push(sistemas.length ? sistemas.map((s) => `- ${s}`).join('\n') : 'Nenhum sistema identificado com confiança.')
  linhas.push('')
  linhas.push('## Exceções')
  linhas.push(excecoes.length ? excecoes.map((e) => `- ${e}`).join('\n') : 'Nenhuma exceção detalhada explicitamente ainda.')
  linhas.push('')
  linhas.push('## Artefatos')
  linhas.push(projeto.artefatos.length ? projeto.artefatos.map((a) => `- ${a.nome} (${a.categoria})`).join('\n') : 'Nenhum artefato vinculado ainda.')
  linhas.push('')
  linhas.push('## Pendências e perguntas da IA em aberto')
  const abertas = projeto.perguntas.filter((p) => p.status === 'aberta' || p.status === 'atribuida')
  linhas.push(abertas.length ? abertas.map((p) => `- ${p.pergunta}`).join('\n') : 'Nenhuma pendência em aberto.')
  linhas.push('')

  return linhas.join('\n')
}

export function baixarArquivo(conteudo: string, nomeArquivo: string, tipoMime: string) {
  const blob = new Blob([conteudo], { type: tipoMime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nomeArquivo
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function csvEscapar(v: string): string {
  const s = (v ?? '').toString().replace(/"/g, '""')
  return /[",\n;]/.test(s) ? `"${s}"` : s
}

function paraCsv(cabecalho: string[], linhas: string[][]): string {
  return [cabecalho, ...linhas].map((linha) => linha.map(csvEscapar).join(';')).join('\n')
}

/** Matriz de responsabilidade (seção 19.2). */
export function gerarCsvResponsabilidades(projeto: Projeto): string {
  const atividades = projeto.elementos.filter((e) => e.tipo === 'atividade')
  return paraCsv(
    ['Atividade', 'Responsável', 'Área', 'Sistema', 'Status de validação'],
    atividades.map((a) => [a.nome, a.responsavelPapel ?? '', a.responsavelArea ?? '', a.sistemaUtilizado ?? '', a.status]),
  )
}

/** Inventário de artefatos (seção 19.3). */
export function gerarCsvArtefatos(projeto: Projeto): string {
  return paraCsv(
    ['Artefato', 'Categoria', 'Classificação', 'Elementos relacionados', 'Versão', 'Status'],
    projeto.artefatos.map((a) => [
      a.nome,
      a.categoria,
      a.classificacao,
      a.elementosVinculados
        .map((elId) => projeto.elementos.find((e) => e.id === elId))
        .filter(Boolean)
        .map((e) => (e!.tipo === 'atividade' ? e!.nome : ''))
        .join(', '),
      a.versao ?? '',
      a.status,
    ]),
  )
}

/** Relatório de pendências em aberto (parte da exportação da seção 21). */
export function gerarCsvPendencias(projeto: Projeto): string {
  return paraCsv(
    ['Pergunta', 'Elemento relacionado', 'Status', 'Atribuído para', 'Resposta'],
    projeto.perguntas.map((p) => [p.pergunta, p.elementoNome ?? '', p.status, p.atribuidoPara ?? '', p.resposta ?? '']),
  )
}

const LARGURA_SVG: Record<string, number> = { evento: 44, atividade: 160, gateway: 56 }

/** Gera um SVG estático e autocontido do diagrama atual, para exportação como imagem. */
export function gerarSvgDiagrama(projeto: Projeto): string {
  const ALTURA_RAIA = 160
  const TOPO = 46
  const raiasNomes = projeto.participantesProcesso.length > 0 ? projeto.participantesProcesso.map((p) => p.nome) : ['Processo']
  const largura = Math.max(1100, ...projeto.elementos.map((e) => e.x + 220), 400)
  const altura = TOPO + raiasNomes.length * ALTURA_RAIA + 20

  const raiasXml = raiasNomes
    .map(
      (nome, i) => `
    <rect x="0" y="${TOPO + i * ALTURA_RAIA}" width="${largura}" height="${ALTURA_RAIA}" fill="${i % 2 === 0 ? '#FFFFFF' : '#FAF9F7'}" stroke="#E4E3DF" />
    <rect x="0" y="${TOPO + i * ALTURA_RAIA}" width="170" height="${ALTURA_RAIA}" fill="#F1F1EE" stroke="#E4E3DF" />
    <text x="16" y="${TOPO + i * ALTURA_RAIA + ALTURA_RAIA / 2}" font-size="12.5" font-weight="600" fill="#10131A" dominant-baseline="middle" font-family="Inter, sans-serif">${escaparXml(nome)}</text>`,
    )
    .join('\n')

  const fluxosXml = projeto.fluxosSequencia
    .map((f) => {
      const o = projeto.elementos.find((e) => e.id === f.origemId)
      const d = projeto.elementos.find((e) => e.id === f.destinoId)
      if (!o || !d) return ''
      const x1 = o.x + LARGURA_SVG[o.tipo] / 2
      const x2 = d.x - LARGURA_SVG[d.tipo] / 2
      return `<line x1="${x1}" y1="${o.y}" x2="${x2}" y2="${d.y}" stroke="#4B5165" stroke-width="1.5" marker-end="url(#seta)" />`
    })
    .join('\n')

  const elementosXml = projeto.elementos
    .map((e) => {
      if (e.tipo === 'evento') {
        return `<g transform="translate(${e.x},${e.y})">
          <circle r="22" fill="#FFFFFF" stroke="#10131A" stroke-width="${e.tipoEvento === 'fim' ? 3.5 : 1.5}" />
          <text text-anchor="middle" y="34" font-size="11" fill="#10131A" font-family="Inter, sans-serif">${escaparXml(e.nome)}</text>
        </g>`
      }
      if (e.tipo === 'gateway') {
        return `<g transform="translate(${e.x},${e.y})">
          <rect x="-28" y="-28" width="56" height="56" fill="#FFFFFF" stroke="#10131A" stroke-width="1.5" transform="rotate(45)" />
          <text text-anchor="middle" dominant-baseline="middle" font-size="20" font-weight="600" fill="#10131A">${e.tipoGateway === 'paralelo' ? '+' : '✕'}</text>
          <text text-anchor="middle" y="42" font-size="11" fill="#10131A" font-family="Inter, sans-serif">${escaparXml(e.pergunta.slice(0, 30))}</text>
        </g>`
      }
      return `<g transform="translate(${e.x},${e.y})">
        <rect x="-80" y="-37" width="160" height="74" rx="10" fill="#FFFFFF" stroke="#10131A" stroke-width="1.5" />
        <text text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="500" fill="#10131A" font-family="Inter, sans-serif">${escaparXml(e.nome.slice(0, 26))}</text>
      </g>`
    })
    .join('\n')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">
  <defs>
    <marker id="seta" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="#4B5165" />
    </marker>
  </defs>
  <rect x="0" y="0" width="${largura}" height="${altura}" fill="#FAF9F7" />
  ${raiasXml}
  <rect x="0" y="0" width="${largura}" height="${TOPO}" fill="#10131A" />
  <text x="16" y="${TOPO / 2}" font-size="13" font-weight="600" fill="#FAF9F7" dominant-baseline="middle" font-family="Inter, sans-serif">${escaparXml(
    projeto.pools[0]?.nome ?? projeto.nomeProcesso,
  )}</text>
  ${fluxosXml}
  ${elementosXml}
</svg>`
}
