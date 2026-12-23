import { NextRequest, NextResponse } from 'next/server'
import { pedidoSchema } from '@/lib/validators/pedido'
import { criarPedido } from '@/services/pedido.service'
import { notificarAdminWhatsApp } from '@/services/notificacao.service'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const parsed = pedidoSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: parsed.error.flatten() },
        { status: 422 }
      )
    }

    const pedido = await criarPedido(parsed.data)

    // Notifica admin via WhatsApp (link gerado nos logs do servidor)
    await notificarAdminWhatsApp(pedido)

    return NextResponse.json({ id: pedido.id }, { status: 201 })

  } catch (err) {
    console.error('[POST /api/pedidos]', err)
    return NextResponse.json(
      { error: 'Erro interno. Tente novamente em instantes.' },
      { status: 500 }
    )
  }
}
