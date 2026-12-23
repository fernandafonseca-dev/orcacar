'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { Produto } from '@/types/supabase'

export function BuscaProdutos() {
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState<Produto[]>([])
  const [loading, setLoading] = useState(false)
  const [aberto, setAberto] = useState(false)
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (query.length < 3) {
      setResultados([])
      setAberto(false)
      return
    }

    if (timeout.current) clearTimeout(timeout.current)
    timeout.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/busca?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResultados(data.produtos ?? [])
        setAberto(true)
      } catch {
        setResultados([])
      } finally {
        setLoading(false)
      }
    }, 350)
  }, [query])

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-3 bg-bg/80 border border-linha/10 rounded-full px-5 h-14 focus-within:border-primary focus-within:shadow-[0_0_0_4px_rgba(242,104,29,0.14)] transition-all">
        <svg className="w-5 h-5 text-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Busque peça, marca ou modelo"
          aria-label="Buscar peça"
          className="flex-1 bg-transparent text-nevoa placeholder-muted focus:outline-none text-base"
        />
        {loading && (
          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />
        )}
      </div>

      {aberto && resultados.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border rounded-2xl overflow-hidden z-50 shadow-2xl">
          {resultados.map(p => (
            <li key={p.id}>
              <button
                className="w-full text-left px-4 py-3 hover:bg-border transition-colors flex items-center gap-3"
                onClick={() => { router.push(`/peca/${p.slug}`); setAberto(false) }}
              >
                <div>
                  <p className="text-nevoa text-sm font-medium">{p.nome}</p>
                  <p className="text-muted text-xs">{p.marca} {p.modelo} · {p.ano_inicial}+</p>
                </div>
                {p.preco_referencia && (
                  <span className="ml-auto text-primary text-sm font-semibold shrink-0">
                    R$ {p.preco_referencia.toFixed(2).replace('.', ',')}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {aberto && resultados.length === 0 && !loading && query.length >= 3 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border rounded-2xl px-4 py-3 text-muted text-sm z-50">
          Não achou? <a href="/#agendar" className="text-primary hover:underline">Peça o orçamento pelo agendamento</a>.
        </div>
      )}
    </div>
  )
}
