import { redirect } from 'next/navigation'
import { createClient } from '@condoos/supabase/server'
import { PanelSidebar } from '@/components/shared/panel-sidebar'

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'superadmin') {
    redirect('/login')
  }

  return (
    <div data-panel="superadmin" className="flex min-h-screen bg-background">
      <PanelSidebar
        panel="superadmin"
        title="Super Admin"
        userName={user.email ?? 'Super Admin'}
        condominioNome="CondoOS Platform"
        avatarInitials="SA"
        primaryColor="#111827"
      />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
