import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pedido recebido. Em breve a gente entra em contato',
}

export default function PedidoRecebidoPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-black text-nevoa mb-3">Pedido recebido!</h1>
        <p className="text-muted text-sm leading-relaxed mb-8">
          Seu orçamento foi enviado com sucesso. Em até <strong className="text-nevoa">24 horas úteis</strong> você
          receberá o retorno via <strong className="text-nevoa">WhatsApp</strong> com o valor e prazo de entrega.
        </p>
        <Link
          href="/"
          className="inline-block bg-primary hover:bg-primary-600 text-white px-6 py-3 rounded font-semibold transition-colors text-sm"
        >
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
