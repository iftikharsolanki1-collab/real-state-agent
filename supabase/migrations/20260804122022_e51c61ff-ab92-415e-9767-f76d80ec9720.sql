DROP FUNCTION IF EXISTS public.review_helpful_counts(uuid);

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS helpful_count int NOT NULL DEFAULT 0;

GRANT SELECT (helpful_count) ON public.reviews TO anon;

UPDATE public.reviews r
SET helpful_count = COALESCE((SELECT count(*) FROM public.review_helpful h WHERE h.review_id = r.id), 0);

CREATE OR REPLACE FUNCTION public.sync_review_helpful_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.reviews SET helpful_count = helpful_count + 1 WHERE id = NEW.review_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.reviews SET helpful_count = GREATEST(helpful_count - 1, 0) WHERE id = OLD.review_id;
  END IF;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_review_helpful_count() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS trg_sync_review_helpful_count ON public.review_helpful;
CREATE TRIGGER trg_sync_review_helpful_count
AFTER INSERT OR DELETE ON public.review_helpful
FOR EACH ROW EXECUTE FUNCTION public.sync_review_helpful_count();