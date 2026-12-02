-- ============================================================================
-- NONOTERU CHIANG MAI - Migration 003: Explicit Role Grants for PostgREST
-- Ensures anon, authenticated, and service_role can access public tables
-- while Row Level Security (RLS) enforces fine-grained row/role permissions.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Full table/sequence/function privileges for backend service_role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Public read privileges (filtered by RLS policies)
GRANT SELECT ON
  public.branches,
  public.room_types,
  public.seasonal_rates,
  public.units,
  public.blocked_dates,
  public.gallery_items
TO anon;

-- Authenticated staff privileges (strictly enforced by RLS + triggers)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.branches,
  public.room_types,
  public.seasonal_rates,
  public.units,
  public.bookings,
  public.blocked_dates,
  public.user_roles,
  public.gallery_items,
  public.ical_sync_logs
TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_or_owner() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;
