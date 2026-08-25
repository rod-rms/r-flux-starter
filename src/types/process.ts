// Modelo de dados estruturado do R-FLUX.
// A extração da IA e a renderização BPMN consomem e produzem esta mesma
// estrutura, conforme a separação de camadas descrita na especificação
// (seção 25: "AI extraction" separada de "BPMN rendering").

export type NivelConfianca = 'alta' | 'media' | 'baixa'

export type StatusValidacaoElemento =
  | 'gerado_pela_ia'
  | 'em_revisao'
  | 'duvida_pendente'
  | 'ajustado_pelo_analista'
  | 'enviado_para_validacao'
  | 'validado_pela_area'
  | 'ajuste_solicitado'
  | 'aprovado'
  | 'rejeitado'
  | 'nao_aplicavel'

export interface FonteReferencia {
  id: string
  tipo: 'transcricao' | 'documento'
  nomeFonte: string
  participante?: string
  trecho: string
  timestamp?: string
  pagina?: number
}

export interface Comentario {
  id: string
  autor: string
  texto: string
  data: string
}

export interface Pool {
  id: string
  nome: string
}

export type TipoParticipante = 'area' | 'papel' | 'sistema' | 'externo'

export interface Participante {
  id: string
  nome: string
  tipo: TipoParticipante
  poolId: string
  confirmado: boolean
}

interface ElementoBase {
  id: string
  poolId: string
  laneId: string
  x: number
  y: number
  confianca: NivelConfianca
  status: StatusValidacaoElemento
  fontes: FonteReferencia[]
  comentarios: Comentario[]
}

export type TipoAtividade =
  | 'tarefa_usuario'
  | 'tarefa_manual'
  | 'tarefa_servico'
  | 'tarefa_generica'

export interface Atividade extends ElementoBase {
  tipo: 'atividade'
  nome: string
  descricao?: string
  tipoAtividade: TipoAtividade
  responsavelPapel?: string
  responsavelArea?: string
  sistemaUtilizado?: string
  entrada?: string
  saida?: string
  regraNegocio?: string
  frequencia?: string
  prazo?: string
  tempoEstimado?: string
  excecao?: string
  risco?: string
  controle?: string
  indicador?: string
  artefatosVinculados: string[]
}

export type TipoGateway = 'exclusivo' | 'paralelo'

export interface Gateway extends ElementoBase {
  tipo: 'gateway'
  pergunta: string
  tipoGateway: TipoGateway
  responsavelDecisao?: string
  regraAplicada?: string
  excecao?: string
}

export type TipoEvento = 'inicio' | 'fim' | 'intermediario_mensagem' | 'intermediario_timer'

export interface EventoProcesso extends ElementoBase {
  tipo: 'evento'
  nome: string
  tipoEvento: TipoEvento
  gatilho?: string
  condicao?: string
  mensagem?: string
  prazo?: string
  resultadoEsperado?: string
}

export type ElementoProcesso = Atividade | Gateway | EventoProcesso

export interface FluxoSequencia {
  id: string
  origemId: string
  destinoId: string
  rotulo?: string
}

export interface FluxoMensagem {
  id: string
  origemId: string
  destinoId: string
  rotulo?: string
}

export type CategoriaArtefato =
  | 'procedimento'
  | 'instrucao_trabalho'
  | 'politica'
  | 'formulario'
  | 'checklist'
  | 'modelo_email'
  | 'planilha'
  | 'relatorio'
  | 'evidencia'
  | 'print_sistema'
  | 'video'
  | 'link'
  | 'dashboard'
  | 'indicador'
  | 'legislacao'
  | 'contrato'
  | 'manual'
  | 'documento_entrada'
  | 'documento_saida'
  | 'arquivo_apoio'

