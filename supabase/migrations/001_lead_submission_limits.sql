CREATE TABLE public.lead_submission_limits (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_ip text NOT NULL CHECK (char_length(client_ip) BETWEEN 1 AND 128),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_submission_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lead_submission_limits FROM anon, authenticated;

CREATE INDEX lead_submission_limits_ip_created_at_idx
  ON public.lead_submission_limits (client_ip, created_at);
