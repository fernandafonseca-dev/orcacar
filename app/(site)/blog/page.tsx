import type { Metadata } from 'next'
import Link from 'next/link'
import { artigos } from '@/lib/blog/artigos'

export const metadata: Metadata = {
  title: 'Blog OrcaCar · Dicas e novidades sobre peças automotivas',
  description: 'Artigos sobre manutenção preventiva, dicas de peças automotivas, guias de reposição e novidades do mundo automotivo.',
  alternates: { canonical: `${process.env.NEXT_PUBLIC_URL}/blog` },
}

const categoriaCores: Record<string, string> = {
  Freios: 'bg-red-900 text-red-300',
  Motor: 'bg-orange-900 text-orange-300',
  Suspensão: 'bg-blue-900 text-blue-300',
  Guias: 'bg-purple-900 text-purple-300',
  Manutenção: 'bg-green-900 text-green-300',
}

export default function BlogPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? '5512987073113'
  const msgWpp = encodeURIComponent('Olá! Li o blog da OrcaCar e gostaria de solicitar um orçamento de peças.')

  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-12 text-center">
        <p className="text-primary text-xs font-semibold tracking-widest uppercase mb-2">
          Blog OrcaCar
        </p>
        <h1 className="text-4xl font-black text-nevoa mb-3">
          Dicas e novidades<br />
          <span className="text-primary">do mundo automotivo</span>
        </h1>
        <p className="text-muted text-sm max-w-xl mx-auto">
          Artigos sobre manutenção, peças, comparativos e tudo que você precisa saber
          para manter seu veículo em dia.
        </p>
      </div>

      {/* Grid de artigos */}
      <div className="grid md:grid-cols-2 gap-6 mb-16">
        {artigos.map((a) => (
          <article
            key={a.slug}
            className="bg-surface border border-border rounded-xl p-6 hover:border-primary/50 transition-colors flex flex-col"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${categoriaCores[a.categoria] ?? 'bg-zinc-800 text-zinc-300'}`}>
                {a.categoria}
              </span>
              <span className="text-muted text-xs">{a.data}</span>
              <span className="text-muted text-xs">· {a.leitura} de leitura</span>
            </div>
            <h2 className="text-nevoa font-bold text-lg leading-snug mb-2">
              {a.titulo}
            </h2>
            <p className="text-muted text-sm leading-relaxed mb-5 flex-1">
              {a.resumo}
            </p>
            <Link
              href={`/blog/${a.slug}`}
              className="text-primary text-sm font-semibold hover:underline"
            >
              Ler artigo completo →
            </Link>
          </article>
        ))}
      </div>

      {/* CTA */}
      <div className="text-center bg-surface border border-border rounded-xl py-12 px-4">
        <p className="text-nevoa font-bold text-xl mb-2">
          Precisa de uma peça específica?
        </p>
        <p className="text-muted text-sm mb-6">
          Nossa equipe encontra a peça certa para o seu veículo. Solicite um orçamento gratuito agora.
        </p>
        <a
          href={`https://wa.me/${whatsapp}?text=${msgWpp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-primary text-black font-bold py-3 px-8 rounded-lg hover:opacity-90 transition"
        >
          Solicitar orçamento via WhatsApp
        </a>
      </div>

      {/* Breadcrumb / voltar */}
      <div className="mt-8 text-center">
        <Link href="/" className="text-muted text-sm hover:text-nevoa transition-colors">
          ← Voltar para a página inicial
        </Link>
      </div>
    </main>
  )
}
