'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X, AppWindow } from 'lucide-react'

export function LandingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { name: 'Funcionalidades', href: '#features' },
    { name: 'App Morador', href: '#app' },
    { name: 'Segurança', href: '#security' },
    { name: 'Planos', href: '#pricing' },
    { name: 'FAQ', href: '#faq' },
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/90 backdrop-blur-md border-b border-gray-200 py-3' : 'bg-transparent py-5'
    }`}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <AppWindow className="text-primary w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900 tracking-tight group-hover:text-primary transition-colors">
              CondoOS
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href}
                className="text-gray-600 hover:text-primary font-medium transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-gray-600 hover:text-primary font-semibold py-2 px-4 transition-colors"
            >
              Entrar
            </Link>
            <Link 
              href="/cadastro" 
              className="bg-primary hover:bg-primary/90 text-white font-bold py-2.5 px-6 rounded-full shadow-lg shadow-primary/20 transition-all transform hover:scale-105"
            >
              CONTRATAR AGORA
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden text-gray-900"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-200 p-6 md:hidden shadow-xl animate-fadeIn">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium text-gray-900"
              >
                {link.name}
              </Link>
            ))}
            <div className="h-px bg-gray-100 my-2"></div>
            <Link 
              href="/login" 
              className="text-lg font-bold text-primary py-2"
            >
              Acessar Painel
            </Link>
            <Link 
              href="/cadastro" 
              className="bg-primary text-white font-bold py-3 px-6 rounded-xl text-center shadow-lg"
            >
              COMEÇAR AGORA
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