export interface Artefato {
  id: string
  nome: string
  descricao?: string
  categoria: CategoriaArtefato
  classificacao: 'entrada' | 'saida' | 'evidencia' | 'referencia'
  origemUrlOuArquivo?: string
  versao?: string
  responsavel?: string
  dataCriacao: string
  dataAtualizacao: string
  status: 'ativo' | 'desatualizado' | 'obrigatorio_pendente'
  elementosVinculados: string[]
}

export type StatusPergunta =
  | 'aberta'
  | 'atribuida'
  | 'respondida'
  | 'aplicada_ao_fluxo'
  | 'nao_aplicavel'
  | 'pendente_de_validacao'

export interface PerguntaIA {
  id: string
  elementoId?: string
  elementoNome?: string
  pergunta: string
  fonteTrecho?: string
  atribuidoPara?: string
  status: StatusPergunta
  resposta?: string
  respondidoPor?: string
  respondidoEm?: string
  sugestaoAplicacao?: string
}

export interface AvisoValidacaoBPMN {
  id: string
  tipo: 'erro' | 'alerta' | 'sugestao' | 'informacao'
  titulo: string
  descricao: string
  elementoId?: string
}

export interface VersaoProcesso {
  id: string
  numero: number
  data: string
  autor: string
  resumoMudanca: string
  status: string
  oficial: boolean
  resumoQuantitativo: {
    atividades: number
    decisoes: number
    artefatos: number
    perguntasAbertas: number
  }
}

export interface EventoValidacao {
  id: string
  data: string
  autor: string
  acao: 'comentario' | 'validacao' | 'ajuste_solicitado' | 'aprovacao' | 'rejeicao'
  elementoId?: string
  texto?: string
}

export interface SegmentoTranscricao {
  id: string
  falante: string
  inicio: string
  texto: string
  confiancaBaixa?: boolean
}

export interface Transcricao {
  id: string
  nomeReuniao: string
  data: string
  participantes: string[]
  texto: string
  segmentos?: SegmentoTranscricao[]
}

export interface DocumentoApoio {
  id: string
  nome: string
  tipo: string
  descricao?: string
}

export type StatusProjeto =
  | 'nao_iniciado'
  | 'coleta_de_informacoes'
  | 'em_transcricao'
  | 'em_analise_pela_ia'
  | 'fluxo_preliminar_gerado'
  | 'em_revisao'
  | 'aguardando_esclarecimentos'
  | 'em_validacao'
  | 'ajustes_solicitados'
  | 'aprovado'
  | 'publicado'
  | 'arquivado'

export interface RelatorioQualidade {
  completudeEstimada: number
  confiancaGeral: NivelConfianca
  totalAtividades: number
  totalDecisoes: number
  totalParticipantes: number
  totalSistemas: number
  totalExcecoes: number
  responsabilidadesNaoResolvidas: number
  sistemasNaoResolvidos: number
  fontesContraditorias: number
  possiveisDuplicatas: string[]
  elementosDesconectados: string[]
}

export type TipoOportunidade =
  | 'automacao_possivel'
  | 'atividade_duplicada'
  | 'aprovacao_excessiva'
  | 'handoff_excessivo'
  | 'retrabalho_manual'
  | 'falta_de_controle'
  | 'falta_de_responsabilidade'
  | 'gargalo'
  | 'planilha_paralela'
  | 'redigitacao'

export const rotuloTipoOportunidade: Record<TipoOportunidade, string> = {
  automacao_possivel: 'Possível automação',
  atividade_duplicada: 'Atividade duplicada',
  aprovacao_excessiva: 'Aprovação excessiva',
  handoff_excessivo: 'Handoff excessivo',
  retrabalho_manual: 'Retrabalho manual',
  falta_de_controle: 'Falta de controle',
  falta_de_responsabilidade: 'Falta de responsabilidade',
  gargalo: 'Gargalo',
  planilha_paralela: 'Planilha ou controle paralelo',
  redigitacao: 'Redigitação de dados',
}

