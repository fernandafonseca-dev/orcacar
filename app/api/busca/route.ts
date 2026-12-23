import { NextRequest, NextResponse } from 'next/server'
import { buscarProdutos } from '@/services/produto.service'

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q')

  if (!query || query.trim().length < 2) {
    return NextResponse.json({ produtos: [] })
  }

  try {
    const produtos = await buscarProdutos(query.trim())
    return NextResponse.json({ produtos })
  } catch (err) {
    console.error('[GET /api/busca]', err)
    return NextResponse.json({ produtos: [] })
  }
}
