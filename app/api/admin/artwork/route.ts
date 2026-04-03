import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }
  const admin = createAdminClient()
  const { data } = await admin.from('monthly_artwork').select('*').order('month', { ascending: false })
  return NextResponse.json({ artworks: data ?? [] })
}

export async function POST(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const formData = await request.formData()
  const imageFile = formData.get('image') as File | null
  const month = formData.get('month') as string | null

  if (!imageFile || !month) {
    return NextResponse.json({ error: 'Image and month are required.' }, { status: 400 })
  }

  const admin = createAdminClient()

  // Upload to Supabase Storage
  const fileExt = imageFile.name.split('.').pop()
  const fileName = `artwork_${month}.${fileExt}`
  const arrayBuffer = await imageFile.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const { data: uploadData, error: uploadError } = await admin.storage
    .from('artwork')
    .upload(fileName, buffer, {
      contentType: imageFile.type,
      upsert: true,
    })

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 })
  }

  const { data: { publicUrl } } = admin.storage.from('artwork').getPublicUrl(fileName)

  await admin
    .from('monthly_artwork')
    .upsert({ month, image_url: publicUrl, uploaded_at: new Date().toISOString() }, { onConflict: 'month' })

  return NextResponse.json({ ok: true, image_url: publicUrl })
}
