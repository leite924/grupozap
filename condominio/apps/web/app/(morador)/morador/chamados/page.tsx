'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@condoos/supabase/client'
import { formatRelative } from '@condoos/utils/dates'

const categorias = [
  { value: 'eletrico', label: 'Elétrico', icon: '⚡' },
  { value: 'hidraulico', label: 'Hidráulico', icon: '💧' },
  { value: 'estrutural', label: 'Estrutural', icon: '🏗️' },
  { value: 'limpeza', label: 'Limpeza', icon: '🧹' },
  { value: 'seguranca', label: 'Segurança', icon: '🔒' },
  { value: 'outros', label: 'Outros', icon: '📋' },
]

export default function MoradorChamadosPage() {
  const [chamados, setChamados] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [categoria, setCategoria] = useState('outros')
  const [prioridade, setPrioridade] = useState('media')
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('chamados')
        .select('*')
        .eq('solicitante_id', user.id)
        .order('criado_em', { ascending: false })
      setChamados(data ?? [])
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

    await supabase.from('chamados').insert({
      condominio_id: perfil.condominio_id,
      solicitante_id: user.id,
      titulo,
      descricao,
      categoria,
      prioridade,
      status: 'aberto',
      fotos: [],
    })

    setTitulo('')
    setDescricao('')
    setCategoria('outros')
    setPrioridade('media')
    setShowForm(false)
    setRefresh(r => !r)
    setLoading(false)
  }

  const statusColor: Record<string, string> = {
    aberto: 'bg-blue-100 text-blue-700',
    em_andamento: 'bg-yellow-100 text-yellow-700',
    resolvido: 'bg-green-100 text-green-700',
    cancelado: 'bg-gray-100 text-gray-700',
  }

  return (
    <div className="animate-fadeIn space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Meus Chamados</h1>
          <p className="text-sm text-muted-foreground">{chamados.length} chamados</p>
        </div>
        <button
          onClick={() => setShowForm(f => !f)}
          className="h-10 px-4 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition"
        >
          + Abrir Chamado
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold text-foreground mb-4">Novo Chamado</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Título *</label>
              <input value={titulo} onChange={e => setTitulo(e.target.value)} required placeholder="Descreva o problema..." className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Categoria</label>
              <div className="grid grid-cols-3 gap-2">
                {categorias.map(cat => (
                  <button key={cat.value} type="button" onClick={() => setCategoria(cat.value)}
                    className={`p-2 rounded-lg border text-center text-xs transition ${categoria === cat.value ? 'border-purple-500 bg-purple-50 text-purple-700 font-semibold' : 'border-border text-muted-foreground hover:bg-muted'}`}>
                    <div className="text-lg mb-0.5">{cat.icon}</div>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Prioridade</label>
              <select value={prioridade} onChange={e => setPrioridade(e.target.value)} className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Descrição *</label>
              <textarea value={descricao} onChange={e => setDescricao(e.target.value)} required rows={3} placeholder="Descreva o problema com detalhes..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 h-10 rounded-lg border border-border text-sm font-medium hover:bg-muted transition">Cancelar</button>
              <button type="submit" disabled={loading} className="flex-1 h-10 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition disabled:opacity-50">
                {loading ? 'Enviando...' : 'Enviar Chamado'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {chamados.length === 0 && !showForm && (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🔧</div>
            <p className="text-muted-foreground">Nenhum chamado aberto</p>
          </div>
        )}
        {chamados.map(c => (
          <div key={c.id} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-start justify-between">
              <p className="text-sm font-semibold text-foreground">{c.titulo}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-2 flex-shrink-0 ${statusColor[c.status] ?? ''}`}>
                {c.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.descricao}</p>
            <p className="text-xs text-muted-foreground mt-2">{formatRelative(c.criado_em)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
