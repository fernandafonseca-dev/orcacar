import { createAdminClient } from '@/lib/supabase/admin'
import type { AgendamentoInput } from '@/lib/validators/agendamento'
import type { Agendamento } from '@/types/supabase'

export function bancoConfigurado() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
}

export async function criarAgendamento(data: AgendamentoInput): Promise<Agendamento> {
  const supabase = createAdminClient()
  const { data: ag, error } = await supabase
    .from('agendamentos')
    .insert({
      nome_cliente: data.nome_cliente,
      telefone: data.telefone,
      veiculo: data.veiculo,
      ano_veiculo: data.ano_veiculo ?? null,
      servicos: data.servicos,
      peca: data.peca || null,
      data: data.data,
      horario: data.horario,
      observacoes: data.observacoes || null,
      status: 'pendente',
    })
    .select()
    .single()

  if (error) throw new Error(`Falha ao criar agendamento: ${error.message}`)
  return ag as Agendamento
}

export async function listarAgendamentos(limit = 200): Promise<Agendamento[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('agendamentos')
    .select('*')
    .order('data', { ascending: true })
    .order('horario', { ascending: true })
    .limit(limit)
  return (data ?? []) as Agendamento[]
}

export { resumoAgendamento } from '@/lib/agendamento'
