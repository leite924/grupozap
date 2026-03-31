'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@condoos/supabase/client'
import { formatDateTime } from '@condoos/utils/dates'

export default function OcorrenciasPage() {
  const [chamados, setChamados] = useState<any[]>([])
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(false)
  const [condominioId, setCondominioId] = useState('')
  const [userId, setUserId] = useState('')

  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
      if (!perfil) return
      setCondominioId(perfil.condominio_id)
      setUserId(user.id)

      const { data } = await supabase
        .from('chamados')
        .select('*')
        .eq('condominio_id', perfil.condominio_id)
        .eq('categoria', 'seguranca')
        .order('criado_em', { ascending: false })
      setChamados(data ?? [])
    }
    load()
  }, [refresh])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.from('chamados').insert({
      condominio_id: condominioId,
      solicitante_id: userId,
      titulo,
      descricao,
      categoria: 'seguranca',
      status: 'aberto',
      prioridade: 'alta',
      fotos: [],
    })
    setTitulo('')
    setDescricao('')
    setRefresh(r => !r)
    setLoading(false)
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Ocorrências</h1>
        <p className="text-muted-foreground mt-1">Registre e acompanhe ocorrências de segurança</p>
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Registrar Ocorrência</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Título *</label>
            <input value={titulo} onChange={e => setTitulo(e.target.value)} required placeholder="Descreva brevemente o ocorrido" className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Descrição detalhada *</label>
            <textarea value={descricao} onChange={e => setDescricao(e.target.value)} required rows={4} placeholder="Descreva o ocorrido com detalhes..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none" />
          </div>
          <button type="submit" disabled={loading} className="w-full h-11 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50">
            {loading ? 'Registrando...' : '🚨 Registrar Ocorrência'}
          </button>
        </form>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Histórico de Ocorrências</h2>
        </div>
        <div className="divide-y divide-border">
          {chamados.length === 0 && <p className="text-center text-muted-foreground py-8 text-sm">Nenhuma ocorrência registrada</p>}
          {chamados.map(c => (
            <div key={c.id} className="px-6 py-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">{c.titulo}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.descricao}</p>
                </div>
                <span className="text-xs text-muted-foreground flex-shrink-0 ml-4">{formatDateTime(c.criado_em)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
