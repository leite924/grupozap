import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient } from '@condoos/supabase/server'
import { ConviteAceitarClient } from '@/components/convite/convite-aceitar-client'

export const metadata = { title: 'Convite — CondoOS' }

export default async function ConvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  // Valida convite via service role (sem RLS) — token funciona como auth
  const service = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data: convite } = await service
    .from('convites_admin')
    .select('id, condominio_id, email, mensagem, expira_em, aceito_em, cancelado_em, condominios:condominio_id(nome, slug, cidade, estado)')
    .eq('token', token)
    .maybeSingle()

  // Verifica se está logado e qual é o e-mail
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <ConviteAceitarClient
          token={token}
          convite={(convite as any) ?? null}
          userEmail={user?.email ?? null}
        />
      </div>
    </div>
  )
}
