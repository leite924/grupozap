import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@condoos/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const secret = request.headers.get('asaas-access-token')

    if (secret !== process.env.ASAAS_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await request.json()
    const { event, payment } = payload

    const supabase = await createServiceClient()

    switch (event) {
      case 'PAYMENT_RECEIVED':
      case 'PAYMENT_CONFIRMED': {
        await supabase
          .from('cobrancas')
          .update({
            status: 'pago',
            pago_em: new Date().toISOString(),
          })
          .eq('asaas_id', payment.id)

        const { data: cobranca } = await supabase
          .from('cobrancas')
          .select('unidade_id')
          .eq('asaas_id', payment.id)
          .single()

        if (cobranca) {
          const { count } = await supabase
            .from('cobrancas')
            .select('*', { count: 'exact', head: true })
            .eq('unidade_id', cobranca.unidade_id)
            .in('status', ['pendente', 'vencido'])

          if ((count ?? 0) === 0) {
            await supabase
              .from('unidades')
              .update({ inadimplente: false })
              .eq('id', cobranca.unidade_id)
          }
        }
        break
      }

      case 'PAYMENT_OVERDUE': {
        const { data: cobranca } = await supabase
          .from('cobrancas')
          .update({ status: 'vencido' })
          .eq('asaas_id', payment.id)
          .select('unidade_id')
          .single()

        if (cobranca) {
          await supabase
            .from('unidades')
            .update({ inadimplente: true })
            .eq('id', cobranca.unidade_id)
        }
        break
      }

      case 'PAYMENT_DELETED':
      case 'PAYMENT_REFUNDED': {
        await supabase
          .from('cobrancas')
          .update({ status: 'cancelado' })
          .eq('asaas_id', payment.id)
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Asaas webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
