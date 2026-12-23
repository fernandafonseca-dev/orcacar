import { getProdutoBySlug, getProdutosRelacionados } from '@/services/produto.service'
import { notFound }         from 'next/navigation'
import { FormPedido }       from '@/components/produto/FormPedido'
import { ProdutoCard }      from '@/components/produto/ProdutoCard'
import { ProdutoJsonLd }    from '@/components/seo/ProdutoJsonLd'
import { Breadcrumb, BreadcrumbJsonLd } from '@/components/seo/Breadcrumb'
import Image                from 'next/image'
import type { Metadata }    from 'next'

interface Props { params: Promise<{ slug: string }> }

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const produto = await getProdutoBySlug(slug)
  if (!produto) return {}

  const title = `${produto.nome} ${produto.marca} ${produto.modelo} ${produto.ano_inicial}${produto.ano_final ? `–${produto.ano_final}` : '+'}`
  const description = `Compre ${produto.nome} para ${produto.marca} ${produto.modelo} motor ${produto.motor ?? 'todos'} (${produto.ano_inicial}–${produto.ano_final ?? 'atual'}). Peça sob encomenda, entrega nacional. ${produto.codigo_peca ? `Código: ${produto.codigo_peca}.` : ''}`
  const url = `${process.env.NEXT_PUBLIC_URL}/peca/${produto.slug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, type: 'website',
      images: produto.imagem_url ? [{ url: produto.imagem_url, width: 1200, height: 630, alt: produto.nome }] : [],
    },
  }
}

export async function generateStaticParams() {
  try {
    const { getTopProdutosSlugs } = await import('@/services/produto.service')
    const slugs = await getTopProdutosSlugs(200)
    return slugs.map(slug => ({ slug }))
  } catch {
    // Retorna array vazio se env vars não estão disponíveis no build (CI/CD sem .env)
    return []
  }
}

export default async function ProdutoPage({ params }: Props) {
  const { slug } = await params
  const produto = await getProdutoBySlug(slug)
  if (!produto) notFound()

  const relacionados = await getProdutosRelacionados(produto.marca, produto.modelo, produto.slug)

  const crumbs = [
    { name: 'Início',                 url: '/' },
    { name: produto.marca,            url: `/marca/${produto.marca.toLowerCase()}` },
    { name: produto.nome,             url: `/peca/${produto.slug}` },
  ]

  return (
    <>
      <ProdutoJsonLd produto={produto} />
      <BreadcrumbJsonLd crumbs={crumbs} />

      <main className="max-w-6xl mx-auto px-4 py-10">
        <Breadcrumb crumbs={crumbs} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Imagem */}
          <section>
            <div className="aspect-square relative bg-surface rounded-xl overflow-hidden border border-border">
              {produto.imagem_url ? (
                <Image
                  src={produto.imagem_url}
                  alt={produto.nome}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted text-sm">Sem imagem</div>
              )}
            </div>
          </section>

          {/* Info + Formulário */}
          <section className="space-y-6">
            <div>
              <p className="text-primary text-xs uppercase tracking-widest font-semibold mb-2">
                Peça sob encomenda
              </p>
              <h1 className="text-3xl font-black text-nevoa leading-tight">{produto.nome}</h1>
            </div>

            <dl className="space-y-2 text-sm border border-border rounded-lg p-4">
              <div className="flex justify-between">
                <dt className="text-muted">Compatível com</dt>
                <dd className="text-nevoa font-medium">{produto.marca} {produto.modelo} {produto.ano_inicial}–{produto.ano_final ?? 'atual'}</dd>
              </div>
              {produto.motor && (
                <div className="flex justify-between">
                  <dt className="text-muted">Motor</dt>
                  <dd className="text-nevoa font-medium">{produto.motor}</dd>
                </div>
              )}
              {produto.codigo_peca && (
                <div className="flex justify-between">
                  <dt className="text-muted">Código</dt>
                  <dd className="text-nevoa font-mono text-xs">{produto.codigo_peca}</dd>
                </div>
              )}
            </dl>

            {produto.descricao && (
              <p className="text-muted text-sm leading-relaxed">{produto.descricao}</p>
            )}

            {produto.preco_referencia && (
              <p className="text-3xl font-black text-nevoa">
                A partir de{' '}
                <span className="text-primary">
                  R$ {produto.preco_referencia.toFixed(2).replace('.', ',')}
                </span>
              </p>
            )}

            <div className="border-t border-border pt-6">
              <p className="text-nevoa font-semibold mb-4">Solicitar orçamento</p>
              <FormPedido produto={produto} />
            </div>
          </section>
        </div>

        {/* Produtos relacionados */}
        {relacionados.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold text-nevoa mb-6">
              Outras peças para {produto.marca} {produto.modelo}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relacionados.map(p => <ProdutoCard key={p.id} produto={p} />)}
            </div>
          </section>
        )}
      </main>
    </>
  )
}
