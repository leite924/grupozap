import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Asaas webhook handler
serve(async (req) => {
  try {
    const webhookSecret = Deno.env.get('ASAAS_WEBHOOK_SECRET')

    // Validate webhook signature
    const signature = req.headers.get('asaas-access-token')
    if (signature !== webhookSecret) {
      return new Response('Unauthorized', { status: 401 })
    }

    const payload = await req.json()
    const { event, payment } = payload

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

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

        // Update unidade inadimplente status
        const { data: cobranca } = await supabase
          .from('cobrancas')
          .select('unidade_id, condominio_id')
          .eq('asaas_id', payment.id)
          .single()

        if (cobranca) {
          // Check if any other pending/overdue payments exist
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
        await supabase
          .from('cobrancas')
          .update({ status: 'vencido' })
          .eq('asaas_id', payment.id)

        const { data: cobranca } = await supabase
          .from('cobrancas')
          .select('unidade_id')
          .eq('asaas_id', payment.id)
          .single()

        if (cobranca) {
          await supabase
            .from('unidades')
            .update({ inadimplente: true })
            .eq('id', cobranca.unidade_id)
        }
        break
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
