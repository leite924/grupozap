import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { create, getNumericDate } from 'https://deno.land/x/djwt@v3.0.1/mod.ts'

serve(async (req) => {
  try {
    const { visitante_id, validade_horas = 24 } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { data: visitante, error } = await supabase
      .from('visitantes_pre_autorizados')
      .select('*')
      .eq('id', visitante_id)
      .single()

    if (error || !visitante) {
      return new Response(JSON.stringify({ error: 'Visitante não encontrado' }), { status: 404 })
    }

    const secret = Deno.env.get('SUPABASE_JWT_SECRET')!
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign', 'verify'],
    )

    const token = await create(
      { alg: 'HS256', typ: 'JWT' },
      {
        sub: visitante_id,
        condominio_id: visitante.condominio_id,
        unidade_id: visitante.unidade_id,
        visitante_nome: visitante.visitante_nome,
        exp: getNumericDate(validade_horas * 3600),
      },
      key,
    )

    // Update visitante with new QR token
    await supabase
      .from('visitantes_pre_autorizados')
      .update({ qr_token: token })
      .eq('id', visitante_id)

    return new Response(JSON.stringify({ token, qr_url: `${Deno.env.get('APP_URL')}/portaria/qr/${token}` }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
