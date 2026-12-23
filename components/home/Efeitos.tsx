'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

// Rolagem suave, revelação das seções ao entrar na tela e luz que segue o mouse nos cartões
export function Efeitos() {
  useEffect(() => {
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lenis: Lenis | null = null
    if (!reduz) {
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.15, smoothWheel: true, anchors: { offset: -16 }, autoRaf: true })
      ;(window as unknown as { __lenis?: Lenis }).__lenis = lenis
    }

    const io = new IntersectionObserver(
      entradas => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('revelado')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    document.querySelectorAll('[data-revelar]').forEach(el => io.observe(el))

    const onMove = (e: PointerEvent) => {
      const alvo = (e.target as HTMLElement | null)?.closest?.('[data-luz]') as HTMLElement | null
      if (!alvo) return
      const r = alvo.getBoundingClientRect()
      alvo.style.setProperty('--mx', `${e.clientX - r.left}px`)
      alvo.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      lenis?.destroy()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return null
}
