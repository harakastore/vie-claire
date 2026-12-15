DROP POLICY "Users manage their own 2027 goals plan" ON public.goals_2027_plan;
CREATE POLICY "Users manage their own 2027 goals plan"
ON public.goals_2027_plan FOR ALL TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);