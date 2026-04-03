import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }
  const admin = createAdminClient()
  const { data } = await admin.from('project_templates').select('*, questions:project_template_questions(*)').order('template_name')
  return NextResponse.json({ templates: data ?? [] })
}

export async function POST(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const { id, template_name, description, is_active, questions } = await request.json()
  const admin = createAdminClient()

  let templateId = id

  if (id) {
    await admin.from('project_templates').update({ template_name, description, is_active }).eq('id', id)
  } else {
    const { data } = await admin
      .from('project_templates')
      .insert({ template_name, description, is_active })
      .select('id')
      .single()
    templateId = data?.id
  }

  if (templateId && questions) {
    // Delete and re-insert questions
    await admin.from('project_template_questions').delete().eq('template_id', templateId)
    const validQs = questions.filter((q: any) => q.question_text?.trim())
    if (validQs.length > 0) {
      await admin.from('project_template_questions').insert(
        validQs.map((q: any) => ({
          template_id: templateId,
          question_order: q.question_order,
          question_text: q.question_text.trim(),
        }))
      )
    }
  }

  return NextResponse.json({ ok: true, id: templateId })
}

export async function DELETE(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const admin = createAdminClient()
  await admin.from('project_templates').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}
