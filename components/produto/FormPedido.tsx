'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Produto } from '@/types/supabase'

export function FormPedido({ produto }: { produto: Produto }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setErro(null)

    const form = new FormData(e.currentTarget)

    const res = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        produto_id:     produto.id,
        nome_cliente:   form.get('nome_cliente'),
        telefone:       String(form.get('telefone')).replace(/\D/g, ''),
        email:          form.get('email'),
        marca_veiculo:  form.get('marca_veiculo'),
        modelo_veiculo: form.get('modelo_veiculo'),
        ano_veiculo:    form.get('ano_veiculo'),
        motor_veiculo:  form.get('motor_veiculo'),
        observacoes:    form.get('observacoes'),
      }),
    })

    setLoading(false)

    if (!res.ok) {
      const data = await res.json()
      setErro(data.error ?? 'Erro ao enviar pedido. Tente novamente.')
      return
    }

    router.push('/pedido-recebido')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3">
        <input
          name="nome_cliente" required
          placeholder="Seu nome completo"
          className="w-full bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
        <input
          name="telefone" required
          placeholder="WhatsApp com DDD (ex: 11999999999)"
          className="w-full bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
        <input
          name="email" type="email"
          placeholder="E-mail (opcional)"
          className="w-full bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
      </div>

      <p className="text-muted text-xs pt-1">Dados do seu veículo</p>

      <div className="grid grid-cols-2 gap-3">
        <input
          name="marca_veiculo" required
          placeholder="Marca (ex: Volkswagen)"
          defaultValue={produto.marca}
          className="bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
        <input
          name="modelo_veiculo" required
          placeholder="Modelo (ex: Gol)"
          defaultValue={produto.modelo}
          className="bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
        <input
          name="ano_veiculo" required type="number"
          placeholder="Ano (ex: 2013)"
          defaultValue={produto.ano_inicial}
          className="bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
        <input
          name="motor_veiculo"
          placeholder="Motor (ex: 1.6)"
          defaultValue={produto.motor ?? ''}
          className="bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm"
        />
      </div>

      <textarea
        name="observacoes" rows={3}
        placeholder="Observações adicionais (opcional)"
        className="w-full bg-surface border border-border rounded px-4 py-3 text-nevoa placeholder-muted focus:outline-none focus:border-primary text-sm resize-none"
      />

      {erro && (
        <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded px-4 py-3">
          {erro}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary hover:bg-primary-600 disabled:opacity-60 text-white font-semibold py-4 rounded transition-colors text-sm"
      >
        {loading ? 'Enviando...' : 'Solicitar Orçamento Grátis'}
      </button>

      <p className="text-muted text-xs text-center">
        Sem compromisso. Você receberá o orçamento via WhatsApp em até 24h.
      </p>
    </form>
  )
}
