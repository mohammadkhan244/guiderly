export const dynamic = 'force-dynamic'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

interface Props {
  params: Promise<{ id: string }>
}

const STATUS_LABELS: Record<string, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  complete: 'Complete',
}

const STATUS_COLORS: Record<string, string> = {
  not_started: 'text-[#7B5E3A]/50',
  in_progress: 'text-[#8B7340]',
  complete: 'text-green-600',
}

export default async function ProjectOverviewPage({ params }: Props) {
  const { id } = await params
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

  const { data: questions } = await supabase
    .from('project_question_records')
    .select('*')
    .eq('project_id', id)
    .order('question_index')

  const currentQ = project.current_question_index
  const pct = Math.round((project.questions_complete / 10) * 100)

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/projects" className="text-sm text-[#7B5E3A] hover:underline mb-6 inline-block">
        ← Projects
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#5A4228] mb-1">{project.title}</h1>
        <p className="text-sm text-[#7B5E3A]/60 mb-4">{project.template?.template_name}</p>

        <div className="flex items-center gap-3 mb-2">
          <div className="flex-1 h-2 bg-[#7B5E3A]/10 rounded-full overflow-hidden">
            <div className="h-full bg-[#7B5E3A] rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-sm text-[#7B5E3A]/70 shrink-0">
            {project.questions_complete} of 10 questions complete
          </span>
        </div>

        <div className="flex gap-3 mt-5">
          <Link
            href={`/projects/${id}/question/${currentQ}`}
            className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
          >
            {project.status === 'not_started' ? 'Begin Project' : 'Continue Writing'}
          </Link>
          <Link
            href={`/projects/${id}/draft`}
            className="px-5 py-2.5 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-sm"
          >
            View Full Draft
          </Link>
        </div>
      </div>

      {/* Question list */}
      <div className="space-y-2">
        {(questions ?? []).map((q: any) => {
          const actionLabel = q.status === 'not_started' ? 'Open' : q.status === 'in_progress' ? 'Continue' : 'Review'
          return (
            <Link
              key={q.id}
              href={`/projects/${id}/question/${q.question_index}`}
              className="flex items-center gap-4 bg-white rounded-xl border border-[#7B5E3A]/10 p-4 hover:border-[#7B5E3A]/30 transition-colors group"
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                q.status === 'complete'
                  ? 'bg-green-600 text-white'
                  : q.status === 'in_progress'
                  ? 'bg-[#8B7340] text-white'
                  : 'bg-[#7B5E3A]/10 text-[#7B5E3A]/50'
              }`}>
                {q.status === 'complete' ? '✓' : q.question_index}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#5A4228] font-medium truncate">{q.question_text}</p>
                <p className={`text-xs mt-0.5 ${STATUS_COLORS[q.status]}`}>
                  {STATUS_LABELS[q.status]}
                </p>
              </div>
              <span className="text-xs text-[#7B5E3A] font-medium group-hover:text-[#5A4228] transition-colors shrink-0">
                {actionLabel} →
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
