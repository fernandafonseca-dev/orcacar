import Link from 'next/link'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="forcar-escuro min-h-screen bg-bg text-nevoa flex">
      {/* Sidebar */}
      <aside className="w-56 bg-surface border-r border-border shrink-0 flex flex-col">
        <div className="p-5 border-b border-border">
          <Link href="/" className="flex items-center gap-1">
            <span className="text-primary font-black">Orça</span>
            <span className="text-white font-black">Car</span>
            <span className="ml-2 text-xs text-muted">Admin</span>
          </Link>
        </div>
        <nav className="p-4 space-y-1 flex-1">
          {[
            { href: '/admin',           label: 'Dashboard' },
            { href: '/admin/agendamentos', label: 'Agendamentos' },
            { href: '/admin/pedidos',   label: 'Pedidos' },
            { href: '/admin/produtos',  label: 'Produtos' },
          ].map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="block px-3 py-2 rounded text-sm text-muted hover:text-white hover:bg-border transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <a href="/api/auth/signout" className="text-xs text-muted hover:text-white transition-colors">
            Sair
          </a>
        </div>
      </aside>

      {/* Conteúdo */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
