'use client'

import { useTransition } from 'react'
import { updateReservaStatus } from '@/lib/actions/reservas'

export function ReservaActions({
  reservaId,
  aprovadorId,
}: {
  reservaId: string
  aprovadorId: string
}) {
  const [pending, startTransition] = useTransition()

  function action(status: 'confirmada' | 'cancelada') {
    startTransition(async () => {
      try {
        await updateReservaStatus(reservaId, status, aprovadorId)
      } catch (e) {
        alert(e instanceof Error ? e.message : 'Erro')
      }
    })
  }

  return (
    <div className="flex gap-2 justify-end">
      <button
        onClick={() => action('confirmada')}
        disabled={pending}
        className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 transition disabled:opacity-50"
      >
        {pending ? '...' : 'Aprovar'}
      </button>
      <button
        onClick={() => action('cancelada')}
        disabled={pending}
        className="text-xs px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600 transition disabled:opacity-50"
      >
        Recusar
      </button>
    </div>
  )
}
