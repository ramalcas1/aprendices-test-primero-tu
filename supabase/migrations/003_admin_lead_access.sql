CREATE TABLE public.lead_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_admins ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.lead_admins TO authenticated;
CREATE POLICY "Admins can read own access"
  ON public.lead_admins FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Admins can register own access"
  ON public.lead_admins FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Admins can remove own access"
  ON public.lead_admins FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

GRANT SELECT ON public.leads TO authenticated;
CREATE POLICY "Authorized lead admins can read leads"
  ON public.leads FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lead_admins
      WHERE lead_admins.user_id = (SELECT auth.uid())
    )
  );
