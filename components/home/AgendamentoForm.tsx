'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { OFICINA, linkWhatsApp } from '@/lib/oficina'
import { SERVICOS } from '@/lib/validators/agendamento'
import { resumoAgendamento } from '@/lib/agendamento'

type Servico = (typeof SERVICOS)[number]

const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function proximosDias(qtd = 12) {
  const dias: Date[] = []
  const hoje = new Date()
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  if (hoje.getHours() >= 16) d.setDate(d.getDate() + 1)
  while (dias.length < qtd) {
    if (d.getDay() !== 0) dias.push(new Date(d))
    d.setDate(d.getDate() + 1)
  }
  return dias
}

function slotsDoDia(d: Date | null) {
  if (!d) return OFICINA.slots
  const base = d.getDay() === 6 ? OFICINA.slotsSabado : OFICINA.slots
  const agora = new Date()
  if (iso(d) !== iso(agora)) return base
  const limite = agora.getHours() + 1 + agora.getMinutes() / 60
  return base.filter(h => parseInt(h) >= limite)
}

export function AgendamentoForm() {
  const [servicos, setServicos] = useState<Servico[]>(['Revisão'])
  const [peca, setPeca] = useState('')
  const [dias, setDias] = useState<Date[]>([])
  const [dia, setDia] = useState<Date | null>(null)
  const [hora, setHora] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [enviado, setEnviado] = useState<{ texto: string; salvo: boolean } | null>(null)
  const pecaRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDias(proximosDias())
    const onPeca = (e: Event) => {
      const nome = (e as CustomEvent<string>).detail
      setServicos(s => (s.includes('Orçar peça') ? s : [...s.filter(x => x !== 'Não sei o que é'), 'Orçar peça']))
      setPeca(nome)
      setTimeout(() => pecaRef.current?.focus({ preventScroll: true }), 900)
    }
    window.addEventListener('orcar-peca', onPeca)
    return () => window.removeEventListener('orcar-peca', onPeca)
  }, [])

  const horarios = useMemo(() => slotsDoDia(dia), [dia])

  const alternar = (s: Servico) => {
    setServicos(atual => (atual.includes(s) ? atual.filter(x => x !== s) : [...atual, s]))
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    const f = new FormData(e.currentTarget)
    const dados = {
      nome_cliente: String(f.get('nome') ?? '').trim(),
      telefone: String(f.get('telefone') ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''),
      veiculo: String(f.get('veiculo') ?? '').trim(),
      ano_veiculo: String(f.get('ano') ?? '').trim(),
      servicos,
      peca: servicos.includes('Orçar peça') ? peca.trim() : '',
      data: dia ? iso(dia) : '',
      horario: hora,
      observacoes: String(f.get('obs') ?? '').trim(),
    }
    if (!dados.servicos.length) return setErro('Escolha pelo menos um serviço.')
    if (!dados.data) return setErro('Escolha um dia.')
    if (!dados.horario) return setErro('Escolha um horário.')
    if (!/^\d{10,11}$/.test(dados.telefone)) return setErro('Confira o WhatsApp: DDD e número, só números.')

    const texto = resumoAgendamento({ ...dados, ano_veiculo: dados.ano_veiculo ? Number(dados.ano_veiculo) : undefined })
    setEnviando(true)
    try {
      const res = await fetch('/api/agendamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      })
      if (res.status === 422) {
        const j = await res.json()
        setErro(j.error ?? 'Confira os dados.')
        return
      }
      const j = await res.json().catch(() => ({}))
      setEnviado({ texto, salvo: Boolean(j.salvo) })
    } catch {
      setEnviado({ texto, salvo: false })
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <div className="relative rounded-3xl border border-linha/10 bg-elevated/90 p-7 sm:p-9 text-center overflow-hidden" role="status">
        <div aria-hidden className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative">
          <div className="mx-auto w-16 h-16 rounded-full border border-primary/40 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-primary-400" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" className="traco-ok" /></svg>
          </div>
          <h3 className="mt-6 t-display text-3xl text-nevoa">Pedido recebido.</h3>
          <p className="mt-3 text-suave leading-relaxed max-w-sm mx-auto">
            {enviado.salvo
              ? 'A gente confirma o horário com você pelo WhatsApp. Se quiser adiantar, manda a mensagem pronta abaixo.'
              : 'Falta só um passo: toque no botão e envie a mensagem pronta no WhatsApp para confirmar o horário.'}
          </p>
          <a href={linkWhatsApp(enviado.texto)} target="_blank" rel="noopener noreferrer" className="btn btn-laranja mt-7">
            Confirmar no WhatsApp <span className="seta" aria-hidden>→</span>
          </a>
          <button type="button" onClick={() => setEnviado(null)} className="block mx-auto mt-4 text-sm text-muted hover:text-nevoa">
            Fazer outro agendamento
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} className="min-w-0 rounded-3xl border border-linha/10 bg-elevated/80 backdrop-blur-xl p-5 sm:p-8 space-y-7" noValidate>
      <fieldset>
        <legend className="t-rotulo text-muted mb-3">1 · O que o carro precisa</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICOS.map(s => {
            const on = servicos.includes(s)
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => alternar(s)}
                className={`chip ${on ? 'chip-on' : ''}`}
              >
                {s}
              </button>
            )
          })}
        </div>
        <div className={`grid transition-all duration-500 ${servicos.includes('Orçar peça') ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden">
            <input ref={pecaRef} value={peca} onChange={e => setPeca(e.target.value)} className="campo" placeholder="Qual peça? Ex.: pastilha de freio dianteira" aria-label="Peça para orçar" />
          </div>
        </div>
      </fieldset>

      <fieldset className="grid grid-cols-[1fr_5.5rem] sm:grid-cols-[1fr_7rem] gap-3">
        <legend className="t-rotulo text-muted mb-3 col-span-2">2 · Seu carro</legend>
        <input name="veiculo" required className="campo" placeholder="Modelo" aria-label="Marca e modelo do carro" autoComplete="off" />
        <input name="ano" inputMode="numeric" maxLength={4} className="campo" placeholder="Ano" aria-label="Ano do carro" />
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="t-rotulo text-muted mb-3">3 · Dia e horário</legend>
        <div className="-mx-1 px-1 flex gap-2 overflow-x-auto pb-2 snap-x [scrollbar-width:none]" data-lenis-prevent-horizontal>
          {dias.map(d => {
            const on = dia && iso(d) === iso(dia)
            return (
              <button
                key={iso(d)}
                type="button"
                onClick={() => { setDia(d); setHora('') }}
                aria-pressed={!!on}
                className={`snap-start shrink-0 w-[4.4rem] rounded-2xl border py-2.5 text-center transition-all duration-300 ${on ? 'border-primary bg-primary/15 text-nevoa' : 'border-linha/10 hover:border-linha/25 text-suave'}`}
              >
                <span className="block t-rotulo !text-[0.62rem]">{SEMANA[d.getDay()]}</span>
                <span className="block t-display-n text-2xl leading-tight">{d.getDate()}</span>
                <span className="block text-[0.7rem] text-muted">{MESES[d.getMonth()]}</span>
              </button>
            )
          })}
        </div>
        <div className={`mt-3 flex flex-wrap gap-2 transition-opacity duration-300 ${dia ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          {horarios.length === 0 && <p className="text-sm text-muted">Sem horários livres hoje. Escolha outro dia.</p>}
          {horarios.map(h => (
            <button key={h} type="button" onClick={() => setHora(h)} aria-pressed={hora === h} className={`chip !px-3.5 font-mono ${hora === h ? 'chip-on' : ''}`}>
              {h}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid sm:grid-cols-2 gap-3">
        <legend className="t-rotulo text-muted mb-3 sm:col-span-2">4 · Seus dados</legend>
        <input name="nome" required className="campo" placeholder="Seu nome" aria-label="Seu nome" autoComplete="name" />
        <input name="telefone" required inputMode="tel" className="campo" placeholder="WhatsApp com DDD" aria-label="WhatsApp com DDD" autoComplete="tel" />
        <textarea name="obs" rows={3} className="campo sm:col-span-2 resize-none" placeholder="Conta o que está acontecendo (opcional). Ex.: barulho na roda dianteira ao frear" aria-label="Observações" />
      </fieldset>

      {erro && (
        <p className="text-sm text-primary-400 bg-primary/10 border border-primary/25 rounded-xl px-4 py-3" role="alert">{erro}</p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <p className="text-xs text-muted max-w-xs">Sem custo para agendar. O orçamento vem antes de qualquer serviço.</p>
        <button type="submit" disabled={enviando} className="btn btn-laranja disabled:opacity-60">
          {enviando ? 'Enviando...' : 'Pedir agendamento'} {!enviando && <span className="seta" aria-hidden>→</span>}
        </button>
      </div>
    </form>
  )
}
