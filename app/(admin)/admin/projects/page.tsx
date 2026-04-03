import { createAdminClient } from '@/lib/supabase/admin'
import { ProjectTemplatesClient } from '@/components/admin/ProjectTemplatesClient'

export default async function AdminProjectTemplatesPage() {
  const admin = createAdminClient()
  const { data: templates } = await admin
    .from('project_templates')
    .select('*, questions:project_template_questions(*)')
    .order('template_name')

  return <ProjectTemplatesClient initialTemplates={templates ?? []} />
}
