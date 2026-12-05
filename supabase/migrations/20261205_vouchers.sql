-- Gift vouchers (Gutscheine): one row per paid voucher, with a unique code.
-- Rows are created by the server (service role) after a successful Stripe payment.
-- Run this in Supabase SQL Editor (safe to run more than once).

-- Short, readable code without confusing characters (no 0/O, 1/I): e.g. SB-7K3M-9QX2
CREATE OR REPLACE FUNCTION public.generate_voucher_code()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  part1 text := '';
  part2 text := '';
  i int;
BEGIN
  FOR i IN 1..4 LOOP
    part1 := part1 || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    part2 := part2 || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
  END LOOP;
  RETURN 'SB-' || part1 || '-' || part2;
END;
$$;

CREATE TABLE IF NOT EXISTS public.vouchers (
  id                bigserial PRIMARY KEY,
  code              text NOT NULL UNIQUE DEFAULT public.generate_voucher_code(),
  service_id        integer,
  service_name      text NOT NULL,
  amount_chf        numeric(10,2) NOT NULL,
  buyer_name        text NOT NULL,
  buyer_email       text NOT NULL,
  buyer_phone       text,
  recipient_name    text,                       -- "für wen" (optional)
  status            text NOT NULL DEFAULT 'active',
  stripe_session_id text UNIQUE,                -- guards against duplicates on webhook retries
  created_at        timestamptz NOT NULL DEFAULT now(),
  redeemed_at       timestamptz,
  expires_at        timestamptz,                -- optional, empty = no expiry
  notes             text,
  CONSTRAINT vouchers_status_chk CHECK (status IN ('active', 'redeemed', 'cancelled', 'refunded'))
);

CREATE INDEX IF NOT EXISTS vouchers_created_idx ON public.vouchers (created_at DESC);

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

-- Only admins (profiles.is_admin) can read and manage vouchers from the admin panel.
-- Visitors of the website have no access at all; the server creates rows with the service role.
DROP POLICY IF EXISTS "Admins read vouchers" ON public.vouchers;
CREATE POLICY "Admins read vouchers" ON public.vouchers
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin));

DROP POLICY IF EXISTS "Admins update vouchers" ON public.vouchers;
CREATE POLICY "Admins update vouchers" ON public.vouchers
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin));
