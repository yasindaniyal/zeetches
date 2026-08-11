import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyAdminSession } from '@/lib/admin-auth'

const HIGH_QUALITY_WATCH_IMAGES = [
  'https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1533139586852-647a88fc7076?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1542496658-e3251726ee96?q=80&w=800&auto=format&fit=crop'
]

export async function POST() {
  try {
    if (!await verifyAdminSession()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createAdminClient()

    // Get all product images
    const { data: images, error } = await supabase
      .from('product_images')
      .select('*')

    if (error) {
      console.error('Fetch images error:', error)
      return NextResponse.json({ error: 'Failed to fetch images' }, { status: 500 })
    }

    let fixCount = 0

    for (const img of images) {
      // Check if image URL contains pexels.com or is invalid/404 prone
      if (img.url.includes('pexels.com') || img.url.includes('photo-1542496658-e32a6bb36ce6') || !img.url.startsWith('http')) {
        const replacementUrl = HIGH_QUALITY_WATCH_IMAGES[fixCount % HIGH_QUALITY_WATCH_IMAGES.length]
        const { error: updateError } = await supabase
          .from('product_images')
          .update({ url: replacementUrl })
          .eq('id', img.id)

        if (!updateError) {
          fixCount++
        } else {
          console.error(`Failed to update image ${img.id}:`, updateError)
        }
      }
    }

    return NextResponse.json({ success: true, fixedCount: fixCount })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
