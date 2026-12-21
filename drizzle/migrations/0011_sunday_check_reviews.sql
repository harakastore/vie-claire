CREATE TABLE public.sunday_reviews (user_id uuid NOT NULL, sunday date NOT NULL CHECK (extract(dow from sunday)=0), goal_year integer NOT NULL CHECK (goal_year BETWEEN 2000 AND 2200), reviewed boolean NOT NULL DEFAULT false, entries jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(entries)='array'), PRIMARY KEY (user_id,sunday,goal_year));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.sunday_reviews TO authenticated;
GRANT ALL ON public.sunday_reviews TO service_role;
ALTER TABLE public.sunday_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own sunday reviews" ON public.sunday_reviews FOR ALL TO authenticated USING ((select auth.uid())=user_id) WITH CHECK ((select auth.uid())=user_id);
CREATE FUNCTION public.sunday_check_stats(p_year integer) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
WITH reviews AS (SELECT * FROM public.sunday_reviews WHERE user_id=(select auth.uid()) AND goal_year=p_year AND reviewed AND sunday<=current_date+6),
items AS (SELECT sunday,e FROM reviews CROSS JOIN LATERAL jsonb_array_elements(entries) e),
weekly AS (SELECT sunday,count(*) FILTER (WHERE (e->>'advanced')::boolean) AS advanced,count(*) AS total FROM items GROUP BY sunday),
objectives AS (SELECT e->>'id' AS id, count(*) FILTER (WHERE (e->>'advanced')::boolean) AS advanced, count(*) AS reviewed, max(sunday) FILTER (WHERE (e->>'advanced')::boolean) AS last_advanced FROM items GROUP BY e->>'id')
SELECT jsonb_build_object('weeks',coalesce((SELECT jsonb_agg(jsonb_build_object('sunday',r.sunday,'advanced',coalesce(w.advanced,0),'total',coalesce(w.total,0)) ORDER BY r.sunday) FROM reviews r LEFT JOIN weekly w USING(sunday)),'[]'::jsonb),'objectives',coalesce((SELECT jsonb_agg(to_jsonb(o)) FROM objectives o),'[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.sunday_check_stats(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sunday_check_stats(integer) TO authenticated;