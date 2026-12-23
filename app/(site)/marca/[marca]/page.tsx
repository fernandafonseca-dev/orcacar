import { getProdutosByMarca } from '@/services/produto.service'
import { ProdutoCard }        from '@/components/produto/ProdutoCard'
import type { Metadata }      from 'next'

interface Props { params: Promise<{ marca: string }> }

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { marca } = await params
  const nome = decodeURIComponent(marca)
  return {
    title: `Peças para ${nome} sob encomenda`,
    description: `Encontre peças automotivas para ${nome} sob encomenda. Originais e aftermarket com entrega nacional. Solicite orçamento grátis.`,
    alternates: { canonical: `${process.env.NEXT_PUBLIC_URL}/marca/${marca}` },
  }
}

export default async function MarcaPage({ params }: Props) {
  const { marca } = await params
  const nome = decodeURIComponent(marca)
  const nomeFmt = nome.charAt(0).toUpperCase() + nome.slice(1).toLowerCase()
  const produtos = await getProdutosByMarca(nomeFmt)

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? '5512987073113'
  const msgWpp = encodeURIComponent(
    `Olá! Preciso de peças para meu veículo ${nomeFmt}. Podem me ajudar?`
  )

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-primary text-xs uppercase tracking-widest font-semibold mb-2">
        Peças por marca
      </p>
      <h1 className="text-3xl font-black text-nevoa mb-2 capitalize">
        Peças para <span className="text-primary">{nomeFmt}</span>
      </h1>

      {produtos.length > 0 ? (
        <>
          <p className="text-muted text-sm mb-10">
            {produtos.length} peça{produtos.length !== 1 ? 's' : ''} disponível{produtos.length !== 1 ? 'is' : ''} sob encomenda
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {produtos.map(p => <ProdutoCard key={p.id} produto={p} />)}
          </div>
        </>
      ) : (
        <div className="mt-10 text-center py-16 border border-border rounded-xl">
          <p className="text-muted text-lg mb-2">
            Ainda não temos peças cadastradas para <strong className="text-nevoa">{nomeFmt}</strong>.
          </p>
          <p className="text-muted text-sm mb-8">
            Mas trabalhamos com todas as marcas! Solicite seu orçamento pelo WhatsApp.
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
      )}
    </main>
  )
}
