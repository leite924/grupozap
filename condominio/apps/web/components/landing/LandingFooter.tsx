import React from 'react'
import Link from 'next/link'
import { AppWindow, Instagram, Twitter, Linkedin, Facebook } from 'lucide-react'

export function LandingFooter() {
  const currentYear = new Date().getFullYear()

  const links = {
    Produto: ['Funcionalidades', 'Segurança', 'App Morador', 'Planos'],
    Suporte: ['Ajuda', 'Central de Suporte', 'Documentação', 'Políticas de Privacidade'],
    Empresa: ['Sobre Nós', 'Contato', 'Trabalhe Conosco', 'Blog']
  }

  return (
    <footer className="py-24 md:py-32 bg-gray-900 overflow-hidden text-white selection:bg-primary/30">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-16 md:gap-24 mb-20">
          
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-8 group">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <AppWindow className="text-white w-7 h-7" />
              </div>
              <span className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">
                CondoOS
              </span>
            </Link>
            
            <p className="text-xl text-gray-400 mb-10 leading-relaxed max-w-sm font-medium italic">
              "Redefinindo a maneira como gerimos nossos lares e comunidades através de tecnologia de ponta."
            </p>
            
            <div className="flex gap-6">
              {[Instagram, Twitter, Linkedin, Facebook].map((Icon, i) => (
                <div key={i} className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-primary hover:text-white transition-all cursor-pointer">
                  <Icon size={24} strokeWidth={2} />
                </div>
              ))}
            </div>
          </div>

          {Object.entries(links).map(([title, items], i) => (
            <div key={i}>
              <h5 className="text-xl font-black mb-8 tracking-widest uppercase text-primary/80">{title}</h5>
              <div className="flex flex-col gap-5">
                {items.map((item, j) => (
                  <Link 
                    key={j} 
                    href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                    className="text-lg text-gray-400 hover:text-white font-medium transition-colors"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="text-lg text-gray-500 font-medium">
             © {currentYear} CondoOS Inc. Todos os direitos reservados.
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 text-sm font-bold text-gray-600 uppercase tracking-widest">
             <Link href="#" className="hover:text-white transition-colors">Política de Privacidade</Link>
             <Link href="#" className="hover:text-white transition-colors">Termos de Uso</Link>
             <Link href="#" className="hover:text-white transition-colors">LGPD</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
