// Validação básica de BPMN (seção 18 da especificação).
// Roda sob demanda sobre o estado atual do processo — não é persistida,
// porque precisa refletir o resultado de cada edição no canvas em tempo real.

import type { AvisoValidacaoBPMN, Projeto } from '../types/process'

let contador = 0
function idAviso(): string {
  contador += 1
  return `validacao-${contador}`
}

export function validarProcesso(projeto: Projeto): AvisoValidacaoBPMN[] {
  const avisos: AvisoValidacaoBPMN[] = []
  const elementos = projeto.elementos
  const fluxos = projeto.fluxosSequencia

  const entradas = new Map<string, number>()
  const saidas = new Map<string, number>()
  for (const f of fluxos) {
    saidas.set(f.origemId, (saidas.get(f.origemId) ?? 0) + 1)
    entradas.set(f.destinoId, (entradas.get(f.destinoId) ?? 0) + 1)
  }

  const idsValidos = new Set(elementos.map((e) => e.id))

  // Fluxos quebrados (referenciam elemento removido)
  for (const f of fluxos) {
    if (!idsValidos.has(f.origemId) || !idsValidos.has(f.destinoId)) {
      avisos.push({
        id: idAviso(),
        tipo: 'erro',
        titulo: 'Fluxo de sequência quebrado',
        descricao: 'Existe uma conexão referenciando um elemento que não existe mais no diagrama. Remova ou reconecte este fluxo.',
      })
    }
  }

  const eventosInicio = elementos.filter((e) => e.tipo === 'evento' && e.tipoEvento === 'inicio')
  const eventosFim = elementos.filter((e) => e.tipo === 'evento' && e.tipoEvento === 'fim')

  if (eventosInicio.length === 0) {
    avisos.push({
      id: idAviso(),
      tipo: 'erro',
      titulo: 'Nenhum evento inicial',
      descricao: 'Todo processo precisa de pelo menos um evento inicial. Adicione um evento de início ao diagrama.',
    })
  }
  if (eventosFim.length === 0) {
    avisos.push({
      id: idAviso(),
      tipo: 'erro',
      titulo: 'Nenhum evento final',
      descricao: 'Todo processo precisa de pelo menos um evento final alcançável. Adicione um evento de fim ao diagrama.',
    })
  }

  for (const e of elementos) {
    const temEntrada = (entradas.get(e.id) ?? 0) > 0
    const temSaida = (saidas.get(e.id) ?? 0) > 0

    if (e.tipo === 'evento' && e.tipoEvento === 'inicio') {
      if (temSaida === false) {
        avisos.push({
          id: idAviso(),
          tipo: 'erro',
          titulo: `Evento inicial sem saída: "${e.nome}"`,
          descricao: 'Este evento inicial não está conectado a nenhuma atividade seguinte.',
          elementoId: e.id,
        })
      }
      continue
    }
    if (e.tipo === 'evento' && e.tipoEvento === 'fim') {
      if (!temEntrada) {
        avisos.push({
          id: idAviso(),
          tipo: 'erro',
          titulo: `Evento final inalcançável: "${e.nome}"`,
          descricao: 'Este evento final não recebe nenhum fluxo de entrada — ele nunca será alcançado.',
          elementoId: e.id,
        })
      }
      continue
    }

    if (!temEntrada) {
      avisos.push({
        id: idAviso(),
        tipo: 'erro',
        titulo: `Elemento sem entrada: "${rotuloElemento(e)}"`,
        descricao: 'Este elemento não recebe nenhum fluxo de sequência. Verifique se ele está desconectado do restante do processo.',
        elementoId: e.id,
      })
    }
    if (!temSaida) {
      avisos.push({
        id: idAviso(),
        tipo: 'erro',
        titulo: `Elemento sem saída: "${rotuloElemento(e)}"`,
        descricao: 'Este elemento não leva a nenhum outro. Conecte-o a um próximo passo ou a um evento final.',
        elementoId: e.id,
      })
    }

    if (e.tipo === 'gateway') {
      const totalSaidas = saidas.get(e.id) ?? 0
      if (totalSaidas < 2 && e.tipoGateway === 'exclusivo') {
        avisos.push({
          id: idAviso(),
          tipo: 'alerta',
          titulo: `Gateway com apenas uma saída: "${e.pergunta}"`,
          descricao: 'Um gateway exclusivo deveria ter pelo menos duas condições de saída (ex.: "Sim" e "Não"). Confirme se falta desenhar um caminho.',
          elementoId: e.id,
        })
      }
      const semRotulos = fluxos.filter((f) => f.origemId === e.id && !f.rotulo)
      if (totalSaidas >= 2 && semRotulos.length > 0) {
        avisos.push({
          id: idAviso(),
          tipo: 'alerta',
          titulo: `Gateway com condições sem rótulo: "${e.pergunta}"`,
          descricao: 'Existem caminhos de saída deste gateway sem uma condição definida (ex.: "Sim" / "Não"). Edite os fluxos para nomear cada condição.',
          elementoId: e.id,
        })
      }
    }

    if (e.tipo === 'atividade') {
      if (!e.responsavelPapel && !e.responsavelArea) {
        avisos.push({
          id: idAviso(),
          tipo: 'alerta',
          titulo: `Atividade sem responsável: "${e.nome}"`,
          descricao: 'Nenhum responsável foi confirmado para esta atividade.',
          elementoId: e.id,
        })
      }
    }
  }

  // Nomes de atividade duplicados
  const nomesAtividade = new Map<string, number>()
  for (const e of elementos) {
    if (e.tipo === 'atividade') {
      nomesAtividade.set(e.nome.toLowerCase(), (nomesAtividade.get(e.nome.toLowerCase()) ?? 0) + 1)
    }
  }
  for (const [nome, qtd] of nomesAtividade) {
    if (qtd > 1) {
      avisos.push({
        id: idAviso(),
        tipo: 'sugestao',
        titulo: `Possível atividade duplicada: "${nome}"`,
        descricao: `Este nome de atividade aparece ${qtd} vezes no diagrama. Confirme se são etapas distintas ou se houve duplicação.`,
      })
    }
  }

  // Raias vazias
  const lanesComElemento = new Set(elementos.map((e) => e.laneId))
  for (const part of projeto.participantesProcesso) {
    if (!lanesComElemento.has(part.nome)) {
      avisos.push({
        id: idAviso(),
        tipo: 'informacao',
        titulo: `Raia vazia: "${part.nome}"`,
        descricao: 'Este participante foi identificado, mas não tem nenhuma atividade atribuída no diagrama ainda.',
      })
    }
  }

  return avisos
}

function rotuloElemento(e: { tipo: string; nome?: string; pergunta?: string }): string {
  if (e.tipo === 'atividade' || e.tipo === 'evento') return e.nome ?? '(sem nome)'
  if (e.tipo === 'gateway') return e.pergunta ?? '(sem pergunta)'
  return '(elemento)'
}
