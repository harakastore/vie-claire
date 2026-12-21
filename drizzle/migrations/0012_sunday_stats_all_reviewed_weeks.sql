CREATE OR REPLACE FUNCTION public.sunday_check_stats(p_year integer) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
WITH reviews AS (SELECT * FROM public.sunday_reviews WHERE user_id=(select auth.uid()) AND goal_year=p_year AND reviewed),
items AS (SELECT sunday,e FROM reviews CROSS JOIN LATERAL jsonb_array_elements(entries) e),
weekly AS (SELECT sunday,count(*) FILTER (WHERE (e->>'advanced')::boolean) AS advanced,count(*) AS total FROM items GROUP BY sunday),
objectives AS (SELECT e->>'id' AS id, count(*) FILTER (WHERE (e->>'advanced')::boolean) AS advanced, count(*) AS reviewed, max(sunday) FILTER (WHERE (e->>'advanced')::boolean) AS last_advanced FROM items GROUP BY e->>'id')
SELECT jsonb_build_object('weeks',coalesce((SELECT jsonb_agg(jsonb_build_object('sunday',r.sunday,'advanced',coalesce(w.advanced,0),'total',coalesce(w.total,0)) ORDER BY r.sunday) FROM reviews r LEFT JOIN weekly w USING(sunday)),'[]'::jsonb),'objectives',coalesce((SELECT jsonb_agg(to_jsonb(o)) FROM objectives o),'[]'::jsonb));
$$;