import { buildProductJsonLd } from '@/lib/seo/schemas'
import type { Produto } from '@/types/supabase'

export function ProdutoJsonLd({ produto }: { produto: Produto }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductJsonLd(produto)) }}
    />
  )
}
