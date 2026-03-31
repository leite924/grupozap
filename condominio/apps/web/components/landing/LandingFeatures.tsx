import React from 'react'
import { 
  BarChart3, 
  Users, 
  Smartphone, 
  ShieldCheck, 
  MessageSquare,
  Landmark,
  CreditCard,
  Bell,
  Clock,
  Briefcase
} from 'lucide-react'

export function LandingFeatures() {
  const features = [
    {
      title: 'Controle Financeiro Transparente',
      description: 'Gestão completa de despesas, receitas e inadimplência em tempo real. Relatórios automáticos para síndico e conselho.',
      icon: <Landmark className="text-primary w-10 h-10" />,
      tag: 'Financeiro'
    },
    {
      title: 'Comunicação Sem Ruídos',
      description: 'Mural de avisos digital, assembleias virtuais e chat direto. Elimine o excesso de grupos de WhatsApp e mantenha o oficial.',
      icon: <MessageSquare className="text-indigo-500 w-10 h-10" />,
      tag: 'Social'
    },
    {
      title: 'Reserva de Áreas Comuns',
      description: 'Sistema inteligente para reserva de salão de festas, churrasqueiras e quadras, com regras de uso e taxas automáticas.',
      icon: <Clock className="text-cyan-500 w-10 h-10" />,
      tag: 'Gestão'
    },
    {
      title: 'Controle de Acesso 24h',
      description: 'Gestão de visitantes, prestadores de serviços e entregas integrada com a portaria para segurança total do prédio.',
      icon: <ShieldCheck className="text-emerald-500 w-10 h-10" />,
      tag: 'Segurança'
    },
    {
      title: 'Aplicativo do Morador',
      description: 'Tudo na palma da mão: boletos, avisos de encomendas, abertura de chamados e notícias do condomínio.',
      icon: <Smartphone className="text-rose-500 w-10 h-10" />,
      tag: 'Mobile'
    },
    {
      title: 'Gestão de Prestadores',
      description: 'Controle contratos, manutenções preventivas e cronogramas de limpeza com lembretes automáticos para o síndico.',
      icon: <Briefcase className="text-amber-500 w-10 h-10" />,
      tag: 'Operacional'
    }
  ]

  return (
    <section id="features" className="py-24 md:py-32 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-4xl mx-auto mb-20 animate-fadeIn">
          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.2] mb-6">
            Por que escolher o <span className="text-primary">CondoOS</span>?
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 leading-relaxed">
            Uma plataforma completa, robusta e modular, desenhada para atender desde pequenos 
            prédios até grandes complexos residenciais e comerciais.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 animate-fadeIn delay-100">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="group bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-300"
            >
              <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary/10 transition-colors">
                {feature.icon}
              </div>
              
              <div className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold uppercase tracking-widest rounded-full mb-4 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                {feature.tag}
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight leading-[1.3]">
                {feature.title}
              </h3>
              
              <p className="text-lg text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
