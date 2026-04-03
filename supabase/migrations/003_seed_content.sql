-- ============================================================
-- The Daily Muse — Seed Data
-- Default site content and email templates
-- ============================================================

-- ============================================================
-- DEFAULT PROJECT TEMPLATES
-- ============================================================
INSERT INTO project_templates (template_name, description, is_active) VALUES
  ('Memoir', 'Explore the experiences, people, and turning points that shaped your life.', TRUE),
  ('Personal Essay', 'Examine a single idea, experience, or belief through the lens of your own life.', TRUE),
  ('Life Reflection', 'Survey where you''ve been and what it means for where you''re going.', TRUE)
ON CONFLICT DO NOTHING;

-- Memoir questions (insert after template is created — use a DO block)
DO $$
DECLARE
  memoir_id UUID;
  essay_id UUID;
  reflection_id UUID;
BEGIN
  SELECT id INTO memoir_id FROM project_templates WHERE template_name = 'Memoir';
  SELECT id INTO essay_id FROM project_templates WHERE template_name = 'Personal Essay';
  SELECT id INTO reflection_id FROM project_templates WHERE template_name = 'Life Reflection';

  -- Memoir questions
  INSERT INTO project_template_questions (template_id, question_order, question_text) VALUES
    (memoir_id, 1, 'What is the central story of your life that you most want to tell?'),
    (memoir_id, 2, 'Who were the people who shaped you most profoundly, and how?'),
    (memoir_id, 3, 'What were the pivotal moments or turning points in your life?'),
    (memoir_id, 4, 'What did you believe about yourself and the world as a child? How has that changed?'),
    (memoir_id, 5, 'What losses or failures taught you the most?'),
    (memoir_id, 6, 'What were your greatest joys, and what did they reveal about you?'),
    (memoir_id, 7, 'What challenges defined your character?'),
    (memoir_id, 8, 'What do you wish you had understood earlier in your life?'),
    (memoir_id, 9, 'How have your values and beliefs evolved over time?'),
    (memoir_id, 10, 'What do you want future generations to know about how you lived?')
  ON CONFLICT DO NOTHING;

  -- Personal Essay questions
  INSERT INTO project_template_questions (template_id, question_order, question_text) VALUES
    (essay_id, 1, 'What is the single idea, belief, or experience you want to explore in this essay?'),
    (essay_id, 2, 'What does this idea or experience mean to you personally?'),
    (essay_id, 3, 'What moment or event brought this into focus for you?'),
    (essay_id, 4, 'How has your relationship with this idea changed over time?'),
    (essay_id, 5, 'What contradictions or tensions does this idea hold for you?'),
    (essay_id, 6, 'What do others get wrong about this — and what do you see that they don''t?'),
    (essay_id, 7, 'What has this taught you about yourself?'),
    (essay_id, 8, 'What question does this idea still leave open for you?'),
    (essay_id, 9, 'Who is your reader — and what do you want them to feel or understand?'),
    (essay_id, 10, 'What is the one sentence that captures the heart of what you want to say?')
  ON CONFLICT DO NOTHING;

  -- Life Reflection questions
  INSERT INTO project_template_questions (template_id, question_order, question_text) VALUES
    (reflection_id, 1, 'Looking back on your life, what periods feel most significant to you?'),
    (reflection_id, 2, 'What decisions do you look back on with the most clarity — good or otherwise?'),
    (reflection_id, 3, 'What relationships have most shaped who you are?'),
    (reflection_id, 4, 'What dreams or aspirations did you carry that shaped your path?'),
    (reflection_id, 5, 'What do you wish you had done differently, and what does that tell you?'),
    (reflection_id, 6, 'What are you most proud of, and why?'),
    (reflection_id, 7, 'What patterns do you notice when you look at your life as a whole?'),
    (reflection_id, 8, 'What have you learned about what truly matters to you?'),
    (reflection_id, 9, 'Where are you now, and how did you get here?'),
    (reflection_id, 10, 'What do you want the next chapter of your life to be about?')
  ON CONFLICT DO NOTHING;
END $$;

