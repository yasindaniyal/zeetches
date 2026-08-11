import { NextRequest, NextResponse } from 'next/server'
import { searchProducts } from '@/app/actions'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q') || ''

  if (!query.trim()) {
    return NextResponse.json([])
  }

  try {
    const results = await searchProducts(query)
    return NextResponse.json(results)
  } catch (error) {
    console.error('Search API error:', error)
    return NextResponse.json([], { status: 500 })
  }
}
