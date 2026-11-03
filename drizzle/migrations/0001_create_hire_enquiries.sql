CREATE TABLE public.hire_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null,
  phone text not null,
  email text not null,
  open_positions integer not null,
  hiring_levels text[] not null default '{}',
  message text,
  ip text,
  city text,
  region text,
  country text,
  user_agent text,
  created_at timestamptz not null default now()
);

GRANT INSERT ON public.hire_enquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hire_enquiries TO authenticated;
GRANT ALL ON public.hire_enquiries TO service_role;

ALTER TABLE public.hire_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can submit hire enquiries"
  ON public.hire_enquiries FOR INSERT TO anon
  WITH CHECK (true);

CREATE POLICY "Admins can view hire enquiries"
  ON public.hire_enquiries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage hire enquiries"
  ON public.hire_enquiries FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

COMMENT ON TABLE public.hire_enquiries IS 'Enquiries from clients who click Hire talent: contact details, number of open positions and hiring levels.';