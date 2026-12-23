import { z } from 'zod'

export const SERVICOS = [
  'Revisão',
  'Freios',
  'Suspensão',
  'Motor',
  'Elétrica',
  'Ar-condicionado',
  'Orçar peça',
  'Não sei o que é',
] as const

export const agendamentoSchema = z.object({
  nome_cliente: z.string().trim().min(2, 'Diga seu nome').max(100),
  telefone: z.string().regex(/^\d{10,11}$/, 'WhatsApp com DDD, só números (10 ou 11 dígitos)'),
  veiculo: z.string().trim().min(2, 'Diga o carro').max(80),
  ano_veiculo: z.coerce.number().int().min(1950).max(new Date().getFullYear() + 1).optional().or(z.literal('').transform(() => undefined)),
  servicos: z.array(z.enum(SERVICOS)).min(1, 'Escolha pelo menos um serviço'),
  peca: z.string().trim().max(120).optional(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Escolha um dia'),
  horario: z.string().regex(/^\d{2}:\d{2}$/, 'Escolha um horário'),
  observacoes: z.string().trim().max(600).optional(),
})

export type AgendamentoInput = z.infer<typeof agendamentoSchema>
