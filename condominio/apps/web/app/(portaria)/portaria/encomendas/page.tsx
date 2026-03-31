'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@condoos/supabase/client'
import { formatDateTime } from '@condoos/utils/dates'

export default function EncomendasPage() {
  const [encomendas, setEncomendas] = useState<any[]>([])
  const [unidades, setUnidades] = useState<any[]>([])
  const [condominioId, setCondominioId] = useState<string>('')
  const [userId, setUserId] = useState<string>('')
  const [remetente, setRemetente] = useState('')
  const [unidadeId, setUnidadeId] = useState('')
  const [descricao, setDescricao] = useState('')
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
      if (!perfil) return
      const cid = perfil.condominio_id
      setCondominioId(cid)
      setUserId(user.id)

      const [{ data: enc }, { data: unis }] = await Promise.all([
        supabase.from('encomendas').select('*, unidades(bloco, numero)').eq('condominio_id', cid).order('recebida_em', { ascending: false }),
        supabase.from('unidades').select('id, bloco, numero').eq('condominio_id', cid).order('numero'),
      ])
      setEncomendas(enc ?? [])
      setUnidades(unis ?? [])
    }
    load()
  }, [refresh])

  async function handleRegistrar(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.from('encomendas').insert({
      condominio_id: condominioId,
      unidade_id: unidadeId,
      porteiro_id: userId,
      remetente,
      descricao: descricao || null,
      recebida_em: new Date().toISOString(),
      status: 'aguardando',
    })
    setRemetente('')
    setUnidadeId('')
    setDescricao('')
    setRefresh(r => !r)
    setLoading(false)
  }

  async function handleRetirada(id: string) {
    await supabase.from('encomendas').update({
      status: 'retirada',
      retirada_em: new Date().toISOString(),
    }).eq('id', id)
    setRefresh(r => !r)
  }

  const aguardando = encomendas.filter(e => e.status === 'aguardando')
  const retiradas = encomendas.filter(e => e.status === 'retirada')

  return (
    <div className="animate-fadeIn space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Encomendas</h1>
        <p className="text-muted-foreground mt-1">Controle de recebimento e entrega de pacotes</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5 text-center">
          <p className="text-4xl font-bold text-orange-700">{aguardando.length}</p>
          <p className="text-sm text-orange-600 mt-1">Aguardando retirada</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="text-4xl font-bold text-foreground">{retiradas.length}</p>
          <p className="text-sm text-muted-foreground mt-1">Retiradas hoje</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Registrar Encomenda</h2>
        <form onSubmit={handleRegistrar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Remetente *</label>
            <input value={remetente} onChange={e => setRemetente(e.target.value)} required placeholder="Ex: Amazon, Correios..." className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Unidade Destino *</label>
            <select value={unidadeId} onChange={e => setUnidadeId(e.target.value)} required className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Selecione...</option>
              {unidades.map(u => (
                <option key={u.id} value={u.id}>{u.bloco ? `${u.bloco} / ${u.numero}` : `Ap. ${u.numero}`}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Descrição</label>
            <input value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Caixa, sacola, envelope..." className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={loading} className="w-full h-11 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-700 transition disabled:opacity-50">
              {loading ? 'Registrando...' : '📦 Registrar Encomenda'}
            </button>
          </div>
        </form>
      </div>

      {/* Aguardando */}
      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Aguardando Retirada</h2>
        </div>
        <div className="divide-y divide-border">
          {aguardando.length === 0 && <p className="text-center text-muted-foreground py-8 text-sm">Nenhuma encomenda aguardando</p>}
          {aguardando.map(e => (
            <div key={e.id} className="flex items-center gap-4 px-6 py-4">
              <div className="text-2xl">📦</div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{e.remetente}</p>
                <p className="text-xs text-muted-foreground">
                  {(e.unidades as { bloco: string | null; numero: string } | null)?.bloco ? `${(e.unidades as { bloco: string | null; numero: string } | null)!.bloco} / ${(e.unidades as { bloco: string | null; numero: string } | null)!.numero}` : `Ap. ${(e.unidades as { bloco: string | null; numero: string } | null)?.numero}`}
                  {e.descricao ? ` • ${e.descricao}` : ''}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateTime(e.recebida_em)}</p>
              </div>
              <button onClick={() => handleRetirada(e.id)} className="flex-shrink-0 h-9 px-4 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition">
                ✓ Retirada
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
