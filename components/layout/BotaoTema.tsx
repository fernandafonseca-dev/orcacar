'use client'

import { useEffect, useState } from 'react'

export type Tema = 'claro' | 'escuro'

export function temaAtual(): Tema {
  if (typeof document === 'undefined') return 'claro'
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro'
}

// Alterna claro/escuro, lembra a escolha e avisa as cenas 3D
export function BotaoTema({ className = '', comRotulo = false }: { className?: string; comRotulo?: boolean }) {
  const [tema, setTema] = useState<Tema>('claro')

  useEffect(() => {
    setTema(temaAtual())
    const on = (e: Event) => setTema((e as CustomEvent<Tema>).detail)
    window.addEventListener('tema', on)
    return () => window.removeEventListener('tema', on)
  }, [])

  const trocar = () => {
    const novo: Tema = tema === 'claro' ? 'escuro' : 'claro'
    const html = document.documentElement
    html.classList.add('trocando-tema')
    html.dataset.tema = novo
    try { localStorage.setItem('tema', novo) } catch { /* sem armazenamento */ }
    window.dispatchEvent(new CustomEvent('tema', { detail: novo }))
    setTema(novo)
    window.setTimeout(() => html.classList.remove('trocando-tema'), 600)
  }

  const claro = tema === 'claro'
  if (comRotulo) {
    return (
      <button type="button" onClick={trocar} className={`flex items-center gap-2 h-10 pl-3 pr-4 rounded-full border border-linha/15 text-nevoa text-sm ${className}`}>
        <span className="relative w-5 h-5 flex items-center justify-center">{icones(claro)}</span>
        {claro ? 'Modo escuro' : 'Modo claro'}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={trocar}
      aria-label={claro ? 'Mudar para o modo escuro' : 'Mudar para o modo claro'}
      title={claro ? 'Modo escuro' : 'Modo claro'}
      className={`relative w-10 h-10 rounded-full flex items-center justify-center text-nevoa hover:bg-linha/5 transition-colors ${className}`}
    >
      {icones(claro)}
    </button>
  )
}

function icones(claro: boolean) {
  return (
    <>
      <svg viewBox="0 0 24 24" className={`absolute w-[1.15rem] h-[1.15rem] transition-all duration-500 ${claro ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
      <svg viewBox="0 0 24 24" className={`absolute w-[1.2rem] h-[1.2rem] transition-all duration-500 ${claro ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
    </>
  )
}
