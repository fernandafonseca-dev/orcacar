import type { MetadataRoute } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_URL ?? 'https://orcacar.com.br'

  // Se não tiver env vars (build local sem .env), retorna apenas rotas estáticas
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return [{ url: base, lastModified: new Date(), priority: 1.0 }]
  }

  const supabase = createAdminClient()

  const [
    { data: produtos },
    { data: posts },
    { data: marcasData },
  ] = await Promise.all([
    supabase.from('produtos').select('slug, updated_at').eq('ativo', true),
    supabase.from('blog_posts').select('slug, updated_at').eq('publicado', true),
    supabase.from('produtos').select('marca').eq('ativo', true),
  ])

  const marcasUnicas = [...new Set(marcasData?.map(m => m.marca.toLowerCase()) ?? [])]

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base,                       lastModified: new Date(), changeFrequency: 'daily',   priority: 1.0 },
    { url: `${base}/como-funciona`,    lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/sobre`,            lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/blog`,             lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.7 },
  ]

  const produtoRoutes: MetadataRoute.Sitemap = (produtos ?? []).map(p => ({
    url: `${base}/peca/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  const marcaRoutes: MetadataRoute.Sitemap = marcasUnicas.map(m => ({
    url: `${base}/marca/${encodeURIComponent(m)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const blogRoutes: MetadataRoute.Sitemap = (posts ?? []).map(p => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  return [...staticRoutes, ...produtoRoutes, ...marcaRoutes, ...blogRoutes]
}