export interface OportunidadeMelhoria {
  id: string
  tipo: TipoOportunidade
  titulo: string
  descricao: string
  elementoRelacionadoId?: string
  fonteTrecho?: string
}

export interface ContextoProcesso {
  nomeProvavel: string
  objetivo: string
  gatilho: string
  resultadoEsperado: string
  confianca: NivelConfianca
}

export interface Projeto {
  id: string
  nome: string
  organizacao: string
  areaMapeada: string
  nomeProcesso: string
  macroprocesso?: string
  donoDoProcesso: string
  analistaResponsavel: string
  participantesReuniao: string[]
  objetivoMapeamento: string
  escopo: string
  premissas?: string
  dataInicio: string
  previsaoConclusao?: string
  status: StatusProjeto
  progresso: number

  transcricoes: Transcricao[]
  documentos: DocumentoApoio[]

  pools: Pool[]
  participantesProcesso: Participante[]
  elementos: ElementoProcesso[]
  fluxosSequencia: FluxoSequencia[]
  fluxosMensagem: FluxoMensagem[]
  artefatos: Artefato[]
  perguntas: PerguntaIA[]
  avisos: AvisoValidacaoBPMN[]
  versoes: VersaoProcesso[]
  historicoValidacao: EventoValidacao[]

  relatorioQualidade?: RelatorioQualidade
  contextoProcesso?: ContextoProcesso
  oportunidadesMelhoria: OportunidadeMelhoria[]

  criadoEm: string
  atualizadoEm: string
}

export const rotuloStatusProjeto: Record<StatusProjeto, string> = {
  nao_iniciado: 'Não iniciado',
  coleta_de_informacoes: 'Coleta de informações',
  em_transcricao: 'Em transcrição',
  em_analise_pela_ia: 'Em análise pela IA',
  fluxo_preliminar_gerado: 'Fluxo preliminar gerado',
  em_revisao: 'Em revisão',
  aguardando_esclarecimentos: 'Aguardando esclarecimentos',
  em_validacao: 'Em validação',
  ajustes_solicitados: 'Ajustes solicitados',
  aprovado: 'Aprovado',
  publicado: 'Publicado',
  arquivado: 'Arquivado',
}

export const rotuloStatusElemento: Record<StatusValidacaoElemento, string> = {
  gerado_pela_ia: 'Gerado pela IA',
  em_revisao: 'Em revisão',
  duvida_pendente: 'Dúvida pendente',
  ajustado_pelo_analista: 'Ajustado pelo analista',
  enviado_para_validacao: 'Enviado para validação',
  validado_pela_area: 'Validado pela área',
  ajuste_solicitado: 'Ajuste solicitado',
  aprovado: 'Aprovado',
  rejeitado: 'Rejeitado',
  nao_aplicavel: 'Não aplicável',
}

export const rotuloStatusPergunta: Record<StatusPergunta, string> = {
  aberta: 'Aberta',
  atribuida: 'Atribuída',
  respondida: 'Respondida',
  aplicada_ao_fluxo: 'Aplicada ao fluxo',
  nao_aplicavel: 'Não aplicável',
  pendente_de_validacao: 'Pendente de validação',
}

export const rotuloCategoriaArtefato: Record<CategoriaArtefato, string> = {
  procedimento: 'Procedimento',
  instrucao_trabalho: 'Instrução de trabalho',
  politica: 'Política',
  formulario: 'Formulário',
  checklist: 'Checklist',
  modelo_email: 'Modelo de e-mail',
  planilha: 'Planilha',
  relatorio: 'Relatório',
  evidencia: 'Evidência',
  print_sistema: 'Print de sistema',
  video: 'Vídeo',
  link: 'Link',
  dashboard: 'Dashboard',
  indicador: 'Indicador',
  legislacao: 'Legislação',
  contrato: 'Contrato',
  manual: 'Manual',
  documento_entrada: 'Documento de entrada',
  documento_saida: 'Documento de saída',
  arquivo_apoio: 'Arquivo de apoio',
}
