CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  company_name text NOT NULL,
  industry text NOT NULL,
  quote text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  is_template boolean NOT NULL DEFAULT false,
  permission_to_publish boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT testimonials_status_check CHECK (status IN ('draft', 'pending', 'published', 'rejected')),
  CONSTRAINT testimonials_client_name_length_check CHECK (char_length(btrim(client_name)) BETWEEN 2 AND 120),
  CONSTRAINT testimonials_company_name_length_check CHECK (char_length(btrim(company_name)) BETWEEN 2 AND 160),
  CONSTRAINT testimonials_industry_length_check CHECK (char_length(btrim(industry)) BETWEEN 2 AND 100),
  CONSTRAINT testimonials_quote_length_check CHECK (char_length(btrim(quote)) BETWEEN 20 AND 2000)
);

CREATE INDEX testimonials_status_display_order_created_at_idx ON public.testimonials (status, display_order, created_at DESC);

GRANT SELECT, INSERT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published testimonials"
  ON public.testimonials
  FOR SELECT
  TO anon
  USING (status = 'published' AND is_template = false);

CREATE POLICY "Visitors can submit testimonials for review"
  ON public.testimonials
  FOR INSERT
  TO anon
  WITH CHECK (status = 'pending' AND permission_to_publish = true AND is_template = false);

CREATE POLICY "Authenticated visitors can submit or admins can add testimonials"
  ON public.testimonials
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (status = 'pending' AND permission_to_publish = true AND is_template = false)
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Authenticated users can view published testimonials and admins can view all"
  ON public.testimonials
  FOR SELECT
  TO authenticated
  USING (
    (status = 'published' AND is_template = false)
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Admins can update testimonials"
  ON public.testimonials
  FOR UPDATE
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins can delete testimonials"
  ON public.testimonials
  FOR DELETE
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE FUNCTION public.update_testimonials_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER testimonials_set_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.update_testimonials_updated_at();

CREATE FUNCTION public.prevent_publishing_testimonial_templates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'published' AND NEW.is_template THEN
    RAISE EXCEPTION 'A sample template must be converted into a genuine, approved testimonial before publishing.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER testimonials_block_template_publishing
  BEFORE INSERT OR UPDATE OF status, is_template ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_publishing_testimonial_templates();

REVOKE ALL ON FUNCTION public.update_testimonials_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_publishing_testimonial_templates() FROM PUBLIC, anon, authenticated;

INSERT INTO public.testimonials (client_name, company_name, industry, quote, status, is_template, permission_to_publish, display_order)
VALUES
  ('Aarav Sharma (sample)', 'Sample Construction Group', 'Real Estate & Construction', 'Starter template: replace this with a genuine client-approved review about a construction or project hiring experience.', 'draft', true, false, 1),
  ('Nisha Kapoor (sample)', 'Sample Surfaces & Materials Co.', 'Building Materials & Surfaces', 'Starter template: replace this with a genuine client-approved review about hiring across materials, surfaces, or project sales.', 'draft', true, false, 2),
  ('Rehan Ansari (sample)', 'Sample Industrial Works', 'Pipes & Industrial Manufacturing', 'Starter template: replace this with a genuine client-approved review about an industrial, plant, or manufacturing search.', 'draft', true, false, 3),
  ('Kavita Nair (sample)', 'Sample Bath & Lighting Studio', 'Bath, Sanitary & Lighting', 'Starter template: replace this with a genuine client-approved review about a product, channel, or lighting hire.', 'draft', true, false, 4),
  ('Dev Patel (sample)', 'Sample Hospitality Collective', 'Food, Hospitality & QSR', 'Starter template: replace this with a genuine client-approved review about hospitality, restaurant, or food-sector hiring.', 'draft', true, false, 5),
  ('Sana Khan (sample)', 'Sample Digital Services', 'IT & Professional Services', 'Starter template: replace this with a genuine client-approved review about a technology or professional-services search.', 'draft', true, false, 6),
  ('Mihir Desai (sample)', 'Sample Global Talent Partners', 'International Recruitment', 'Starter template: replace this with a genuine client-approved review about an international or cross-border recruitment assignment.', 'draft', true, false, 7);