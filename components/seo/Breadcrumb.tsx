import { buildBreadcrumbJsonLd } from '@/lib/seo/schemas'

interface Crumb { name: string; url: string }

export function BreadcrumbJsonLd({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(crumbs)) }}
    />
  )
}

export function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted mb-6">
      <ol className="flex items-center gap-2 flex-wrap">
        {crumbs.map((c, i) => (
          <li key={c.url} className="flex items-center gap-2">
            {i > 0 && <span className="text-border">/</span>}
            {i === crumbs.length - 1
              ? <span className="text-nevoa">{c.name}</span>
              : <a href={c.url} className="hover:text-nevoa transition-colors">{c.name}</a>
            }
          </li>
        ))}
      </ol>
    </nav>
  )
}
