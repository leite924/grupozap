import { createClient } from '@condoos/supabase/server'
import { VeiculosClient } from '@/components/morador/veiculos-client'

export const metadata = { title: 'Meus Veículos' }

export default async function MoradorVeiculosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: veiculos } = await supabase
    .from('veiculos')
    .select('*')
    .eq('morador_id', user.id)
    .eq('ativo', true)
    .order('criado_em', { ascending: false })

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">Meus Veículos</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cadastre seus carros, motos e bikes para liberação rápida na portaria.
        </p>
      </div>
      <VeiculosClient veiculos={(veiculos as any) ?? []} />
    </div>
  )
}
