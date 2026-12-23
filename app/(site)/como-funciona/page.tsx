import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Como funciona a compra sob encomenda',
  description:
    'Entenda como funciona o modelo de venda sob encomenda da OrcaCar. Sem estoque parado, peças originais e aftermarket com entrega nacional.',
}

const ETAPAS = [
  {
    n: '01',
    titulo: 'Encontre a peça',
    desc: 'Busque pelo nome da peça, marca ou modelo do veículo. Se não encontrar, entre em contato pelo formulário.',
  },
  {
    n: '02',
    titulo: 'Solicite o orçamento',
    desc: 'Preencha o formulário com os dados do seu veículo. Em até 24h úteis você recebe o orçamento via WhatsApp.',
  },
  {
    n: '03',
    titulo: 'Confirme e pague',
    desc: 'Aprovando o valor, enviamos o link de pagamento via Mercado Pago. Parcelamento no cartão disponível.',
  },
  {
    n: '04',
    titulo: 'Receba onde estiver',
    desc: 'Após confirmação do pagamento, a peça é despachada com código de rastreio enviado por WhatsApp ou e-mail.',
  },
]

export default function ComoFuncionaPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-16">
      <p className="text-primary text-xs uppercase tracking-widest font-semibold mb-3">
        Funcionamento
      </p>
      <h1 className="text-4xl font-black text-nevoa mb-4">Como funciona</h1>
      <p className="text-muted text-lg mb-16 max-w-2xl leading-relaxed">
        A OrcaCar opera 100% sob encomenda. Isso significa preços mais competitivos,
        peças sempre novas e sem risco de obsolescência de estoque.
      </p>

      <div className="space-y-12">
        {ETAPAS.map(e => (
          <div key={e.n} className="flex gap-6 items-start">
            <span className="text-primary text-5xl font-black shrink-0 leading-none">{e.n}</span>
            <div className="pt-2">
              <h2 className="text-nevoa text-xl font-bold mb-2">{e.titulo}</h2>
              <p className="text-muted leading-relaxed">{e.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl p-6">
          <h3 className="text-nevoa font-bold mb-2">Prazo de entrega</h3>
          <p className="text-muted text-sm leading-relaxed">
            Peças nacionais: <strong className="text-nevoa">3 a 7 dias úteis</strong> após confirmação do pagamento.<br />
            Peças importadas: <strong className="text-nevoa">15 a 30 dias úteis</strong>. Prazo informado no orçamento.
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-6">
          <h3 className="text-nevoa font-bold mb-2">Formas de pagamento</h3>
          <p className="text-muted text-sm leading-relaxed">
            Pix, cartão de crédito (até 12x) e boleto bancário via{' '}
            <strong className="text-nevoa">Mercado Pago</strong>.
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-6">
          <h3 className="text-nevoa font-bold mb-2">Garantia</h3>
          <p className="text-muted text-sm">
            Todas as peças têm garantia mínima de <strong className="text-nevoa">3 meses</strong>.
            Originais seguem a garantia do fabricante.
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-6">
          <h3 className="text-nevoa font-bold mb-2">Nota fiscal</h3>
          <p className="text-muted text-sm">
            Todas as compras emitidas com <strong className="text-nevoa">NF-e</strong>.
          </p>
        </div>
      </div>

      <div className="mt-12 text-center">
        <a
          href="/"
          className="inline-block bg-primary hover:bg-primary-600 text-white px-8 py-4 rounded font-semibold transition-colors"
        >
          Buscar minha peça
        </a>
      </div>
    </main>
  )
}
