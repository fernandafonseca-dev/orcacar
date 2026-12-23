import Link from 'next/link'
import { getProdutosDestaque, getMarcasUnicas } from '@/services/produto.service'
import { BuscaProdutos } from '@/components/produto/BuscaProdutos'
import { ProdutoCard } from '@/components/produto/ProdutoCard'
import { Jornada } from '@/components/home/Jornada'
import { VitrineSecao } from '@/components/home/VitrineSecao'
import { AgendamentoForm } from '@/components/home/AgendamentoForm'
import { Efeitos } from '@/components/home/Efeitos'
import { linkWhatsApp, OFICINA } from '@/lib/oficina'
import './home.css'

export const dynamic = 'force-dynamic'

const SERVICOS = [
  { titulo: 'Revisão completa', texto: 'Óleo, filtros, fluidos e checagem geral. Antes de viajar, vender ou quando o manual pede.', icone: 'revisao' },
  { titulo: 'Freios', texto: 'Pastilha, disco, fluido e pinça. Freio é o último lugar para economizar errado.', icone: 'freio' },
  { titulo: 'Suspensão e direção', texto: 'Amortecedor, bandeja, terminal e alinhamento. O carro para de bater e volta a andar reto.', icone: 'mola' },
  { titulo: 'Motor e correias', texto: 'Correia dentada, velas, bobinas e vazamentos, no prazo certo de troca.', icone: 'motor' },
  { titulo: 'Elétrica e diagnóstico', texto: 'Scanner, bateria, alternador e luzes do painel. Primeiro o defeito, depois a peça.', icone: 'eletrica' },
  { titulo: 'Ar-condicionado', texto: 'Recarga, higienização e caça a vazamentos. O ar volta a gelar.', icone: 'ar' },
] as const

const PASSOS = [
  { n: '01', titulo: 'Conta o que o carro tem', texto: 'Pelo site ou pelo WhatsApp. Pode ser só um barulho estranho, a gente entende.' },
  { n: '02', titulo: 'Recebe o orçamento item por item', texto: 'Peça, mão de obra e prazo, tudo escrito. Você aprova só o que quiser fazer.' },
  { n: '03', titulo: 'Traz no horário marcado', texto: 'Sem fila e sem carro parado à toa. A gente avisa quando ficar pronto.' },
]

const PROMESSAS = [
  { titulo: 'Orçamento aprovado antes', texto: 'Nenhum serviço começa sem o seu ok.' },
  { titulo: 'Peça certa para o seu carro', texto: 'Conferida por modelo, ano e motor.' },
  { titulo: 'Garantia de 90 dias', texto: 'Em peça e serviço, como manda o Código de Defesa do Consumidor.' },
  { titulo: 'Aviso pelo WhatsApp', texto: 'Andamento do serviço e o aviso de carro pronto.' },
]

const FAQ = [
  { p: 'O orçamento é pago?', r: 'Não. Você descreve o problema e recebe o orçamento sem custo. Se o caso pedir diagnóstico com scanner, a gente avisa o valor antes de fazer.' },
  { p: 'Vocês trabalham com peça original?', r: 'Sim, e também com peça de linha de marcas conhecidas. Quando existem as duas opções, o orçamento mostra as duas com preço, e você escolhe.' },
  { p: 'E se aparecer outro problema no meio do serviço?', r: 'A gente para, te mostra o que encontrou e só continua com a sua aprovação. Nada entra na conta sem você saber.' },
  { p: 'Quanto tempo o carro fica na oficina?', r: 'Depende do serviço. O prazo de cada item vem escrito no orçamento, e você recebe aviso pelo WhatsApp quando o carro ficar pronto.' },
  { p: 'Tem garantia?', r: 'Tem. Peça e serviço têm garantia de 90 dias, como manda o Código de Defesa do Consumidor.' },
  { p: 'Como eu pago?', r: 'Pix ou cartão, por link de pagamento seguro do Mercado Pago. No cartão dá para parcelar.' },
]

