-- ============================================================
-- The Daily Muse — Row Level Security Policies
-- ============================================================

-- Helper: check if the current user has an active/trial paid membership
CREATE OR REPLACE FUNCTION is_paid_member()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_profiles
    WHERE user_id = auth.uid()
    AND membership_tier IN ('monthly', 'annual', 'lifetime')
    AND membership_status IN ('active', 'trial')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper: check if the current user is an admin
CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_profiles
    WHERE user_id = auth.uid()
    AND is_admin = TRUE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- user_profiles
-- ============================================================
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins read all profiles"
  ON user_profiles FOR SELECT
  USING (is_admin_user());

CREATE POLICY "Admins update all profiles"
  ON user_profiles FOR UPDATE
  USING (is_admin_user());

-- ============================================================
-- muse_profiles
-- ============================================================
ALTER TABLE muse_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own muse profile"
  ON muse_profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- daily_prompts — readable by all authenticated users
-- ============================================================
ALTER TABLE daily_prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users read prompts"
  ON daily_prompts FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admins manage prompts"
  ON daily_prompts FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

-- Allow anon users to read today's prompt (for home page card)
CREATE POLICY "Anon can read today prompt"
  ON daily_prompts FOR SELECT
  USING (true);

-- ============================================================
-- daily_entries
-- ============================================================
ALTER TABLE daily_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid members manage own entries"
  ON daily_entries FOR ALL
  USING (auth.uid() = user_id AND is_paid_member())
  WITH CHECK (auth.uid() = user_id AND is_paid_member());

CREATE POLICY "Admins read all entries"
  ON daily_entries FOR SELECT
  USING (is_admin_user());

-- ============================================================
-- weekly_themes
-- ============================================================
ALTER TABLE weekly_themes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid members manage own weekly themes"
  ON weekly_themes FOR ALL
  USING (auth.uid() = user_id AND is_paid_member())
  WITH CHECK (auth.uid() = user_id AND is_paid_member());

-- ============================================================
-- free_email_subscribers — insert only from server (anon writes)
-- ============================================================
ALTER TABLE free_email_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe"
  ON free_email_subscribers FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins manage subscribers"
  ON free_email_subscribers FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

-- ============================================================
-- project_templates — readable by paid members, writable by admins
-- ============================================================
ALTER TABLE project_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid members read active templates"
  ON project_templates FOR SELECT
  USING (is_paid_member() AND is_active = TRUE);

CREATE POLICY "Admins manage templates"
  ON project_templates FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

ALTER TABLE project_template_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid members read template questions"
  ON project_template_questions FOR SELECT
  USING (is_paid_member());

CREATE POLICY "Admins manage template questions"
  ON project_template_questions FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

-- ============================================================
-- projects
-- ============================================================
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid members manage own projects"
  ON projects FOR ALL
  USING (auth.uid() = user_id AND is_paid_member())
  WITH CHECK (auth.uid() = user_id AND is_paid_member());

ALTER TABLE project_question_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paid members manage own question records"
  ON project_question_records FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_question_records.project_id
      AND projects.user_id = auth.uid()
    ) AND is_paid_member()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_question_records.project_id
      AND projects.user_id = auth.uid()
    ) AND is_paid_member()
  );

-- ============================================================
-- monthly_artwork — readable by all, managed by admins
-- ============================================================
ALTER TABLE monthly_artwork ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read artwork"
  ON monthly_artwork FOR SELECT
  USING (true);

CREATE POLICY "Admins manage artwork"
  ON monthly_artwork FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

-- ============================================================
-- site_content — readable by all, managed by admins
-- ============================================================
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site content"
  ON site_content FOR SELECT
  USING (true);

CREATE POLICY "Admins manage site content"
  ON site_content FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

-- ============================================================
-- email_templates — admin only
-- ============================================================
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage email templates"
  ON email_templates FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

-- ============================================================
-- prompt_overrides — admin only
-- ============================================================
ALTER TABLE prompt_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage prompt overrides"
  ON prompt_overrides FOR ALL
  USING (is_admin_user())
  WITH CHECK (is_admin_user());

CREATE POLICY "Authenticated users read prompt overrides"
  ON prompt_overrides FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Anon can read prompt overrides"
  ON prompt_overrides FOR SELECT
  USING (true);
