// Motor de análise de IA do R-FLUX — Fase 1 (MVP).
//
// Importante (transparência de metodologia, ver seção 7.1 da especificação):
// este motor NÃO chama um modelo de linguagem externo. Ele aplica heurísticas
// determinísticas de reconhecimento de padrões sobre o texto colado (verbos de
// ação, marcadores de condição, palavras-chave de sistema) para simular a
// etapa de extração. Isso é suficiente para provar o fluxo do produto, mas é
// deliberadamente limitado: sempre que a heurística não tem confiança
// suficiente para afirmar um fato, o motor cria uma pendência em vez de
// inventar a informação — este é um princípio inegociável do produto.

import { v4 as uuid } from 'uuid'
import { yCentroRaia } from './layoutBPMN'
import type {
  Atividade,
  Artefato,
  AvisoValidacaoBPMN,
  CategoriaArtefato,
  ContextoProcesso,
  ElementoProcesso,
  EventoProcesso,
  FluxoSequencia,
  Gateway,
  NivelConfianca,
  OportunidadeMelhoria,
  Participante,
  PerguntaIA,
  Pool,
  RelatorioQualidade,
  TipoAtividade,
} from '../types/process'

export interface ResultadoAnaliseIA {
  contextoProcesso: ContextoProcesso
  pools: Pool[]
  participantes: Participante[]
  elementos: ElementoProcesso[]
  fluxosSequencia: FluxoSequencia[]
  artefatos: Artefato[]
  perguntas: PerguntaIA[]
  avisos: AvisoValidacaoBPMN[]
  oportunidadesMelhoria: OportunidadeMelhoria[]
  relatorioQualidade: RelatorioQualidade
}

// ---------------------------------------------------------------------------
// Dicionários de heurística
// ---------------------------------------------------------------------------

// Verbos conjugados (1ª pessoa "eu falo" e 3ª pessoa "ele/a gente fala") mapeados
// para o infinitivo, seguindo a convenção de nomenclatura da seção 8.3.
const MAPA_VERBOS: Record<string, string> = {
  preencho: 'Preencher', preenche: 'Preencher',
  anexo: 'Anexar', anexa: 'Anexar',
  recebo: 'Receber', recebe: 'Receber',
  envio: 'Enviar', envia: 'Enviar', mando: 'Enviar', manda: 'Enviar',
  registro: 'Registrar', registra: 'Registrar',
  valido: 'Validar', valida: 'Validar',
  aprovo: 'Aprovar', aprova: 'Aprovar',
  devolvo: 'Devolver', devolve: 'Devolver',
  confiro: 'Conferir', confere: 'Conferir',
  importo: 'Importar', importa: 'Importar',
  programo: 'Programar', programa: 'Programar',
  marco: 'Marcar', marca: 'Marcar',
  encerro: 'Encerrar', encerra: 'Encerrar',
  consulto: 'Consultar', consulta: 'Consultar',
  emito: 'Emitir', emite: 'Emitir',
  encaminho: 'Encaminhar', encaminha: 'Encaminhar',
  verifico: 'Verificar', verifica: 'Verificar',
  cadastro: 'Cadastrar', cadastra: 'Cadastrar',
  gero: 'Gerar', gera: 'Gerar',
  lanço: 'Lançar', lança: 'Lançar',
  concilio: 'Conciliar', concilia: 'Conciliar',
  transfiro: 'Transferir', transfere: 'Transferir',
  solicito: 'Solicitar', solicita: 'Solicitar',
  cancelo: 'Cancelar', cancela: 'Cancelar',
  rejeito: 'Rejeitar', rejeita: 'Rejeitar',
  reenvio: 'Reenviar', reenvia: 'Reenviar',
  atualizo: 'Atualizar', atualiza: 'Atualizar',
  informo: 'Informar', informa: 'Informar',
  comunico: 'Comunicar', comunica: 'Comunicar',
  libero: 'Liberar', libera: 'Liberar',
  bloqueio: 'Bloquear', bloqueia: 'Bloquear',
  reviso: 'Revisar', revisa: 'Revisar',
  assino: 'Assinar', assina: 'Assinar',
  calculo: 'Calcular', calcula: 'Calcular',
  imprimo: 'Imprimir', imprime: 'Imprimir',
  arquiva: 'Arquivar',
  mantenho: 'Manter', mantém: 'Manter',
}

