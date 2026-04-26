import { createClient } from '@condoos/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { PontoBatedor } from '@/components/portaria/ponto-batedor'

export const metadata = { title: 'Bater Ponto — Portaria' }

const TIPO_LABEL: Record<string, string> = {
  entrada: 'Entrada',
  saida_intervalo: 'Saída p/ intervalo',
  volta_intervalo: 'Retorno do intervalo',
  saida: 'Saída',
}

export default async function PontoPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: funcionario } = await supabase
    .from('funcionarios')
    .select('id, nome, cargo, matricula, ativo, foto_cadastro_url')
    .eq('perfil_id', user.id)
    .single()

  const { data: config } = await supabase
    .from('ponto_configuracoes')
    .select('latitude, longitude, raio_metros, exigir_foto, exigir_localizacao, fuso_horario, razao_social')
    .eq('condominio_id', user.user_metadata?.condominio_id ?? '')
    .single()

  const inicioHoje = new Date()
  inicioHoje.setHours(0, 0, 0, 0)

  const { data: marcacoes } = funcionario
    ? await supabase
        .from('registros_ponto')
        .select('id, nsr, tipo, marcado_em, comprovante_numero, dentro_geofence, distancia_metros')
        .eq('funcionario_id', funcionario.id)
        .gte('marcado_em', inicioHoje.toISOString())
        .order('marcado_em', { ascending: true })
    : { data: [] as Array<{ id: string; nsr: number; tipo: string; marcado_em: string; comprovante_numero: string; dentro_geofence: boolean | null; distancia_metros: number | null }> }

  const tipoSugerido: 'entrada' | 'saida_intervalo' | 'volta_intervalo' | 'saida' = (() => {
    const tipos = (marcacoes ?? []).map((m) => m.tipo)
    if (!tipos.includes('entrada')) return 'entrada'
    if (!tipos.includes('saida_intervalo')) return 'saida_intervalo'
    if (!tipos.includes('volta_intervalo')) return 'volta_intervalo'
    return 'saida'
  })()

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title="Bater Ponto"
        description="Registro Eletrônico de Ponto por Programa (REP-P) — Portaria MTP nº 671/2021"
      />

      {!funcionario && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-800 dark:text-amber-200">
          Você ainda não tem cadastro como funcionário deste condomínio. Solicite ao síndico.
        </div>
      )}

      {funcionario && !config && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-800 dark:text-amber-200">
          O síndico ainda não cadastrou a localização do condomínio para validação do ponto.
        </div>
      )}

      {funcionario && config && (
        <PontoBatedor
          funcionario={{ nome: funcionario.nome, cargo: funcionario.cargo, matricula: funcionario.matricula }}
          config={config}
          tipoSugerido={tipoSugerido}
        />
      )}

      {/* Histórico do dia */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Marcações de hoje</h2>
        </div>
        <div className="divide-y divide-border">
          {(marcacoes ?? []).length === 0 && (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              Nenhuma marcação registrada hoje
            </p>
          )}
          {marcacoes?.map((m) => (
            <div key={m.id} className="px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-muted-foreground">NSR {m.nsr}</span>
                <span className="text-sm font-medium text-foreground">{TIPO_LABEL[m.tipo] ?? m.tipo}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono text-foreground">
                  {new Date(m.marcado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
                <p className="text-[10px] text-muted-foreground font-mono">
                  Comprovante {m.comprovante_numero}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
