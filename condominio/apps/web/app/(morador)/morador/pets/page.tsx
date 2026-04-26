import { createClient } from '@condoos/supabase/server'
import { PetsClient } from '@/components/morador/pets-client'

export const metadata = { title: 'Meus Pets' }

export default async function MoradorPetsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: pets } = await supabase
    .from('pets')
    .select('*')
    .eq('morador_id', user.id)
    .eq('ativo', true)
    .order('criado_em', { ascending: false })

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Meus Pets</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cadastre seus animais para a portaria identificá-los e ajudar em emergências.
        </p>
      </div>
      <PetsClient pets={(pets as any) ?? []} />
    </div>
  )
}
