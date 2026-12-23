import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { atualizarStatusPedido } from '@/services/pedido.service'

function validarAssinatura(req: NextRequest, rawBody: string): boolean {
  const xSignature = req.headers.get('x-signature')
  const xRequestId = req.headers.get('x-request-id')
  const urlParams  = new URL(req.url).searchParams
  const dataId     = urlParams.get('data.id') ?? urlParams.get('id')

  if (!xSignature || !xRequestId || !dataId) return false

  // Extrai ts e v1 do header x-signature
  const parts = Object.fromEntries(
    xSignature.split(',').map(p => {
      const [k, v] = p.trim().split('=')
      return [k, v]
    })
  )
  const { ts, v1 } = parts
  if (!ts || !v1) return false

  const template = `id:${dataId};request-id:${xRequestId};ts:${ts};`

  const expected = crypto
    .createHmac('sha256', process.env.MP_WEBHOOK_SECRET!)
    .update(template)
    .digest('hex')

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, 'hex'),
      Buffer.from(v1, 'hex')
    )
  } catch {
    return false
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text()

  // 1. Valida assinatura HMAC — rejeita impostores
  if (!validarAssinatura(req, rawBody)) {
    console.warn('[Webhook MP] Assinatura inválida recebida')
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let payload: { type?: string; data?: { id?: string } }
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // 2. Filtra apenas eventos de pagamento
  if (payload.type !== 'payment') {
    return NextResponse.json({ received: true }, { status: 200 })
  }

  const paymentId = String(payload.data?.id ?? '')
  if (!paymentId) {
    return NextResponse.json({ error: 'Missing payment id' }, { status: 400 })
  }

  // 3. Busca detalhes REAIS na API do MP (nunca confiar só no payload)
  try {
    const mpRes = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
        cache: 'no-store',
      }
    )

    if (!mpRes.ok) {
      throw new Error(`MP API respondeu: ${mpRes.status}`)
    }

    const payment = await mpRes.json()

    // 4. Atualiza status no banco
    await atualizarStatusPedido(
      String(payment.id),
      payment.status,        // approved | pending | rejected | cancelled | refunded
      payment.status_detail  // accredited | cc_rejected_bad_filled_card_number | etc.
    )

    console.info(`[Webhook MP] Pagamento ${payment.id} → ${payment.status}`)
    return NextResponse.json({ received: true }, { status: 200 })

  } catch (err) {
    // Retorna 200 para o MP não reenviar em loop infinito
    // Monitore este erro externamente (Sentry / Logtail)
    console.error('[Webhook MP] Erro ao processar pagamento:', err)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}
