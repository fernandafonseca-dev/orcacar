'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Logo } from './Logo'
import { BotaoTema } from './BotaoTema'
import { linkWhatsApp } from '@/lib/oficina'

const LINKS = [
  { href: '/#servicos', label: 'Serviços' },
  { href: '/#pecas', label: 'Peças' },
  { href: '/#como-funciona', label: 'Como funciona' },
  { href: '/#catalogo', label: 'Catálogo' },
  { href: '/blog', label: 'Dicas' },
]

export function Header() {
  const [rolou, setRolou] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-aberto', aberto)
  }, [aberto])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-2.5 sm:px-5 pt-2.5 sm:pt-3">
      <div
        className={`mx-auto max-w-7xl flex items-center justify-between gap-2 h-[3.25rem] sm:h-14 pl-3.5 sm:pl-4 pr-1.5 sm:pr-2 rounded-full border transition-all duration-500 ${
          rolou || aberto
            ? 'bg-elevated/80 border-linha/10 backdrop-blur-xl shadow-[0_10px_40px_-22px_rgba(0,0,0,0.45)]'
            : 'bg-elevated/45 border-linha/5 backdrop-blur-md'
        }`}
      >
        <Link href="/" aria-label="OrçaCar, início" className="text-nevoa min-w-0 shrink" onClick={() => setAberto(false)}>
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1 text-[0.9rem]">
          {LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3.5 py-2 rounded-full text-suave hover:text-nevoa hover:bg-linha/5 transition-colors"

            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a
            href={linkWhatsApp('Olá! Vim pelo site da OrçaCar.')}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm text-suave hover:text-nevoa transition-colors"
          >
            <IconeWhats className="w-4 h-4" />
            WhatsApp
          </a>
          <BotaoTema className="hidden sm:flex" />
          <Link href="/#agendar" className="btn btn-laranja !h-9 sm:!h-10 !px-4 sm:!px-5 !text-sm" onClick={() => setAberto(false)}>
            Agendar
          </Link>
          <button
            type="button"
            className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-nevoa hover:bg-linha/5"
            aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={aberto}
            onClick={() => setAberto(v => !v)}
          >
            <span className="relative w-5 h-3 block">
              <span className={`absolute left-0 right-0 h-[2px] bg-current rounded transition-all duration-300 ${aberto ? 'top-[5px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 right-0 h-[2px] bg-current rounded transition-all duration-300 ${aberto ? 'top-[5px] -rotate-45' : 'top-[10px]'}`} />
            </span>
          </button>
        </div>
      </div>

      {/* Menu celular */}
      <div
        className={`lg:hidden mx-auto max-w-7xl mt-2 rounded-3xl border border-linha/10 bg-elevated/95 backdrop-blur-xl overflow-hidden transition-all duration-500 ${
          aberto ? 'max-h-[520px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <nav className="p-3 flex flex-col">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setAberto(false)} className="px-4 py-3.5 rounded-2xl text-lg t-display-n hover:bg-linha/5">
              {l.label}
            </Link>
          ))}
          <a href={linkWhatsApp('Olá! Vim pelo site da OrçaCar.')} target="_blank" rel="noopener noreferrer" className="px-4 py-3.5 rounded-2xl text-lg t-display-n text-primary-400 hover:bg-linha/5">
            Falar no WhatsApp
          </a>
          <div className="sm:hidden mt-1 pt-2 border-t border-linha/10 flex items-center justify-between px-4">
            <span className="text-suave">Aparência</span>
            <BotaoTema comRotulo />
          </div>
        </nav>
      </div>
    </header>
  )
}

export function IconeWhats({ className = '' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}
