import { z } from 'zod'

export const pedidoSchema = z.object({
  produto_id:     z.string().uuid(),
  nome_cliente:   z.string().min(3).max(100),
  telefone:       z.string().regex(/^\d{10,11}$/, 'Telefone inválido (somente números, 10 ou 11 dígitos)'),
  email:          z.string().email().optional().or(z.literal('')),
  marca_veiculo:  z.string().min(1).max(50),
  modelo_veiculo: z.string().min(1).max(50),
  ano_veiculo:    z.coerce.number().int().min(1950).max(2030),
  motor_veiculo:  z.string().max(30).optional(),
  observacoes:    z.string().max(500).optional(),
})

export type PedidoInput = z.infer<typeof pedidoSchema>
