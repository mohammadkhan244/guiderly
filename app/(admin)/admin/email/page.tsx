import { createAdminClient } from '@/lib/supabase/admin'
import { EmailTemplateEditorClient } from '@/components/admin/EmailTemplateEditorClient'

export default async function AdminEmailPage() {
  const admin = createAdminClient()
  const { data: templates } = await admin.from('email_templates').select('*')

  const templateMap = Object.fromEntries((templates ?? []).map((t: any) => [t.name, t]))

  return <EmailTemplateEditorClient templates={templateMap} />
}
