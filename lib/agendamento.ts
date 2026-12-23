import type { AgendamentoInput } from '@/lib/validators/agendamento'

// Mensagem pronta para o WhatsApp da oficina
export function resumoAgendamento(a: Pick<AgendamentoInput, 'nome_cliente' | 'telefone' | 'veiculo' | 'ano_veiculo' | 'servicos' | 'peca' | 'data' | 'horario' | 'observacoes'>) {
  const [ano, mes, dia] = a.data.split('-')
  return (
    `Olá! Quero agendar na OrçaCar.\n\n` +
    `Nome: ${a.nome_cliente}\n` +
    `Carro: ${a.veiculo}${a.ano_veiculo ? ` ${a.ano_veiculo}` : ''}\n` +
    `Serviço: ${a.servicos.join(', ')}\n` +
    (a.peca ? `Peça: ${a.peca}\n` : '') +
    `Dia: ${dia}/${mes}/${ano} às ${a.horario}\n` +
    (a.observacoes ? `Obs: ${a.observacoes}\n` : '')
  )
}
