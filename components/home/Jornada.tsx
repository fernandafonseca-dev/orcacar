'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { CenaSUV as TCena } from './cena/CenaSUV'
import { Quadros, type Parte } from './cena/Quadros'
import { temaAtual, type Tema } from '@/components/layout/BotaoTema'

// A jornada inteira num palco só: o SUV 3D (início) e o vídeo do interior (fim).
// Assim não existe troca de seção no meio, que era o que travava e piscava.

const A = 0.6 // fatia do scroll que pertence ao carro 3D; o resto é o interior
const H = (p: number) => +(p * A).toFixed(4) // progresso do 3D -> progresso da jornada
const I = (v: number) => +(A + v * (1 - A)).toFixed(4) // progresso do interior -> jornada
const FIM_VIDEO = 0.93 // o vídeo termina aqui; o resto é a saída suave

// quadros do interior: o primeiro trecho nasce do carro 3D de cada tema; o segundo é comum
const FONTES: Record<Tema, { d: Parte[]; m: Parte[]; inicio: string }> = {
  claro: {
    d: [{ pasta: '/interior/claro/d/', total: 200, inicio: 97 }, { pasta: '/interior/comum/d/', total: 201 }],
    m: [{ pasta: '/interior/claro/m/', total: 120, inicio: 58 }, { pasta: '/interior/comum/m/', total: 121 }],
    inicio: '/interior/claro/inicio.jpg',
  },
  escuro: {
    d: [{ pasta: '/interior/escuro/d/', total: 200, inicio: 97 }, { pasta: '/interior/comum/d/', total: 201 }],
    m: [{ pasta: '/interior/escuro/m/', total: 120, inicio: 58 }, { pasta: '/interior/comum/m/', total: 121 }],
    inicio: '/interior/escuro/inicio.jpg',
  },
}

const ROTULOS = [
  { chave: 'freios', n: '01', nome: 'Freios', det: 'Disco, pinça e pastilha', lado: 'cima' },
  { chave: 'suspensao', n: '02', nome: 'Suspensão', det: 'Amortecedor e mola', lado: 'baixo' },
  { chave: 'motor', n: '03', nome: 'Motor', det: 'Correias, velas e óleo', lado: 'cima' },
  { chave: 'eletrica', n: '04', nome: 'Elétrica', det: 'Bateria e alternador', lado: 'esq' },
]

function webglDisponivel() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

const limitar = (x: number) => Math.min(1, Math.max(0, x))

