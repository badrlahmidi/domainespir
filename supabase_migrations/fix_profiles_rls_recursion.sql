-- =====================================================
-- Fix: infinite recursion in RLS policy for "profiles"
-- =====================================================
-- Cause: policies referenced the same table (profiles)
-- in USING/WITH CHECK, causing recursion on SELECT.
-- Fix: use a SECURITY DEFINER function to check admin role
-- so the policy does not query profiles itself.
-- =====================================================

-- 1. Function that returns true if current user is Admin (bypasses RLS)
CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role::TEXT = 'Admin'
  );
$$;

-- Grant execute to authenticated and anon (for RLS evaluation)
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO anon;

-- 2. Drop ALL existing policies on profiles (including from dashboard)
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON profiles', pol.policyname);
    RAISE NOTICE 'Dropped policy: %', pol.policyname;
  END LOOP;
END $$;

-- 3. SELECT: all authenticated users can read all profiles (no self-reference)
CREATE POLICY "profiles_select_policy"
  ON profiles FOR SELECT TO authenticated
  USING (true);

-- 4. UPDATE: own row only, or admin (via function, no recursion)
CREATE POLICY "profiles_update_policy"
  ON profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.current_user_is_admin())
  WITH CHECK (id = auth.uid() OR public.current_user_is_admin());

-- 5. INSERT: only via service role or auth trigger in real setups;
--    allow authenticated if you create profile on signup
CREATE POLICY "profiles_insert_policy"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (true);

COMMENT ON FUNCTION public.current_user_is_admin() IS 'Used by RLS policies to avoid infinite recursion when checking Admin role.';
