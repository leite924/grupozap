import React from 'react'
import Link from 'next/link'
import { ArrowRight, Play, Star, BadgeCheck } from 'lucide-react'

export function LandingHero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-white selection:bg-blue-100">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fadeIn">
            <span className="flex h-2 w-2 rounded-full bg-primary"></span>
            <span className="text-sm font-bold text-primary uppercase tracking-widest">
              O Condomínio do Futuro Está Aqui
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-8 animate-fadeIn">
            Transforme a Gestão do seu Condomínio com <span className="text-primary italic">Inteligência</span> e Simplicidade
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-4xl mx-auto leading-relaxed animate-fadeIn delay-100">
            A solução definitiva para reduzir custos em até 40%, garantir segurança máxima 
            e eliminar o estresse da administração condominial de uma vez por todas.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 animate-fadeIn delay-200">
            <Link 
              href="/cadastro" 
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-extrabold py-5 px-10 rounded-full text-lg shadow-2xl shadow-primary/30 flex items-center justify-center gap-2 group transition-all transform hover:scale-105"
            >
              CONTRATAR AGORA
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <button 
              className="w-full sm:w-auto bg-white hover:bg-gray-50 text-gray-900 font-bold py-5 px-10 rounded-full text-lg border border-gray-200 flex items-center justify-center gap-2 group transition-all"
            >
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Play className="text-primary w-4 h-4 fill-primary" />
              </div>
              Ver Demonstração
            </button>
          </div>

          {/* Social Proof */}
          <div className="mt-16 flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 animate-fadeIn delay-300">
            <div className="flex items-center gap-2">
              <BadgeCheck className="text-primary w-6 h-6" />
              <span className="text-lg font-bold text-gray-900 uppercase tracking-widest">2.5k+ Prédios</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="text-yellow-400 w-5 h-5 fill-yellow-400" />
                ))}
              </div>
              <span className="text-lg font-bold text-gray-900 leading-none">4.9/5 Estrelas</span>
            </div>
          </div>
        </div>

        {/* Hero Visual Mockup */}
        <div className="mt-20 relative max-w-6xl mx-auto animate-fadeIn delay-400">
          <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-2xl -z-10 p-10 transform translate-y-10 scale-95"></div>
          <div className="bg-white border border-gray-100 rounded-3xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] p-4 md:p-6 overflow-hidden transform hover:-translate-y-2 transition-transform duration-500">
            <div className="bg-gray-50 border border-gray-100 rounded-2xl aspect-[16/9] flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent z-0"></div>
              {/* This would be an img or visual placeholder */}
              <div className="relative z-10 text-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Play className="text-primary w-10 h-10 fill-primary ml-1" />
                </div>
                <span className="text-xl font-bold text-gray-900 uppercase tracking-widest">Vídeo Institucional CondoOS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
