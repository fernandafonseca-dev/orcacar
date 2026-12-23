import { listarAgendamentos, resumoAgendamento } from '@/services/agendamento.service'
import type { Agendamento } from '@/types/supabase'

export const dynamic = 'force-dynamic'

const STATUS: Record<string, string> = {
  pendente:   'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20',
  confirmado: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
  concluido:  'bg-green-500/15 text-green-400 border border-green-500/20',
  cancelado:  'bg-red-500/15 text-red-400 border border-red-500/20',
}

function dataBR(d: string) {
  const [a, m, dia] = d.split('-')
  return `${dia}/${m}/${a}`
}

export default async function AgendamentosPage() {
  let lista: Agendamento[] = []
  try {
    lista = await listarAgendamentos()
  } catch (e) {
    console.error('[admin/agendamentos]', e)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-white">Agendamentos</h1>
        <span className="text-muted text-sm">{lista.length} pedidos de horário</span>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="border-b border-border text-muted text-xs uppercase tracking-widest">
              <th className="text-left px-5 py-4">Quando</th>
              <th className="text-left px-5 py-4">Cliente</th>
              <th className="text-left px-5 py-4">Carro</th>
              <th className="text-left px-5 py-4">Serviço</th>
              <th className="text-left px-5 py-4">Status</th>
              <th className="text-left px-5 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lista.map(a => (
              <tr key={a.id} className="hover:bg-border/30 transition-colors align-top">
                <td className="px-5 py-4 text-white whitespace-nowrap">{dataBR(a.data)}<span className="text-muted"> · {a.horario}</span></td>
                <td className="px-5 py-4">
                  <p className="text-white font-medium">{a.nome_cliente}</p>
                  <p className="text-muted text-xs">{a.telefone}</p>
                </td>
                <td className="px-5 py-4 text-muted">{a.veiculo}{a.ano_veiculo ? ` ${a.ano_veiculo}` : ''}</td>
                <td className="px-5 py-4 text-muted max-w-xs">
                  {a.servicos.join(', ')}
                  {a.peca && <span className="block text-white/80">Peça: {a.peca}</span>}
                  {a.observacoes && <span className="block text-xs mt-1">{a.observacoes}</span>}
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS[a.status] ?? ''}`}>{a.status}</span>
                </td>
                <td className="px-5 py-4">
                  <a
                    href={`https://wa.me/55${a.telefone}?text=${encodeURIComponent(`Olá, ${a.nome_cliente.split(' ')[0]}! Aqui é da OrçaCar. Confirmando seu horário:\n\n${resumoAgendamento({ ...a, ano_veiculo: a.ano_veiculo ?? undefined, peca: a.peca ?? undefined, observacoes: a.observacoes ?? undefined, servicos: a.servicos as never })}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline text-xs whitespace-nowrap"
                  >
                    Confirmar no WhatsApp
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {lista.length === 0 && <div className="text-center py-16 text-muted">Nenhum agendamento ainda.</div>}
      </div>
    </div>
  )
}
