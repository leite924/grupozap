import React from 'react'
import { Smartphone, CheckCircle2, Ticket, Calendar, Bell, Users } from 'lucide-react'

export function LandingApp() {
  const steps = [
    { title: 'Reservas Instantâneas', desc: 'Reserve o salão de festas ou churrasqueira em segundos.', icon: <Calendar size={18} /> },
    { title: 'Acesso Digital', desc: 'Gere QR Codes para visitantes direto pelo celular.', icon: <Ticket size={18} /> },
    { title: 'Comunicados Reais', desc: 'Receba notificações push de avisos e encomendas.', icon: <Bell size={18} /> },
    { title: 'Enquetes e Votação', desc: 'Participe das assembleias virtuais onde estiver.', icon: <Users size={18} /> }
  ]

  return (
    <section id="app" className="py-24 md:py-32 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">
          <div className="order-2 lg:order-1 animate-fadeIn relative flex justify-center">
             {/* Visual Smartphone Placeholder */}
             <div className="absolute -inset-10 bg-rose-500/5 rounded-full blur-3xl -z-10"></div>
             <div className="w-80 h-[600px] bg-gray-900 rounded-[3rem] border-[8px] border-gray-800 shadow-2xl p-6 relative overflow-hidden transform group hover:rotate-3 transition-transform duration-500 backdrop-blur-3xl">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-gray-800 rounded-b-2xl z-20"></div>
                
                {/* App Content */}
                <div className="bg-white h-full w-full rounded-[2rem] overflow-hidden p-6 flex flex-col justify-between">
                   <div className="flex items-center justify-between mt-6">
                      <div className="text-gray-900 text-lg font-extrabold tracking-tight">Olá, Henrique!</div>
                      <div className="w-10 h-10 bg-gray-100 rounded-full"></div>
                   </div>
                   
                   <div className="space-y-4 my-8">
                      <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                         <div className="text-xs font-bold text-primary mb-1 uppercase tracking-widest">Seu Próximo Boleto</div>
                         <div className="text-2xl font-extrabold text-gray-900 tracking-tight">R$ 540,00</div>
                         <div className="mt-2 flex gap-2">
                            <span className="text-[10px] bg-primary text-white font-bold px-2 py-0.5 rounded-full uppercase">PAGAR AGORA</span>
                         </div>
                      </div>
                      
                      <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-3">
                         <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500">
                            <Bell size={20} />
                         </div>
                         <div>
                            <div className="text-xs font-bold text-gray-500">Aviso</div>
                            <div className="text-sm font-extrabold text-gray-900">Sua encomenda chegou!</div>
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                         <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
                            <Calendar className="text-primary mx-auto mb-2" size={24} />
                            <div className="text-[10px] font-bold text-gray-900">RESERVAS</div>
                         </div>
                         <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
                            <Ticket className="text-rose-500 mx-auto mb-2" size={24} />
                            <div className="text-[10px] font-bold text-gray-900">QR CODE</div>
                         </div>
                      </div>
                   </div>
                   
                   <div className="mt-auto flex justify-center py-4">
                      <div className="w-32 h-1 bg-gray-200 rounded-full"></div>
                   </div>
                </div>
             </div>
          </div>

          <div className="order-1 lg:order-2 animate-fadeIn">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 mb-8">
              <Smartphone className="text-rose-500 w-4 h-4" />
              <span className="text-sm font-bold text-rose-500 uppercase tracking-widest">Morador Engajado</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-8">
              O Condomínio na Palma da sua Mão
            </h2>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed">
              O aplicativo mais completo do mercado. Proporcione uma experiência de luxo 
              para seus moradores e simplifique a comunicação oficial.
            </p>
            
            <div className="space-y-6">
              {steps.map((step, i) => (
                <div key={i} className="flex gap-5 items-start p-6 bg-white border border-gray-100 rounded-3xl shadow-lg shadow-gray-100 hover:shadow-xl hover:-translate-x-2 transition-all duration-300">
                  <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center flex-shrink-0 text-rose-500">
                    {step.icon}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-1 tracking-tight leading-none">{step.title}</h4>
                    <p className="text-lg text-gray-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
