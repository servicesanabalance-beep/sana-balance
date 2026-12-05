-- Online payment: payment tracking + temporary slot holds.
-- Run this in Supabase SQL Editor (safe to run more than once).

-- 1. Payment columns on appointments (existing rows become 'onsite' / 'unpaid')
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS payment_method   text NOT NULL DEFAULT 'onsite',
  ADD COLUMN IF NOT EXISTS payment_status   text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS stripe_session_id text,
  ADD COLUMN IF NOT EXISTS hold_expires_at  timestamptz,
  ADD COLUMN IF NOT EXISTS paid_at          timestamptz;

ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_payment_method_chk;
ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_payment_method_chk CHECK (payment_method IN ('onsite', 'online'));

ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_payment_status_chk;
ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_payment_status_chk CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'refunded'));

CREATE INDEX IF NOT EXISTS appointments_stripe_session_idx ON public.appointments (stripe_session_id);

-- 2. Anonymous visitors may only create plain "pay on site" bookings.
--    Online bookings are created by the server (service role), so nobody can fake "paid".
DROP POLICY IF EXISTS "Anon can create guest appointments" ON public.appointments;
CREATE POLICY "Anon can create guest appointments"
  ON public.appointments
  FOR INSERT
  TO anon
  WITH CHECK (
    client_id IS NULL
    AND guest_email IS NOT NULL
    AND payment_method = 'onsite'
    AND payment_status = 'unpaid'
    AND stripe_session_id IS NULL
  );

-- 3. Release holds that were never paid (called by the server before every online booking
--    and when Stripe reports an expired checkout session).
CREATE OR REPLACE FUNCTION public.release_expired_holds()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  n integer;
BEGIN
  WITH expired AS (
    DELETE FROM public.appointments
    WHERE payment_method = 'online'
      AND payment_status = 'pending'
      AND hold_expires_at IS NOT NULL
      AND hold_expires_at < now()
    RETURNING availability_id
  )
  UPDATE public.availability
     SET is_booked = false
   WHERE id IN (SELECT availability_id FROM expired);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;

REVOKE ALL ON FUNCTION public.release_expired_holds() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_expired_holds() TO service_role;
