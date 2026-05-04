-- =============================================================================
-- DzairFroid – Bug 3 Fix: is_admin() permission + secure search_path
-- Run this entire script in the Supabase SQL Editor (project: qebvufgyqzdklfstzplc)
-- =============================================================================

-- ─── 1. Re-create (or replace) the is_admin() function with a secure
--        search_path and the correct SECURITY DEFINER grants ────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
-- Lock search_path to public only; prevents search-path-hijacking attacks
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM   public.profiles
    WHERE  id   = auth.uid()
    AND    role = 'admin'
  );
$$;

-- ─── 2. Grant EXECUTE to both roles used by Supabase clients ──────────────
--   • anon   – unauthenticated requests
--   • authenticated – logged-in users
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ─── 3. (Optional safety net) make sure the RLS policies that call
--        is_admin() are using the public-schema qualified name.
--        The policies created by the original schema already reference
--        is_admin() without a schema prefix, which is fine because
--        search_path = public is now locked in the function body.
--        No policy changes needed.

-- ─── 4. Verify ────────────────────────────────────────────────────────────
-- You can test with:
--   SELECT public.is_admin();
-- while connected as an authenticated user to confirm it returns
-- true/false without a "permission denied" error.
