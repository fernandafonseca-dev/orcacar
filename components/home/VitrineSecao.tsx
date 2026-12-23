'use client'

import { useEffect, useRef, useState } from 'react'
import type { VitrinePecas as TVitrine } from './cena/VitrinePecas'
import { centroVitrine } from './cena/carrossel'
import { temaAtual, type Tema } from '@/components/layout/BotaoTema'

export const PECAS_VITRINE = [
  { nome: 'Disco e pinça de freio', sinal: 'Volante vibrando ou pedal tremendo na freada? Pode ser disco empenado.', sistema: 'Freios' },
  { nome: 'Pastilha de freio', sinal: 'Chiado ao frear ou luz do freio no painel. Trocar na hora certa sai barato.', sistema: 'Freios' },
  { nome: 'Amortecedor e mola', sinal: 'Carro balançando demais, batida seca na lombada ou pneu gastando torto.', sistema: 'Suspensão' },
  { nome: 'Kit correia dentada', sinal: 'Tem prazo pela quilometragem. Se arrebentar, o conserto do motor custa muito mais.', sistema: 'Motor' },
  { nome: 'Vela de ignição', sinal: 'Motor falhando, marcha lenta irregular ou consumo subindo sem motivo.', sistema: 'Ignição' },
  { nome: 'Bateria', sinal: 'Partida fraca de manhã ou luzes piscando. A gente testa bateria e alternador na hora.', sistema: 'Elétrica' },
]

const limitar = (x: number) => Math.min(1, Math.max(0, x))

export function orcarPeca(nome: string) {
  window.dispatchEvent(new CustomEvent('orcar-peca', { detail: nome }))
  const alvo = document.getElementById('agendar')
  const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, o?: object) => void } }).__lenis
  if (alvo && lenis) lenis.scrollTo(alvo, { offset: -20, duration: 1.6 })
  else alvo?.scrollIntoView({ behavior: 'smooth' })
}

