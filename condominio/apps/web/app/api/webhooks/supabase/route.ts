import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@condoos/supabase/server'

// Called by Supabase Database Webhooks for real-time events
export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const { type, table, record, old_record } = payload

    // Log significant events
    console.log(`Supabase webhook: ${type} on ${table}`, record?.id)

    // Handle cobranca vencida notification
    if (table === 'cobrancas' && type === 'UPDATE' && record?.status === 'vencido') {
      const supabase = await createServiceClient()

      // Get morador to notify
      const { data: unidade } = await supabase
        .from('unidades')
        .select('morador_id, condominios(nome)')
        .eq('id', record.unidade_id)
        .single()

      if (unidade?.morador_id) {
        // Send push notification via Edge Function
        await supabase.functions.invoke('send-notification', {
          body: {
            user_ids: [unidade.morador_id],
            title: '⚠️ Cobrança Vencida',
            message: `Sua taxa de condomínio está vencida. Regularize para evitar multas.`,
            data: { cobranca_id: record.id },
          },
        })
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