// Formas do futuro do subjuntivo / infinitivo pessoal comuns em condicionais
// ("se estiver", "se houver") mapeadas para o presente do indicativo, para que
// a pergunta do gateway soe natural em português.
const MAPA_SUBJUNTIVO: Record<string, string> = {
  estiver: 'está', estiverem: 'estão',
  houver: 'há', houverem: 'há',
  tiver: 'tem', tiverem: 'têm',
  puder: 'pode', puderem: 'podem',
  quiser: 'quer', quiserem: 'querem',
  chegar: 'chega', chegarem: 'chegam',
  faltar: 'falta', faltarem: 'faltam',
  ocorrer: 'ocorre', ocorrerem: 'ocorrem',
  precisar: 'precisa', precisarem: 'precisam',
  bater: 'bate', baterem: 'batem',
  der: 'dá', derem: 'dão',
  for: 'é',
}

// Verbos de estado usados para localizar o "sujeito" de uma condição elíptica
// (ex.: "Se estiver de acordo" não tem sujeito explícito).
const VERBOS_DE_ESTADO = ['está', 'estão', 'é', 'são', 'tem', 'têm', 'existe', 'ocorre', 'bate', 'falta', 'há']

const PALAVRAS_CHAVE_SISTEMA = [
  'Concur', 'SAP', 'TOTVS', 'Protheus', 'Salesforce', 'SharePoint', 'Outlook',
  'ERP', 'CRM', 'Excel', 'Planilha', 'planilha',
]

const MARCADORES_EXCECAO = [
  'nem sempre', 'às vezes', 'as vezes', 'sem passar', 'ilegível', 'não bater',
  'fica esquecid', 'fora do sistema', 'à parte', 'manual', 'um por um',
  'demora bem mais', 'demora mais',
]

const PALAVRAS_ARTEFATO: { chave: string; categoria: CategoriaArtefato }[] = [
  { chave: 'formulário', categoria: 'formulario' },
  { chave: 'nota fiscal', categoria: 'documento_entrada' },
  { chave: 'planilha', categoria: 'planilha' },
  { chave: 'relatório', categoria: 'relatorio' },
  { chave: 'contrato', categoria: 'contrato' },
  { chave: 'política', categoria: 'politica' },
  { chave: 'checklist', categoria: 'checklist' },
]

const PAPEIS_CONHECIDOS = [
  'colaborador', 'gestor', 'gestora', 'gerente', 'analista', 'financeiro',
  'cliente', 'fornecedor', 'aprovador', 'solicitante', 'comprador', 'rh',
]

// ---------------------------------------------------------------------------
// Utilitários de texto
// ---------------------------------------------------------------------------

