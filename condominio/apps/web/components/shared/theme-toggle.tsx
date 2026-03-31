'use client'

import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('condoos-theme')
    if (saved === 'dark') {
      setDark(true)
      document.documentElement.classList.add('dark')
    } else {
      setDark(false)
      document.documentElement.classList.remove('dark')
    }
  }, [])

  function toggle() {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('condoos-theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('condoos-theme', 'light')
    }
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors w-full"
      title={dark ? 'Modo claro' : 'Modo escuro'}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
      {dark ? 'Modo Claro' : 'Modo Escuro'}
    </button>
  )
}
