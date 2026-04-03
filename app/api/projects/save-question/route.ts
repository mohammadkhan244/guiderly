import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { recordId, projectId, userId, questionIndex, initial_response, muse_question_1, response_1, muse_question_2, response_2 } = await request.json()

  if (userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Verify project ownership
  const { data: project } = await supabase
    .from('projects')
    .select('id, current_question_index, questions_complete')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Determine status
  const hasInitial = !!initial_response?.trim()
  const hasAllMuse = !!(muse_question_2 && response_2?.trim())
  const status = hasAllMuse ? 'complete' : hasInitial ? 'in_progress' : 'not_started'

  await supabase
    .from('project_question_records')
    .update({ initial_response, muse_question_1, response_1, muse_question_2, response_2, status })
    .eq('id', recordId)

  // Update project progress
  if (status === 'complete') {
    const { data: allQs } = await supabase
      .from('project_question_records')
      .select('status')
      .eq('project_id', projectId)

    const complete = (allQs ?? []).filter(q => q.status === 'complete').length
    const nextIndex = Math.min(questionIndex + 1, 10)

    await supabase
      .from('projects')
      .update({
        questions_complete: complete,
        current_question_index: nextIndex,
        status: complete === 10 ? 'complete' : 'in_progress',
        last_worked_on: new Date().toISOString(),
      })
      .eq('id', projectId)
  } else {
    await supabase
      .from('projects')
      .update({ last_worked_on: new Date().toISOString(), status: 'in_progress' })
      .eq('id', projectId)
  }

  return NextResponse.json({ ok: true })
}
