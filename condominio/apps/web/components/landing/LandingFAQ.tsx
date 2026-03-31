import React, { useState } from 'react'
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react'

export function LandingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const faqs = [
    {
      question: 'O CondoOS serve para condomínios comerciais ou mistos?',
      answer: 'Sim! O CondoOS foi desenvolvido para ser modular. Ele atende perfeitamente condomínios residenciais de todos os tamanhos, condomínios de casas, comerciais e mistos.'
    },
    {
      question: 'Terei suporte na migração dos dados do sistema antigo?',
      answer: 'Com certeza. Oferecemos consultoria gratuita para importação de dados no plano Profissional e Enterprise, garantindo que você não perca históricos financeiros ou de moradores.'
    },
    {
      question: 'Existe fidelidade ou multa de cancelamento?',
      answer: 'Não. Acreditamos na qualidade do nosso produto. Você pode cancelar sua assinatura a qualquer momento, sem taxas de fidelidade ou multas escondidas.'
    },
    {
      question: 'O aplicativo do morador é gratuito?',
      answer: 'Sim! Uma vez que o condomínio assina o plano Profissional ou Enterprise, todos os moradores ganham acesso gratuito e ilimitado ao aplicativo para iOS e Android.'
    },
    {
      question: 'Como funciona a segurança dos dados financeiros?',
      answer: 'Utilizamos criptografia de ponta a ponta e backups redundantes. Todos os seus dados financeiros são tratados com rigor máximo de segurança, seguindo padrões bancários.'
    }
  ]

  return (
    <section id="faq" className="py-24 md:py-32 bg-white selection:bg-blue-100 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-8 mx-auto">
             <MessageCircle className="text-primary w-4 h-4" />
             <span className="text-sm font-bold text-primary uppercase tracking-widest leading-none">Dúvidas Frequentes</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.2] mb-6">
             Ficou com alguma <span className="text-primary italic">dúvida</span>?
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
             Separamos as perguntas mais comuns para te ajudar a entender por que o CondoOS é a melhor escolha.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
           {faqs.map((faq, i) => (
              <div 
                key={i} 
                className={`border rounded-[2rem] transition-all duration-300 ${
                  openIndex === i ? 'bg-primary/5 border-primary/20 p-8 shadow-xl' : 'bg-gray-50 border-gray-100 p-8 hover:bg-white hover:shadow-lg'
                }`}
              >
                 <button 
                   className="w-full flex items-center justify-between text-left focus:outline-none"
                   onClick={() => setOpenIndex(openIndex === i ? null : i)}
                 >
                    <span className="text-2xl font-bold text-gray-900 tracking-tight leading-none group-hover:text-primary transition-colors pr-8">
                       {faq.question}
                    </span>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                      openIndex === i ? 'bg-primary text-white' : 'bg-white text-gray-400 group-hover:text-primary'
                    }`}>
                       {openIndex === i ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                    </div>
                 </button>
                 
                 <div className={`overflow-hidden transition-all duration-500 ${
                   openIndex === i ? 'max-h-96 mt-6 opacity-100' : 'max-h-0 opacity-0'
                 }`}>
                    <p className="text-xl text-gray-600 leading-relaxed">
                       {faq.answer}
                    </p>
                 </div>
              </div>
           ))}
        </div>
      </div>
    </section>
  )
}
