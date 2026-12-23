import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/login', '/api/'],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_URL ?? 'https://orcacar.com.br'}/sitemap.xml`,
  }
}
