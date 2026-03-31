import React from 'react'
import { ShieldCheck, Lock, Landmark, CheckCircle2, BadgeCheck } from 'lucide-react'

export function LandingSecurity() {
  return (
    <section id="security" className="py-24 md:py-32 bg-white selection:bg-blue-100 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 text-center max-w-5xl mx-auto mb-20 animate-fadeIn">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-8 mx-auto">
          <ShieldCheck className="text-emerald-500 w-4 h-4" />
          <span className="text-sm font-bold text-emerald-500 uppercase tracking-widest leading-none">
            Segurança & Conformidade
          </span>
        </div>
        
        <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.2] mb-8">
          Segurança de <span className="text-emerald-500">Nível Bancário</span> e 100% LGPD
        </h2>
        
        <p className="text-xl md:text-2xl text-gray-600 mb-16 leading-relaxed">
          Protegemos os dados do seu condomínio com o que há de mais moderno em 
          tecnologia de segurança da informação.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 animate-fadeIn delay-100 text-left">
          {[
            { title: 'Dados Criptografados', desc: 'Protocolos de segurança militares para proteger informações confidenciais.' },
            { title: 'Backups Diários', desc: 'Backup automático e redundância para garantir que nenhum dado seja perdido.' },
            { title: 'Totalmente LGPD', desc: 'Conformidade com a Lei Geral de Proteção de Dados para sua tranquilidade.' },
            { title: 'Cloud de Alta Performance', desc: 'Hospedagem em servidores robustos com 99.9% de uptime garantido.' }
          ].map((item, i) => (
            <div key={i} className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:bg-white hover:shadow-xl transition-all duration-300">
               <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0 text-emerald-500 mb-6">
                 <CheckCircle2 size={24} />
               </div>
               <h4 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">{item.title}</h4>
               <p className="text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Integration logos placeholder */}
        <div className="mt-24 pt-16 border-t border-gray-100">
           <div className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em] mb-12">Integrações Certificadas</div>
           <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
              <div className="text-3xl font-black flex items-center gap-2">Asaas</div>
              <div className="text-3xl font-black flex items-center gap-2 underline">WhatsApp</div>
              <div className="text-2xl font-black">BANCO ITAÚ</div>
              <div className="text-2xl font-black">BRADESCO</div>
           </div>
        </div>
      </div>
    </section>
  )
}
