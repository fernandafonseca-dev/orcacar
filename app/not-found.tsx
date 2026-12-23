import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Página não encontrada',
}

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-primary text-6xl font-black mb-4">404</p>
        <h1 className="text-nevoa text-2xl font-bold mb-3">Página não encontrada</h1>
        <p className="text-muted text-sm mb-8">A peça que você procura não está aqui. Tente buscar pelo nome.</p>
        <a href="/" className="inline-block bg-primary hover:bg-primary-600 text-white px-6 py-3 rounded font-semibold transition-colors text-sm">
          Voltar ao início
        </a>
      </div>
    </main>
  )
}