export function VitrineSecao() {
  const secao = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ativa, setAtiva] = useState(0)
  const [sem3d, setSem3d] = useState(false)

  useEffect(() => {
    const el = secao.current!
    let vitrine: TVitrine | null = null
    let raf = 0
    let vivo = true
    let visivel = false
    let ultimo = -1
    const N = PECAS_VITRINE.length
    const mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches

    const tick = () => {
      if (!vivo) return
      raf = requestAnimationFrame(tick)
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const p = total > 0 ? limitar(-r.top / total) : 0
      vitrine?.setProgresso(p)
      // a ficha troca quando a próxima peça passa da metade do caminho até o centro
      const i = Math.round(centroVitrine(p, N))
      if (i !== ultimo) { ultimo = i; setAtiva(i) }
    }
    raf = requestAnimationFrame(tick)

    let iniciou = false
    const io = new IntersectionObserver(
      ([e]) => {
        visivel = e.isIntersecting
        if (visivel && !iniciou) {
          iniciou = true
          import('./cena/VitrinePecas')
            .then(({ VitrinePecas }) => {
              if (!vivo || !canvas.current) return
              try {
                vitrine = new VitrinePecas(canvas.current, mobile)
                vitrine.setTema(temaAtual())
                if (visivel) vitrine.iniciar()
              } catch {
                setSem3d(true)
              }
            })
        }
        if (!vitrine) return
        if (visivel) vitrine.iniciar()
        else vitrine.parar()
      },
      { rootMargin: '200px' },
    )
    io.observe(el)

    // arrastar para girar a peça
    let x0: number | null = null
    const down = (e: PointerEvent) => { x0 = e.clientX }
    const move = (e: PointerEvent) => { if (x0 !== null && e.pointerType === 'mouse') { vitrine?.girar(e.clientX - x0); x0 = e.clientX } }
    const up = () => { x0 = null }
    const cv = canvas.current!
    cv.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)

    let larguraAnt = window.innerWidth
    let alturaAnt = window.innerHeight
    // no celular a barra do navegador muda a altura ao rolar; só redesenha em mudança de verdade
    const onResize = () => {
      if (window.innerWidth === larguraAnt && Math.abs(window.innerHeight - alturaAnt) < 160) return
      larguraAnt = window.innerWidth
      alturaAnt = window.innerHeight
      vitrine?.redimensionar()
    }
    window.addEventListener('resize', onResize)
    const onTema = (e: Event) => vitrine?.setTema((e as CustomEvent<Tema>).detail)
    window.addEventListener('tema', onTema)
    return () => {
      vivo = false
      cancelAnimationFrame(raf)
      io.disconnect()
      cv.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('tema', onTema)
      vitrine?.descartar()
    }
  }, [])

  const peca = PECAS_VITRINE[ativa]

  return (
    <section ref={secao} id="pecas" className="relative h-[400vh] md:h-[450vh]" aria-label="Peças em 3D">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden className="absolute inset-0 fundo-vitrine" />
        <div aria-hidden className="absolute inset-0 opacity-[0.25] [background-image:linear-gradient(rgb(var(--c-linha)/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--c-linha)/0.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(60%_60%_at_68%_50%,black,transparent)]" />

        <div className="relative h-full max-w-7xl mx-auto px-5 sm:px-8 grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-4 md:gap-8 pt-20 pb-5 md:py-0">
          {/* lista */}
          <div className="order-2 md:order-1 self-end md:self-center">
            <p className="t-rotulo text-primary-400 mb-4">04 · Peças</p>
            <h2 className="t-display text-[2.2rem] sm:text-[3rem] lg:text-[3.8rem] text-nevoa">Orce a peça certa.</h2>
            <p className="hidden md:block mt-4 text-suave text-lg max-w-md leading-relaxed">
              Fala o sintoma, a gente diz a peça. Original ou de linha, com preço antes de qualquer serviço.
            </p>
            <ol className="hidden md:block mt-8 space-y-1 max-w-md">
              {PECAS_VITRINE.map((p, i) => (
                <li key={p.nome} className={`flex items-center gap-4 py-2 transition-all duration-500 ${i === ativa ? 'text-nevoa' : 'text-muted/60'}`}>
                  <span className={`t-rotulo w-6 ${i === ativa ? 'text-primary-400' : ''}`}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={`h-px transition-all duration-500 ${i === ativa ? 'w-10 bg-primary' : 'w-4 bg-linha/20'}`} />
                  <span className="t-display-n text-lg">{p.nome}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* palco 3D com a ficha da peça logo abaixo, centralizada */}
          <div className="order-1 md:order-2 flex flex-col h-[64svh] md:h-[74svh] min-h-0">
            <div className="relative flex-1 min-h-0">
              <canvas ref={canvas} className={`absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing ${sem3d ? 'hidden' : ''}`} aria-hidden="true" />
            </div>
            <div className="w-full max-w-[34rem] mx-auto mt-2 md:mt-4">
              <div className="rounded-2xl border border-linha/10 bg-elevated/85 backdrop-blur-xl p-4 sm:p-5 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)] md:flex md:items-center md:gap-6">
                <div key={ativa} className="ficha-peca flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="t-rotulo text-primary-400">{String(ativa + 1).padStart(2, '0')} / {String(PECAS_VITRINE.length).padStart(2, '0')}</span>
                    <span className="h-px w-5 bg-linha/20" />
                    <span className="t-rotulo text-muted">{peca.sistema}</span>
                  </div>
                  <p className="mt-1.5 t-display-n text-lg sm:text-xl text-nevoa">{peca.nome}</p>
                  <p className="mt-1 text-sm text-suave leading-relaxed min-h-[2.6rem]">{peca.sinal}</p>
                </div>
                <button type="button" onClick={() => orcarPeca(peca.nome)} className="btn btn-laranja !h-11 !text-sm mt-3 md:mt-0 w-full md:w-auto shrink-0">
                  Orçar essa peça <span className="seta" aria-hidden>→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
