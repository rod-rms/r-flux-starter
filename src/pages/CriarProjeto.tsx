import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjetoStore } from '../store/useProjetoStore'

const EXEMPLO = {
  nome: 'Mapeamento — Reembolso de Despesas de Viagem',
  organizacao: 'Grupo Aliança Comércio e Serviços',
  areaMapeada: 'Financeiro',
  nomeProcesso: 'Reembolso de Despesas de Viagem',
  macroprocesso: 'Gestão de Despesas Corporativas',
  donoDoProcesso: 'Carlos Menezes',
  objetivoMapeamento: 'Entender como o reembolso de despesas de viagem é processado hoje, do preenchimento do formulário até o pagamento, incluindo os controles manuais.',
  escopo: 'Do envio do formulário de reembolso pelo colaborador até a confirmação do pagamento no SAP.',
  premissas: 'A reunião cobre apenas o fluxo de reembolso de viagem, não outros tipos de reembolso.',
  participantes: 'Mariana Alves (RH), Carlos Menezes (Financeiro), Fernanda Souza (Gerente Comercial)',
}

export default function CriarProjeto() {
  const criarProjeto = useProjetoStore((s) => s.criarProjeto)
  const usuario = useProjetoStore((s) => s.usuarioAtual)
  const navegar = useNavigate()

  const [form, setForm] = useState({
    nome: '',
    organizacao: '',
    areaMapeada: '',
    nomeProcesso: '',
    macroprocesso: '',
    donoDoProcesso: '',
    objetivoMapeamento: '',
    escopo: '',
    premissas: '',
    participantes: '',
  })

  function atualizar<K extends keyof typeof form>(campo: K, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  function preencherExemplo() {
    setForm(EXEMPLO)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const id = criarProjeto({
      nome: form.nome || form.nomeProcesso,
      organizacao: form.organizacao,
      areaMapeada: form.areaMapeada,
      nomeProcesso: form.nomeProcesso,
      macroprocesso: form.macroprocesso || undefined,
      donoDoProcesso: form.donoDoProcesso,
      analistaResponsavel: usuario.nome,
      objetivoMapeamento: form.objetivoMapeamento,
      escopo: form.escopo,
      premissas: form.premissas || undefined,
      participantesReuniao: form.participantes
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
    })
    navegar(`/projetos/${id}/fontes`)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Criar projeto de mapeamento</h1>
          <p className="mt-1 text-sm text-ink-soft">Esses dados dão contexto à IA e aparecem nos relatórios e na exportação final.</p>
        </div>
        <button
          type="button"
          onClick={preencherExemplo}
          className="whitespace-nowrap rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink-soft transition hover:border-signal hover:text-signal"
        >
          Preencher com exemplo
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-line bg-surface p-6">
        <Campo label="Nome do projeto" obrigatorio>
          <input
            required
            value={form.nome}
            onChange={(e) => atualizar('nome', e.target.value)}
            placeholder="Ex.: Mapeamento — Reembolso de Despesas de Viagem"
            className={estiloInput}
          />
        </Campo>

        <div className="grid grid-cols-2 gap-4">
          <Campo label="Organização ou unidade de negócio">
            <input value={form.organizacao} onChange={(e) => atualizar('organizacao', e.target.value)} className={estiloInput} />
          </Campo>
          <Campo label="Área mapeada" obrigatorio>
            <input required value={form.areaMapeada} onChange={(e) => atualizar('areaMapeada', e.target.value)} className={estiloInput} />
          </Campo>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Campo label="Nome do processo" obrigatorio>
            <input required value={form.nomeProcesso} onChange={(e) => atualizar('nomeProcesso', e.target.value)} className={estiloInput} />
          </Campo>
          <Campo label="Macroprocesso (opcional)">
            <input value={form.macroprocesso} onChange={(e) => atualizar('macroprocesso', e.target.value)} className={estiloInput} />
          </Campo>
        </div>

        <Campo label="Dono do processo">
          <input value={form.donoDoProcesso} onChange={(e) => atualizar('donoDoProcesso', e.target.value)} className={estiloInput} />
        </Campo>

        <Campo label="Participantes da reunião" ajuda="Separe os nomes por vírgula.">
          <input
            value={form.participantes}
            onChange={(e) => atualizar('participantes', e.target.value)}
            placeholder="Ex.: Mariana Alves (RH), Carlos Menezes (Financeiro)"
            className={estiloInput}
          />
        </Campo>

        <Campo label="Objetivo do mapeamento">
          <textarea
            rows={2}
            value={form.objetivoMapeamento}
            onChange={(e) => atualizar('objetivoMapeamento', e.target.value)}
            className={estiloInput}
          />
        </Campo>

        <Campo label="Escopo">
          <textarea rows={2} value={form.escopo} onChange={(e) => atualizar('escopo', e.target.value)} className={estiloInput} />
        </Campo>

        <Campo label="Premissas (opcional)">
          <textarea rows={2} value={form.premissas} onChange={(e) => atualizar('premissas', e.target.value)} className={estiloInput} />
        </Campo>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-signal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-signal-strong"
          >
            Criar projeto e adicionar fontes
          </button>
        </div>
      </form>
    </div>
  )
}

const estiloInput =
  'w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft'

function Campo({
  label,
  obrigatorio,
  ajuda,
  children,
}: {
  label: string
  obrigatorio?: boolean
  ajuda?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">
        {label} {obrigatorio && <span className="text-red">*</span>}
      </label>
      {children}
      {ajuda && <p className="mt-1 text-xs text-ink-faint">{ajuda}</p>}
    </div>
  )
}
