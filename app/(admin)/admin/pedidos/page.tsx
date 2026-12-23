import { createAdminClient } from '@/lib/supabase/admin'
import { formatarData }      from '@/lib/utils/formatters'

export const dynamic = 'force-dynamic'

const STATUS_STYLES: Record<string, string> = {
  aguardando: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20',
  confirmado: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
  pago:       'bg-green-500/15 text-green-400 border border-green-500/20',
  enviado:    'bg-purple-500/15 text-purple-400 border border-purple-500/20',
  cancelado:  'bg-red-500/15 text-red-400 border border-red-500/20',
}

export default async function PedidosPage() {
  const supabase = createAdminClient()
  const { data: pedidos } = await supabase
    .from('pedidos')
    .select('*, produtos(nome, slug)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-white">Pedidos</h1>
        <span className="text-muted text-sm">{pedidos?.length ?? 0} pedidos</span>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted text-xs uppercase tracking-widest">
              <th className="text-left px-5 py-4">Cliente</th>
              <th className="text-left px-5 py-4">Produto</th>
              <th className="text-left px-5 py-4">Veículo</th>
              <th className="text-left px-5 py-4">Status</th>
              <th className="text-left px-5 py-4">Valor</th>
              <th className="text-left px-5 py-4">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pedidos?.map(p => (
              <tr key={p.id} className="hover:bg-border/30 transition-colors">
                <td className="px-5 py-4">
                  <p className="text-white font-medium">{p.nome_cliente}</p>
                  <p className="text-muted text-xs">{p.telefone}</p>
                </td>
                <td className="px-5 py-4">
                  <a
                    href={`/peca/${(p.produtos as { nome: string; slug: string } | null)?.slug}`}
                    className="text-white hover:text-primary transition-colors"
                    target="_blank"
                  >
                    {(p.produtos as { nome: string; slug: string } | null)?.nome ?? '—'}
                  </a>
                </td>
                <td className="px-5 py-4 text-muted">
                  {p.marca_veiculo} {p.modelo_veiculo} {p.ano_veiculo}
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_STYLES[p.status] ?? ''}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-white">
                  {p.valor_final ? `R$ ${Number(p.valor_final).toFixed(2).replace('.', ',')}` : <span className="text-muted">—</span>}
                </td>
                <td className="px-5 py-4 text-muted">
                  {formatarData(p.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!pedidos || pedidos.length === 0) && (
          <div className="text-center py-16 text-muted">Nenhum pedido ainda.</div>
        )}
      </div>
    </div>
  )
}
