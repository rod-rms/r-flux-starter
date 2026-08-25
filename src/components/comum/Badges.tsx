import type { NivelConfianca, StatusValidacaoElemento, StatusPergunta } from '../../types/process'
import { rotuloStatusElemento, rotuloStatusPergunta } from '../../types/process'

export function BadgeConfianca({ nivel }: { nivel: NivelConfianca }) {
  const estilos: Record<NivelConfianca, string> = {
    alta: 'bg-green-soft text-green border-green/20',
    media: 'bg-amber-soft text-amber border-amber/20',
    baixa: 'bg-red-soft text-red border-red/20',
  }
  const rotulo: Record<NivelConfianca, string> = { alta: 'Confiança alta', media: 'Confiança média', baixa: 'Confiança baixa' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${estilos[nivel]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {rotulo[nivel]}
    </span>
  )
}

export function BadgeStatusElemento({ status }: { status: StatusValidacaoElemento }) {
  const grupo: Record<StatusValidacaoElemento, string> = {
    gerado_pela_ia: 'bg-violet-soft text-violet border-violet/20',
    em_revisao: 'bg-signal-soft text-signal border-signal/20',
    duvida_pendente: 'bg-amber-soft text-amber border-amber/20',
    ajustado_pelo_analista: 'bg-signal-soft text-signal border-signal/20',
    enviado_para_validacao: 'bg-surface-sunken text-ink-soft border-line-strong',
    validado_pela_area: 'bg-green-soft text-green border-green/20',
    ajuste_solicitado: 'bg-amber-soft text-amber border-amber/20',
    aprovado: 'bg-green-soft text-green border-green/20',
    rejeitado: 'bg-red-soft text-red border-red/20',
    nao_aplicavel: 'bg-surface-sunken text-ink-faint border-line-strong',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${grupo[status]}`}>
      {rotuloStatusElemento[status]}
    </span>
  )
}

export function BadgeStatusPergunta({ status }: { status: StatusPergunta }) {
  const grupo: Record<StatusPergunta, string> = {
    aberta: 'bg-amber-soft text-amber border-amber/20',
    atribuida: 'bg-signal-soft text-signal border-signal/20',
    respondida: 'bg-green-soft text-green border-green/20',
    aplicada_ao_fluxo: 'bg-green-soft text-green border-green/20',
    nao_aplicavel: 'bg-surface-sunken text-ink-faint border-line-strong',
    pendente_de_validacao: 'bg-amber-soft text-amber border-amber/20',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${grupo[status]}`}>
      {rotuloStatusPergunta[status]}
    </span>
  )
}

export function BadgeTipoAviso({ tipo }: { tipo: 'erro' | 'alerta' | 'sugestao' | 'informacao' }) {
  const grupo: Record<string, string> = {
    erro: 'bg-red-soft text-red border-red/20',
    alerta: 'bg-amber-soft text-amber border-amber/20',
    sugestao: 'bg-signal-soft text-signal border-signal/20',
    informacao: 'bg-surface-sunken text-ink-soft border-line-strong',
  }
  const rotulo: Record<string, string> = { erro: 'Erro', alerta: 'Alerta', sugestao: 'Sugestão', informacao: 'Informação' }
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${grupo[tipo]}`}>{rotulo[tipo]}</span>
}
