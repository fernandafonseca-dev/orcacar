import type { Produto } from '@/types/supabase'
import { OFICINA } from '@/lib/oficina'

const BASE_URL = process.env.NEXT_PUBLIC_URL ?? 'https://orcacar.com.br'

export function buildProductJsonLd(produto: Produto): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: produto.nome,
    description: produto.descricao ?? undefined,
    sku: produto.codigo_peca ?? undefined,
    image: produto.imagem_url ?? undefined,
    brand: { '@type': 'Brand', name: 'OrçaCar' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BRL',
      price: produto.preco_referencia ?? undefined,
      availability: 'https://schema.org/PreOrder',
      url: `${BASE_URL}/peca/${produto.slug}`,
      seller: { '@type': 'Organization', name: 'OrçaCar' },
    },
  }
}

export function buildBreadcrumbJsonLd(crumbs: { name: string; url: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  }
}

export function buildOrganizationJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: 'OrçaCar',
    url: BASE_URL,
    description: OFICINA.slogan,
    telephone: `+${OFICINA.whatsapp}`,
    ...(OFICINA.endereco ? { address: { '@type': 'PostalAddress', streetAddress: OFICINA.endereco, addressLocality: OFICINA.cidade, addressCountry: 'BR' } } : {}),
    openingHours: ['Mo-Fr 08:00-18:00', 'Sa 08:00-12:00'],
    priceRange: '$$',
  }
}
