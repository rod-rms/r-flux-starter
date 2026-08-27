import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

function formatarTempoRestante(ms: number) {
  if (ms <= 0) return '00:00'
  const totalSeg = Math.ceil(ms / 1000)
  const min = Math.floor(totalSeg / 60)
  const seg = totalSeg % 60
  return `${min.toString().padStart(2, '0')}:${seg.toString().padStart(2, '0')}`
}

export default function BannerConvidado() {
  const { ehConvidado, expiraEm } = useAuth()
  const [restante, setRestante] = useState<string>('30:00')

  useEffect(() => {
    if (!ehConvidado || !expiraEm) return
    const target = expiraEm
    function atualizar() {
      const ms = target.getTime() - Date.now()
      setRestante(formatarTempoRestante(ms))
    }
    atualizar()
    const id = setInterval(atualizar, 1000)
    return () => clearInterval(id)
  }, [ehConvidado, expiraEm])

  if (!ehConvidado) return null

  return (
    <div className="border-b border-amber bg-amber-soft px-4 py-2">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
        <div className="flex items-center gap-2 text-sm text-ink">
          <span className="rounded-full bg-amber px-2 py-0.5 text-[11px] font-semibold text-white">GUEST</span>
          <span>
            Sessão de convidado · tempo restante <strong className="text-signal">{restante}</strong>
          </span>
        </div>
        <p className="text-center text-xs text-ink-soft sm:text-right">
          Ao finalizar todos os dados inseridos serão apagados. Este IP só poderá usar o modo convidado novamente após 4h.
          <button
            disabled
            className="ml-2 text-xs text-ink-faint line-through"
            title="Criação de contas temporariamente suspensa."
          >
            Criar conta
          </button>
        </p>
      </div>
    </div>
  )
}
