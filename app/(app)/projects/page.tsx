export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatShortDate } from '@/lib/utils/dates'

export default async function ProjectsHomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: projects } = await supabase
    .from('projects')
    .select('*, template:project_templates(template_name)')
    .eq('user_id', user.id)
    .order('last_worked_on', { ascending: false, nullsFirst: false })

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-[#5A4228]">The Muse Project</h1>
        <Link
          href="/projects/new"
          className="bg-[#7B5E3A] text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
        >
          + Start New Project
        </Link>
      </div>
      <p className="text-[#7B5E3A]/70 text-sm mb-8">
        Create a memoir, essay, or long-form reflection one question at a time.
      </p>

      {(!projects || projects.length === 0) ? (
        <div className="text-center py-16 bg-white/60 rounded-2xl border border-[#7B5E3A]/10">
          <div className="text-4xl mb-4">📖</div>
          <p className="text-[#7B5E3A]/60 mb-4">You haven't started a project yet.</p>
          <Link
            href="/projects/new"
            className="inline-block bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
          >
            Start Your First Project
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((p: any) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#7B5E3A]/10 shadow-sm p-5 flex items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-[#5A4228] truncate">{p.title}</h2>
                <p className="text-xs text-[#7B5E3A]/60 mt-0.5">
                  {p.template?.template_name ?? 'Custom'} &nbsp;·&nbsp;
                  {p.questions_complete} of 10 complete
                  {p.last_worked_on && (
                    <> &nbsp;·&nbsp; Last worked on {formatShortDate(p.last_worked_on.substring(0, 10))}</>
                  )}
                </p>
                {/* Progress bar */}
                <div className="h-1.5 bg-[#7B5E3A]/10 rounded-full mt-2 max-w-xs">
                  <div
                    className="h-full bg-[#7B5E3A] rounded-full"
                    style={{ width: `${(p.questions_complete / 10) * 100}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/projects/${p.id}`}
                  className="bg-[#7B5E3A] text-white font-semibold px-4 py-2 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
                >
                  {p.status === 'not_started' ? 'Begin' : 'Resume'}
                </Link>
                <Link
                  href={`/projects/${p.id}/draft`}
                  className="px-4 py-2 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-sm"
                >
                  View Draft
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
