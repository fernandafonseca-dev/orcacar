export type StatusPedido = 'aguardando' | 'confirmado' | 'pago' | 'enviado' | 'cancelado'

export interface Produto {
  id: string
  nome: string
  slug: string
  descricao: string | null
  marca: string
  modelo: string
  ano_inicial: number
  ano_final: number | null
  motor: string | null
  codigo_peca: string | null
  preco_referencia: number | null
  categoria_id: string | null
  imagem_url: string | null
  ativo: boolean
  destaque: boolean
  created_at: string
  updated_at: string
}

export interface Pedido {
  id: string
  produto_id: string
  nome_cliente: string
  telefone: string
  email: string | null
  marca_veiculo: string
  modelo_veiculo: string
  ano_veiculo: number
  motor_veiculo: string | null
  observacoes: string | null
  status: StatusPedido
  valor_final: number | null
  mp_payment_id: string | null
  mp_payment_link: string | null
  mp_status: string | null
  created_at: string
  updated_at: string
}

export type StatusAgendamento = 'pendente' | 'confirmado' | 'concluido' | 'cancelado'

export interface Agendamento {
  id: string
  nome_cliente: string
  telefone: string
  veiculo: string
  ano_veiculo: number | null
  servicos: string[]
  peca: string | null
  data: string
  horario: string
  observacoes: string | null
  status: StatusAgendamento
  created_at: string
  updated_at: string
}

export interface Categoria {
  id: string
  nome: string
  slug: string
  descricao: string | null
  created_at: string
}

export interface BlogPost {
  id: string
  titulo: string
  slug: string
  conteudo: string
  resumo: string | null
  imagem_url: string | null
  publicado: boolean
  created_at: string
  updated_at: string
}
