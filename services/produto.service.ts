import { createAdminClient } from '@/lib/supabase/admin'
import type { Produto } from '@/types/supabase'

export async function getProdutoBySlug(slug: string): Promise<Produto | null> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('produtos')
    .select('*')
    .eq('slug', slug)
    .eq('ativo', true)
    .single()

  if (error) return null
  return data
}

export async function getProdutosByMarca(marca: string): Promise<Produto[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('produtos')
    .select('*')
    .ilike('marca', marca)
    .eq('ativo', true)
    .order('modelo')

  return data ?? []
}

export async function getProdutosDestaque(): Promise<Produto[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('produtos')
    .select('id, nome, slug, marca, modelo, ano_inicial, ano_final, preco_referencia, imagem_url')
    .eq('ativo', true)
    .eq('destaque', true)
    .limit(8)

  return (data as Produto[]) ?? []
}

export async function getMarcasUnicas(): Promise<string[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('produtos')
    .select('marca')
    .eq('ativo', true)

  if (!data) return []
  return [...new Set(data.map((m: { marca: string }) => m.marca))].sort()
}

// Usa admin client (sem cookies) — seguro em generateStaticParams (build time)
export async function getTopProdutosSlugs(limit = 200): Promise<string[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('produtos')
    .select('slug')
    .eq('ativo', true)
    .order('destaque', { ascending: false })
    .limit(limit)

  return data?.map((p: { slug: string }) => p.slug) ?? []
}

export async function getProdutosRelacionados(
  marcaVeiculo: string,
  modeloVeiculo: string,
  slugAtual: string
): Promise<Produto[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('produtos')
    .select('id, nome, slug, preco_referencia, imagem_url')
    .ilike('marca', marcaVeiculo)
    .ilike('modelo', modeloVeiculo)
    .neq('slug', slugAtual)
    .eq('ativo', true)
    .limit(4)

  return (data as Produto[]) ?? []
}

export async function buscarProdutos(query: string): Promise<Produto[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('produtos')
    .select('id, nome, slug, marca, modelo, ano_inicial, preco_referencia, imagem_url')
    .textSearch('nome', query, { type: 'websearch', config: 'portuguese' })
    .eq('ativo', true)
    .limit(20)

  return (data as Produto[]) ?? []
}
