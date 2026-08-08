CREATE TABLE public.tools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  website_url TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  pros TEXT[] NOT NULL DEFAULT '{}',
  cons TEXT[] NOT NULL DEFAULT '{}',
  submitted_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.tools TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tools TO authenticated;
GRANT ALL ON public.tools TO service_role;

ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_directory_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(coalesce((auth.jwt() ->> 'email'), '')) = 'tasters1b1@gmail.com';
$$;

CREATE POLICY "Anyone can view approved tools"
  ON public.tools FOR SELECT
  USING (status = 'approved');

CREATE POLICY "Submitters can view their own tools"
  ON public.tools FOR SELECT TO authenticated
  USING (submitted_by = auth.uid());

CREATE POLICY "Admin can view all tools"
  ON public.tools FOR SELECT TO authenticated
  USING (public.is_directory_admin());

CREATE POLICY "Authenticated users can submit tools"
  ON public.tools FOR INSERT TO authenticated
  WITH CHECK (submitted_by = auth.uid() AND status = 'pending' AND is_verified = false);

CREATE POLICY "Admin can update tools"
  ON public.tools FOR UPDATE TO authenticated
  USING (public.is_directory_admin())
  WITH CHECK (public.is_directory_admin());

CREATE POLICY "Admin can delete tools"
  ON public.tools FOR DELETE TO authenticated
  USING (public.is_directory_admin());

INSERT INTO public.tools (name, short_description, full_description, category, website_url, logo_url, is_verified, status, pros, cons) VALUES
('Zapflow AI','Automate B2B workflows without writing a single line of code.','Zapflow AI connects over 900 business apps and uses AI agents to route data, trigger approvals and keep your CRM clean. Built for revenue teams that need automation without engineering bandwidth.','B2B Automation','https://example.com/zapflow','https://api.dicebear.com/9.x/shapes/svg?seed=Zapflow',true,'approved',ARRAY['Huge library of native integrations','AI agents handle branching logic automatically'],ARRAY['Pricing scales quickly with task volume','Steep learning curve for advanced flows']),
('Lumen Studio','Generate broadcast-quality video ads from a single prompt.','Lumen Studio turns product URLs into polished video creatives with AI voiceover, b-roll and captions. Export in every social aspect ratio in minutes.','AI Media','https://example.com/lumen','https://api.dicebear.com/9.x/shapes/svg?seed=Lumen',true,'approved',ARRAY['Extremely fast render pipeline','Brand kit keeps every asset on-style'],ARRAY['Limited fine-grained timeline editing','Watermark on the free tier']),
('Pipeline Pulse','Predictive revenue intelligence for outbound teams.','Pipeline Pulse scores every deal in your CRM, flags at-risk opportunities and writes follow-up sequences your reps actually send.','Marketing','https://example.com/pulse','https://api.dicebear.com/9.x/shapes/svg?seed=Pulse',false,'approved',ARRAY['Accurate forecast scoring','Native Salesforce and HubSpot sync'],ARRAY['Requires 6 months of CRM history','No mobile app yet']),
('RankForge','Programmatic SEO at enterprise scale.','RankForge clusters keywords, generates topical maps and publishes thousands of optimized pages straight to your CMS with internal linking handled automatically.','SEO','https://example.com/rankforge','https://api.dicebear.com/9.x/shapes/svg?seed=RankForge',true,'approved',ARRAY['Best-in-class keyword clustering','Direct CMS publishing integrations'],ARRAY['Content needs human editing before publish','Enterprise pricing only']),
('ShipKit Cloud','Preview environments for every pull request.','ShipKit Cloud spins up an isolated, production-like environment for each PR with seeded data, so reviewers test real behaviour instead of screenshots.','Developer Tools','https://example.com/shipkit','https://api.dicebear.com/9.x/shapes/svg?seed=ShipKit',false,'approved',ARRAY['Fast cold-start environments','Great GitHub checks integration'],ARRAY['Only supports containerized apps','Logs retention is short']),
('Inboxly','AI inbox that drafts replies in your tone of voice.','Inboxly learns from your sent mail, triages incoming threads by revenue impact and drafts responses you approve with one keystroke.','B2B Automation','https://example.com/inboxly','https://api.dicebear.com/9.x/shapes/svg?seed=Inboxly',false,'approved',ARRAY['Tone matching is remarkably accurate','Keyboard-first, very fast UI'],ARRAY['Gmail and Outlook only','Occasional over-eager auto-archiving']);