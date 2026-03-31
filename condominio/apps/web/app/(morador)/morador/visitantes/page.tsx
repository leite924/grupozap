'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@condoos/supabase/client'
import { formatDate } from '@condoos/utils/dates'

export default function MoradorVisitantesPage() {
  const [visitantes, setVisitantes] = useState<any[]>([])
  const [nome, setNome] = useState('')
  const [doc, setDoc] = useState('')
  const [validade, setValidade] = useState('')
  const [recorrente, setRecorrente] = useState(false)
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('visitantes_pre_autorizados')
        .select('*')
        .eq('morador_id', user.id)
        .eq('ativo', true)
        .order('criado_em', { ascending: false })
      setVisitantes(data ?? [])
    }
    load()
  }, [refresh])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
    if (!perfil) return
    const { data: unidade } = await supabase.from('unidades').select('id').eq('morador_id', user.id).single()
    if (!unidade) return

    const token = crypto.randomUUID()

    await supabase.from('visitantes_pre_autorizados').insert({
      condominio_id: perfil.condominio_id,
      unidade_id: unidade.id,
      morador_id: user.id,
      visitante_nome: nome,
      visitante_doc: doc || null,
      data_validade: validade || null,
      recorrente,
      qr_token: token,
      ativo: true,
    })

    setNome('')
    setDoc('')
    setValidade('')
    setRecorrente(false)
    setRefresh(r => !r)
    setLoading(false)
  }

  async function handleRevogar(id: string) {
    await supabase.from('visitantes_pre_autorizados').update({ ativo: false }).eq('id', id)
    setRefresh(r => !r)
  }

  return (
    <div className="animate-fadeIn space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Visitantes</h1>
        <p className="text-sm text-muted-foreground">Pré-autorize visitantes para facilitar o acesso</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="font-semibold text-foreground mb-4">Pré-autorizar Visitante</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Nome do Visitante *</label>
            <input value={nome} onChange={e => setNome(e.target.value)} required placeholder="Nome completo" className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Documento</label>
            <input value={doc} onChange={e => setDoc(e.target.value)} placeholder="CPF ou RG" className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Validade</label>
            <input type="date" value={validade} onChange={e => setValidade(e.target.value)} className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={recorrente} onChange={e => setRecorrente(e.target.checked)} className="rounded" />
            <span className="text-sm text-foreground">Acesso recorrente (sempre pode entrar)</span>
          </label>
          <button type="submit" disabled={loading} className="w-full h-10 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition disabled:opacity-50">
            {loading ? 'Salvando...' : 'Pré-autorizar'}
          </button>
        </form>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-foreground">Visitantes Autorizados</p>
        {visitantes.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">Nenhum visitante pré-autorizado</div>
        )}
        {visitantes.map(v => (
          <div key={v.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{v.visitante_nome}</p>
              <p className="text-xs text-muted-foreground">
                {v.recorrente ? 'Acesso permanente' : v.data_validade ? `Válido até ${formatDate(v.data_validade)}` : 'Sem data limite'}
              </p>
            </div>
            <button onClick={() => handleRevogar(v.id)} className="text-xs text-red-600 hover:underline flex-shrink-0">Revogar</button>
          </div>
        ))}
      </div>
    </div>
  )
}
