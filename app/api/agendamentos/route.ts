import { NextRequest, NextResponse } from 'next/server'
import { agendamentoSchema } from '@/lib/validators/agendamento'
import { bancoConfigurado, criarAgendamento, resumoAgendamento } from '@/services/agendamento.service'

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
  }

  const parsed = agendamentoSchema.safeParse(body)
  if (!parsed.success) {
    const campos = parsed.error.flatten().fieldErrors
    const primeira = Object.values(campos).flat()[0]
    return NextResponse.json({ error: primeira ?? 'Confira os dados', campos }, { status: 422 })
  }

  // Sem banco configurado o pedido segue pelo WhatsApp (o site mostra o botão de confirmar)
  if (!bancoConfigurado()) {
    console.warn('[POST /api/agendamentos] Supabase não configurado; pedido só pelo WhatsApp')
    return NextResponse.json({ id: null, salvo: false }, { status: 202 })
  }

  try {
    const ag = await criarAgendamento(parsed.data)
    const numero = process.env.ADMIN_WHATSAPP
    if (numero) {
      console.log('[Novo agendamento]', `https://wa.me/${numero}?text=${encodeURIComponent(resumoAgendamento(parsed.data))}`)
    }
    return NextResponse.json({ id: ag.id, salvo: true }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/agendamentos]', err)
    return NextResponse.json({ id: null, salvo: false }, { status: 202 })
  }
}
