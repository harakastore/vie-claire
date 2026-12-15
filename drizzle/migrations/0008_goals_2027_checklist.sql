CREATE TABLE public.goals_2027_plan (
  user_id uuid PRIMARY KEY,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sections) = 'array'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals_2027_plan TO authenticated;
GRANT ALL ON public.goals_2027_plan TO service_role;
ALTER TABLE public.goals_2027_plan ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own 2027 goals plan"
ON public.goals_2027_plan FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);