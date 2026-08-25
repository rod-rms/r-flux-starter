import { Link, useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { rotuloStatusProjeto } from '../../types/process'
import { BadgeConfianca } from '../../components/comum/Badges'

export default function DetalhesProjeto() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  if (!projeto) return null

  const totalAtividades = projeto.elementos.filter((e) => e.tipo === 'atividade').length
  const totalDecisoes = projeto.elementos.filter((e) => e.tipo === 'gateway').length
  const pendenciasAbertas = projeto.perguntas.filter((q) => q.status === 'aberta').length

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{projeto.areaMapeada}</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink">{projeto.nomeProcesso}</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">{projeto.objetivoMapeamento}</p>
        </div>
        <span className="shrink-0 rounded-full bg-signal-soft px-3 py-1 text-xs font-medium text-signal">
          {rotuloStatusProjeto[projeto.status]}
        </span>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <CartaoMetrica rotulo="Atividades" valor={totalAtividades} />
        <CartaoMetrica rotulo="Decisões" valor={totalDecisoes} />
        <CartaoMetrica rotulo="Artefatos vinculados" valor={projeto.artefatos.length} />
        <CartaoMetrica rotulo="Pendências abertas" valor={pendenciasAbertas} destaque={pendenciasAbertas > 0} />
      </div>

      {projeto.relatorioQualidade && (
        <div className="mb-8 rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Confiança da análise da IA</h2>
            <BadgeConfianca nivel={projeto.relatorioQualidade.confiancaGeral} />
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
            <div className="h-full rounded-full bg-signal" style={{ width: `${projeto.relatorioQualidade.completudeEstimada}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-ink-faint">{projeto.relatorioQualidade.completudeEstimada}% de completude estimada</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-3 font-display text-sm font-semibold text-ink">Próxima ação recomendada</h2>
          <ProximaAcao projetoId={projeto.id} temTranscricao={projeto.transcricoes.length > 0} temFluxo={projeto.elementos.length > 0} pendenciasAbertas={pendenciasAbertas} status={projeto.status} />

          <h2 className="mb-3 mt-8 font-display text-sm font-semibold text-ink">Histórico recente</h2>
          <div className="space-y-2">
            {projeto.historicoValidacao.length === 0 && (
              <p className="rounded-lg border border-dashed border-line-strong px-4 py-6 text-center text-sm text-ink-faint">
                Nenhum evento de validação registrado ainda.
              </p>
            )}
            {[...projeto.historicoValidacao]
              .reverse()
              .slice(0, 6)
              .map((ev) => (
                <div key={ev.id} className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-ink">{ev.autor}</span>
                    <span className="text-xs text-ink-faint">{new Date(ev.data).toLocaleString('pt-BR')}</span>
                  </div>
                  {ev.texto && <p className="mt-1 text-ink-soft">{ev.texto}</p>}
                </div>
              ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-display text-sm font-semibold text-ink">Ficha do projeto</h2>
          <dl className="space-y-3 rounded-xl border border-line bg-surface p-5 text-sm">
            <Item titulo="Organização" valor={projeto.organizacao || '—'} />
            <Item titulo="Macroprocesso" valor={projeto.macroprocesso || '—'} />
            <Item titulo="Dono do processo" valor={projeto.donoDoProcesso || '—'} />
            <Item titulo="Analista responsável" valor={projeto.analistaResponsavel} />
            <Item titulo="Participantes" valor={projeto.participantesReuniao.join(', ') || '—'} />
            <Item titulo="Escopo" valor={projeto.escopo || '—'} />
            <Item titulo="Criado em" valor={new Date(projeto.criadoEm).toLocaleDateString('pt-BR')} />
          </dl>

          <Link
            to={`/projetos/${projeto.id}/fontes`}
            className="mt-3 block rounded-lg border border-line bg-surface px-4 py-2.5 text-center text-sm font-medium text-ink-soft transition hover:border-signal hover:text-signal"
          >
            Editar fontes e dados do projeto
          </Link>
        </div>
      </div>
    </div>
  )
}

function CartaoMetrica({ rotulo, valor, destaque }: { rotulo: string; valor: number; destaque?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className={`font-display text-2xl font-semibold ${destaque ? 'text-amber' : 'text-ink'}`}>{valor}</p>
      <p className="mt-0.5 text-xs text-ink-faint">{rotulo}</p>
    </div>
  )
}

function Item({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-faint">{titulo}</dt>
      <dd className="mt-0.5 text-ink">{valor}</dd>
    </div>
  )
}

function ProximaAcao({
  projetoId,
  temTranscricao,
  temFluxo,
  pendenciasAbertas,
  status,
}: {
  projetoId: string
  temTranscricao: boolean
  temFluxo: boolean
  pendenciasAbertas: number
  status: string
}) {
  let destino = `/projetos/${projetoId}/fontes`
  let titulo = 'Adicione a transcrição da reunião'
  let descricao = 'Cole o texto da transcrição ou ata para que a IA possa começar a extrair o processo.'

  if (temTranscricao && !temFluxo) {
    destino = `/projetos/${projetoId}/processamento`
    titulo = 'Solicite a análise da IA'
    descricao = 'As fontes já foram adicionadas. Gere o fluxo preliminar para começar a revisão.'
  } else if (temFluxo && pendenciasAbertas > 0) {
    destino = `/projetos/${projetoId}/pendencias`
    titulo = `Responda ${pendenciasAbertas} pendência(s) da IA`
    descricao = 'Existem dúvidas em aberto que ajudam a completar o fluxo com mais confiança.'
  } else if (temFluxo && status !== 'aprovado' && status !== 'publicado') {
    destino = `/projetos/${projetoId}/validacao`
    titulo = 'Envie o processo para validação'
    descricao = 'O fluxo está pronto para ser revisado pela área responsável.'
  } else if (status === 'aprovado') {
    destino = `/projetos/${projetoId}/exportar`
    titulo = 'Exporte o processo aprovado'
    descricao = 'Gere o BPMN 2.0, o relatório textual e os demais artefatos de saída.'
  }

  return (
    <Link
      to={destino}
      className="flex items-center justify-between rounded-xl border border-signal/20 bg-signal-soft px-5 py-4 transition hover:border-signal/40"
    >
      <div>
        <p className="font-medium text-signal-strong">{titulo}</p>
        <p className="mt-0.5 text-sm text-ink-soft">{descricao}</p>
      </div>
      <span className="text-signal">→</span>
    </Link>
  )
}
