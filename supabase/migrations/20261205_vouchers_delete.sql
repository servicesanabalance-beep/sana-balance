-- Allow admins to permanently delete vouchers from the admin panel.
DROP POLICY IF EXISTS "Admins delete vouchers" ON public.vouchers;
CREATE POLICY "Admins delete vouchers" ON public.vouchers
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin));
