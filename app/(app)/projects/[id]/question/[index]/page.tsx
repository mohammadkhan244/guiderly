export const dynamic = 'force-dynamic'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProjectQuestionClient } from '@/components/writing/ProjectQuestionClient'

interface Props {
  params: Promise<{ id: string; index: string }>
}

export default async function ProjectQuestionPage({ params }: Props) {
  const { id, index } = await params
  const qIndex = parseInt(index, 10)
  if (isNaN(qIndex) || qIndex < 1 || qIndex > 10) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project } = await supabase
    .from('projects')
    .select('*, template:project_templates(template_name)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!project) notFound()

  const { data: questionRecord } = await supabase
    .from('project_question_records')
    .select('*')
    .eq('project_id', id)
    .eq('question_index', qIndex)
    .single()

  if (!questionRecord) notFound()

  const { data: museProfile } = await supabase
    .from('muse_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return (
    <ProjectQuestionClient
      userId={user.id}
      project={project}
      questionRecord={questionRecord}
      museProfile={museProfile}
      totalQuestions={10}
    />
  )
}
