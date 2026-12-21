CREATE OR REPLACE FUNCTION public.prevent_publishing_testimonial_templates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'published' AND (NEW.is_template OR NOT NEW.permission_to_publish) THEN
    RAISE EXCEPTION 'A testimonial needs genuine approved wording and permission before publishing.';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_publishing_testimonial_templates() FROM PUBLIC, anon, authenticated;