function normalizarPalavra(p: string): string {
  return p.toLowerCase().replace(/[.,;:!?()"“”]/g, '').trim()
}

interface Utterance {
  falante: string
  papel?: string
  texto: string
}

// Reconhece linhas no formato "Nome (Área/Papel): texto", comum em transcrições
// e atas de reunião. Quando não há esse padrão, trata a linha como narração.
function separarFalas(textoBruto: string): Utterance[] {
  const linhas = textoBruto
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  const resultado: Utterance[] = []
  const padrao = /^([A-ZÀ-Ý][a-zà-ÿ.]+(?:\s+[A-ZÀ-Ý][a-zà-ÿ.]+)*)\s*\(([^)]+)\)\s*:\s*(.+)$/

  // Formato de transcrição de call (Zoom/Teams/Meet etc.): o rótulo do
  // falante fica sozinho numa linha, com um timestamp entre parênteses
  // (ex.: "Participante 1  (00:23)"), e a fala vem na(s) linha(s) seguintes,
  // até o próximo rótulo. Não pode ter ":" antes do timestamp, senão
  // colidiria com o padrão "Nome: fala" tratado abaixo.
  const padraoRotuloSozinho = /^([^():]{2,40}?)\s*\((\d{1,2}:\d{2}(?::\d{2})?)\)\s*$/

  let falanteAtual: string | null = null

  for (const linha of linhas) {
    const mRotulo = linha.match(padraoRotuloSozinho)
    if (mRotulo) {
      falanteAtual = mRotulo[1].trim()
      continue
    }

    const m = linha.match(padrao)
    if (m) {
      falanteAtual = null
      resultado.push({ falante: m[1].trim(), papel: m[2].trim(), texto: m[3].trim() })
      continue
    }

    if (
      /^[^:]{2,40}:\s*.+/.test(linha) &&
      !/^(data|participantes|assunto|pauta|reunião|local|duração)/i.test(linha)
    ) {
      // "Nome: texto" sem área explícita
      falanteAtual = null
      const partes = linha.split(/:(.+)/)
      resultado.push({ falante: partes[0].trim(), texto: (partes[1] ?? '').trim() })
      continue
    }

    if (falanteAtual) {
      // Linha de fala pertencente ao rótulo (falante + timestamp) lido antes.
      resultado.push({ falante: falanteAtual, texto: linha })
      continue
    }
    // linhas de cabeçalho (título da reunião, data, lista de participantes)
    // que não pertencem a nenhum falante são ignoradas aqui e tratadas
    // separadamente na extração de contexto.
  }
  return resultado
}

function dividirEmFrases(texto: string): string[] {
  return texto
    .split(/(?<=[.!?])\s+/)
    .map((f) => f.trim())
    .filter((f) => f.length > 3)
}

function transformarCondicaoParaPergunta(condicaoBruta: string, sujeitoAnterior?: string): { pergunta: string; confianca: NivelConfianca } {
  let condicao = condicaoBruta.trim()
  let transformadoAlgumTermo = false

  const palavras = condicao.split(/\s+/)
  const palavrasTransformadas = palavras.map((palavraOriginal) => {
    const chave = normalizarPalavra(palavraOriginal)
    if (MAPA_SUBJUNTIVO[chave]) {
      transformadoAlgumTermo = true
      return MAPA_SUBJUNTIVO[chave]
    }
    return palavraOriginal
  })
  condicao = palavrasTransformadas.join(' ')

  const primeiraPalavraChave = normalizarPalavra(palavras[0] ?? '')
  const semSujeitoExplicito = !!MAPA_SUBJUNTIVO[primeiraPalavraChave]

  if (semSujeitoExplicito && sujeitoAnterior) {
    condicao = `${sujeitoAnterior} ${condicao}`
  }

  condicao = condicao.replace(/[.,;:!?]+$/g, '').trim()
  const pergunta = condicao.charAt(0).toUpperCase() + condicao.slice(1) + '?'

  // Confiança alta apenas quando conseguimos normalizar o verbo condicional E
  // (havia sujeito explícito OU conseguimos recuperar um da frase anterior).
  const confianca: NivelConfianca =
    transformadoAlgumTermo && (!semSujeitoExplicito || !!sujeitoAnterior) ? 'alta' : 'media'

  return { pergunta, confianca }
}

function extrairSujeito(frase: string): string | undefined {
  const palavras = frase.split(/\s+/)
  for (let i = 0; i < palavras.length; i++) {
    const chave = normalizarPalavra(palavras[i])
    if (VERBOS_DE_ESTADO.includes(chave)) {
      const sujeito = palavras.slice(0, i).join(' ').trim()
      return sujeito.length > 0 ? sujeito : undefined
    }
  }
  return undefined
}

function detectarSistema(frase: string): string | undefined {
  for (const chave of PALAVRAS_CHAVE_SISTEMA) {
    const regex = new RegExp(`\\b${chave}\\b`, 'i')
    const m = frase.match(regex)
    if (!m || m.index === undefined) continue

    // Conta quantas "palavras" antecedem a ocorrência, para checar negação
    // ("sem passar pelo Concur") na janela imediatamente anterior.
    const antesDoMatch = frase.slice(0, m.index).trim().split(/\s+/)
    const negado =
      antesDoMatch.slice(-4).some((p) => /^(sem|não|nem|jamais)$/i.test(normalizarPalavra(p))) ||
      /sem passar/i.test(antesDoMatch.slice(-2).join(' '))
    if (negado) continue

    return chave.charAt(0).toUpperCase() + chave.slice(1).toLowerCase()
  }
  return undefined
}

function contemNegacaoAntes(palavras: string[], indiceVerbo: number): boolean {
  const janela = palavras.slice(Math.max(0, indiceVerbo - 3), indiceVerbo).map(normalizarPalavra)
  return janela.includes('não') || janela.includes('nunca') || janela.includes('jamais')
}

// Quando uma cláusula não contém nenhum verbo do dicionário (ex.: "o processo
// começa quando o colaborador volta de viagem"), ainda tentamos localizar um
// sujeito conhecido para repassar à cláusula seguinte, evitando perder a
// referência de quem executa a ação coordenada logo depois ("... e preenche
// o formulário").
function procurarSujeitoConhecido(frase: string): string | undefined {
  const regex = new RegExp(`\\b(o|a)\\s+(${PAPEIS_CONHECIDOS.join('|')})\\b`, 'i')
  const m = frase.match(regex)
  return m ? m[0] : undefined
}

function contemMarcadorExcecao(frase: string): boolean {
  const f = frase.toLowerCase()
  return MARCADORES_EXCECAO.some((m) => f.includes(m))
}

function capitalizar(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function limparFraseObjeto(frase: string): string {
  let f = frase.trim()
  f = f.replace(/^(o|a|os|as|um|uma)\s+/i, '')
  f = f.replace(/[.,;:!?]+$/g, '')
  return f.trim()
}

// ---------------------------------------------------------------------------
// Transcrição de exemplo (seção 27 — projeto de demonstração realista)
// ---------------------------------------------------------------------------

export const transcricaoExemplo = {
  nomeReuniao: 'Mapeamento — Processo de Reembolso de Despesas de Viagem',
  data: '2026-07-14',
  participantes: ['Mariana Alves (RH)', 'Carlos Menezes (Financeiro)', 'Fernanda Souza (Gerente Comercial)'],
  texto: `Reunião de mapeamento — Processo de Reembolso de Despesas de Viagem
Data: 14/07/2026
Participantes: Mariana Alves (RH), Carlos Menezes (Financeiro), Fernanda Souza (Gerente Comercial)

Mariana Alves (RH): Bom, o processo começa quando o colaborador volta de viagem e preenche o formulário de reembolso no Concur, anexando as notas fiscais.

Carlos Menezes (Financeiro): Isso, aí o sistema manda uma notificação pro gestor direto aprovar. Mas nem sempre é assim, às vezes o colaborador manda por e-mail mesmo, sem passar pelo Concur.

Fernanda Souza (Gerente Comercial): É verdade, eu recebo bastante caso assim. Quando cai no Concur eu recebo a notificação e valido se o gasto está de acordo com a política. Se estiver de acordo, eu aprovo direto no sistema.

Mariana Alves (RH): E se não estiver de acordo?

Fernanda Souza (Gerente Comercial): Aí eu devolvo pro colaborador com uma observação, pedindo pra corrigir ou justificar.

Carlos Menezes (Financeiro): Depois que o gestor aprova, cai pra gente do Financeiro. A gente confere as notas fiscais uma por uma, porque o Concur não verifica se a nota fiscal é legível ou se bate com o valor lançado.

Mariana Alves (RH): Isso todo mundo faz manual?

Carlos Menezes (Financeiro): Todo mundo. E se a nota fiscal estiver ilegível ou o valor não bater, a gente devolve pro colaborador pedindo reenvio.

Carlos Menezes (Financeiro): Se estiver tudo certo, eu registro o reembolso numa planilha de controle nossa, à parte, porque o Concur não gera relatório do jeito que a gente precisa pro fechamento contábil.

Fernanda Souza (Gerente Comercial): Essa planilha é só do Carlos ou o time todo usa?

Carlos Menezes (Financeiro): Hoje sou só eu que mantenho essa planilha.

Mariana Alves (RH): E o pagamento em si, como acontece?

Carlos Menezes (Financeiro): Depois de lançar na planilha, eu importo pro SAP e programo o pagamento pro colaborador. Isso normalmente sai em até 5 dias úteis depois da aprovação do gestor.

Fernanda Souza (Gerente Comercial): Ah, e quando o colaborador manda por e-mail direto, sem passar pelo Concur, isso demora bem mais, porque fica esquecido às vezes na minha caixa de entrada.

Carlos Menezes (Financeiro): Depois que o SAP confirma o pagamento, eu marco como concluído na planilha e encerro o processo.`,
}

// ---------------------------------------------------------------------------
// Motor principal
// ---------------------------------------------------------------------------

export function analisarTranscricao(texto: string, nomeProcessoInformado?: string): ResultadoAnaliseIA {
  const utterances = separarFalas(texto)

  const perguntas: PerguntaIA[] = []
  const avisos: AvisoValidacaoBPMN[] = []
  const oportunidades: OportunidadeMelhoria[] = []
  const artefatosMap = new Map<string, Artefato>()
  const participantesMap = new Map<string, Participante>()
  const pools: Pool[] = [
    { id: 'pool-processo', nome: nomeProcessoInformado || 'Processo mapeado' },
  ]

  // agrupamento de atividades detectadas antes de virarem elementos definitivos,
  // para permitir a checagem de contradição (mesmo nome, responsáveis distintos)
  interface AtividadeCandidata {
    nome: string
    laneNome: string
    tipoAtividade: TipoAtividade
    sistemaUtilizado?: string
    confianca: NivelConfianca
    fonteTrecho: string
    fonteFalante?: string
    negada?: boolean
  }
  const candidatas: AtividadeCandidata[] = []
  const gatewaysCandidatos: { pergunta: string; confianca: NivelConfianca; laneNome: string; fonteTrecho: string; fonteFalante?: string; rotuloSim: string }[] = []

  let ultimoSujeito: string | undefined
  let ultimaLaneNome = 'Não identificado'

  function garantirParticipante(nome: string, tipo: Participante['tipo']): string {
    const chave = nome.trim().toLowerCase()
    if (!participantesMap.has(chave)) {
      participantesMap.set(chave, {
        id: uuid(),
        nome: capitalizar(nome.trim()),
        tipo,
        poolId: 'pool-processo',
        confirmado: tipo !== 'sistema' ? false : true,
      })
    }
    return participantesMap.get(chave)!.nome
  }

  for (const u of utterances) {
    const laneDoFalante = u.papel ? garantirParticipante(u.papel, 'area') : garantirParticipante(u.falante, 'papel')
    const frases = dividirEmFrases(u.texto)

    for (const frase of frases) {
      // 1) Detecção de decisão: "Se <condição>, <consequência>"
      const matchCondicional = frase.match(/^e?\s*se\s+(.+?),\s*(.+)$/i)
      if (matchCondicional) {
        const [, condicaoBruta, consequenciaBruta] = matchCondicional
        const { pergunta, confianca } = transformarCondicaoParaPergunta(condicaoBruta, ultimoSujeito)

        gatewaysCandidatos.push({
          pergunta,
          confianca,
          laneNome: laneDoFalante,
          fonteTrecho: frase,
          fonteFalante: u.falante,
          rotuloSim: 'Sim',
        })

        // a consequência também pode conter uma atividade
        processarFraseDeAcao(consequenciaBruta, frase)
        continue
      }

      // pergunta de esclarecimento feita pelo próprio facilitador em reunião —
      // não vira gateway sozinha, mas reforça que existe um ponto de decisão.
      if (frase.trim().endsWith('?')) {
        continue
      }

      processarFraseDeAcao(frase, frase)
    }

    function processarFraseDeAcao(fraseCompleta: string, fraseOriginalCompleta: string) {
      // Frases compostas ("o colaborador volta de viagem e preenche o
      // formulário") são quebradas em cláusulas, para que cada verbo de ação
      // vire uma atividade independente. Quando uma cláusula não tem sujeito
      // explícito (o verbo é a primeira palavra), o sujeito é herdado da
      // cláusula anterior da mesma frase, em vez de assumir erradamente que
      // quem fala é quem executa.
      const clausulas = fraseCompleta.split(/\s+e\s+/i)
      let sujeitoHerdado: string | undefined
      for (const clausula of clausulas) {
        sujeitoHerdado = processarClausula(clausula, fraseOriginalCompleta, sujeitoHerdado)
      }
    }

    function processarClausula(frase: string, fraseOriginalCompleta: string, sujeitoHerdado?: string): string | undefined {
      const palavras = frase.split(/\s+/)
      for (let i = 0; i < palavras.length; i++) {
        const chave = normalizarPalavra(palavras[i])
        if (MAPA_VERBOS[chave]) {
          const negado = contemNegacaoAntes(palavras, i)
          const infinitivo = MAPA_VERBOS[chave]
          const restante = palavras.slice(i + 1).join(' ')
          const objeto = limparFraseObjeto(restante.split(/,| porque /i)[0] || restante)
          const nomeAtividade = objeto ? `${infinitivo} ${objeto}` : infinitivo

          const sistema = detectarSistema(frase)
          let sujeitoDaFrase = palavras.slice(0, i).join(' ').trim()
          if (!sujeitoDaFrase && sujeitoHerdado) sujeitoDaFrase = sujeitoHerdado

          if (sujeitoDaFrase) ultimoSujeito = limparFraseObjeto(sujeitoDaFrase) || ultimoSujeito

          // Quando a cláusula descreve uma condição embutida ("valido se o
          // gasto está de acordo..."), o sujeito dessa condição ("o gasto") é
          // uma referência melhor para um gateway condicional que apareça na
          // frase seguinte do que o sujeito gramatical desta cláusula.
          const matchCondicaoEmbutida = restante.match(/\bse\b\s+(.+)/i)
          if (matchCondicaoEmbutida) {
            const sujeitoEmbutido = extrairSujeito(matchCondicaoEmbutida[1])
            if (sujeitoEmbutido) ultimoSujeito = sujeitoEmbutido
          }

          if (negado) {
            // O texto descreve algo que o sistema/processo NÃO faz — isto é um
            // indício de lacuna de controle, não uma atividade do AS-IS.
            oportunidades.push({
              id: uuid(),
              tipo: 'falta_de_controle',
              titulo: `Possível controle ausente: ${nomeAtividade}`,
              descricao: `O trecho da reunião indica que isto não ocorre atualmente: "${fraseOriginalCompleta.trim()}". Verificar se isso representa um risco de controle a ser tratado em uma melhoria futura.`,
              fonteTrecho: fraseOriginalCompleta.trim(),
            })
            return limparFraseObjeto(sujeitoDaFrase) || sujeitoHerdado
          }

          let laneAtividade = ultimaLaneNome
          let tipoAtividade: TipoAtividade = 'tarefa_usuario'
          let confiancaResp: NivelConfianca = 'alta'

          if (sistema && new RegExp(`^${sistema}`, 'i').test(sujeitoDaFrase.trim())) {
            laneAtividade = sistema
            garantirParticipante(sistema, 'sistema')
            tipoAtividade = 'tarefa_servico'
          } else {
            const papelReconhecido = PAPEIS_CONHECIDOS.find((p) => sujeitoDaFrase.toLowerCase().includes(p))
            if (sujeitoDaFrase.toLowerCase().includes('eu') || sujeitoDaFrase.toLowerCase().includes('a gente') || sujeitoDaFrase === '') {
              laneAtividade = laneDoFalante
            } else if (papelReconhecido) {
              laneAtividade = capitalizar(papelReconhecido)
              garantirParticipante(laneAtividade, 'papel')
              confiancaResp = 'media'
            } else {
              laneAtividade = laneDoFalante
              confiancaResp = 'media'
            }
          }
          ultimaLaneNome = laneAtividade

          if (contemMarcadorExcecao(frase)) {
            tipoAtividade = tipoAtividade === 'tarefa_servico' ? tipoAtividade : 'tarefa_manual'
          }

          candidatas.push({
            nome: capitalizar(nomeAtividade),
            laneNome: laneAtividade,
            tipoAtividade,
            sistemaUtilizado: sistema,
            confianca: confiancaResp,
            fonteTrecho: fraseOriginalCompleta.trim(),
            fonteFalante: u.falante,
          })

          // Artefatos mencionados na mesma frase
          for (const { chave: chaveArtefato, categoria } of PALAVRAS_ARTEFATO) {
            if (frase.toLowerCase().includes(chaveArtefato)) {
              if (!artefatosMap.has(chaveArtefato)) {
                artefatosMap.set(chaveArtefato, {
                  id: uuid(),
                  nome: capitalizar(chaveArtefato),
                  categoria,
                  classificacao: /anex|preench|receb/i.test(frase) ? 'entrada' : 'referencia',
                  dataCriacao: new Date().toISOString().slice(0, 10),
                  dataAtualizacao: new Date().toISOString().slice(0, 10),
                  status: 'ativo',
                  elementosVinculados: [],
                })
              }
              if (chaveArtefato === 'planilha' && contemMarcadorExcecao(frase)) {
                if (!oportunidades.some((o) => o.tipo === 'planilha_paralela')) {
                  oportunidades.push({
                    id: uuid(),
                    tipo: 'planilha_paralela',
                    titulo: 'Controle mantido fora do sistema principal',
                    descricao: `Identificado um controle paralelo em planilha: "${fraseOriginalCompleta.trim()}". Isso representa risco operacional (dependência de uma pessoa, ausência de trilha de auditoria) e é candidato a oportunidade de melhoria, não faz parte de uma proposta de mudança no AS-IS.`,
                    fonteTrecho: fraseOriginalCompleta.trim(),
                  })
                }
              }
            }
          }

          if (contemMarcadorExcecao(frase) && !oportunidades.some((o) => o.fonteTrecho === fraseOriginalCompleta.trim())) {
            // marcador de canal alternativo / exceção relevante ao AS-IS,
            // mantido no fluxo (não removido), mas sinalizado para validação
            perguntas.push({
              id: uuid(),
              elementoNome: nomeAtividade,
              pergunta: `Esta atividade acontece em todos os casos, ou existe um caminho alternativo como o descrito em "${fraseOriginalCompleta.trim()}"?`,
              fonteTrecho: fraseOriginalCompleta.trim(),
              status: 'aberta',
            })
          }

          return limparFraseObjeto(sujeitoDaFrase) || sujeitoHerdado
        }
      }
      return procurarSujeitoConhecido(frase) || sujeitoHerdado
    }
  }

  // ---------------------------------------------------------------------
  // Consolidação: candidatas de atividade -> elementos BPMN definitivos
  // ---------------------------------------------------------------------

  const elementos: ElementoProcesso[] = []
  const fluxosSequencia: FluxoSequencia[] = []

  const nomesJaVistos = new Map<string, string>() // nome normalizado -> laneNome já usado (para detectar contradição)
  let xCursor = 220
  const passoX = 220
  // A ordem das raias precisa ser IDÊNTICA à que o canvas do editor vai usar
  // (que se baseia em `participantesProcesso`, na ordem de inserção do mapa),
  // para que a posição Y calculada aqui coincida com a raia certa depois.
  const ordemRaias = Array.from(participantesMap.values()).map((p) => p.nome)

  function yDaLane(lane: string): number {
    let idx = ordemRaias.indexOf(lane)
    if (idx < 0) {
      ordemRaias.push(lane)
      idx = ordemRaias.length - 1
    }
    return yCentroRaia(idx)
  }

  const inicioId = uuid()
  const primeiraLane = candidatas[0]?.laneNome ?? 'Não identificado'
  const eventoInicio: EventoProcesso = {
    id: inicioId,
    tipo: 'evento',
    poolId: 'pool-processo',
    laneId: primeiraLane,
    x: 60,
    y: yDaLane(primeiraLane),
    tipoEvento: 'inicio',
    nome: 'Início do processo',
    gatilho: 'Identificado a partir do primeiro evento narrado na transcrição',
    confianca: 'media',
    status: 'gerado_pela_ia',
    fontes: [],
    comentarios: [],
  }
  elementos.push(eventoInicio)
  let anteriorId = inicioId

  let indiceCandidata = 0

  // Cada atividade candidata, na ordem cronológica em que apareceu na
  // transcrição, vira um elemento conectado em sequência. Os gateways
  // detectados são inseridos depois, numa segunda passada (ver mais abaixo).
  for (; indiceCandidata < candidatas.length; indiceCandidata++) {
    const cand = candidatas[indiceCandidata]
    const laneY = yDaLane(cand.laneNome)
    xCursor += passoX

    // Contradição: mesmo nome de atividade já visto em outra lane
    const chaveNome = cand.nome.toLowerCase()
    if (nomesJaVistos.has(chaveNome) && nomesJaVistos.get(chaveNome) !== cand.laneNome) {
      avisos.push({
        id: uuid(),
        tipo: 'alerta',
        titulo: `Divergência de responsável para "${cand.nome}"`,
        descricao: `A transcrição atribui esta atividade a "${nomesJaVistos.get(chaveNome)}" em um trecho e a "${cand.laneNome}" em outro. Não foi escolhida uma versão automaticamente — confirme qual está correta.`,
      })
      perguntas.push({
        id: uuid(),
        elementoNome: cand.nome,
        pergunta: `Quem realmente executa "${cand.nome}": ${nomesJaVistos.get(chaveNome)} ou ${cand.laneNome}?`,
        status: 'aberta',
      })
    } else {
      nomesJaVistos.set(chaveNome, cand.laneNome)
    }

    const atividade: Atividade = {
      id: uuid(),
      tipo: 'atividade',
      poolId: 'pool-processo',
      laneId: cand.laneNome,
      x: xCursor,
      y: laneY,
      nome: cand.nome,
      tipoAtividade: cand.tipoAtividade,
      sistemaUtilizado: cand.sistemaUtilizado,
      responsavelPapel: cand.tipoAtividade !== 'tarefa_servico' ? cand.laneNome : undefined,
      responsavelArea: undefined,
      confianca: cand.confianca,
      status: 'gerado_pela_ia',
      fontes: [
        {
          id: uuid(),
          tipo: 'transcricao',
          nomeFonte: 'Transcrição enviada',
          participante: cand.fonteFalante,
          trecho: cand.fonteTrecho,
        },
      ],
      comentarios: [],
      artefatosVinculados: [],
    }

    if (!cand.sistemaUtilizado && cand.tipoAtividade !== 'tarefa_manual') {
      perguntas.push({
        id: uuid(),
        elementoId: atividade.id,
        elementoNome: atividade.nome,
        pergunta: 'Qual sistema é utilizado nesta etapa, se houver algum?',
        fonteTrecho: cand.fonteTrecho,
        status: 'aberta',
      })
    }
    if (cand.confianca === 'media') {
      perguntas.push({
        id: uuid(),
        elementoId: atividade.id,
        elementoNome: atividade.nome,
        pergunta: 'Quem é, de fato, o responsável por esta atividade?',
        fonteTrecho: cand.fonteTrecho,
        status: 'aberta',
      })
    }

    elementos.push(atividade)
    fluxosSequencia.push({ id: uuid(), origemId: anteriorId, destinoId: atividade.id })
    anteriorId = atividade.id
  }

  // Gateways: inseridos ao final da consolidação principal, conectados ao
  // último elemento correspondente da mesma lane em que a decisão foi falada,
  // com uma pergunta em aberto sempre que o caminho "Não" não pôde ser
  // identificado no texto.
  for (const gw of gatewaysCandidatos) {
    xCursor += passoX
    const laneY = yDaLane(gw.laneNome)
    const gateway: Gateway = {
      id: uuid(),
      tipo: 'gateway',
      poolId: 'pool-processo',
      laneId: gw.laneNome,
      x: xCursor,
      y: laneY,
      pergunta: gw.pergunta,
      tipoGateway: 'exclusivo',
      responsavelDecisao: gw.laneNome,
      confianca: gw.confianca,
      status: 'gerado_pela_ia',
      fontes: [
        {
          id: uuid(),
          tipo: 'transcricao',
          nomeFonte: 'Transcrição enviada',
          participante: gw.fonteFalante,
          trecho: gw.fonteTrecho,
        },
      ],
      comentarios: [],
    }
    elementos.push(gateway)
    fluxosSequencia.push({ id: uuid(), origemId: anteriorId, destinoId: gateway.id, rotulo: undefined })
    anteriorId = gateway.id

    perguntas.push({
      id: uuid(),
      elementoId: gateway.id,
      elementoNome: gw.pergunta,
      pergunta: 'O que ocorre exatamente quando a resposta é "Não" para esta decisão?',
      fonteTrecho: gw.fonteTrecho,
      status: 'aberta',
    })
  }

  const fimId = uuid()
  const ultimaLane = candidatas[candidatas.length - 1]?.laneNome ?? primeiraLane
  const eventoFim: EventoProcesso = {
    id: fimId,
    tipo: 'evento',
    poolId: 'pool-processo',
    laneId: ultimaLane,
    x: xCursor + passoX,
    y: yDaLane(ultimaLane),
    tipoEvento: 'fim',
    nome: 'Processo encerrado',
    resultadoEsperado: 'Identificado a partir do último evento narrado na transcrição',
    confianca: 'media',
    status: 'gerado_pela_ia',
    fontes: [],
    comentarios: [],
  }
  elementos.push(eventoFim)
  fluxosSequencia.push({ id: uuid(), origemId: anteriorId, destinoId: fimId })

  if (gatewaysCandidatos.length > 0) {
    avisos.push({
      id: uuid(),
      tipo: 'informacao',
      titulo: 'Ramificações de decisão simplificadas',
      descricao:
        'O motor de IA identificou perguntas de decisão, mas conectou automaticamente apenas o caminho "Sim" com confiança. O caminho "Não" de cada gateway está registrado como pendência em "Pendências e perguntas da IA" e deve ser desenhado manualmente após a resposta.',
    })
  }

  // ---------------------------------------------------------------------
  // Pools e participantes finais
  // ---------------------------------------------------------------------

  const participantesFinais = Array.from(participantesMap.values())

  // ---------------------------------------------------------------------
  // Relatório de qualidade
  // ---------------------------------------------------------------------

  const totalAtividades = elementos.filter((e) => e.tipo === 'atividade').length
  const totalDecisoes = elementos.filter((e) => e.tipo === 'gateway').length
  const responsabilidadesNaoResolvidas = perguntas.filter((p) => p.pergunta.includes('responsável')).length
  const sistemasNaoResolvidos = perguntas.filter((p) => p.pergunta.includes('sistema')).length
  const fontesContraditorias = avisos.filter((a) => a.titulo.startsWith('Divergência')).length

  const camposEsperados = totalAtividades * 2 // responsável + sistema, aproximação
  const camposResolvidos = Math.max(camposEsperados - responsabilidadesNaoResolvidas - sistemasNaoResolvidos, 0)
  const completudeEstimada = camposEsperados > 0 ? Math.round((camposResolvidos / camposEsperados) * 100) : 60

  const relatorioQualidade: RelatorioQualidade = {
    completudeEstimada,
    confiancaGeral: completudeEstimada >= 75 ? 'alta' : completudeEstimada >= 50 ? 'media' : 'baixa',
    totalAtividades,
    totalDecisoes,
    totalParticipantes: participantesFinais.length,
    totalSistemas: participantesFinais.filter((p) => p.tipo === 'sistema').length,
    totalExcecoes: oportunidades.length,
    responsabilidadesNaoResolvidas,
    sistemasNaoResolvidos,
    fontesContraditorias,
    possiveisDuplicatas: [],
    elementosDesconectados: [],
  }

  const contextoProcesso: ContextoProcesso = {
    nomeProvavel: nomeProcessoInformado || 'Processo mapeado a partir da transcrição',
    objetivo:
      candidatas.length > 0
        ? `Conduzir o fluxo descrito na reunião, desde "${candidatas[0]?.nome}" até "${candidatas[candidatas.length - 1]?.nome}".`
        : 'Não foi possível inferir o objetivo com confiança a partir do texto enviado.',
    gatilho: candidatas[0] ? candidatas[0].fonteTrecho : 'Não identificado',
    resultadoEsperado: candidatas[candidatas.length - 1]?.fonteTrecho ?? 'Não identificado',
    confianca: candidatas.length >= 3 ? 'media' : 'baixa',
  }

  if (candidatas.length === 0) {
    avisos.push({
      id: uuid(),
      tipo: 'erro',
      titulo: 'Nenhuma atividade reconhecida',
      descricao:
        'O motor de IA não conseguiu identificar verbos de ação no texto enviado. Revise se o texto colado é realmente uma transcrição ou descrição de processo, ou edite manualmente o fluxo no editor BPMN.',
    })
  }

  return {
    contextoProcesso,
    pools,
    participantes: participantesFinais,
    elementos,
    fluxosSequencia,
    artefatos: Array.from(artefatosMap.values()),
    perguntas,
    avisos,
    oportunidadesMelhoria: oportunidades,
    relatorioQualidade,
  }
}
