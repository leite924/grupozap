import React from 'react'
import { Check, ArrowRight, Star, Award, Zap } from 'lucide-react'
import Link from 'next/link'

export function LandingPricing() {
  const plans = [
    {
      name: 'Essencial',
      price: '249',
      recommended: false,
      features: ['Até 50 unidades', 'Gestão Financeira Básica', 'Reserva de Áreas', 'Mural Digital', 'Suporte por E-mail'],
      icon: <Zap size={24} className="text-gray-400" />
    },
    {
      name: 'Profissional',
      price: '499',
      recommended: true,
      features: ['Unidades Ilimitadas', 'Todas as Funções Financeiras', 'Controle de Acesso Portaria', 'Assembleia Virtual', 'App do Morador Full', 'Suporte Prioritário'],
      icon: <Award size={24} className="text-primary" />
    },
    {
      name: 'Enterprise',
      price: '999',
      recommended: false,
      features: ['Multicondomínios', 'Consultoria de Migração', 'Treinamento Presencial', 'API para Integrações', 'Gerente de Conta Dedicado'],
      icon: <Star size={24} className="text-amber-500" />
    }
  ]

  return (
    <section id="pricing" className="py-24 md:py-32 bg-gray-50 overflow-hidden selection:bg-blue-100">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-4xl mx-auto mb-20 animate-fadeIn">
          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.2] mb-6">
            O Plano Perfeito para o seu <span className="text-primary italic underline">Condomínio</span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 leading-relaxed">
            Transparência total. Sem pegadinhas ou custos ocultos. 
            Escolha o plano que melhor se adapta ao seu tamanho e necessidades.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 animate-fadeIn delay-100 items-stretch">
          {plans.map((plan, i) => (
            <div 
              key={i} 
              className={`relative bg-white p-10 rounded-[3rem] border border-gray-100 flex flex-col justify-between shadow-xl shadow-gray-200/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 ${
                plan.recommended ? 'scale-105 border-primary/20 z-10' : ''
              }`}
            >
              {plan.recommended && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold uppercase tracking-widest px-6 py-2 rounded-full shadow-lg">
                  Mais Escolhido
                </div>
              )}
              
              <div>
                <div className="flex items-center justify-between mb-8">
                   <div className="text-gray-900 text-2xl font-black uppercase tracking-widest leading-none">{plan.name}</div>
                   <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                      {plan.icon}
                   </div>
                </div>
                
                <div className="mb-8">
                   <div className="flex items-baseline gap-1">
                      <span className="text-gray-400 text-2xl font-bold">R$</span>
                      <span className="text-6xl font-black text-gray-900 tracking-tight leading-[1.1]">{plan.price}</span>
                      <span className="text-gray-400 text-xl font-bold">/mês</span>
                   </div>
                   <div className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest leading-none">Pagamento Anual</div>
                </div>

                <div className="space-y-4 mb-12">
                   {plan.features.map((feature, j) => (
                      <div key={j} className="flex gap-3 items-center group">
                         <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                            <Check size={14} strokeWidth={3} />
                         </div>
                         <span className="text-lg text-gray-600 font-medium">{feature}</span>
                      </div>
                   ))}
                </div>
              </div>

              <Link 
                href="/cadastro" 
                className={`w-full font-extrabold py-5 px-8 rounded-full text-center text-lg transition-all shadow-xl shadow-primary/10 flex items-center justify-center gap-2 group transform active:scale-95 ${
                  plan.recommended 
                    ? 'bg-primary text-white hover:bg-primary/90' 
                    : 'bg-white border border-gray-200 text-gray-900 hover:bg-gray-50'
                }`}
              >
                COMEÇAR AGORA
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
