import slugify from 'slugify'

export function gerarSlugProduto(produto: {
  nome: string
  marca: string
  modelo: string
  ano_inicial: number
  motor?: string | null
}): string {
  const base = `${produto.nome} ${produto.marca} ${produto.modelo} ${produto.ano_inicial} ${produto.motor ?? ''}`
  return slugify(base, { lower: true, strict: true, locale: 'pt' })
}

export function gerarSlugSimples(texto: string): string {
  return slugify(texto, { lower: true, strict: true, locale: 'pt' })
}
