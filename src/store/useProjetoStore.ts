import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuid } from 'uuid'
import type {
  Artefato,
  AvisoValidacaoBPMN,
  Comentario,
  DocumentoApoio,
  ElementoProcesso,
  EventoValidacao,
  FluxoSequencia,
  OportunidadeMelhoria,
  Participante,
  Pool,
  Projeto,
  StatusPergunta,
  StatusProjeto,
  StatusValidacaoElemento,
  Transcricao,
  VersaoProcesso,
} from '../types/process'
import type { ResultadoAnaliseIA } from '../services/motorIA'

const agora = () => new Date().toISOString()

function novoProjetoBase(dados: {
  nome: string
  organizacao: string
  areaMapeada: string
  nomeProcesso: string
  donoDoProcesso: string
  analistaResponsavel: string
  objetivoMapeamento: string
  escopo: string
  participantesReuniao: string[]
  macroprocesso?: string
  premissas?: string
}): Projeto {
  return {
    id: uuid(),
    ...dados,
    dataInicio: agora().slice(0, 10),
    status: 'nao_iniciado',
    progresso: 5,
    transcricoes: [],
    documentos: [],
    pools: [],
    participantesProcesso: [],
    elementos: [],
    fluxosSequencia: [],
    fluxosMensagem: [],
    artefatos: [],
    perguntas: [],
    avisos: [],
    versoes: [],
    historicoValidacao: [],
    oportunidadesMelhoria: [],
    criadoEm: agora(),
    atualizadoEm: agora(),
  }
}

interface EstadoStore {
  projetos: Projeto[]
  usuarioAtual: { nome: string; papel: string }
  autenticado: boolean

  definirUsuario: (nome: string, papel: string) => void
  entrar: (nome: string, papel: string) => void
  sair: () => void

  criarProjeto: (dados: Parameters<typeof novoProjetoBase>[0]) => string
  obterProjeto: (id: string) => Projeto | undefined
  atualizarProjeto: (id: string, patch: Partial<Projeto>) => void
  removerProjeto: (id: string) => void

  adicionarTranscricao: (id: string, t: Omit<Transcricao, 'id'>) => string
  atualizarTranscricao: (id: string, transcricaoId: string, patch: Partial<Transcricao>) => void
  adicionarDocumento: (id: string, doc: Omit<DocumentoApoio, 'id'>) => void
  removerDocumento: (id: string, docId: string) => void

  aplicarResultadoIA: (id: string, resultado: ResultadoAnaliseIA) => void

  atualizarElemento: (id: string, elementoId: string, patch: Partial<ElementoProcesso>) => void
  moverElemento: (id: string, elementoId: string, x: number, y: number) => void
  removerElemento: (id: string, elementoId: string) => void
  adicionarElemento: (id: string, elemento: ElementoProcesso) => void
  definirStatusElemento: (id: string, elementoId: string, status: StatusValidacaoElemento) => void
  adicionarComentarioElemento: (id: string, elementoId: string, texto: string) => void

  adicionarFluxo: (id: string, origemId: string, destinoId: string, rotulo?: string) => void
  removerFluxo: (id: string, fluxoId: string) => void
  atualizarFluxo: (id: string, fluxoId: string, patch: Partial<FluxoSequencia>) => void

  adicionarPool: (id: string, nome: string) => string
  adicionarParticipante: (id: string, p: Omit<Participante, 'id'>) => string
  atualizarParticipante: (id: string, participanteId: string, patch: Partial<Participante>) => void
  renomearParticipante: (id: string, participanteId: string, novoNome: string) => void

  responderPergunta: (id: string, perguntaId: string, resposta: string, respondidoPor: string) => void
  atualizarStatusPergunta: (id: string, perguntaId: string, status: StatusPergunta) => void
  atribuirPergunta: (id: string, perguntaId: string, pessoa: string) => void

  adicionarArtefato: (id: string, artefato: Omit<Artefato, 'id' | 'elementosVinculados'>) => string
  vincularArtefato: (id: string, artefatoId: string, elementoId: string) => void
  desvincularArtefato: (id: string, artefatoId: string, elementoId: string) => void
  removerArtefato: (id: string, artefatoId: string) => void
  atualizarArtefato: (id: string, artefatoId: string, patch: Partial<Artefato>) => void

  registrarEventoValidacao: (id: string, evento: Omit<EventoValidacao, 'id' | 'data'>) => void
  enviarParaValidacao: (id: string) => void
  aprovarProcesso: (id: string, aprovador: string, comentario?: string) => void
  solicitarAjuste: (id: string, aprovador: string, comentario: string) => void
  rejeitarProcesso: (id: string, aprovador: string, motivo: string) => void

