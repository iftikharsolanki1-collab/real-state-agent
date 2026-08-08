-- reviews: hide raw user_id from anonymous visitors via column-level grants
REVOKE SELECT ON public.reviews FROM anon;
GRANT SELECT (id, tool_id, rating, body, author_name, author_avatar, created_at) ON public.reviews TO anon;

-- review_helpful: stop exposing who voted on what
DROP POLICY IF EXISTS "Anyone can read helpful votes" ON public.review_helpful;
REVOKE SELECT ON public.review_helpful FROM anon;
CREATE POLICY "Users can read their own helpful votes"
  ON public.review_helpful FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Aggregate-only public counts (no user identities)
CREATE OR REPLACE VIEW public.review_helpful_counts AS
  SELECT review_id, count(*)::int AS helpful_count
  FROM public.review_helpful
  GROUP BY review_id;

GRANT SELECT ON public.review_helpful_counts TO anon, authenticated;
GRANT ALL ON public.review_helpful_counts TO service_role;