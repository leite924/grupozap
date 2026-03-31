import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface NotificationPayload {
  user_ids: string[]
  title: string
  message: string
  data?: Record<string, string>
}

serve(async (req) => {
  try {
    const { user_ids, title, message, data }: NotificationPayload = await req.json()

    const oneSignalAppId = Deno.env.get('ONESIGNAL_APP_ID')!
    const oneSignalKey = Deno.env.get('ONESIGNAL_REST_API_KEY')!

    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${oneSignalKey}`,
      },
      body: JSON.stringify({
        app_id: oneSignalAppId,
        include_external_user_ids: user_ids,
        headings: { en: title, pt: title },
        contents: { en: message, pt: message },
        data: data ?? {},
      }),
    })

    const result = await response.json()

    return new Response(JSON.stringify({ success: true, result }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
