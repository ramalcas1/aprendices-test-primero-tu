CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
  whatsapp text NOT NULL DEFAULT '' CHECK (char_length(whatsapp) <= 40),
  estacion text NOT NULL CHECK (char_length(estacion) BETWEEN 1 AND 160),
  test_result text NOT NULL CHECK (char_length(test_result) <= 5000),
  consent boolean NOT NULL DEFAULT false CHECK (consent = true)
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.leads FROM anon, authenticated;

CREATE TABLE public.lead_submission_limits (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_ip text NOT NULL CHECK (char_length(client_ip) BETWEEN 1 AND 128),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_submission_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lead_submission_limits FROM anon, authenticated;

CREATE INDEX lead_submission_limits_ip_created_at_idx
  ON public.lead_submission_limits (client_ip, created_at);

CREATE INDEX leads_created_at_idx ON public.leads (created_at DESC);
