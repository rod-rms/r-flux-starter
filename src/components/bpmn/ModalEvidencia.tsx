import type { ElementoProcesso } from '../../types/process'

export default function ModalEvidencia({ elemento, onFechar }: { elemento: ElementoProcesso; onFechar: () => void }) {
  const nome = elemento.tipo === 'gateway' ? elemento.pergunta : elemento.nome

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-ink/40 p-4" onClick={onFechar}>
      <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">Evidência de origem</h2>
            <p className="mt-0.5 text-sm text-ink-soft">{nome}</p>
          </div>
          <button onClick={onFechar} className="text-ink-faint hover:text-ink">
            ✕
          </button>
        </div>

        {elemento.fontes.length === 0 ? (
          <p className="text-sm text-ink-faint">Este elemento não tem uma fonte registrada (foi criado ou ajustado manualmente no editor).</p>
        ) : (
          <div className="space-y-3">
            {elemento.fontes.map((f) => (
              <div key={f.id} className="rounded-lg border border-line px-4 py-3">
                <div className="flex items-center justify-between text-xs text-ink-faint">
                  <span className="font-medium text-ink">{f.nomeFonte}</span>
                  <span>{f.tipo === 'transcricao' ? 'Transcrição' : 'Documento'}</span>
                </div>
                {f.participante && <p className="mt-1 text-xs text-ink-faint">Falante: {f.participante}</p>}
                {f.timestamp && <p className="text-xs text-ink-faint">Instante: {f.timestamp}</p>}
                {f.pagina && <p className="text-xs text-ink-faint">Página: {f.pagina}</p>}
                <blockquote className="mt-2 border-l-2 border-signal/40 pl-3 text-sm italic text-ink">"{f.trecho}"</blockquote>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