-- ============================================================
-- DEFAULT EMAIL TEMPLATES
-- ============================================================
INSERT INTO email_templates (name, subject, preheader, greeting_line, body_html) VALUES
(
  'daily_prompt',
  'Your Daily Muse Prompt — {{date}}',
  'A daily invitation to go deeper.',
  'Good Morning {{first_name}},',
  '<p>Your Muse Prompt of the Day:</p>
<blockquote>{{daily_muse_prompt}}</blockquote>
<p>The Daily Muse is for people who are serious about understanding themselves — not by consuming more content, but by working with their own mind.</p>
<p>As a member, you get:</p>
<ul>
<li>A private writing space — no feeds, no performance, no noise</li>
<li>Personalized responses to your writing with thoughtful follow-up questions that deepen insight</li>
<li>A weekly summary of your top 10 recurring themes, so patterns don''t stay invisible</li>
<li>Full access to your writing — view it, export it, or integrate it with your favorite editor</li>
<li>Complete privacy and security — your words are yours</li>
<li>Live webinars on journaling, reflection, and the long-term benefits of a daily writing practice</li>
</ul>
<p>But the real value isn''t the features. The Daily Muse becomes a writing companion — one that reads what you write, remembers it, and learns how you think over time.</p>
<p>If you''re ready to stop outsourcing insight and start building a relationship with your inner guidance, The Daily Muse is waiting.</p>'
),
(
  'welcome',
  'Welcome to The Daily Muse — Your Practice Begins Today',
  'Your writing space is ready.',
  'Welcome, {{first_name}}.',
  '<p>You''ve just taken a meaningful step. The Daily Muse is yours now.</p>
<p>Your membership gives you access to:</p>
<ul>
<li>A private daily writing space, guided by thoughtful prompts</li>
<li>The Muse — an AI companion that reads your writing and asks questions to help you go deeper</li>
<li>Your personal writing archive — searchable, exportable, and always private</li>
<li>Weekly theme analysis that reveals patterns across your writing</li>
</ul>
<p>The practice is simple: show up, write honestly, and let the Muse guide you deeper.</p>
<p>We''re glad you''re here.</p>'
)
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- DEFAULT SITE CONTENT
-- ============================================================
INSERT INTO site_content (key, value) VALUES
  ('home_hero_headline', 'The Writing Companion for Self-Discovery'),
  ('home_hero_subhead', 'The Daily Muse is for writers who are willing to show up every day and use writing as an awareness tool — developing clarity, insight, and self-trust through consistent practice.'),
  ('home_hero_para2', 'Through guided prompts and personalized inquiry, your writing is read by the Muse and used to generate questions that spark your intuition and guide you to greater depth of inner exploration.'),
  ('home_social_proof', '1,000+ people reflecting daily'),
  ('home_final_cta', 'Ready to Start Your Journey?'),
  ('footer_address', '318 Paseo Del Pueblo Norte #3051, Taos, NM 87571'),
  ('footer_email', 'admin@dailymuse.co'),
  ('footer_tagline', 'We are based in Taos, New Mexico where there is a culture of wisdom practices, spirit, and consciousness.'),
  ('footer_refund_policy', 'The Daily Muse is here to support real practice — not reluctant participation. If you join The Daily Muse and discover within the first 30 days that it''s not right for you, you''re welcome to request a full refund. We trust people to know what''s right for them.'),
  ('pricing_headline', 'Choose Your Way Into the Practice'),
  ('pricing_subhead', 'Daily Muse is a daily writing practice for people who want to examine their lives, develop intuition, and learn from their own experience. Choose the level that matches how ready you are to practice.'),
  ('pricing_note', 'The Daily Muse works when it is used. If you''re not ready to show up consistently, that''s okay. The free tier will still be here when you are.'),
  ('free_signup_headline', 'Start Your Daily Writing Practice — Free'),
  ('free_signup_body', 'Each morning, you''ll receive The Daily Muse prompt of the day — a single thoughtful question to guide your writing and reflection.'),
  ('free_signup_confirmation', 'You''re in. Your first Daily Muse prompt will arrive tomorrow morning. We''re glad you''re here.')
ON CONFLICT (key) DO NOTHING;
