-- Highway Code rules, Arabic translations, question links, and publication status.
-- STATUS: DO NOT APPLY until an operator runs this in the Supabase SQL editor.
-- Additive only. Hint cards and Keyword Cards are untouched.
-- Does not change question text, learner progress, or payments.
-- Learners can read a rule only after an admin publishes it.
-- Seed imports stay draft. Apply after 0013. Safe to re-run.

CREATE TABLE IF NOT EXISTS public.highway_code_rules (
  id text PRIMARY KEY CHECK (char_length(btrim(id)) > 0),
  title text NOT NULL DEFAULT '',
  text_en text NOT NULL CHECK (char_length(btrim(text_en)) > 0),
  translation_ar text NOT NULL DEFAULT '',
  source_url text NOT NULL,
  official_source_url text NOT NULL,
  source_anchor text NOT NULL DEFAULT '',
  section_url text NOT NULL DEFAULT '',
  licence_exception boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  CONSTRAINT highway_code_rules_status_check CHECK (status IN ('draft', 'published')),
  CONSTRAINT highway_code_rules_published_at_check CHECK (
    (status = 'published' AND published_at IS NOT NULL)
    OR (status <> 'published' AND published_at IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS public.highway_code_question_links (
  rule_id text NOT NULL REFERENCES public.highway_code_rules (id) ON DELETE CASCADE,
  question_id text NOT NULL REFERENCES public.questions (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (rule_id, question_id)
);

-- Workbook notes that are not rule numbers: printed pages and unresolved marks.
-- Kept so the admin details panel does not lose them when rule links are stored separately.
CREATE TABLE IF NOT EXISTS public.highway_code_question_refs (
  question_id text PRIMARY KEY REFERENCES public.questions (id) ON DELETE CASCADE,
  raw text NOT NULL DEFAULT '',
  pages text[] NOT NULL DEFAULT '{}',
  unresolved text[] NOT NULL DEFAULT '{}',
  missing_on_govuk text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.highway_code_meta (
  id text PRIMARY KEY,
  licence jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT highway_code_meta_singleton CHECK (id = 'default')
);

CREATE INDEX IF NOT EXISTS highway_code_rules_status_idx
  ON public.highway_code_rules (status);

CREATE INDEX IF NOT EXISTS highway_code_question_links_question_idx
  ON public.highway_code_question_links (question_id);

ALTER TABLE public.highway_code_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highway_code_question_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highway_code_question_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highway_code_meta ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS highway_code_rules_read_published ON public.highway_code_rules;
CREATE POLICY highway_code_rules_read_published
  ON public.highway_code_rules
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS highway_code_rules_no_client_insert ON public.highway_code_rules;
CREATE POLICY highway_code_rules_no_client_insert
  ON public.highway_code_rules
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_rules_no_client_update ON public.highway_code_rules;
CREATE POLICY highway_code_rules_no_client_update
  ON public.highway_code_rules
  FOR UPDATE
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_rules_no_client_delete ON public.highway_code_rules;
CREATE POLICY highway_code_rules_no_client_delete
  ON public.highway_code_rules
  FOR DELETE
  TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS highway_code_links_read_published ON public.highway_code_question_links;
CREATE POLICY highway_code_links_read_published
  ON public.highway_code_question_links
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.highway_code_rules AS rule
      WHERE rule.id = rule_id
        AND rule.status = 'published'
    )
  );

DROP POLICY IF EXISTS highway_code_links_no_client_insert ON public.highway_code_question_links;
CREATE POLICY highway_code_links_no_client_insert
  ON public.highway_code_question_links
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_links_no_client_update ON public.highway_code_question_links;
CREATE POLICY highway_code_links_no_client_update
  ON public.highway_code_question_links
  FOR UPDATE
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_links_no_client_delete ON public.highway_code_question_links;
CREATE POLICY highway_code_links_no_client_delete
  ON public.highway_code_question_links
  FOR DELETE
  TO anon, authenticated
  USING (false);

-- Question notes stay on the service role. The licence statement is public and is
-- re-checked when a learner opens a published rule.
DROP POLICY IF EXISTS highway_code_meta_read ON public.highway_code_meta;
CREATE POLICY highway_code_meta_read
  ON public.highway_code_meta
  FOR SELECT
  TO anon, authenticated
  USING (id = 'default');

DROP POLICY IF EXISTS highway_code_refs_no_client_write ON public.highway_code_question_refs;
CREATE POLICY highway_code_refs_no_client_write
  ON public.highway_code_question_refs
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_meta_no_client_insert ON public.highway_code_meta;
CREATE POLICY highway_code_meta_no_client_insert
  ON public.highway_code_meta
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_meta_no_client_update ON public.highway_code_meta;
CREATE POLICY highway_code_meta_no_client_update
  ON public.highway_code_meta
  FOR UPDATE
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS highway_code_meta_no_client_delete ON public.highway_code_meta;
CREATE POLICY highway_code_meta_no_client_delete
  ON public.highway_code_meta
  FOR DELETE
  TO anon, authenticated
  USING (false);

CREATE OR REPLACE FUNCTION public.set_highway_code_rules_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS highway_code_rules_updated_at ON public.highway_code_rules;
CREATE TRIGGER highway_code_rules_updated_at
  BEFORE UPDATE ON public.highway_code_rules
  FOR EACH ROW
  EXECUTE PROCEDURE public.set_highway_code_rules_updated_at();

GRANT SELECT ON public.highway_code_rules TO anon, authenticated;
GRANT SELECT ON public.highway_code_question_links TO anon, authenticated;
GRANT SELECT ON public.highway_code_meta TO anon, authenticated;
GRANT ALL ON public.highway_code_rules TO service_role;
GRANT ALL ON public.highway_code_question_links TO service_role;
GRANT ALL ON public.highway_code_question_refs TO service_role;
GRANT ALL ON public.highway_code_meta TO service_role;

COMMENT ON TABLE public.highway_code_rules IS
  'Official Highway Code text plus an Arabic translation. Learners see status = published only.';
COMMENT ON COLUMN public.highway_code_rules.translation_ar IS
  'Arabic translation of this rule. It never replaces text_en.';
COMMENT ON COLUMN public.highway_code_rules.status IS
  'draft until an admin publishes the rule. The seed import does not publish.';
COMMENT ON TABLE public.highway_code_question_links IS
  'Questions that cite a Highway Code rule. Visible to learners only when that rule is published.';
