import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useProjetoStore } from '../../store/useProjetoStore'
import { rotuloStatusProjeto } from '../../types/process'

export default function Validacao() {
  const id = useParams<{ id: string }>().id as string
  const projeto = useProjetoStore((s) => s.projetos.find((p) => p.id === id))
  const enviarParaValidacao = useProjetoStore((s) => s.enviarParaValidacao)
  const aprovarProcesso = useProjetoStore((s) => s.aprovarProcesso)
  const solicitarAjuste = useProjetoStore((s) => s.solicitarAjuste)
  const rejeitarProcesso = useProjetoStore((s) => s.rejeitarProcesso)
  const registrarEventoValidacao = useProjetoStore((s) => s.registrarEventoValidacao)
  const usuario = useProjetoStore((s) => s.usuarioAtual)

  const [comentario, setComentario] = useState('')

  if (!projeto || !id) return null

  const pendenciasAbertas = projeto.perguntas.filter((q) => q.status === 'aberta').length
  const jaEnviado = ['em_validacao', 'ajustes_solicitados', 'aprovado', 'publicado'].includes(projeto.status)

  function comentar() {
    if (!comentario.trim()) return
    registrarEventoValidacao(id!, { autor: usuario.nome, acao: 'comentario', texto: comentario.trim() })
    setComentario('')
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Validação do processo</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        A aprovação final é sempre humana. A IA organiza, sugere e sinaliza — quem decide se o processo está correto é
        a área responsável e o dono do processo.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-ink">Status atual</h2>
              <span className="rounded-full bg-signal-soft px-3 py-1 text-xs font-medium text-signal">{rotuloStatusProjeto[projeto.status]}</span>
            </div>

            {pendenciasAbertas > 0 && (
              <div className="mt-3 rounded-lg border border-amber/20 bg-amber-soft px-4 py-3 text-sm text-ink">
                Existem {pendenciasAbertas} pendência(s) da IA ainda em aberto. Recomendamos tratá-las antes do envio para validação,
                mas isso não impede o envio.
              </div>
            )}

            {!jaEnviado ? (
              <button
                onClick={() => enviarParaValidacao(id)}
                className="mt-4 w-full rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-white hover:bg-signal-strong"
              >
                Enviar processo para validação da área
              </button>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  onClick={() => aprovarProcesso(id, usuario.nome, comentario || undefined)}
                  className="rounded-lg bg-green px-3 py-2.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Aprovar processo
                </button>
                <button
                  onClick={() => solicitarAjuste(id, usuario.nome, comentario || 'Ajustes solicitados.')}
                  className="rounded-lg bg-amber px-3 py-2.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Solicitar ajuste
                </button>
                <button
                  onClick={() => rejeitarProcesso(id, usuario.nome, comentario || 'Processo rejeitado.')}
                  className="rounded-lg bg-red px-3 py-2.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Rejeitar
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-sm font-semibold text-ink">Comentário / justificativa</h2>
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={3}
              placeholder="Escreva um comentário geral, ou a justificativa para aprovação, ajuste ou rejeição…"
              className="mt-2 w-full rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal-soft"
            />
            <button onClick={comentar} className="mt-2 rounded-lg border border-line px-4 py-2 text-xs font-medium text-ink-soft hover:border-signal hover:text-signal">
              Registrar apenas como comentário
            </button>
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-display text-sm font-semibold text-ink">Histórico de validação</h2>
          <div className="space-y-2">
            {projeto.historicoValidacao.length === 0 && <p className="text-xs text-ink-faint">Nenhum evento registrado ainda.</p>}
            {[...projeto.historicoValidacao].reverse().map((ev) => (
              <div key={ev.id} className="rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink">{ev.autor}</span>
                  <span className="text-ink-faint">{new Date(ev.data).toLocaleString('pt-BR')}</span>
                </div>
                <span className="mt-1 inline-block rounded-full bg-surface-sunken px-2 py-0.5 text-[10px] text-ink-faint">{rotuloAcao[ev.acao]}</span>
                {ev.texto && <p className="mt-1 text-ink-soft">{ev.texto}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const rotuloAcao: Record<string, string> = {
  comentario: 'Comentário',
  validacao: 'Validação',
  ajuste_solicitado: 'Ajuste solicitado',
  aprovacao: 'Aprovação',
  rejeicao: 'Rejeição',
}
