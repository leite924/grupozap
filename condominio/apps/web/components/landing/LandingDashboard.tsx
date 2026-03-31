import React from 'react'
import { BarChart3, Users, PieChart, Activity, Bell, Calendar } from 'lucide-react'

export function LandingDashboard() {
  return (
    <section className="py-24 md:py-32 bg-white selection:bg-blue-100 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">
          <div className="animate-fadeIn delay-100">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <Activity className="text-primary w-4 h-4" />
              <span className="text-sm font-bold text-primary uppercase tracking-widest text-[11px]">
                Controle Total
              </span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-8">
              O Painel Administrativo que o Síndico Sempre Sonhou
            </h2>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed">
              Diga adeus às planilhas complexas. Com o CondoOS, você tem uma visão analítica 
              de 360º de tudo o que acontece no prédio em tempo real.
            </p>
            
            <div className="space-y-6">
              {[
                { title: 'Gestão de Inadimplência', desc: 'Alertas automáticos e visualização de históricos de pagamento.' },
                { title: 'Monitoramento de Visitas', desc: 'Registro digital de entradas e saídas na palma da sua mão.' },
                { title: 'Ocupação de Áreas', desc: 'Dashboard de uso das áreas comuns e fluxo de pessoas.' }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 mb-1">{item.title}</h4>
                    <p className="text-lg text-gray-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-fadeIn delay-200">
            {/* Visual Dashboard Placeholder */}
            <div className="absolute -inset-10 bg-primary/5 rounded-full blur-3xl -z-10"></div>
            <div className="bg-white border border-gray-100 rounded-3xl shadow-2xl p-6 overflow-hidden transform hover:scale-105 transition-transform duration-500">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <div className="text-gray-500 text-sm font-bold uppercase mb-2">Despesas Mensais</div>
                  <div className="text-3xl font-extrabold text-gray-900 tracking-tight">R$ 14.500,00</div>
                  <div className="mt-2 text-emerald-500 text-sm font-bold flex items-center gap-1">
                    <Activity size={14} /> -12% vs mês anterior
                  </div>
                </div>
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <div className="text-gray-500 text-sm font-bold uppercase mb-2">Inadimplência</div>
                  <div className="text-3xl font-extrabold text-rose-500 tracking-tight">2.4%</div>
                  <div className="mt-2 text-rose-500 text-sm font-bold flex items-center gap-1">
                    <Activity size={14} /> +0.5% vs histórico
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 h-64 relative overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-gray-900 font-bold tracking-tight">Fluxo de Caixa</div>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-primary rounded-full"></div>
                    <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                  </div>
                </div>
                <div className="flex items-end gap-2 h-32 px-4">
                  {[40, 60, 30, 80, 50, 90, 70, 85].map((h, i) => (
                    <div key={i} className="flex-1 bg-primary/20 hover:bg-primary transition-colors rounded-t-lg" style={{ height: `${h}%` }}></div>
                  ))}
                </div>
              </div>

              {/* Floating notification element */}
              <div className="absolute top-20 -right-10 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 animate-fadeIn animate-bounce delay-500 hidden md:flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center text-rose-500">
                  <Bell size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-500">Nova Mensagem</div>
                  <div className="text-sm font-extrabold text-gray-900">Salão de Festas: Reserva Solicitada</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
