import { createAdminClient } from '@/lib/supabase/admin'
import { ContentEditorClient } from '@/components/admin/ContentEditorClient'

const CONTENT_SECTIONS = [
  { section: 'Home Page', keys: ['home_hero_headline', 'home_hero_subhead', 'home_hero_para2', 'home_social_proof', 'home_final_cta'] },
  { section: 'Pricing Page', keys: ['pricing_headline', 'pricing_subhead', 'pricing_note'] },
  { section: 'Free Signup Page', keys: ['free_signup_headline', 'free_signup_body', 'free_signup_confirmation'] },
  { section: 'Footer', keys: ['footer_address', 'footer_email', 'footer_tagline', 'footer_refund_policy'] },
]

const KEY_LABELS: Record<string, string> = {
  home_hero_headline: 'Hero Headline',
  home_hero_subhead: 'Hero Subheadline',
  home_hero_para2: 'Hero Second Paragraph',
  home_social_proof: 'Social Proof Text',
  home_final_cta: 'Final CTA Headline',
  pricing_headline: 'Page Headline',
  pricing_subhead: 'Page Subheadline',
  pricing_note: '"A Note on Commitment" Text',
  free_signup_headline: 'Page Headline',
  free_signup_body: 'Body Copy',
  free_signup_confirmation: 'Confirmation Message',
  footer_address: 'Address',
  footer_email: 'Email',
  footer_tagline: 'Location Tagline',
  footer_refund_policy: 'Refund Policy Text',
}

export default async function AdminContentPage() {
  const admin = createAdminClient()
  const { data: contentRows } = await admin.from('site_content').select('key, value')
  const content: Record<string, string> = Object.fromEntries(
    (contentRows ?? []).map((r: any) => [r.key, r.value])
  )

  return (
    <ContentEditorClient
      content={content}
      sections={CONTENT_SECTIONS}
      keyLabels={KEY_LABELS}
    />
  )
}
