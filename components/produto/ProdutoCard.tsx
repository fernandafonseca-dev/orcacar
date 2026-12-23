import Link from 'next/link'
import Image from 'next/image'
import type { Produto } from '@/types/supabase'

type Props = {
  produto: Pick<Produto, 'id' | 'nome' | 'slug' | 'marca' | 'modelo' | 'ano_inicial' | 'ano_final' | 'preco_referencia' | 'imagem_url'>
}

export function ProdutoCard({ produto }: Props) {
  return (
    <Link
      href={`/peca/${produto.slug}`}
      className="group block bg-surface rounded-2xl overflow-hidden border border-linha/[0.08] hover:border-primary/40 transition-colors h-full"
    >
      <div className="aspect-square bg-border overflow-hidden relative">
        {produto.imagem_url ? (
          <Image
            src={produto.imagem_url}
            alt={produto.nome}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted text-xs">
            Sem imagem
          </div>
        )}
      </div>
      <div className="p-4 space-y-1">
        <p className="text-nevoa text-sm font-semibold line-clamp-2">{produto.nome}</p>
        <p className="text-muted text-xs">
          {produto.marca} {produto.modelo} · {produto.ano_inicial}
          {produto.ano_final ? `–${produto.ano_final}` : '+'}
        </p>
        {produto.preco_referencia && (
          <p className="text-primary font-semibold text-sm">
            A partir de R$ {produto.preco_referencia.toFixed(2).replace('.', ',')}
          </p>
        )}
      </div>
    </Link>
  )
}
