import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyAdminSession } from '@/lib/admin-auth'

// GET all variants with product info
export async function GET() {
  try {
    if (!await verifyAdminSession()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createAdminClient()

    const { data: variants, error } = await supabase
      .from('product_variants')
      .select(`
        *,
        product:products!inner(
          name,
          base_price,
          brand:brands(name),
          images:product_images(url)
        )
      `)
      .eq('product.is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Inventory fetch error:', error)
      return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 })
    }

    return NextResponse.json({ variants })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

// PUT update quantity of a variant
export async function PUT(request: Request) {
  try {
    if (!await verifyAdminSession()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createAdminClient()
    const { variantId, quantity } = await request.json()

    if (!variantId || quantity === undefined) {
      return NextResponse.json({ error: 'Missing variantId or quantity' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('product_variants')
      .update({ inventory_quantity: parseInt(quantity) })
      .eq('id', variantId)
      .select()

    if (error) {
      console.error('Inventory update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
