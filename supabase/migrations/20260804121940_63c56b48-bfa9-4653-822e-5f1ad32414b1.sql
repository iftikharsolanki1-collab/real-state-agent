DROP VIEW IF EXISTS public.review_helpful_counts;

CREATE OR REPLACE FUNCTION public.review_helpful_counts(_tool_id uuid)
RETURNS TABLE (review_id uuid, helpful_count int)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT h.review_id, count(*)::int
  FROM public.review_helpful h
  JOIN public.reviews r ON r.id = h.review_id
  WHERE r.tool_id = _tool_id
  GROUP BY h.review_id;
$$;

REVOKE ALL ON FUNCTION public.review_helpful_counts(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.review_helpful_counts(uuid) TO anon, authenticated, service_role;