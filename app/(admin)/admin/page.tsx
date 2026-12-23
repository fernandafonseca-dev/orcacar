import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const supabase = createAdminClient()

  const [
    { count: totalPedidos },
    { count: pedidosAguardando },
    { count: pedidosPagos },
    { count: totalProdutos },
  ] = await Promise.all([
    supabase.from('pedidos').select('*', { count: 'exact', head: true }),
    supabase.from('pedidos').select('*', { count: 'exact', head: true }).eq('status', 'aguardando'),
    supabase.from('pedidos').select('*', { count: 'exact', head: true }).eq('status', 'pago'),
    supabase.from('produtos').select('*', { count: 'exact', head: true }).eq('ativo', true),
  ])

  const stats = [
    { label: 'Total de pedidos',    value: totalPedidos ?? 0,       cor: 'text-white' },
    { label: 'Aguardando resposta', value: pedidosAguardando ?? 0,  cor: 'text-yellow-400' },
    { label: 'Pagos',               value: pedidosPagos ?? 0,       cor: 'text-green-400' },
    { label: 'Produtos ativos',     value: totalProdutos ?? 0,      cor: 'text-blue-400' },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-white mb-8">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stats.map(s => (
          <div key={s.label} className="bg-surface border border-border rounded-xl p-5">
            <p className="text-muted text-xs mb-2">{s.label}</p>
            <p className={`text-3xl font-black ${s.cor}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <a href="/admin/pedidos"  className="bg-primary hover:bg-primary-600 text-white px-5 py-3 rounded font-semibold text-sm transition-colors">
          Ver pedidos
        </a>
        <a href="/admin/produtos" className="bg-surface hover:bg-border border border-border text-white px-5 py-3 rounded font-semibold text-sm transition-colors">
          Gerenciar produtos
        </a>
      </div>
    </div>
  )
}
