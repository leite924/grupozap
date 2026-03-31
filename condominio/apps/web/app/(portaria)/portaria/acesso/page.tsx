'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@condoos/supabase/client'
import { formatDateTime } from '@condoos/utils/dates'

export default function AcessoPage() {
  const [nome, setNome] = useState('')
  const [doc, setDoc] = useState('')
  const [unidade, setUnidade] = useState('')
  const [motivo, setMotivo] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [acessosHoje, setAcessosHoje] = useState<any[]>([])
  const [unidades, setUnidades] = useState<any[]>([])

  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
      if (!perfil) return

      const today = new Date().toISOString().split('T')[0]

      const [{ data: acessos }, { data: unis }] = await Promise.all([
        supabase.from('acessos').select('*').eq('condominio_id', perfil.condominio_id).gte('entrada_em', today + 'T00:00:00').order('entrada_em', { ascending: false }),
        supabase.from('unidades').select('id, bloco, numero').eq('condominio_id', perfil.condominio_id).order('numero'),
      ])

      setAcessosHoje(acessos ?? [])
      setUnidades(unis ?? [])
    }
    load()
  }, [success])

  async function handleRegistrar(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: perfil } = await supabase.from('perfis').select('condominio_id').eq('id', user.id).single()
    if (!perfil) return

    await supabase.from('acessos').insert({
      condominio_id: perfil.condominio_id,
      visitante_nome: nome,
      visitante_doc: doc || null,
      unidade_destino: unidade,
      porteiro_id: user.id,
      entrada_em: new Date().toISOString(),
      motivo: motivo || null,
    })

    setNome('')
    setDoc('')
    setUnidade('')
    setMotivo('')
    setSuccess(s => !s)
    setLoading(false)
  }

  async function handleSaida(id: string) {
    await supabase.from('acessos').update({ saida_em: new Date().toISOString() }).eq('id', id)
    setSuccess(s => !s)
  }

  const dentroCondominio = acessosHoje.filter(a => !a.saida_em)

  return (
    <div className="animate-fadeIn space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Controle de Acesso</h1>
        <p className="text-muted-foreground mt-1">Registre entradas e saídas de visitantes</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-cyan-50 border border-cyan-200 rounded-xl p-5 text-center">
          <p className="text-4xl font-bold text-cyan-700">{dentroCondominio.length}</p>
          <p className="text-sm text-cyan-600 mt-1">Pessoas no condomínio agora</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="text-4xl font-bold text-foreground">{acessosHoje.length}</p>
          <p className="text-sm text-muted-foreground mt-1">Entradas hoje</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-6">
        <h2 className="font-semibold text-foreground mb-4">Registrar Entrada</h2>
        <form onSubmit={handleRegistrar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Nome do Visitante *</label>
            <input
              value={nome}
              onChange={e => setNome(e.target.value)}
              required
              placeholder="Nome completo"
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Documento</label>
            <input
              value={doc}
              onChange={e => setDoc(e.target.value)}
              placeholder="CPF ou RG"
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Unidade Destino *</label>
            <select
              value={unidade}
              onChange={e => setUnidade(e.target.value)}
              required
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Selecione...</option>
              {unidades.map(u => (
                <option key={u.id} value={u.id}>
                  {u.bloco ? `${u.bloco} / ${u.numero}` : `Ap. ${u.numero}`}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Motivo da visita</label>
            <input
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              placeholder="Ex: Entrega, visita, serviço..."
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-700 transition disabled:opacity-50 text-base"
            >
              {loading ? 'Registrando...' : '🚪 Registrar Entrada'}
            </button>
          </div>
        </form>
      </div>

      {/* Dentro do condomínio agora */}
      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Dentro do Condomínio Agora</h2>
        </div>
        <div className="divide-y divide-border">
          {dentroCondominio.length === 0 && (
            <p className="text-center text-muted-foreground py-8 text-sm">Nenhum visitante no momento</p>
          )}
          {dentroCondominio.map(a => (
            <div key={a.id} className="flex items-center gap-4 px-6 py-4">
              <div className="h-10 w-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold text-sm flex-shrink-0">
                {a.visitante_nome.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{a.visitante_nome}</p>
                <p className="text-xs text-muted-foreground">
                  Entrada: {formatDateTime(a.entrada_em)} {a.motivo ? `• ${a.motivo}` : ''}
                </p>
              </div>
              <button
                onClick={() => handleSaida(a.id)}
                className="flex-shrink-0 h-9 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition"
              >
                Registrar Saída
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