export function Jornada() {
  const secao = useRef<HTMLElement>(null)
  const canvas3d = useRef<HTMLCanvasElement>(null)
  const canvasQ = useRef<HTMLCanvasElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'estatico'>('carregando')
  const [pct, setPct] = useState(0)
  const [tema, setTemaEstado] = useState<Tema>('claro')

  useEffect(() => {
    setTemaEstado(temaAtual())
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = secao.current!
    const st = palco.current!
    const beats = Array.from(st.querySelectorAll<HTMLElement>('[data-de]'))
    const ultimo = new Map<HTMLElement, string>()
    const cv3d = canvas3d.current
    const cvQ = canvasQ.current

    const aplicar = (P: number) => {
      for (const b of beats) {
        const de = parseFloat(b.dataset.de!)
        const ate = parseFloat(b.dataset.ate!)
        const fade = parseFloat(b.dataset.fade ?? '0.016')
        const entra = de <= 0 ? 1 : limitar((P - de) / fade)
        const sai = ate >= 1 ? 1 : 1 - limitar((P - (ate - fade)) / fade)
        const o = Math.min(entra, sai)
        const y = (1 - entra) * 24 - (1 - sai) * 24
        const v = `${o.toFixed(3)}|${y.toFixed(1)}`
        if (ultimo.get(b) === v) continue
        ultimo.set(b, v)
        b.style.opacity = String(o)
        if (!b.dataset.semMov) b.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
        b.style.visibility = o < 0.002 ? 'hidden' : 'visible'
        b.style.pointerEvents = o > 0.6 ? '' : 'none'
      }
    }

    const progresso = () => {
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      return total > 0 ? limitar(-r.top / total) : 0
    }

    if (reduz || !webglDisponivel() || !cv3d || !cvQ) {
      setEstado('estatico')
      aplicar(0)
      return
    }

    const mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches
    const quadros = new Quadros(cvQ)
    let temaAt = temaAtual()
    quadros.setPartes(mobile ? FONTES[temaAt].m : FONTES[temaAt].d)
    quadros.redimensionar()

    let cena: TCena | null = null
    let raf = 0
    let vivo = true
    let visivel = true
    let rodando3d = false
    let visQ = ''
    let vis3d = ''
    let escAnt = ''
    const escuro = st.querySelector<HTMLElement>('[data-escuro]')!

    const ligar3d = (sim: boolean) => {
      if (!cena) return
      const deve = sim && visivel
      if (deve && !rodando3d) { cena.iniciar(); rodando3d = true }
      if (!deve && rodando3d) { cena.parar(); rodando3d = false }
    }

    const tick = () => {
      if (!vivo) return
      raf = requestAnimationFrame(tick)
      const P = progresso()
      // 3D ativo até logo depois da passagem para o interior
      const p3 = limitar(P / A)
      cena?.setProgresso(p3)
      ligar3d(P < A + 0.01)
      const v3 = P < A + 0.01 ? 'visible' : 'hidden'
      if (v3 !== vis3d) { cv3d.style.visibility = v3; vis3d = v3 }
      // interior: aparece por cima do 3D na hora em que os dois mostram o mesmo quadro
      // emenda no escuro: a câmera 3D encosta no vidro fumê, a tela escurece e o vídeo entra
      // no quadro em que ele também atravessa o vidro
      const esc = P < A ? 0.94 * limitar((P - (A - 0.05)) / 0.05) ** 1.6 : 0.94 * (1 - limitar((P - A) / 0.035))
      const se = esc.toFixed(3)
      if (se !== escAnt) { escuro.style.opacity = se; escAnt = se }
      const oq = limitar((P - (A - 0.005)) / 0.005)
      const sq = oq.toFixed(3)
      if (sq !== visQ) { cvQ.style.opacity = sq; cvQ.style.visibility = oq > 0 ? 'visible' : 'hidden'; visQ = sq }
      if (P > A - 0.06) quadros.desenhar(limitar((P - A) / (1 - A) / FIM_VIDEO))
      aplicar(P)
    }
    raf = requestAnimationFrame(tick)

    import('./cena/CenaSUV').then(({ CenaSUV }) => {
      if (!vivo) return
      cena = new CenaSUV(cv3d, {
        mobile,
        tema: temaAt,
        url: '/modelos/suv.glb',
        onCarregando: v => setPct(v),
        onPronto: () => {
          setEstado('pronto')
          // com o carro pronto, começa a baixar o interior em segundo plano
          window.setTimeout(() => quadros.carregar(), 800)
        },
        onErro: e => {
          console.error('[Jornada]', e)
          setEstado('estatico')
        },
      })
      cena.setRotulos(Array.from(st.querySelectorAll<HTMLElement>('[data-rotulo]')).map(r => ({ chave: r.dataset.rotulo!, el: r })))
      cena.saltar(limitar(progresso() / A))
      ligar3d(progresso() < A + 0.01)
    })

    // se a pessoa rolar direto para o interior antes de o carro carregar
    const io = new IntersectionObserver(
      ([e]) => {
        visivel = e.isIntersecting
        ligar3d(progresso() < A + 0.01)
      },
      { rootMargin: '100px' },
    )
    io.observe(el)
    const seguranca = window.setTimeout(() => quadros.carregar(), 6000)

    // celular: a barra do navegador muda a altura ao rolar; só redimensiona em mudança real
    let lAnt = window.innerWidth
    let aAnt = window.innerHeight
    const onResize = () => {
      if (window.innerWidth === lAnt && Math.abs(window.innerHeight - aAnt) < 160) return
      lAnt = window.innerWidth
      aAnt = window.innerHeight
      cena?.redimensionar()
      quadros.redimensionar()
    }
    window.addEventListener('resize', onResize)

    const onTema = (e: Event) => {
      const t = (e as CustomEvent<Tema>).detail
      if (t === temaAt) return
      temaAt = t
      setTemaEstado(t)
      cena?.setTema(t)
      quadros.setPartes(mobile ? FONTES[t].m : FONTES[t].d)
      quadros.carregar()
    }
    window.addEventListener('tema', onTema)

    return () => {
      vivo = false
      cancelAnimationFrame(raf)
      window.clearTimeout(seguranca)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('tema', onTema)
      cena?.descartar()
    }
  }, [])

  const estatico = estado === 'estatico'

  return (
    <section
      ref={secao}
      id="topo"
      className={`relative ${estatico ? 'h-[100svh]' : 'h-[720vh] md:h-[880vh]'}`}
      aria-label="Apresentação"
    >
      <div ref={palco} className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[rgb(var(--c-palco))]">
        {estatico ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tema === 'claro' ? '/hero/suv-perfil-claro.jpg' : '/hero/suv-perfil.jpg'} alt="SUV grafite com faróis acesos na oficina" className="absolute inset-0 w-full h-full object-cover object-[60%_50%]" />
        ) : (
          <>
            <canvas ref={canvas3d} className="absolute inset-0 w-full h-full block" aria-hidden="true" />
            <canvas ref={canvasQ} className="absolute inset-0 w-full h-full block" style={{ opacity: 0, visibility: 'hidden' }} aria-hidden="true" />
          </>
        )}

        {/* vinheta e degradê de leitura do carro */}
        <div data-de="0" data-ate={H(0.985)} data-sem-mov="1" aria-hidden className="vinheta-palco pointer-events-none absolute inset-0" />

        {/* véu atrás dos textos do começo, para ler bem sobre a oficina */}
        <div data-de="0" data-ate={H(0.09)} data-fade="0.02" data-sem-mov="1" aria-hidden className="veu-texto pointer-events-none absolute inset-0" />
        <div data-de={H(0.17)} data-ate={H(0.36)} data-fade="0.02" data-sem-mov="1" aria-hidden className="veu-texto veu-topo pointer-events-none absolute inset-0" style={{ opacity: 0 }} />
        <div data-de={H(0.41)} data-ate={H(0.67)} data-fade="0.02" data-sem-mov="1" aria-hidden className="veu-direita veu-topo pointer-events-none absolute inset-0" style={{ opacity: 0 }} />

        {/* escurecimento da emenda (o vidro fumê) */}
        <div data-escuro aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: 0 }} />

        {/* camada escura do interior (só na parte do vídeo) */}
        <div data-de={+(A + 0.03).toFixed(3)} data-ate="1" data-fade="0.03" data-sem-mov="1" aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_45%,transparent_45%,rgba(5,5,6,0.7)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        </div>

        {estado === 'carregando' && (
          <div className="absolute right-6 bottom-6 md:right-10 md:bottom-10 flex items-center gap-3 text-muted t-rotulo" aria-live="polite">
            <svg viewBox="0 0 36 36" className="w-9 h-9 -rotate-90">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(var(--c-linha) / 0.12)" strokeWidth="2" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(var(--c-laranja))" strokeWidth="2" strokeDasharray={94.2} strokeDashoffset={94.2 * (1 - pct)} strokeLinecap="round" style={{ transition: 'stroke-dashoffset .3s' }} />
            </svg>
            Preparando o carro {Math.round(pct * 100)}%
          </div>
        )}

        {/* 1 · título */}
        <div data-de="0" data-ate={H(0.075)} className="absolute inset-x-0 top-0 h-full flex items-end md:items-center pointer-events-none">
          <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 pb-[max(2rem,env(safe-area-inset-bottom))] md:pb-0">
            <div className="max-w-[36rem]">
              <p className="t-rotulo text-primary-400 mb-5 hidden sm:flex items-center gap-3">
                <span className="w-8 h-px bg-primary" /> Oficina mecânica · Orçamento online
              </p>
              <h1 className="t-display text-[2.5rem] min-[380px]:text-[2.75rem] [@media(max-height:620px)]:text-[2.1rem] sm:text-[4.4rem] lg:text-[5.6rem] text-nevoa">
                Seu carro,<br />peça por peça.
              </h1>
              <p className="mt-4 sm:mt-6 text-suave text-[0.95rem] [@media(max-height:620px)]:text-sm sm:text-lg leading-relaxed max-w-md">
                A gente mostra o que precisa trocar, quanto custa e quando fica pronto. Antes de abrir o capô.
              </p>
              <div className="mt-6 sm:mt-8 flex flex-wrap gap-2.5 sm:gap-3 pointer-events-auto [&_.btn]:max-sm:h-12 [&_.btn]:max-sm:px-5">
                <Link href="#agendar" className="btn btn-laranja">Agendar revisão <span className="seta" aria-hidden>→</span></Link>
                <Link href="#pecas" className="btn btn-fantasma">Orçar uma peça</Link>
              </div>
            </div>
          </div>
        </div>

        {!estatico && (
          <div data-de="0" data-ate={H(0.04)} data-sem-mov="1" className="absolute left-1/2 -translate-x-1/2 bottom-6 hidden md:flex flex-col items-center gap-2 text-muted t-rotulo">
            Role para montar
            <span className="w-px h-10 bg-gradient-to-b from-primary to-transparent animate-pulse" />
          </div>
        )}

        {/* 2 · orçamento fechado */}
        <div data-de={H(0.225)} data-ate={H(0.35)} className="absolute inset-x-0 top-24 md:top-28 pointer-events-none" style={{ opacity: 0 }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-xl">
              <p className="t-rotulo text-primary-400 mb-4">01 · Orçamento fechado</p>
              <h2 className="t-display text-[2.2rem] [@media(max-height:620px)]:text-[1.7rem] sm:text-[3.2rem] lg:text-[3.9rem] text-nevoa">Nada de conta que cresce no meio do serviço.</h2>
              <p className="mt-5 [@media(max-height:620px)]:mt-3 text-suave text-base [@media(max-height:620px)]:text-sm sm:text-lg leading-relaxed max-w-md">
                Você recebe o orçamento item por item e aprova antes. O valor combinado é o valor cobrado.
              </p>
            </div>
          </div>
        </div>

        {/* 3 · raio-x */}
        <div data-de={H(0.43)} data-ate={H(0.655)} className="absolute inset-x-0 top-24 md:top-28 pointer-events-none" style={{ opacity: 0 }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8 flex md:justify-end">
            <div className="max-w-md md:text-right">
              <p className="t-rotulo text-primary-400 mb-4">Raio-x</p>
              <h2 className="t-display text-[2.2rem] [@media(max-height:620px)]:text-[1.7rem] sm:text-[3rem] lg:text-[3.5rem] text-nevoa">A gente olha o carro inteiro.</h2>
              <p className="mt-5 [@media(max-height:620px)]:mt-3 text-suave text-base [@media(max-height:620px)]:text-sm sm:text-lg leading-relaxed">
                Freio, suspensão, motor e elétrica. Cada peça com nome, preço e prazo no seu orçamento.
              </p>
            </div>
          </div>
        </div>

        {ROTULOS.map(r => (
          <div key={r.chave} data-rotulo={r.chave} data-lado={r.lado} data-visivel="0" className="rotulo-peca absolute left-0 top-0 pointer-events-none" aria-hidden>
            <span className="rotulo-ponto" />
            <span className="rotulo-linha" />
            <span className="rotulo-caixa">
              <span className="t-rotulo text-primary-400">{r.n}</span>
              <span className="block t-display-n text-nevoa text-base leading-tight">{r.nome}</span>
              <span className="block text-muted text-xs">{r.det}</span>
            </span>
          </div>
        ))}

        {/* 4 · por dentro */}
        <div data-de={H(0.72)} data-ate={H(0.93)} className="absolute inset-x-0 top-24 md:top-28 px-5 text-center pointer-events-none" style={{ opacity: 0 }}>
          <p className="t-rotulo text-primary-400 mb-4">02 · Por dentro</p>
          <h2 className="t-display text-[2.1rem] min-[380px]:text-[2.3rem] sm:text-[3.6rem] lg:text-[4.4rem] text-nevoa">Agora, por dentro.</h2>
        </div>

        {/* textos do interior: sempre claros sobre o vídeo escuro */}
        <div className="forcar-escuro">
          <div data-de={I(0.1)} data-ate={I(0.34)} className="absolute inset-x-0 bottom-0 pb-14 md:pb-20" style={{ opacity: 0 }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="max-w-lg">
                <p className="t-rotulo text-primary-400 mb-4">Cabine</p>
                <h2 className="t-display text-[2rem] sm:text-[2.8rem] lg:text-[3.4rem] text-nevoa">Painel, elétrica e ar‑condicionado.</h2>
                <p className="mt-4 text-suave text-base sm:text-lg leading-relaxed">
                  Luz acesa no painel, ar que não gela, vidro que não sobe. Tudo entra no mesmo diagnóstico.
                </p>
              </div>
            </div>
          </div>

          <div data-de={I(0.41)} data-ate={I(0.63)} className="absolute inset-x-0 bottom-0 pb-14 md:pb-20" style={{ opacity: 0 }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-8 flex md:justify-end">
              <div className="max-w-lg md:text-right">
                <p className="t-rotulo text-primary-400 mb-4">Direção</p>
                <h2 className="t-display text-[2rem] sm:text-[2.8rem] lg:text-[3.4rem] text-nevoa">Volante firme, carro na linha.</h2>
                <p className="mt-4 text-suave text-base sm:text-lg leading-relaxed">
                  Volante tremendo, barulho na curva ou carro puxando para um lado. Isso também é caso de oficina.
                </p>
              </div>
            </div>
          </div>

          <div data-de={I(0.71)} data-ate={I(0.95)} className="absolute inset-x-0 bottom-0 pb-14 md:pb-20" style={{ opacity: 0 }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="max-w-xl">
                <p className="t-rotulo text-primary-400 mb-4">03 · Diagnóstico</p>
                <h2 className="t-display text-[2rem] sm:text-[2.8rem] lg:text-[3.6rem] text-nevoa">O scanner lê o que o painel não mostra.</h2>
                <p className="mt-4 text-suave text-base sm:text-lg leading-relaxed">
                  Antes de trocar qualquer peça, a gente conecta o scanner e mostra o resultado para você.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* saída suave para a próxima seção, na cor da página */}
        <div data-de={I(0.94)} data-ate="1" data-fade="0.03" data-sem-mov="1" aria-hidden className="pointer-events-none absolute inset-0 bg-bg" style={{ opacity: 0 }} />
      </div>
    </section>
  )
}
