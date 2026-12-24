CREATE OR REPLACE FUNCTION public.prevent_publishing_testimonial_templates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'published'
     AND (NEW.is_template OR NOT NEW.permission_to_publish OR NEW.quote LIKE 'Starter template:%') THEN
    RAISE EXCEPTION 'Replace the sample wording and record client permission before publishing.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER testimonials_block_template_publishing ON public.testimonials;

CREATE TRIGGER testimonials_block_template_publishing
  BEFORE INSERT OR UPDATE OF status, is_template, permission_to_publish, quote ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_publishing_testimonial_templates();