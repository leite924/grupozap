import { createClient } from '@condoos/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { JitsiRoom } from '@/components/sindico/jitsi-room'
import { iniciarReuniao } from '@/lib/actions/reunioes'

export const metadata = { title: 'Reunião — Síndico' }

export default async function ReuniaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: assembleia } = await supabase
    .from('assembleias')
    .select('id, titulo, condominio_id')
    .eq('id', id)
    .single()
  if (!assembleia) notFound()

  // Procura uma gravação ativa para esta assembleia
  const { data: ativa } = await supabase
    .from('gravacoes_reuniao')
    .select('id, sala_jitsi, jitsi_domain, encerrada_em')
    .eq('assembleia_id', id)
    .is('encerrada_em', null)
    .order('iniciada_em', { ascending: false })
    .maybeSingle()

  let gravacao = ativa as
    | { id: string; sala_jitsi: string; jitsi_domain: string; encerrada_em: string | null }
    | null

  if (!gravacao) {
    // Inicia uma nova
    const nova = await iniciarReuniao({ assembleia_id: id })
    gravacao = { ...nova, encerrada_em: null }
  }

  const { data: perfil } = await supabase
    .from('perfis')
    .select('nome, role')
    .eq('id', user.id)
    .single()
  const nome = (perfil as { nome: string } | null)?.nome ?? 'Convidado'
  const role = (perfil as { role: string } | null)?.role
  const isMod = ['sindico', 'admin', 'superadmin'].includes(role ?? '')

  return (
    <div className="animate-fadeIn">
      <PageHeader
        title={`Reunião — ${(assembleia as { titulo: string }).titulo}`}
        description="Vídeo via Jitsi Meet · Transcrição via Whisper · Ata gerada por IA"
      />

      <JitsiRoom
        gravacaoId={gravacao.id}
        salaJitsi={gravacao.sala_jitsi}
        jitsiDomain={gravacao.jitsi_domain}
        userName={nome}
        isModerator={isMod}
      />
    </div>
  )
}
