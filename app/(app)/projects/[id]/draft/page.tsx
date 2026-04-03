export const dynamic = 'force-dynamic'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProjectDraftPage({ params }: Props) {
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

  const complete = (questions ?? []).filter((q: any) => q.status === 'complete').length

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6 no-print">
        <Link href={`/projects/${id}`} className="text-sm text-[#7B5E3A] hover:underline">
          ← Back to Project
        </Link>
        <Link
          href={`/projects/${id}/question/${project.current_question_index}`}
          className="bg-[#7B5E3A] text-white font-semibold px-4 py-2 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
        >
          Continue Writing
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#5A4228]">{project.title}</h1>
        <p className="text-sm text-[#7B5E3A]/60 mt-1">
          {project.template?.template_name} &nbsp;·&nbsp; {complete} of 10 sections complete
        </p>
      </div>

      <div className="space-y-10">
        {(questions ?? []).map((q: any) => (
          <div key={q.id} className="print-entry">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h2 className="font-bold text-[#5A4228] text-base">
                {q.question_index}. {q.question_text}
              </h2>
              <Link
                href={`/projects/${id}/question/${q.question_index}`}
                className="text-xs text-[#7B5E3A] hover:underline shrink-0 no-print"
              >
                Edit →
              </Link>
            </div>

            {q.status === 'not_started' && (
              <p className="text-sm italic text-[#7B5E3A]/50">(This section is not yet complete)</p>
            )}

            {q.initial_response && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Your response</p>
                <p className="text-[#5A4228] leading-relaxed whitespace-pre-wrap">{q.initial_response}</p>
              </div>
            )}

            {q.muse_question_1 && (
              <>
                <div className="mb-2">
                  <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">The Muse asks</p>
                  <p className="font-serif italic text-[#7B5E3A] border-l-4 border-[#8B7340]/40 pl-3">{q.muse_question_1}</p>
                </div>
                {q.response_1 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Your response</p>
                    <p className="text-[#5A4228] leading-relaxed whitespace-pre-wrap">{q.response_1}</p>
                  </div>
                )}
              </>
            )}

            {q.muse_question_2 && (
              <>
                <div className="mb-2">
                  <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">The Muse asks</p>
                  <p className="font-serif italic text-[#7B5E3A] border-l-4 border-[#8B7340]/40 pl-3">{q.muse_question_2}</p>
                </div>
                {q.response_2 && (
                  <div>
                    <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Your response</p>
                    <p className="text-[#5A4228] leading-relaxed whitespace-pre-wrap">{q.response_2}</p>
                  </div>
                )}
              </>
            )}

            {q.question_index < 10 && (
              <div className="border-b border-[#7B5E3A]/10 mt-8" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
