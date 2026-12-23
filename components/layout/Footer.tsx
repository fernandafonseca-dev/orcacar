import Link from 'next/link'
import { Logo } from './Logo'
import { OFICINA, linkWhatsApp } from '@/lib/oficina'

const servicos = ['Revisão completa', 'Freios', 'Suspensão', 'Motor e correias', 'Elétrica e diagnóstico', 'Ar-condicionado']
const marcas = ['Volkswagen', 'Fiat', 'Chevrolet', 'Ford', 'Honda', 'Hyundai', 'Renault', 'Toyota']

export function Footer() {
  return (
    <footer className="relative border-t border-linha/5 bg-fundo2 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -top-40 inset-x-0 mx-auto w-full max-w-[900px] h-[300px] rounded-full bg-primary/10 blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-10">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo className="text-nevoa" />
            <p className="mt-5 text-muted text-sm leading-relaxed max-w-xs">
              Oficina mecânica com orçamento claro, peça certa e horário marcado. Você aprova cada item antes de a gente começar.
            </p>
            <a href={linkWhatsApp('Olá! Vim pelo site da OrçaCar.')} target="_blank" rel="noopener noreferrer" className="btn btn-fantasma !h-11 mt-6 !text-sm">
              Falar no WhatsApp <span className="seta" aria-hidden>→</span>
            </a>
          </div>

          <div>
            <p className="t-rotulo text-muted mb-4">Serviços</p>
            <ul className="space-y-2.5">
              {servicos.map(s => (
                <li key={s}><Link href="/#servicos" className="text-suave text-sm hover:text-nevoa transition-colors">{s}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="t-rotulo text-muted mb-4">Peças por marca</p>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-2.5">
              {marcas.map(m => (
                <li key={m}><Link href={`/marca/${m.toLowerCase()}`} className="text-suave text-sm hover:text-nevoa transition-colors">{m}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="t-rotulo text-muted mb-4">Horário</p>
            <ul className="space-y-2.5 text-sm">
              {OFICINA.horario.map(h => (
                <li key={h.dias} className="flex flex-col"><span className="text-nevoa">{h.dias}</span><span className="text-muted">{h.horas}</span></li>
              ))}
            </ul>
            {OFICINA.endereco && (
              <p className="mt-5 text-sm text-suave leading-relaxed">
                {OFICINA.endereco}{OFICINA.cidade ? `, ${OFICINA.cidade}` : ''}
                {OFICINA.mapa && (<><br /><a href={OFICINA.mapa} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">Ver no mapa</a></>)}
              </p>
            )}
            <ul className="mt-5 space-y-2.5">
              <li><Link href="/como-funciona" className="text-suave text-sm hover:text-nevoa transition-colors">Compra de peças</Link></li>
              <li><Link href="/blog" className="text-suave text-sm hover:text-nevoa transition-colors">Dicas de manutenção</Link></li>
            </ul>
          </div>
        </div>

        {/* Assinatura gigante */}
        <div aria-hidden className="mt-20 select-none t-display text-[19vw] lg:text-[15rem] leading-[0.8] text-transparent" style={{ WebkitTextStroke: '1px rgb(var(--c-linha) / 0.1)' }}>
          ORÇACAR
        </div>

        <div className="mt-6 pt-6 border-t border-linha/5 flex flex-col sm:flex-row gap-3 justify-between text-xs text-muted">
          <span>© {new Date().getFullYear()} OrçaCar · Todos os direitos reservados</span>
          <span>Imagens do carro geradas por computação gráfica.</span>
        </div>
      </div>
    </footer>
  )
}
