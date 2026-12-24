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

DROP TRIGGER testimonials_block_template_publishing ON public.testimonials;

CREATE TRIGGER testimonials_block_template_publishing
  BEFORE INSERT OR UPDATE OF status, is_template, permission_to_publish ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_publishing_testimonial_templates();