  criarVersao: (id: string, resumo: string, autor: string, oficial?: boolean) => void

  adicionarAviso: (id: string, aviso: Omit<AvisoValidacaoBPMN, 'id'>) => void
  removerAviso: (id: string, avisoId: string) => void

  adicionarOportunidade: (id: string, o: Omit<OportunidadeMelhoria, 'id'>) => void
}

function tocarProjeto(p: Projeto): Projeto {
  return { ...p, atualizadoEm: agora() }
}

export const useProjetoStore = create<EstadoStore>()(
  persist(
    (set, get) => ({
      projetos: [],
      usuarioAtual: { nome: 'Analista convidado', papel: 'Analista de Processos' },
      autenticado: false,

      definirUsuario: (nome, papel) => set({ usuarioAtual: { nome, papel } }),
      entrar: (nome, papel) => set({ usuarioAtual: { nome, papel }, autenticado: true }),
      sair: () => set({ autenticado: false }),

      criarProjeto: (dados) => {
        const projeto = novoProjetoBase(dados)
        set((s) => ({ projetos: [...s.projetos, projeto] }))
        return projeto.id
      },

      obterProjeto: (id) => get().projetos.find((p) => p.id === id),

      atualizarProjeto: (id, patch) =>
        set((s) => ({
          projetos: s.projetos.map((p) => (p.id === id ? tocarProjeto({ ...p, ...patch }) : p)),
        })),

      removerProjeto: (id) => set((s) => ({ projetos: s.projetos.filter((p) => p.id !== id) })),

      adicionarTranscricao: (id, t) => {
        const novaId = uuid()
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  transcricoes: [...p.transcricoes, { ...t, id: novaId }],
                  status: p.status === 'nao_iniciado' ? 'coleta_de_informacoes' : p.status,
                })
              : p,
          ),
        }))
        return novaId
      },

      atualizarTranscricao: (id, transcricaoId, patch) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  transcricoes: p.transcricoes.map((t) => (t.id === transcricaoId ? { ...t, ...patch } : t)),
                })
              : p,
          ),
        })),

      adicionarDocumento: (id, doc) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id ? tocarProjeto({ ...p, documentos: [...p.documentos, { ...doc, id: uuid() }] }) : p,
          ),
        })),

      removerDocumento: (id, docId) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id ? tocarProjeto({ ...p, documentos: p.documentos.filter((d) => d.id !== docId) }) : p,
          ),
        })),

      aplicarResultadoIA: (id, r) =>
        set((s) => ({
          projetos: s.projetos.map((p) => {
            if (p.id !== id) return p
            const poolsMescladas: Pool[] = p.pools.length > 0 ? p.pools : r.pools
            return tocarProjeto({
              ...p,
              pools: poolsMescladas,
              participantesProcesso: r.participantes,
              elementos: r.elementos,
              fluxosSequencia: r.fluxosSequencia,
              fluxosMensagem: p.fluxosMensagem,
              artefatos: r.artefatos,
              perguntas: r.perguntas,
              avisos: r.avisos,
              oportunidadesMelhoria: r.oportunidadesMelhoria,
              relatorioQualidade: r.relatorioQualidade,
              contextoProcesso: r.contextoProcesso,
              status: 'fluxo_preliminar_gerado',
              progresso: 55,
            })
          }),
        })),

      atualizarElemento: (id, elementoId, patch) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  elementos: p.elementos.map((e) => (e.id === elementoId ? ({ ...e, ...patch } as ElementoProcesso) : e)),
                })
              : p,
          ),
        })),

      moverElemento: (id, elementoId, x, y) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({ ...p, elementos: p.elementos.map((e) => (e.id === elementoId ? { ...e, x, y } : e)) })
              : p,
          ),
        })),

      removerElemento: (id, elementoId) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  elementos: p.elementos.filter((e) => e.id !== elementoId),
                  fluxosSequencia: p.fluxosSequencia.filter((f) => f.origemId !== elementoId && f.destinoId !== elementoId),
                })
              : p,
          ),
        })),

      adicionarElemento: (id, elemento) =>
        set((s) => ({
          projetos: s.projetos.map((p) => (p.id === id ? tocarProjeto({ ...p, elementos: [...p.elementos, elemento] }) : p)),
        })),

      definirStatusElemento: (id, elementoId, status) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({ ...p, elementos: p.elementos.map((e) => (e.id === elementoId ? { ...e, status } : e)) })
              : p,
          ),
        })),

      adicionarComentarioElemento: (id, elementoId, texto) =>
        set((s) => ({
          projetos: s.projetos.map((p) => {
            if (p.id !== id) return p
            const comentario: Comentario = { id: uuid(), autor: get().usuarioAtual.nome, texto, data: agora() }
            return tocarProjeto({
              ...p,
              elementos: p.elementos.map((e) =>
                e.id === elementoId ? { ...e, comentarios: [...e.comentarios, comentario] } : e,
              ),
            })
          }),
        })),

      adicionarFluxo: (id, origemId, destinoId, rotulo) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  fluxosSequencia: [...p.fluxosSequencia, { id: uuid(), origemId, destinoId, rotulo }],
                })
              : p,
          ),
        })),

      removerFluxo: (id, fluxoId) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id ? tocarProjeto({ ...p, fluxosSequencia: p.fluxosSequencia.filter((f) => f.id !== fluxoId) }) : p,
          ),
        })),

      atualizarFluxo: (id, fluxoId, patch) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  fluxosSequencia: p.fluxosSequencia.map((f) => (f.id === fluxoId ? { ...f, ...patch } : f)),
                })
              : p,
          ),
        })),

      adicionarPool: (id, nome) => {
        const poolId = uuid()
        set((s) => ({
          projetos: s.projetos.map((p) => (p.id === id ? tocarProjeto({ ...p, pools: [...p.pools, { id: poolId, nome }] }) : p)),
        }))
        return poolId
      },

      adicionarParticipante: (id, part) => {
        const partId = uuid()
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({ ...p, participantesProcesso: [...p.participantesProcesso, { ...part, id: partId }] })
              : p,
          ),
        }))
        return partId
      },

      atualizarParticipante: (id, participanteId, patch) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  participantesProcesso: p.participantesProcesso.map((pt) => (pt.id === participanteId ? { ...pt, ...patch } : pt)),
                })
              : p,
          ),
        })),

      renomearParticipante: (id, participanteId, novoNome) =>
        set((s) => ({
          projetos: s.projetos.map((p) => {
            if (p.id !== id) return p
            const alvo = p.participantesProcesso.find((pt) => pt.id === participanteId)
            if (!alvo || alvo.nome === novoNome) return p
            const nomeAntigo = alvo.nome
            return tocarProjeto({
              ...p,
              participantesProcesso: p.participantesProcesso.map((pt) => (pt.id === participanteId ? { ...pt, nome: novoNome } : pt)),
              // O laneId hoje é o nome de exibição do participante — ao renomear,
              // propagamos para todos os elementos já gerados, para a raia não
              // "quebrar" no editor BPMN.
              elementos: p.elementos.map((e) =>
                e.laneId === nomeAntigo
                  ? {
                      ...e,
                      laneId: novoNome,
                      ...(e.tipo === 'atividade' && e.responsavelPapel === nomeAntigo ? { responsavelPapel: novoNome } : {}),
                    }
                  : e,
              ),
            })
          }),
        })),

      responderPergunta: (id, perguntaId, resposta, respondidoPor) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  perguntas: p.perguntas.map((q) =>
                    q.id === perguntaId
                      ? { ...q, resposta, respondidoPor, respondidoEm: agora(), status: 'respondida' as StatusPergunta }
                      : q,
                  ),
                })
              : p,
          ),
        })),

      atualizarStatusPergunta: (id, perguntaId, status) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id ? tocarProjeto({ ...p, perguntas: p.perguntas.map((q) => (q.id === perguntaId ? { ...q, status } : q)) }) : p,
          ),
        })),

      atribuirPergunta: (id, perguntaId, pessoa) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({
                  ...p,
                  perguntas: p.perguntas.map((q) =>
                    q.id === perguntaId ? { ...q, atribuidoPara: pessoa, status: 'atribuida' as StatusPergunta } : q,
                  ),
                })
              : p,
          ),
        })),

      adicionarArtefato: (id, artefato) => {
        const artId = uuid()
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id ? tocarProjeto({ ...p, artefatos: [...p.artefatos, { ...artefato, id: artId, elementosVinculados: [] }] }) : p,
          ),
        }))
        return artId
      },

      vincularArtefato: (id, artefatoId, elementoId) =>
        set((s) => ({
          projetos: s.projetos.map((p) => {
            if (p.id !== id) return p
            return tocarProjeto({
              ...p,
              artefatos: p.artefatos.map((a) =>
                a.id === artefatoId && !a.elementosVinculados.includes(elementoId)
                  ? { ...a, elementosVinculados: [...a.elementosVinculados, elementoId] }
                  : a,
              ),
              elementos: p.elementos.map((e) =>
                e.id === elementoId && e.tipo === 'atividade' && !e.artefatosVinculados.includes(artefatoId)
                  ? { ...e, artefatosVinculados: [...e.artefatosVinculados, artefatoId] }
                  : e,
              ),
            })
          }),
        })),

      desvincularArtefato: (id, artefatoId, elementoId) =>
        set((s) => ({
          projetos: s.projetos.map((p) => {
            if (p.id !== id) return p
            return tocarProjeto({
              ...p,
              artefatos: p.artefatos.map((a) =>
                a.id === artefatoId ? { ...a, elementosVinculados: a.elementosVinculados.filter((e) => e !== elementoId) } : a,
              ),
              elementos: p.elementos.map((e) =>
                e.id === elementoId && e.tipo === 'atividade'
                  ? { ...e, artefatosVinculados: e.artefatosVinculados.filter((x) => x !== artefatoId) }
                  : e,
              ),
            })
          }),
        })),

      removerArtefato: (id, artefatoId) =>
        set((s) => ({
          projetos: s.projetos.map((p) => (p.id === id ? tocarProjeto({ ...p, artefatos: p.artefatos.filter((a) => a.id !== artefatoId) }) : p)),
        })),

      atualizarArtefato: (id, artefatoId, patch) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({ ...p, artefatos: p.artefatos.map((a) => (a.id === artefatoId ? { ...a, ...patch } : a)) })
              : p,
          ),
        })),

      registrarEventoValidacao: (id, evento) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id
              ? tocarProjeto({ ...p, historicoValidacao: [...p.historicoValidacao, { ...evento, id: uuid(), data: agora() }] })
              : p,
          ),
        })),

      enviarParaValidacao: (id) => {
        get().atualizarProjeto(id, { status: 'em_validacao' as StatusProjeto, progresso: 75 })
        get().registrarEventoValidacao(id, { autor: get().usuarioAtual.nome, acao: 'comentario', texto: 'Processo enviado para validação da área.' })
      },

      aprovarProcesso: (id, aprovador, comentario) => {
        get().atualizarProjeto(id, { status: 'aprovado' as StatusProjeto, progresso: 100 })
        get().registrarEventoValidacao(id, { autor: aprovador, acao: 'aprovacao', texto: comentario })
      },

      solicitarAjuste: (id, aprovador, comentario) => {
        get().atualizarProjeto(id, { status: 'ajustes_solicitados' as StatusProjeto })
        get().registrarEventoValidacao(id, { autor: aprovador, acao: 'ajuste_solicitado', texto: comentario })
      },

      rejeitarProcesso: (id, aprovador, motivo) => {
        get().atualizarProjeto(id, { status: 'ajustes_solicitados' as StatusProjeto })
        get().registrarEventoValidacao(id, { autor: aprovador, acao: 'rejeicao', texto: motivo })
      },

      criarVersao: (id, resumo, autor, oficial = false) =>
        set((s) => ({
          projetos: s.projetos.map((p) => {
            if (p.id !== id) return p
            const versao: VersaoProcesso = {
              id: uuid(),
              numero: p.versoes.length + 1,
              data: agora(),
              autor,
              resumoMudanca: resumo,
              status: p.status,
              oficial,
              resumoQuantitativo: {
                atividades: p.elementos.filter((e) => e.tipo === 'atividade').length,
                decisoes: p.elementos.filter((e) => e.tipo === 'gateway').length,
                artefatos: p.artefatos.length,
                perguntasAbertas: p.perguntas.filter((q) => q.status === 'aberta').length,
              },
            }
            return tocarProjeto({ ...p, versoes: [...p.versoes, versao] })
          }),
        })),

      adicionarAviso: (id, aviso) =>
        set((s) => ({
          projetos: s.projetos.map((p) => (p.id === id ? tocarProjeto({ ...p, avisos: [...p.avisos, { ...aviso, id: uuid() }] }) : p)),
        })),

      removerAviso: (id, avisoId) =>
        set((s) => ({
          projetos: s.projetos.map((p) => (p.id === id ? tocarProjeto({ ...p, avisos: p.avisos.filter((a) => a.id !== avisoId) }) : p)),
        })),

      adicionarOportunidade: (id, o) =>
        set((s) => ({
          projetos: s.projetos.map((p) =>
            p.id === id ? tocarProjeto({ ...p, oportunidadesMelhoria: [...p.oportunidadesMelhoria, { ...o, id: uuid() }] }) : p,
          ),
        })),
    }),
    { name: 'r-flux-store' },
  ),
)

// Tipo auxiliar reexportado para telas que só precisam do resumo de status
export type { StatusProjeto }
