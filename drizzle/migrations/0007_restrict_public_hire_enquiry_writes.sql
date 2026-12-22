DROP POLICY "Visitors can submit hire enquiries" ON public.hire_enquiries;
REVOKE INSERT ON public.hire_enquiries FROM anon;