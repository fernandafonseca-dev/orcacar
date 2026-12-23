import { artigos, getArtigoPorSlug } from '@/lib/blog/artigos'
import { notFound }                  from 'next/navigation'
import type { Metadata }             from 'next'
import Link                          from 'next/link'

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return artigos.map(a => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const artigo = getArtigoPorSlug(slug)
  if (!artigo) return {}
  return {
    title: `${artigo.titulo} · Blog OrcaCar`,
    description: artigo.resumo,
    alternates: { canonical: `${process.env.NEXT_PUBLIC_URL}/blog/${slug}` },
  }
}

const categoriaCores: Record<string, string> = {
  Freios:    'bg-red-900 text-red-300',
  Motor:     'bg-orange-900 text-orange-300',
  Suspensão: 'bg-blue-900 text-blue-300',
  Guias:     'bg-purple-900 text-purple-300',
  Manutenção:'bg-green-900 text-green-300',
}

export default async function ArtigoPage({ params }: Props) {
  const { slug } = await params
  const artigo = getArtigoPorSlug(slug)
  if (!artigo) notFound()

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? '5512987073113'
  const msgWpp = encodeURIComponent(
    `Olá! Li o artigo "${artigo.titulo}" no blog da OrcaCar e gostaria de um orçamento.`
  )

  const outros = artigos.filter(a => a.slug !== slug).slice(0, 3)

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted mb-8">
        <Link href="/" className="hover:text-nevoa transition-colors">Início</Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-nevoa transition-colors">Blog</Link>
        <span>/</span>
        <span className="text-nevoa">{artigo.categoria}</span>
      </nav>

      {/* Header do artigo */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${categoriaCores[artigo.categoria] ?? 'bg-zinc-800 text-zinc-300'}`}>
            {artigo.categoria}
          </span>
          <span className="text-muted text-xs">{artigo.data}</span>
          <span className="text-muted text-xs">· {artigo.leitura} de leitura</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-nevoa leading-tight mb-4">
          {artigo.titulo}
        </h1>
        <p className="text-muted text-lg leading-relaxed border-l-4 border-primary pl-4">
          {artigo.resumo}
        </p>
      </div>

      {/* Conteúdo */}
      <article
        className="prose-artigo"
        dangerouslySetInnerHTML={{ __html: artigo.conteudo }}
      />

      {/* CTA WhatsApp */}
      <div className="mt-12 bg-surface border border-primary/30 rounded-xl p-6 text-center">
        <p className="text-nevoa font-bold text-lg mb-2">
          Precisa das peças mencionadas neste artigo?
        </p>
        <p className="text-muted text-sm mb-5">
          Solicite um orçamento gratuito agora. Atendemos em todo o Brasil.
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

      {/* Outros artigos */}
      {outros.length > 0 && (
        <section className="mt-14">
          <p className="text-nevoa text-xs font-semibold uppercase tracking-widest mb-5">
            Continue Lendo
          </p>
          <div className="grid gap-4">
            {outros.map(a => (
              <Link
                key={a.slug}
                href={`/blog/${a.slug}`}
                className="bg-surface border border-border rounded-xl p-5 hover:border-primary/50 transition-colors block"
              >
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${categoriaCores[a.categoria] ?? 'bg-zinc-800 text-zinc-300'} mb-2 inline-block`}>
                  {a.categoria}
                </span>
                <p className="text-nevoa font-bold leading-snug">{a.titulo}</p>
                <p className="text-muted text-sm mt-1">{a.resumo}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 text-center">
        <Link href="/blog" className="text-muted text-sm hover:text-nevoa transition-colors">
          ← Ver todos os artigos
        </Link>
      </div>
    </main>
  )
}
