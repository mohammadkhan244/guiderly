'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { ProjectTemplate } from '@/types'

export default function NewProjectPage() {
  const router = useRouter()
  const supabase = createClient()
  const [templates, setTemplates] = useState<ProjectTemplate[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [title, setTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('project_templates')
        .select('*')
        .eq('is_active', true)
        .order('template_name')
      setTemplates(data ?? [])
      if (data && data.length > 0) setSelectedTemplate(data[0].id)
    }
    load()
  }, [])

  async function handleCreate() {
    if (!title.trim() || !selectedTemplate) {
      setError('Please choose a project type and give your project a title.')
      return
    }
    setCreating(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Create project
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        title: title.trim(),
        template_id: selectedTemplate,
        status: 'not_started',
        current_question_index: 1,
        questions_complete: 0,
      })
      .select('id')
      .single()

    if (projectError || !project) {
      setError('Failed to create project. Please try again.')
      setCreating(false)
      return
    }

    // Pre-populate question records from template
    const { data: templateQs } = await supabase
      .from('project_template_questions')
      .select('*')
      .eq('template_id', selectedTemplate)
      .order('question_order')

    if (templateQs && templateQs.length > 0) {
      await supabase
        .from('project_question_records')
        .insert(
          templateQs.map((q: any) => ({
            project_id: project.id,
            question_index: q.question_order,
            question_text: q.question_text,
            status: 'not_started',
          }))
        )
    }

    router.push(`/projects/${project.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/projects" className="text-sm text-[#7B5E3A] hover:underline mb-6 inline-block">
        ← Back to Projects
      </Link>

      <h1 className="text-2xl font-bold text-[#5A4228] mb-8">Start a New Project</h1>

      {/* Template selection */}
      <div className="mb-8">
        <h2 className="font-bold text-[#5A4228] mb-4">Choose a Project Type</h2>
        <div className="grid grid-cols-1 gap-3">
          {templates.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTemplate(t.id)}
              className={`text-left p-4 rounded-xl border-2 transition-colors ${
                selectedTemplate === t.id
                  ? 'border-[#7B5E3A] bg-[#7B5E3A]/5'
                  : 'border-[#7B5E3A]/15 bg-white hover:border-[#7B5E3A]/30'
              }`}
            >
              <div className="font-bold text-[#5A4228]">{t.template_name}</div>
              <div className="text-sm text-[#7B5E3A]/70 mt-0.5">{t.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Project title */}
      <div className="mb-6">
        <label className="block font-bold text-[#5A4228] mb-2">Project Title</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g. The Years That Changed Me"
          className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-4 py-3 text-[#3B2F1E] focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
        />
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <div className="flex gap-3">
        <button
          onClick={handleCreate}
          disabled={creating}
          className="bg-[#7B5E3A] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50"
        >
          {creating ? 'Creating...' : 'Create Project'}
        </button>
        <Link
          href="/projects"
          className="px-6 py-3 border border-[#7B5E3A]/20 text-[#7B5E3A] rounded-xl hover:bg-[#7B5E3A]/10 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </div>
  )
}