export default async function HomePage() {
  let destaques: Awaited<ReturnType<typeof getProdutosDestaque>> = []
  let marcas: string[] = []
  try {
    ;[destaques, marcas] = await Promise.all([getProdutosDestaque(), getMarcasUnicas()])
  } catch (err) {
    console.error('[HomePage] Erro ao buscar produtos:', err)
  }

  return (
    <main className="-mt-24 home">
      <Efeitos />
      <Jornada />
      <VitrineSecao />

      {/* SERVIÇOS */}
      <section id="servicos" className="relative py-28 md:py-40">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid md:grid-cols-[1fr_1.2fr] gap-8 items-end" data-revelar>
            <div>
              <p className="t-rotulo text-primary-400 mb-4">05 · Serviços</p>
              <h2 className="t-display text-[2.4rem] sm:text-[3.4rem] lg:text-[4.2rem] text-nevoa">O que a gente resolve.</h2>
            </div>
            <p className="text-suave text-lg leading-relaxed max-w-lg md:justify-self-end">
              Da revisão de rotina ao barulho que ninguém achou. Mecânica geral com diagnóstico antes da troca.
            </p>
          </div>

          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SERVICOS.map((s, i) => (
              <article key={s.titulo} data-luz data-revelar style={{ transitionDelay: `${i * 70}ms` }} className="cartao-servico group">
                <Icone nome={s.icone} />
                <h3 className="mt-10 t-display-n text-2xl text-nevoa">{s.titulo}</h3>
                <p className="mt-3 text-suave leading-relaxed">{s.texto}</p>
                <Link href="#agendar" className="mt-6 inline-flex items-center gap-2 text-sm text-primary-400 opacity-80 group-hover:opacity-100">
                  Agendar <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="relative py-28 md:py-36 border-y border-linha/5 bg-fundo2 overflow-hidden">
        <div aria-hidden className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div data-revelar className="max-w-2xl">
            <p className="t-rotulo text-primary-400 mb-4">06 · Como funciona</p>
            <h2 className="t-display text-[2.4rem] sm:text-[3.4rem] lg:text-[4.2rem] text-nevoa">Três passos. Nenhuma surpresa.</h2>
          </div>
          <ol className="mt-16 grid md:grid-cols-3 gap-10 md:gap-6 relative">
            <div aria-hidden data-revelar className="linha-passos hidden md:block absolute left-[1.9rem] right-[8%] top-[1.9rem] h-px" />
            {PASSOS.map((p, i) => (
              <li key={p.n} data-revelar style={{ transitionDelay: `${150 + i * 160}ms` }} className="relative">
                <span className="relative z-10 inline-flex w-[3.8rem] h-[3.8rem] items-center justify-center rounded-full border border-primary/50 bg-fundo2 t-display-n text-xl text-primary-400 shadow-[0_0_30px_-6px_rgba(242,104,29,0.5)]">{p.n}</span>
                <h3 className="mt-7 t-display-n text-2xl text-nevoa">{p.titulo}</h3>
                <p className="mt-3 text-suave leading-relaxed max-w-sm">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROMESSAS */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-px rounded-3xl overflow-hidden border border-linha/5 bg-linha/5">
          {PROMESSAS.map((p, i) => (
            <div key={p.titulo} data-revelar style={{ transitionDelay: `${i * 90}ms` }} className="bg-bg p-7">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>
              <p className="mt-5 t-display-n text-lg text-nevoa">{p.titulo}</p>
              <p className="mt-1.5 text-sm text-suave leading-relaxed">{p.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AGENDAR */}
      <section id="agendar" className="relative py-24 md:py-36 scroll-mt-4 overflow-x-clip">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 mx-auto top-1/3 w-full max-w-[70rem] h-[36rem] rounded-full bg-primary/[0.07] blur-[140px]" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
          <div data-revelar className="lg:sticky lg:top-28 min-w-0">
            <p className="t-rotulo text-primary-400 mb-4">07 · Agendar</p>
            <h2 className="t-display text-[2.6rem] sm:text-[3.6rem] lg:text-[4.4rem] text-nevoa">Marque seu horário.</h2>
            <p className="mt-6 text-suave text-lg leading-relaxed max-w-md">
              Escolha o serviço, o dia e a hora. A gente confirma pelo WhatsApp e manda o orçamento antes de começar.
            </p>
            <ul className="mt-8 space-y-3 text-suave">
              {['Leva menos de um minuto', 'Sem custo para agendar', 'Orçamento antes de qualquer serviço'].map(t => (
                <li key={t} className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_10px_#F2681D]" />{t}</li>
              ))}
            </ul>
            <div className="mt-10 rounded-2xl border border-linha/10 p-5 max-w-sm">
              <p className="t-rotulo text-muted mb-3">Horário da oficina</p>
              {OFICINA.horario.map(h => (
                <p key={h.dias} className="flex justify-between text-sm py-1"><span className="text-nevoa">{h.dias}</span><span className="text-muted">{h.horas}</span></p>
              ))}
              {OFICINA.endereco && <p className="mt-3 text-sm text-suave">{OFICINA.endereco}{OFICINA.cidade ? `, ${OFICINA.cidade}` : ''}</p>}
            </div>
          </div>
          <div data-revelar className="min-w-0">
            <AgendamentoForm />
          </div>
        </div>
      </section>

      {/* CATÁLOGO */}
      <section id="catalogo" className="relative py-24 md:py-32 border-t border-linha/5 bg-fundo2">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div data-revelar className="grid md:grid-cols-2 gap-8 items-end">
            <div>
              <p className="t-rotulo text-primary-400 mb-4">08 · Catálogo</p>
              <h2 className="t-display text-[2.2rem] sm:text-[3rem] lg:text-[3.6rem] text-nevoa">Já sabe a peça? Busque aqui.</h2>
            </div>
            <p className="text-suave text-lg leading-relaxed max-w-md md:justify-self-end">
              Peças sob encomenda para o seu modelo, com orçamento pelo WhatsApp em até 24 horas úteis.
            </p>
          </div>
          <div data-revelar className="mt-10 max-w-3xl relative z-20">
            <BuscaProdutos />
          </div>

          {marcas.length > 0 && (
            <div data-revelar className="mt-8 flex flex-wrap gap-2">
              {marcas.map(m => (
                <Link key={m} href={`/marca/${m.toLowerCase()}`} className="chip">{m}</Link>
              ))}
            </div>
          )}

          {destaques.length > 0 && (
            <div className="mt-14">
              <p className="t-rotulo text-muted mb-5">Peças mais buscadas</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {destaques.map((p, i) => (
                  <div key={p.id} data-revelar style={{ transitionDelay: `${i * 60}ms` }}>
                    <ProdutoCard produto={p} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[0.8fr_1.2fr] gap-12">
          <div data-revelar>
            <p className="t-rotulo text-primary-400 mb-4">09 · Dúvidas</p>
            <h2 className="t-display text-[2.2rem] sm:text-[3rem] lg:text-[3.6rem] text-nevoa">Perguntas de quem ainda não conhece a gente.</h2>
          </div>
          <div data-revelar className="divide-y divide-linha/10 border-y border-linha/10">
            {FAQ.map(f => (
              <details key={f.p} className="faq group">
                <summary className="flex items-center justify-between gap-6 py-6 cursor-pointer list-none">
                  <span className="t-display-n text-lg sm:text-xl text-nevoa">{f.p}</span>
                  <span className="faq-mais shrink-0" aria-hidden />
                </summary>
                <div className="faq-corpo"><p className="pb-6 pr-10 text-suave leading-relaxed">{f.r}</p></div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CHAMADA FINAL */}
      <section className="px-3 sm:px-5 pb-24">
        <div data-revelar className="forcar-escuro relative max-w-7xl mx-auto rounded-[2rem] overflow-hidden border border-linha/10 bg-bg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/interior/poster-fim.jpg" alt="Mostradores laranja do painel vistos através do volante" className="absolute inset-0 w-full h-full object-cover opacity-50" loading="lazy" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-bg via-bg/85 to-transparent" />
          <div className="relative px-7 sm:px-14 py-16 sm:py-24 max-w-2xl">
            <h2 className="t-display text-[2.4rem] sm:text-[3.4rem] lg:text-[4rem] text-nevoa">Seu carro merece um diagnóstico honesto.</h2>
            <p className="mt-5 text-suave text-lg">Marque o horário agora e receba o orçamento antes de qualquer serviço.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#agendar" className="btn btn-laranja">Agendar revisão <span className="seta" aria-hidden>→</span></Link>
              <a href={linkWhatsApp('Olá! Quero um orçamento na OrçaCar.')} target="_blank" rel="noopener noreferrer" className="btn btn-fantasma">Chamar no WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function Icone({ nome }: { nome: string }) {
  const comum = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <span className="icone-servico">
      <svg viewBox="0 0 48 48" className="w-12 h-12" aria-hidden {...comum}>
        {nome === 'revisao' && (<><rect x="11" y="8" width="26" height="33" rx="3" /><path d="M18 8v-2h12v2" /><path d="M17 20l3 3 6-6" /><path d="M17 31h14" /><path d="M29 22h2" /></>)}
        {nome === 'freio' && (<><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="5" /><circle cx="24" cy="14" r="1" /><circle cx="33" cy="27" r="1" /><circle cx="16" cy="29" r="1" /><path d="M12 13a17 17 0 0 1 14-6" strokeWidth="5" className="text-primary" stroke="#F2681D" /></>)}
        {nome === 'mola' && (<><path d="M17 8h14" /><path d="M17 40h14" /><path d="M18 12l12 4-12 4 12 4-12 4 12 4-12 4" /></>)}
        {nome === 'motor' && (<><rect x="15" y="16" width="18" height="16" rx="2" /><path d="M19 16v-5h10v5" /><path d="M24 32v8" /><circle cx="24" cy="41" r="2" /><path d="M15 22h-4v6h4" /><path d="M33 22h4v6h-4" /></>)}
        {nome === 'eletrica' && (<><rect x="9" y="16" width="30" height="22" rx="3" /><path d="M15 16v-4h5v4" /><path d="M28 16v-4h5v4" /><path d="M26 21l-5 7h6l-5 7" /></>)}
        {nome === 'ar' && (<><path d="M24 8v32" /><path d="M10 16l28 16" /><path d="M38 16L10 32" /><path d="M20 10l4 4 4-4" /><path d="M20 38l4-4 4 4" /></>)}
      </svg>
    </span>
  )
}
