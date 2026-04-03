export type MembershipTier = 'free_email' | 'monthly' | 'annual' | 'lifetime'
export type MembershipStatus = 'active' | 'trial' | 'cancelled' | 'expired'
export type ProjectStatus = 'not_started' | 'in_progress' | 'complete'
export type QuestionStatus = 'not_started' | 'in_progress' | 'complete'
export type SubscriberStatus = 'active' | 'unsubscribed'

export interface UserProfile {
  id: string
  user_id: string
  first_name: string | null
  last_name: string | null
  display_name: string | null
  membership_tier: MembershipTier
  membership_status: MembershipStatus
  stripe_customer_id: string | null
  has_completed_onboarding: boolean
  is_admin: boolean
  writing_streak: number
  last_entry_date: string | null
  created_at: string
  updated_at: string
}

export interface MuseProfile {
  id: string
  user_id: string
  q1: string | null
  q2: string | null
  q3: string | null
  q4: string | null
  q5: string | null
  q6: string | null
  q7: string | null
  q8: string | null
  q9: string | null
  q10: string | null
  updated_at: string
}

export interface DailyPrompt {
  id: string
  prompt_number: number
  prompt_date: string
  prompt_text: string
  quote_text: string
  quote_author: string
}

export interface DailyEntry {
  id: string
  user_id: string
  entry_date: string
  daily_prompt_text: string
  response_1: string | null
  muse_question_1: string | null
  response_2: string | null
  muse_question_2: string | null
  response_3: string | null
  daily_1_percent: string | null
  muse_call_count: number
  created_at: string
  updated_at: string
}

export interface WeeklyTheme {
  id: string
  user_id: string
  week_start_date: string
  themes_html: string | null
  generated_at: string | null
  regenerated_at: string | null
}

export interface Project {
  id: string
  user_id: string
  title: string
  template_id: string
  status: ProjectStatus
  current_question_index: number
  questions_complete: number
  created_at: string
  last_worked_on: string | null
  // joined
  template?: ProjectTemplate
}

export interface ProjectQuestionRecord {
  id: string
  project_id: string
  question_index: number
  question_text: string
  initial_response: string | null
  muse_question_1: string | null
  response_1: string | null
  muse_question_2: string | null
  response_2: string | null
  status: QuestionStatus
}

export interface ProjectTemplate {
  id: string
  template_name: string
  description: string
  is_active: boolean
  created_at: string
  // joined
  questions?: ProjectTemplateQuestion[]
}

export interface ProjectTemplateQuestion {
  id: string
  template_id: string
  question_order: number
  question_text: string
}

export interface MonthlyArtwork {
  id: string
  month: string
  image_url: string
  uploaded_at: string
}

export interface FreeEmailSubscriber {
  id: string
  email: string
  subscribed_at: string
  status: SubscriberStatus
}

export interface SiteContent {
  id: string
  key: string
  value: string
  updated_at: string
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  preheader: string | null
  greeting_line: string | null
  body_html: string
  updated_at: string
}

export interface AdminPromptOverride {
  prompt_text: string
  quote_text: string
  quote_author: string
  override_date: string
}

// Tier display info used on pricing page
export interface TierInfo {
  id: MembershipTier
  name: string
  price: string
  priceDetail: string
  description: string
  features: string[]
  cta: string
  highlighted: boolean
  stripeMode: 'subscription_monthly' | 'subscription_annual' | 'payment' | 'free'
}
