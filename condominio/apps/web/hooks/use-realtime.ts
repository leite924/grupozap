'use client'

import { useEffect } from 'react'
import { createClient } from '@condoos/supabase/client'

interface RealtimeOptions {
  table: string
  schema?: string
  filter?: string
  onInsert?: (record: any) => void
  onUpdate?: (record: any) => void
  onDelete?: (record: any) => void
}

export function useRealtime({ table, schema = 'public', filter, onInsert, onUpdate, onDelete }: RealtimeOptions) {
  useEffect(() => {
    const supabase = createClient()

    let channel = supabase
      .channel(`realtime:${table}`)
      .on(
        'postgres_changes' as any,
        {
          event: '*',
          schema,
          table,
          filter,
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT' && onInsert) onInsert(payload.new)
          if (payload.eventType === 'UPDATE' && onUpdate) onUpdate(payload.new)
          if (payload.eventType === 'DELETE' && onDelete) onDelete(payload.old)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table, schema, filter])
}
