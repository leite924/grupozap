'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'

/* ── Helpers ── */
function MaterialIcon({ icon, className = '', fill = false }: { icon: string; className?: string; fill?: boolean }) {
  return (
    <span className={`material-symbols-outlined ${className}`} style={fill ? { fontVariationSettings: "'FILL' 1" } : undefined}>
      {icon}
    </span>
  )
}

function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const start = performance.now()
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1)
            setCount(Math.floor(progress * target))
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [target, duration])

  return { count, ref }
}

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, visible }
}

/* ── Navbar ── */
function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const links = [
    { href: '#features', label: 'Recursos' },
    { href: '#how-it-works', label: 'Como Funciona' },
    { href: '#app', label: 'App Morador' },
    { href: '#plans', label: 'Planos' },
    { href: '#security', label: 'Segurança' },
    { href: '#testimonials', label: 'Depoimentos' },
  ]

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-xl shadow-lg' : 'bg-transparent'}`}>
      <nav className="flex justify-between items-center px-6 md:px-16 py-4 max-w-screen-2xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="CondoOS" width={40} height={40} />
          <span className="text-2xl font-bold tracking-tighter text-[#001e40] font-[var(--font-headline)]">CondoOS</span>
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <a key={l.href} className="text-sm font-semibold tracking-tight text-slate-600 hover:text-[#001e40] transition-colors" href={l.href}>{l.label}</a>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <Link href="/login" className="text-sm font-semibold text-[#001e40] hover:text-[#00658d] transition-colors">Entrar</Link>
          <Link href="/login" className="bg-[#001e40] hover:bg-[#003366] transition-all text-white px-6 py-2.5 rounded-xl text-sm font-semibold active:scale-95">
            Solicitar Demo
          </Link>
        </div>

        <button className="lg:hidden text-[#001e40]" onClick={() => setOpen(!open)}>
          <MaterialIcon icon={open ? 'close' : 'menu'} className="text-3xl" />
        </button>
      </nav>

      {open && (
        <div className="lg:hidden bg-white border-t border-gray-100 px-6 py-6 space-y-4 animate-[slideDown_0.2s_ease-out]">
          {links.map((l) => (
            <a key={l.href} className="block text-base font-semibold text-slate-700 hover:text-[#001e40]" href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
            <Link href="/login" className="text-center text-sm font-semibold text-[#001e40]">Entrar</Link>
            <Link href="/login" className="text-center bg-[#001e40] text-white px-6 py-3 rounded-xl text-sm font-semibold">Solicitar Demo</Link>
          </div>
        </div>
      )}
    </header>
  )
}

/* ── Hero ── */
function Hero() {
  return (
    <section className="relative px-4 sm:px-6 md:px-16 pt-20 sm:pt-28 pb-24 sm:pb-40 overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(#003366 0.5px, transparent 0.5px)', backgroundSize: '24px 24px', opacity: 0.04 }} />
      <div className="absolute top-20 right-0 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-[#41befd]/10 blur-[150px] rounded-full -z-10" />
      <div className="absolute bottom-0 left-0 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-[#003366]/10 blur-[120px] rounded-full -z-10" />

      <div className="max-w-screen-2xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div className="flex flex-col gap-5 sm:gap-8">
          <div className="inline-flex items-center gap-2 bg-[#41befd]/10 text-[#00658d] px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold w-fit">
            <MaterialIcon icon="auto_awesome" className="text-base sm:text-lg" />
            Plataforma #1 de Gestão Condominial
          </div>
          <h1 className="font-[var(--font-headline)] text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-[#001e40] tracking-tight leading-[1.1]">
            Transformação Digital: A Nova Era da{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00658d] to-[#41befd]">Gestão Sem Dor</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-[#43474f] max-w-xl leading-relaxed">
            O CondoOS é seu parceiro estratégico para reduzir custos operacionais em até 40% e eliminar o estresse da administração condominial com inteligência real.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Link href="/login" className="text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide hover:opacity-90 transition-all active:scale-95 uppercase flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #001e40 0%, #003366 100%)', boxShadow: '0 20px 40px -12px rgba(0, 30, 64, 0.25)' }}>
              COMEÇAR GRÁTIS <MaterialIcon icon="arrow_forward" className="text-lg sm:text-xl" />
            </Link>
            <button className="bg-white text-[#001e40] px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide hover:bg-gray-50 transition-all active:scale-95 border border-gray-200 flex items-center justify-center gap-2 shadow-sm">
              <MaterialIcon icon="play_circle" className="text-lg sm:text-xl" /> Ver Demonstração
            </button>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 pt-2 sm:pt-4">
            <div className="flex -space-x-3">
              {[1,2,3,4].map((i) => (
                <div key={i} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#003366] to-[#41befd] border-2 border-white flex items-center justify-center text-white text-[10px] sm:text-xs font-bold">
                  {['CA','MS','JP','RL'][i-1]}
                </div>
              ))}
            </div>
            <div>
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <MaterialIcon key={i} icon="star" fill className="text-sm sm:text-base" />)}
              </div>
              <p className="text-[10px] sm:text-xs text-[#43474f]">+500 condomínios confiam no CondoOS</p>
            </div>
          </div>
        </div>

        <div className="relative mt-4 lg:mt-0">
          <div className="absolute -inset-10 bg-[#41befd]/15 blur-[100px] rounded-full" />
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[#c3c6d1]/30 transform hover:scale-[1.02] transition-transform duration-700">
            <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuAvz4oKD9uBVkXzbqWNH9EM3Hc_PRqranfVrghgR5drkgs3GFhJUGywQG8hQQux_VoX1Do3_FE8C0R8OhUEdjRTjZ6XoIwIT5qnJgPofKVzZu-NHmzODq6H8p5J_CpxkDlklF20ovKagMuxF6YtAsc7TeZRnl38eYKxscG-yCENQDKLVl67pouFYtqyyPr-XgSDRgA4O_aQl-6aqh9-jhbVAiJaVl_VLdZy_VevzMhXjBcrlgESklAbzutSzqkUfl7QMEo3OTF-FWI" alt="CondoOS Dashboard Preview" width={800} height={450} className="w-full aspect-video object-cover" priority />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Metrics ── */
function Metrics() {
  const metrics = [
    { value: 500, suffix: '+', label: 'Condomínios Ativos', icon: 'apartment' },
    { value: 45000, suffix: '+', label: 'Moradores Conectados', icon: 'groups' },
    { value: 40, suffix: '%', label: 'Redução de Custos', icon: 'savings' },
    { value: 98, suffix: '%', label: 'Satisfação dos Clientes', icon: 'thumb_up' },
  ]

  return (
    <section className="relative -mt-12 sm:-mt-20 z-10 px-4 sm:px-6 md:px-16">
      <div className="max-w-screen-xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-8 md:p-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
          {metrics.map((m) => {
            const { count, ref } = useCountUp(m.value)
            return (
              <div key={m.label} ref={ref} className="text-center">
                <MaterialIcon icon={m.icon} className="text-2xl sm:text-4xl text-[#00658d] mb-2 sm:mb-3" />
                <div className="text-xl sm:text-3xl md:text-4xl font-extrabold text-[#001e40] font-[var(--font-headline)]">
                  {m.value >= 1000 ? `${Math.floor(count / 1000)}.${String(count % 1000).padStart(3, '0')}` : count}{m.suffix}
                </div>
                <p className="text-[10px] sm:text-sm text-[#43474f] mt-1">{m.label}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ── Features ── */
function Features() {
  const { ref, visible } = useScrollReveal()
  const features = [
    { icon: 'trending_down', title: 'Economize até 40%', desc: 'Elimine redundâncias e automatize processos manuais que drenam o orçamento do condomínio. Relatórios inteligentes identificam onde cortar gastos.' },
    { icon: 'visibility', title: 'Transparência 360°', desc: 'Contas abertas em tempo real para todos os moradores. Prestação de contas automática gera confiança e elimina conflitos em assembleias.' },
    { icon: 'rocket_launch', title: 'Gestão Modernizada', desc: 'Saia do amadorismo. Utilize ferramentas de grandes empresas para administrar seu condomínio com eficiência profissional.' },
    { icon: 'smart_toy', title: 'Automação Inteligente', desc: 'Notificações automáticas de cobrança, reserva de áreas comuns, comunicados e muito mais. O sistema trabalha para você 24/7.' },
    { icon: 'support_agent', title: 'Suporte Especializado', desc: 'Time brasileiro dedicado disponível por chat, telefone e e-mail. Respostas em até 2 horas em horário comercial.' },
    { icon: 'speed', title: 'Implementação Rápida', desc: 'Em menos de 7 dias seu condomínio está 100% operacional. Migração de dados e treinamento inclusos gratuitamente.' },
  ]

  return (
    <section className="bg-[#f7f9fb] py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16" id="features" ref={ref}>
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-12 sm:mb-20 max-w-3xl mx-auto">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">Vantagens Estratégicas</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-3 sm:mt-4">Por que mais de 500 condomínios escolheram o CondoOS?</h2>
          <p className="text-sm sm:text-lg text-[#43474f] mt-4 sm:mt-6">Cada funcionalidade foi pensada para resolver os problemas reais da gestão condominial.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {features.map((item, i) => (
            <div
              key={item.icon}
              className={`bg-white p-6 sm:p-10 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#001e40] to-[#003366] flex items-center justify-center text-white mb-6">
                <MaterialIcon icon={item.icon} className="text-3xl" />
              </div>
              <h3 className="font-[var(--font-headline)] text-xl font-bold text-[#001e40] mb-3">{item.title}</h3>
              <p className="text-[#43474f] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── How It Works ── */
function HowItWorks() {
  const { ref, visible } = useScrollReveal()
  const steps = [
    { icon: 'handshake', num: '01', title: 'Contratação', desc: 'Escolha o plano ideal para o seu condomínio. Sem fidelidade, sem surpresas.' },
    { icon: 'cloud_upload', num: '02', title: 'Migração de Dados', desc: 'Nossa equipe importa todos os dados do seu sistema atual em até 48 horas.' },
    { icon: 'school', num: '03', title: 'Treinamento', desc: 'Treinamento completo para síndico, porteiros e equipe administrativa.' },
    { icon: 'celebration', num: '04', title: 'Operação Plena', desc: 'Em 7 dias seu condomínio opera 100% digital com suporte contínuo.' },
  ]

  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-white" id="how-it-works" ref={ref}>
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-12 sm:mb-20">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">Processo Simples</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-3 sm:mt-4">Como funciona?</h2>
          <p className="text-sm sm:text-lg text-[#43474f] mt-4 sm:mt-6 max-w-2xl mx-auto">Do contrato à operação plena em apenas 4 passos simples.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {steps.map((step, i) => (
            <div
              key={step.num}
              className={`relative text-center p-8 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: `${i * 150}ms`, transition: 'all 0.6s ease-out' }}
            >
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#001e40] to-[#003366] flex items-center justify-center text-white mx-auto mb-4 sm:mb-6 shadow-lg">
                <MaterialIcon icon={step.icon} className="text-2xl sm:text-4xl" />
              </div>
              <span className="text-4xl sm:text-6xl font-extrabold text-[#001e40]/5 absolute top-0 left-1/2 -translate-x-1/2 font-[var(--font-headline)]">{step.num}</span>
              <h3 className="font-[var(--font-headline)] text-base sm:text-xl font-bold text-[#001e40] mb-2 sm:mb-3">{step.title}</h3>
              <p className="text-[#43474f] text-xs sm:text-base leading-relaxed">{step.desc}</p>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 -right-4 text-[#c3c6d1]">
                  <MaterialIcon icon="arrow_forward" className="text-3xl" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Dashboard Preview ── */
function DashboardPreview() {
  const tabs = [
    { icon: 'dashboard', label: 'Dashboard', desc: 'Visão completa do condomínio em um único painel. Inadimplência, chamados, reservas e finanças — tudo em tempo real.' },
    { icon: 'account_balance_wallet', label: 'Financeiro', desc: 'Controle total de receitas e despesas. Geração automática de boletos, conciliação bancária e relatórios contábeis.' },
    { icon: 'engineering', label: 'Chamados', desc: 'Gestão completa de manutenções. Abertura via app, atribuição automática e acompanhamento com fotos e status.' },
    { icon: 'event', label: 'Reservas', desc: 'Reserva de áreas comuns com calendário visual. Aprovação automática, cobrança de taxa e controle de horários.' },
  ]
  const [active, setActive] = useState(0)

  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-gradient-to-b from-[#f7f9fb] to-white">
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-10 sm:mb-16 max-w-3xl mx-auto">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">Painel do Síndico</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-3 sm:mt-4">Tudo que você precisa, em um só lugar</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-12">
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActive(i)}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${active === i ? 'bg-[#001e40] text-white shadow-lg' : 'bg-white text-[#43474f] hover:bg-gray-50 border border-gray-200'}`}
            >
              <MaterialIcon icon={tab.icon} className="text-xl" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-10 items-center">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <h3 className="font-[var(--font-headline)] text-xl sm:text-3xl font-bold text-[#001e40]">{tabs[active].label}</h3>
            <p className="text-sm sm:text-lg text-[#43474f] leading-relaxed">{tabs[active].desc}</p>
            <ul className="space-y-3">
              {['Dados em tempo real', 'Exportação para PDF e Excel', 'Filtros avançados', 'Acesso por role'].map((f) => (
                <li key={f} className="flex items-center gap-3 text-[#43474f]">
                  <MaterialIcon icon="check_circle" className="text-[#00658d] text-xl" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3 relative">
            <div className="absolute -inset-6 bg-[#41befd]/10 blur-[80px] rounded-full -z-10" />
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-gray-200">
              <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuAvz4oKD9uBVkXzbqWNH9EM3Hc_PRqranfVrghgR5drkgs3GFhJUGywQG8hQQux_VoX1Do3_FE8C0R8OhUEdjRTjZ6XoIwIT5qnJgPofKVzZu-NHmzODq6H8p5J_CpxkDlklF20ovKagMuxF6YtAsc7TeZRnl38eYKxscG-yCENQDKLVl67pouFYtqyyPr-XgSDRgA4O_aQl-6aqh9-jhbVAiJaVl_VLdZy_VevzMhXjBcrlgESklAbzutSzqkUfl7QMEo3OTF-FWI" alt="Dashboard Preview" width={800} height={500} className="w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Resident App ── */
function ResidentApp() {
  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-white overflow-hidden" id="app">
      <div className="max-w-screen-2xl mx-auto flex flex-col lg:flex-row items-center gap-10 sm:gap-20">
        <div className="lg:w-1/2 order-2 lg:order-1 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#001e40]/5 to-[#41befd]/10 blur-[80px] rounded-full -z-10" />
          <div className="flex gap-3 sm:gap-4 md:gap-8 justify-center">
            <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuBFPjydBh5tz5CzqWLxF1qqIc8oK4H7v60bvlfd4HXjNicLfOfrxPZFtZFSXhFuUKrDVJh1QKoN1OY9T1BJALQIEoO7gfT2uAY4xl3n2VNnQCwPYyuADlugWNlKZtCKeto-FyiQJTNjRSHkDK38LPriQBz8uZOEpHFjKfINLVMEusi_PTukJU9bs8DLsPe1pZQPGtdInVJC904PpzSdAdAoJZyTSI70sLtMX8TmYvG4NdrvkcX1DtWLlLDk-SJkPhkpYQCltzWhv8Q" alt="App Mockup 1" width={256} height={512} className="w-36 sm:w-56 md:w-64 rounded-[2rem] sm:rounded-[3rem] shadow-2xl border-4 sm:border-8 border-slate-900" />
            <Image src="https://lh3.googleusercontent.com/aida-public/AB6AXuAUlLuPs2oDPPZVK3Fl1rc-V-rQ03JNfnjLQicTzrewXIdkRx1zUo_Y0uhr49EIFPJUUv7z1Aq-BkrKa_9S5YtVSTF8HxxmA64SeMBt7AkfBwOxC6FQZGWBjDRepAji6Zr2A88KCPQxxC5ARBVYVYeb8QjJSWNb8E9vLRZPo-kcuKpB8WIkS4OQjB5kcjQ-VZRmAeeojMu4Sfw4K6sm44_vM1KFfNSGnnsNdYYuTym0rTZO7dCFjJR6kbAfruPL8Eu1BnlDyEuhgEI" alt="App Mockup 2" width={256} height={512} className="w-36 sm:w-56 md:w-64 rounded-[2rem] sm:rounded-[3rem] shadow-2xl border-4 sm:border-8 border-slate-900 mt-8 sm:mt-12" />
          </div>
        </div>
        <div className="lg:w-1/2 order-1 lg:order-2">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">Experiência do Morador</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-4 sm:mt-6 mb-4 sm:mb-6">O Condomínio inteiro em um toque</h2>
          <p className="text-sm sm:text-lg text-[#43474f] mb-6 sm:mb-10 leading-relaxed">
            Dê aos moradores o poder da conveniência. Um aplicativo intuitivo que resolve as demandas do dia a dia em segundos — disponível para iOS e Android.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
            {[
              { icon: 'payments', title: 'Pagamento em 1 Click', desc: 'Boletos e PIX integrados com notificação automática de vencimento.' },
              { icon: 'calendar_month', title: 'Reservas Ágeis', desc: 'Check-in em áreas comuns sem burocracia ou papelada.' },
              { icon: 'package_2', title: 'Avisos de Encomendas', desc: 'Notificação push instantânea assim que sua entrega chegar na portaria.' },
              { icon: 'qr_code_2', title: 'Chave Digital', desc: 'Acesso seguro via QR Code para moradores e visitantes autorizados.' },
              { icon: 'chat', title: 'Canal Direto', desc: 'Comunicação direta com síndico e portaria pelo app, sem WhatsApp.' },
              { icon: 'how_to_vote', title: 'Votação Digital', desc: 'Participe de assembleias e votações diretamente pelo celular.' },
            ].map((item) => (
              <div key={item.icon} className="flex gap-4 p-4 rounded-xl hover:bg-[#f7f9fb] transition-colors">
                <div className="w-10 h-10 rounded-lg bg-[#00658d]/10 flex items-center justify-center shrink-0">
                  <MaterialIcon icon={item.icon} className="text-[#00658d] text-2xl" />
                </div>
                <div>
                  <h4 className="font-bold text-[#001e40] text-sm">{item.title}</h4>
                  <p className="text-sm text-[#43474f] mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Security ── */
function Security() {
  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-[#001e40] text-white relative overflow-hidden" id="security">
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      <div className="max-w-screen-2xl mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-20">
          <span className="text-[#41befd] font-bold tracking-widest uppercase text-xs sm:text-sm">Bank-Grade Security</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold mt-4 sm:mt-6">Segurança Nível Bancário e Conformidade Total com a LGPD</h2>
          <p className="text-blue-100/60 text-sm sm:text-lg mt-4 sm:mt-6">A proteção dos dados do seu condomínio é nossa prioridade absoluta.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
          {[
            { icon: 'lock', title: 'Criptografia Ponta-a-Ponta', desc: 'Seus dados financeiros e pessoais são protegidos pelos mesmos protocolos utilizados pelas maiores instituições financeiras do mundo.' },
            { icon: 'gavel', title: '100% LGPD Compliant', desc: 'Gestão rigorosa de consentimento e proteção de dados sensíveis dos moradores, garantindo segurança jurídica total ao síndico.' },
            { icon: 'verified_user', title: 'Auditoria em Tempo Real', desc: 'Cada alteração no sistema é registrada e auditável, prevenindo fraudes e garantindo transparência absoluta nas contas.' },
            { icon: 'backup', title: 'Backup Automático', desc: 'Seus dados são replicados em múltiplos servidores com backup automático a cada hora. Zero risco de perda.' },
            { icon: 'admin_panel_settings', title: 'Controle de Acesso', desc: 'Permissões granulares por perfil: síndico, porteiro, morador e prestador. Cada um vê apenas o que deve ver.' },
            { icon: 'monitoring', title: 'Uptime 99.9%', desc: 'Infraestrutura em nuvem com redundância global. Seu sistema disponível 24 horas por dia, 365 dias por ano.' },
          ].map((item) => (
            <div key={item.icon} className="p-5 sm:p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all">
              <MaterialIcon icon={item.icon} className="text-[#41befd] text-3xl sm:text-4xl mb-3 sm:mb-5" />
              <h3 className="text-base sm:text-xl font-bold mb-2 sm:mb-3">{item.title}</h3>
              <p className="text-blue-100/60 text-sm sm:text-base leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap justify-center items-center gap-12 opacity-50 hover:opacity-80 transition-all duration-500">
          <div className="flex items-center gap-2 font-bold text-lg"><MaterialIcon icon="shield" /> ISO 27001</div>
          <div className="flex items-center gap-2 font-bold text-lg"><MaterialIcon icon="security" /> SSL/TLS</div>
          <div className="flex items-center gap-2 font-bold text-lg"><MaterialIcon icon="policy" /> LGPD</div>
          <div className="flex items-center gap-2 font-bold text-lg"><MaterialIcon icon="cloud_done" /> AWS</div>
        </div>
      </div>
    </section>
  )
}

/* ── Integrations ── */
function Integrations() {
  return (
    <section className="py-12 sm:py-24 px-4 sm:px-6 md:px-16 bg-[#f2f4f6]">
      <div className="max-w-screen-2xl mx-auto text-center">
        <h3 className="font-[var(--font-headline)] text-sm sm:text-xl font-bold text-[#001e40]/50 mb-8 sm:mb-12 uppercase tracking-widest">Integrado ao seu Ecossistema</h3>
        <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 md:gap-20">
          {['ASAAS', 'WhatsApp', 'Itaú', 'Bradesco', 'AWS', 'Inter', 'Pix', 'Resend'].map((name) => (
            <span key={name} className="text-lg sm:text-2xl md:text-3xl font-black text-slate-300 hover:text-slate-500 transition-colors">{name}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Pricing ── */
function Pricing() {
  const [annual, setAnnual] = useState(false)

  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-[#f2f4f6]" id="plans">
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">Planos & Preços</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-3 sm:mt-4">Invista na Excelência da sua Gestão</h2>
          <p className="text-sm sm:text-lg text-[#43474f] mt-4 sm:mt-6">Planos desenhados para cada perfil de condomínio. Sem fidelidade.</p>

          <div className="flex items-center justify-center gap-4 mt-8">
            <span className={`text-sm font-semibold ${!annual ? 'text-[#001e40]' : 'text-[#43474f]'}`}>Mensal</span>
            <button onClick={() => setAnnual(!annual)} className={`relative w-14 h-7 rounded-full transition-colors ${annual ? 'bg-[#00658d]' : 'bg-gray-300'}`}>
              <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${annual ? 'translate-x-7' : 'translate-x-0.5'}`} />
            </button>
            <span className={`text-sm font-semibold ${annual ? 'text-[#001e40]' : 'text-[#43474f]'}`}>Anual <span className="text-green-600 text-xs font-bold ml-1">-20%</span></span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8 mb-16 sm:mb-24 max-w-5xl mx-auto">
          {/* Essencial */}
          <div className="bg-white p-6 sm:p-10 rounded-2xl border border-gray-100 flex flex-col h-full hover:shadow-xl transition-all">
            <h3 className="font-[var(--font-headline)] text-lg sm:text-xl font-bold text-[#001e40]">Essencial</h3>
            <p className="text-xs sm:text-sm text-[#43474f] mt-1">Para condomínios pequenos</p>
            <div className="my-6 sm:my-8">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#001e40]">R$ {annual ? '239' : '299'}</span>
              <span className="text-[#43474f] text-sm sm:text-base">/mês</span>
            </div>
            <ul className="flex flex-col gap-4 mb-10 flex-grow">
              {['Até 50 unidades', 'Gestão Financeira', 'App do Morador', 'Assembleias Digitais', 'Comunicados', 'Suporte por e-mail'].map((f) => (
                <li key={f} className="flex items-center gap-3 text-[#43474f] text-sm"><MaterialIcon icon="check_circle" className="text-[#00658d] text-lg" /> {f}</li>
              ))}
            </ul>
            <button className="w-full py-4 rounded-xl border-2 border-[#001e40] text-[#001e40] font-bold hover:bg-[#001e40] hover:text-white transition-all">Começar Agora</button>
          </div>

          {/* Profissional */}
          <div className="bg-[#003366] p-6 sm:p-10 rounded-2xl border-2 border-[#41befd] flex flex-col h-full relative shadow-2xl md:scale-105 z-10 text-white mt-4 md:mt-0">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#41befd] to-[#00658d] text-white font-bold px-4 sm:px-5 py-1.5 rounded-full text-[10px] sm:text-xs uppercase tracking-widest shadow-lg whitespace-nowrap">Mais Popular</div>
            <h3 className="font-[var(--font-headline)] text-lg sm:text-xl font-bold">Profissional</h3>
            <p className="text-blue-200/60 text-xs sm:text-sm mt-1">Para condomínios médios</p>
            <div className="my-6 sm:my-8">
              <span className="text-3xl sm:text-4xl font-extrabold">R$ {annual ? '439' : '549'}</span>
              <span className="text-[#799dd6] text-sm sm:text-base">/mês</span>
            </div>
            <ul className="flex flex-col gap-4 mb-10 flex-grow">
              {['Até 200 unidades', 'Tudo do Essencial', 'Controle de Inadimplência', 'Acesso por QR Code', 'Gestão de Encomendas', 'Suporte 24/7 Prioritário', 'Relatórios Avançados'].map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm"><MaterialIcon icon="check_circle" className="text-[#41befd] text-lg" /> {f}</li>
              ))}
            </ul>
            <button className="w-full py-4 rounded-xl bg-[#41befd] text-[#001e40] font-bold hover:opacity-90 transition-all shadow-xl uppercase">CONTRATAR AGORA</button>
          </div>

          {/* Enterprise */}
          <div className="bg-white p-6 sm:p-10 rounded-2xl border border-gray-100 flex flex-col h-full hover:shadow-xl transition-all">
            <h3 className="font-[var(--font-headline)] text-lg sm:text-xl font-bold text-[#001e40]">Enterprise</h3>
            <p className="text-xs sm:text-sm text-[#43474f] mt-1">Para grandes condomínios</p>
            <div className="my-6 sm:my-8">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#001e40]">Sob Consulta</span>
            </div>
            <ul className="flex flex-col gap-4 mb-10 flex-grow">
              {['Unidades ilimitadas', 'Tudo do Profissional', 'Integração de Hardware', 'White-label App', 'Gerente de Sucesso Dedicado', 'SLA Garantido', 'API Aberta'].map((f) => (
                <li key={f} className="flex items-center gap-3 text-[#43474f] text-sm"><MaterialIcon icon="check_circle" className="text-[#00658d] text-lg" /> {f}</li>
              ))}
            </ul>
            <button className="w-full py-4 rounded-xl border-2 border-[#001e40] text-[#001e40] font-bold hover:bg-[#001e40] hover:text-white transition-all">Consultar Especialista</button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="hidden lg:block overflow-hidden rounded-2xl border border-gray-200 bg-white max-w-5xl mx-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#001e40] text-white">
                <th className="p-6 text-base font-[var(--font-headline)]">Funcionalidade</th>
                <th className="p-6 text-center text-base font-[var(--font-headline)]">Essencial</th>
                <th className="p-6 text-center text-base font-[var(--font-headline)]">Profissional</th>
                <th className="p-6 text-center text-base font-[var(--font-headline)]">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[#43474f] text-sm">
              {[
                { name: 'Gestão de Moradores', e: true, p: true, en: true },
                { name: 'App iOS & Android', e: true, p: true, en: true },
                { name: 'Gestão Financeira', e: true, p: true, en: true },
                { name: 'Comunicados & Avisos', e: true, p: true, en: true },
                { name: 'Assembleias Virtuais', e: true, p: true, en: true },
                { name: 'Controle de Inadimplência', e: false, p: true, en: true },
                { name: 'Gestão de Encomendas', e: false, p: true, en: true },
                { name: 'Acesso por QR Code', e: false, p: true, en: true },
                { name: 'Suporte 24h', e: false, p: true, en: true },
                { name: 'Relatórios Avançados', e: false, p: true, en: true },
                { name: 'Integração IoT/Hardware', e: false, p: false, en: true },
                { name: 'White-label', e: false, p: false, en: true },
                { name: 'API Aberta', e: false, p: false, en: true },
              ].map((row, i) => (
                <tr key={row.name} className={i % 2 === 1 ? 'bg-gray-50' : ''}>
                  <td className="p-5 font-semibold text-[#001e40]">{row.name}</td>
                  <td className="p-5 text-center">{row.e ? <MaterialIcon icon="check" className="text-[#00658d]" /> : <span className="text-slate-300">—</span>}</td>
                  <td className="p-5 text-center">{row.p ? <MaterialIcon icon="check" className="text-[#00658d]" /> : <span className="text-slate-300">—</span>}</td>
                  <td className="p-5 text-center">{row.en ? <MaterialIcon icon="check" className="text-[#00658d]" /> : <span className="text-slate-300">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

/* ── Testimonials ── */
function Testimonials() {
  const testimonials = [
    { text: '"O CondoOS mudou radicalmente como gerimos as contas. Reduzimos a inadimplência em 25% no primeiro semestre."', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqZk5Gx16I9F5cR2oiN7bCWnaNT6TvU-b394Q5sZAQQZa4qM6nyMn7sYk0Obsf6FJETp-IY9_8w7AIaP347V1T2Dk5fRqgvQb424ugeabLKuJDL1cEyw8TBEnn-r0-UFBmqgf_3-fU2iaQUf6ZDy2xOcGxTz_l7o0Mw37w0j8m_KHIf4TJXWssw8GvZ3ob-i4DcpiOiuh8W_B7TOOk_2hub31UnUC6AgxgYZWd53YF42VYeh8gzUJtjFQKvI_Pu9Syik_-UAkmxLk', name: 'Ricardo Almeida', role: 'Síndico Profissional', condo: 'Edifício Aurora — 120 unidades' },
    { text: '"A transparência é o ponto alto. Os moradores se sentem muito mais seguros com o acesso direto às finanças via app."', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBRk8Cb1DPwAlFyR62vIRm-9MmVNgUJLft4_2iwvgtdAGTSWtYIfaTSDWvj9MyyqglsNdidokQnLIvHdPbVSX_i-KiK96BXYqD8B_9HiVuEf8OoABvuR7NzM3pQ7pdUM-CVHt57y4kq7mvI6J3WdDK3LW8nAZkwc1dTEdwaZp5D-z3V2qztHZXZdfSwZZXN6K2IpzK67BxVFKfhrHa_lxPuAoBv3fGURxqWEmW18scLQ02xt_JqGJPvaFp4OXkmng0dRLBSSjrczok', name: 'Mariana Costa', role: 'Síndica Residente', condo: 'Residencial Pinheiros — 80 unidades' },
    { text: '"Instalar o CondoOS foi a melhor decisão. O suporte deles é excepcional e o sistema é robusto e rápido."', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBY9M9T70fe_bcmEiz0m14aTjQb9O54sZFQ01Rk6qCahVOj_C3mqPxfWVBIJqdah0-yCuRInhWI7oprXK50ERZ-lQ5jK8eAx84WCKu7-3ih02H_Z88HcV8sqyWsoOox-Qdyko4ZVlT2TTW7X8ktefNnJzjHuMlkdP4BTDE9kKvLqENsMgegx3wLJrRoneZcxqQPhqss_ie8AfNrgvdY5C_LNIZnSI2tsp0qA2tvjMXDln-sDpBIyn85Jz6Z1HPQJDh7mtmhrVaYEBI', name: 'Carlos Mendes', role: 'Administrador de Redes', condo: 'Condomínio Villa Park — 200 unidades' },
  ]

  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-white" id="testimonials">
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-12 sm:mb-20">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">Depoimentos</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-3 sm:mt-4">Histórias de Sucesso</h2>
          <p className="text-sm sm:text-lg text-[#43474f] mt-4 sm:mt-6">Veja o que nossos clientes dizem sobre a transformação digital dos seus condomínios.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-[#f7f9fb] p-8 rounded-2xl flex flex-col gap-5 hover:shadow-lg transition-all border border-gray-100">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <MaterialIcon key={i} icon="star" fill className="text-lg" />)}
              </div>
              <p className="italic text-[#43474f] text-base leading-relaxed flex-grow">{t.text}</p>
              <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <Image src={t.img} alt={t.name} width={48} height={48} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h5 className="font-bold text-[#001e40] text-sm">{t.name}</h5>
                  <p className="text-xs text-[#00658d]">{t.role}</p>
                  <p className="text-xs text-[#43474f]">{t.condo}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── FAQ ── */
function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const faqs = [
    { q: 'A transição para o CondoOS é difícil?', a: 'Absolutamente não. Nosso time de Onboarding cuida de toda a migração de dados e oferece treinamento completo para síndicos e funcionários. Em menos de 7 dias você já está operando com 100% das funcionalidades.' },
    { q: 'O sistema é seguro contra ataques cibernéticos?', a: 'Sim. Utilizamos servidores AWS com redundância global, criptografia AES-256 e realizamos pentests periódicos para garantir que nenhuma vulnerabilidade comprometa os dados do seu condomínio.' },
    { q: 'Como funciona o suporte para os moradores?', a: 'Temos uma Central de Ajuda integrada ao App. Dúvidas técnicas sobre o uso do aplicativo são resolvidas diretamente por nosso time, desonerando o síndico de questões de TI.' },
    { q: 'Preciso instalar algo no computador?', a: 'Não! O CondoOS é 100% na nuvem. Basta acessar pelo navegador de qualquer dispositivo. Não é necessário instalação, atualização manual ou manutenção de servidor.' },
    { q: 'Posso cancelar a qualquer momento?', a: 'Sim. Não temos fidelidade. Você pode cancelar a qualquer momento e exportar todos os seus dados. Acreditamos que a qualidade do serviço é o que mantém nossos clientes.' },
    { q: 'O sistema funciona para condomínios comerciais?', a: 'Sim! O CondoOS atende condomínios residenciais, comerciais e mistos. As funcionalidades se adaptam automaticamente ao tipo de ocupação.' },
    { q: 'Como funciona a cobrança de inadimplentes?', a: 'O sistema envia lembretes automáticos antes do vencimento, gera boletos com juros e multa configuráveis, e fornece relatórios detalhados de inadimplência para ações jurídicas se necessário.' },
    { q: 'Vocês oferecem período de teste?', a: 'Sim! Oferecemos 14 dias de teste grátis no plano Profissional, sem compromisso e sem necessidade de cartão de crédito.' },
  ]

  return (
    <section className="py-16 sm:py-32 md:py-40 px-4 sm:px-6 md:px-16 bg-[#f7f9fb]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <span className="text-[#00658d] font-bold tracking-widest uppercase text-xs sm:text-sm">FAQ</span>
          <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#001e40] mt-3 sm:mt-4">Dúvidas Frequentes</h2>
          <p className="text-sm sm:text-lg text-[#43474f] mt-3 sm:mt-4">Tudo o que você precisa saber para transformar sua gestão.</p>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all hover:shadow-sm">
              <button
                className="w-full flex items-center justify-between p-6 text-left"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                <h4 className="text-base font-bold text-[#001e40] pr-4">{faq.q}</h4>
                <MaterialIcon icon={openIndex === i ? 'expand_less' : 'expand_more'} className="text-[#00658d] text-2xl shrink-0" />
              </button>
              {openIndex === i && (
                <div className="px-6 pb-6 -mt-2">
                  <p className="text-[#43474f] leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── CTA Final ── */
function CTAFinal() {
  return (
    <section className="py-16 sm:py-32 px-4 sm:px-6 md:px-16 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #001e40 0%, #003366 50%, #00658d 100%)' }}>
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="font-[var(--font-headline)] text-2xl sm:text-4xl md:text-6xl font-extrabold text-white leading-tight">
          Pronto para transformar a gestão do seu condomínio?
        </h2>
        <p className="text-sm sm:text-xl text-blue-100/70 mt-5 sm:mt-8 max-w-2xl mx-auto">
          Junte-se a mais de 500 condomínios que já economizam tempo e dinheiro com o CondoOS. Comece grátis, sem cartão de crédito.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mt-8 sm:mt-10">
          <Link href="/login" className="bg-[#41befd] text-[#001e40] px-6 sm:px-10 py-4 sm:py-5 rounded-xl font-bold text-sm sm:text-lg hover:opacity-90 transition-all active:scale-95 uppercase shadow-xl flex items-center justify-center gap-2">
            COMEÇAR TESTE GRÁTIS <MaterialIcon icon="arrow_forward" className="text-lg sm:text-xl" />
          </Link>
          <button className="border-2 border-white/30 text-white px-6 sm:px-10 py-4 sm:py-5 rounded-xl font-bold text-sm sm:text-lg hover:bg-white/10 transition-all active:scale-95 flex items-center justify-center gap-2">
            <MaterialIcon icon="call" className="text-lg sm:text-xl" /> Falar com Consultor
          </button>
        </div>
        <p className="text-blue-100/40 text-xs sm:text-sm mt-6 sm:mt-8">14 dias grátis  ·  Sem cartão  ·  Sem fidelidade  ·  Cancele quando quiser</p>
      </div>
    </section>
  )
}

/* ── Footer ── */
function Footer() {
  return (
    <footer className="bg-[#001e40] text-white pt-12 sm:pt-20 pb-8">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-16 grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-12">
        <div className="col-span-2 lg:col-span-2 flex flex-col gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <Image src="/logo.png" alt="CondoOS" width={32} height={32} className="brightness-0 invert" />
            <span className="text-xl font-black font-[var(--font-headline)] uppercase">CondoOS</span>
          </div>
          <p className="text-sm text-blue-100/50 leading-relaxed max-w-sm">Soluções tecnológicas integradas para uma gestão condominial moderna, eficiente e transparente.</p>
          <div className="flex gap-4">
            {['Instagram', 'LinkedIn', 'YouTube'].map((s) => (
              <a key={s} href="#" className="text-xs text-blue-100/40 hover:text-[#41befd] transition-colors">{s}</a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h6 className="font-bold text-sm uppercase tracking-wider text-blue-100/80">Produto</h6>
          <div className="flex flex-col gap-2.5">
            {['Recursos', 'Planos', 'App Morador', 'Integrações', 'API'].map((l) => (
              <a key={l} className="text-sm text-blue-100/40 hover:text-[#41befd] transition-colors" href="#">{l}</a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h6 className="font-bold text-sm uppercase tracking-wider text-blue-100/80">Empresa</h6>
          <div className="flex flex-col gap-2.5">
            {['Sobre Nós', 'Blog', 'Carreiras', 'Contato', 'Imprensa'].map((l) => (
              <a key={l} className="text-sm text-blue-100/40 hover:text-[#41befd] transition-colors" href="#">{l}</a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h6 className="font-bold text-sm uppercase tracking-wider text-blue-100/80">Legal</h6>
          <div className="flex flex-col gap-2.5">
            {['Privacidade', 'Termos de Uso', 'LGPD', 'Segurança', 'Status'].map((l) => (
              <a key={l} className="text-sm text-blue-100/40 hover:text-[#41befd] transition-colors" href="#">{l}</a>
            ))}
          </div>
        </div>
      </div>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-16 mt-10 sm:mt-16 pt-6 sm:pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4">
        <p className="text-[10px] sm:text-xs text-blue-100/30 text-center">© 2024 CondoOS - Gestão Inteligente para Condomínios. Todos os direitos reservados.</p>
        <p className="text-[10px] sm:text-xs text-blue-100/30">CNPJ: 00.000.000/0001-00 · São Paulo, SP</p>
      </div>
    </footer>
  )
}

/* ── Main Export ── */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] antialiased">
      <Navbar />
      <main>
        <Hero />
        <Metrics />
        <Features />
        <HowItWorks />
        <DashboardPreview />
        <ResidentApp />
        <Security />
        <Integrations />
        <Pricing />
        <Testimonials />
        <FAQ />
        <CTAFinal />
      </main>
      <Footer />
    </div>
  )
}
