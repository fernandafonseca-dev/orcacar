import { createAdminClient } from '@/lib/supabase/admin'
import type { PedidoInput } from '@/lib/validators/pedido'
import type { Pedido, StatusPedido } from '@/types/supabase'

export async function criarPedido(data: PedidoInput): Promise<Pedido> {
  const supabase = createAdminClient()

  const { data: pedido, error } = await supabase
    .from('pedidos')
    .insert({
      ...data,
      email: data.email || null,
      status: 'aguardando',
    })
    .select()
    .single()

  if (error) throw new Error(`Falha ao criar pedido: ${error.message}`)
  return pedido as Pedido
}

export async function atualizarStatusPedido(
  mp_payment_id: string,
  mpStatus: string,
  mp_status_detail: string
): Promise<void> {
  const supabase = createAdminClient()

  const statusMap: Record<string, StatusPedido> = {
    approved:   'pago',
    pending:    'aguardando',
    in_process: 'aguardando',
    rejected:   'aguardando',
    cancelled:  'cancelado',
    refunded:   'cancelado',
  }

  const novoStatus: StatusPedido = statusMap[mpStatus] ?? 'aguardando'

  const { error } = await supabase
    .from('pedidos')
    .update({ status: novoStatus, mp_status: mp_status_detail })
    .eq('mp_payment_id', mp_payment_id)

  if (error) throw new Error(`Falha ao atualizar pedido: ${error.message}`)
}

export async function vincularPagamentoMP(
  pedido_id: string,
  mp_payment_id: string,
  mp_payment_link: string
): Promise<void> {
  const supabase = createAdminClient()

  const { error } = await supabase
    .from('pedidos')
    .update({ mp_payment_id, mp_payment_link, status: 'confirmado' })
    .eq('id', pedido_id)

  if (error) throw new Error(error.message)
}

export async function listarPedidos(limit = 100): Promise<(Pedido & { produtos: { nome: string; slug: string } | null })[]> {
  const supabase = createAdminClient()

  const { data } = await supabase
    .from('pedidos')
    .select('*, produtos(nome, slug)')
    .order('created_at', { ascending: false })
    .limit(limit)

  return (data ?? []) as (Pedido & { produtos: { nome: string; slug: string } | null })[]
}
