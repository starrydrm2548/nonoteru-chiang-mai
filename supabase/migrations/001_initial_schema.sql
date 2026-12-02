-- ============================================================================
-- NONOTERU CHIANG MAI - Initial Supabase Schema & RLS Policies
-- Supports Multi-Branch (Klong Mae Kha & Kamphaeng Din), Seasonal Pricing,
-- Multi-night Discounts, Unit-level/Bed-level Inventory, Housekeeping Status,
-- Stripe Checkout (Full/Deposit), Manual PMS Bookings, iCal OTA Sync, & RBAC
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- Branches Table
CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_th TEXT NOT NULL,
  name_en TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  address TEXT NOT NULL,
  address_th TEXT NOT NULL,
  address_en TEXT NOT NULL,
  map_url TEXT NOT NULL,
  badge_color TEXT NOT NULL DEFAULT '#1E4D3B',
  hero_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Room Types Table
CREATE TABLE IF NOT EXISTS public.room_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name_th TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('private', 'dormitory', 'family')),
  is_lower_bunk_only BOOLEAN NOT NULL DEFAULT FALSE,
  base_price NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
  extra_guest_fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (extra_guest_fee >= 0),
  base_guests INTEGER NOT NULL DEFAULT 1 CHECK (base_guests >= 1),
  max_guests INTEGER NOT NULL DEFAULT 2 CHECK (max_guests >= 1),
  multi_night_discounts JSONB NOT NULL DEFAULT '[{"min_nights": 3, "discount_percent": 10}, {"min_nights": 7, "discount_percent": 15}]'::jsonb,
  description TEXT NOT NULL,
  description_th TEXT NOT NULL,
  description_en TEXT NOT NULL,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  images TEXT[] NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (branch_id, slug)
);

-- Seasonal Rates Table (Special pricing for peak dates / Yi Peng / Songkran)
CREATE TABLE IF NOT EXISTS public.seasonal_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_type_id UUID NOT NULL REFERENCES public.room_types(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  nightly_rate NUMERIC(10, 2) NOT NULL CHECK (nightly_rate >= 0),
  priority INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date >= start_date)
);

-- Units Table (Supports both individual Private/Family rooms AND individual Dormitory lower beds)
CREATE TABLE IF NOT EXISTS public.units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_type_id UUID NOT NULL REFERENCES public.room_types(id) ON DELETE CASCADE,
  unit_name TEXT NOT NULL,
  housekeeping_status TEXT NOT NULL DEFAULT 'clean' CHECK (housekeeping_status IN ('clean', 'dirty', 'maintenance')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  ical_import_url_booking TEXT,
  ical_import_url_agoda TEXT,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (room_type_id, unit_name)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT NOT NULL UNIQUE DEFAULT ('NNT-' || UPPER(SUBSTRING(gen_random_uuid()::TEXT FROM 1 FOR 8))),
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE RESTRICT,
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  guest_phone TEXT NOT NULL,
  guests_count INTEGER NOT NULL DEFAULT 1 CHECK (guests_count >= 1),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  nightly_subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  extra_guest_total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  deposit_percent INTEGER NOT NULL DEFAULT 100 CHECK (deposit_percent BETWEEN 1 AND 100),
  deposit_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  amount_paid NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'stripe' CHECK (payment_method IN ('stripe', 'cash', 'bank_transfer', 'credit_card_pos')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'deposit_paid', 'paid', 'refunded', 'cancelled')),
  booking_status TEXT NOT NULL DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'checked_in', 'checked_out', 'cancelled')),
  stripe_session_id TEXT UNIQUE,
  source TEXT NOT NULL DEFAULT 'direct_web' CHECK (source IN ('direct_web', 'walk_in', 'line', 'whatsapp', 'booking_com', 'agoda')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (check_out > check_in)
);

-- Blocked Dates Table (Unified inventory lock for direct bookings, OTA iCal, and manual blocks)
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('direct_web', 'walk_in', 'line', 'whatsapp', 'booking_com', 'agoda', 'manual_block')),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  external_uid TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date),
  -- Prevent overlapping date ranges on the same unit (half-open interval [start_date, end_date))
  EXCLUDE USING gist (
    unit_id WITH =,
    daterange(start_date, end_date, '[)') WITH &&
  )
);

-- User Roles Table (RBAC for Admin PMS Lite)
CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'front_desk', 'admin')),
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_room_types_branch_id ON public.room_types(branch_id);
CREATE INDEX IF NOT EXISTS idx_seasonal_rates_room_dates ON public.seasonal_rates(room_type_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_units_room_type_id ON public.units(room_type_id);
CREATE INDEX IF NOT EXISTS idx_bookings_branch_dates ON public.bookings(branch_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_bookings_unit_id ON public.bookings(unit_id);
CREATE INDEX IF NOT EXISTS idx_bookings_stripe_session ON public.bookings(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_blocked_dates_unit_dates ON public.blocked_dates(unit_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_blocked_dates_external_uid ON public.blocked_dates(unit_id, external_uid);

-- ============================================================================
-- 3. TRIGGERS & HELPER FUNCTIONS
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_branches_updated_at ON public.branches;
CREATE TRIGGER trg_branches_updated_at
  BEFORE UPDATE ON public.branches FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_room_types_updated_at ON public.room_types;
CREATE TRIGGER trg_room_types_updated_at
  BEFORE UPDATE ON public.room_types FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_units_updated_at ON public.units;
CREATE TRIGGER trg_units_updated_at
  BEFORE UPDATE ON public.units FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_user_roles_updated_at ON public.user_roles;
CREATE TRIGGER trg_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- RBAC Helper Functions (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.get_user_role() IN ('owner', 'admin'), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.get_user_role() IN ('owner', 'admin', 'front_desk'), FALSE);
$$;

-- Guardrail trigger: front_desk can only update housekeeping_status on units (cannot change iCal URLs or active status)
CREATE OR REPLACE FUNCTION public.guard_front_desk_unit_update()
RETURNS TRIGGER AS $$
BEGIN
  IF public.get_user_role() = 'front_desk' THEN
    IF NEW.room_type_id IS DISTINCT FROM OLD.room_type_id
       OR NEW.unit_name IS DISTINCT FROM OLD.unit_name
       OR NEW.is_active IS DISTINCT FROM OLD.is_active
       OR NEW.ical_import_url_booking IS DISTINCT FROM OLD.ical_import_url_booking
       OR NEW.ical_import_url_agoda IS DISTINCT FROM OLD.ical_import_url_agoda THEN
      RAISE EXCEPTION 'Front desk staff may only update housekeeping_status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_guard_front_desk_unit_update ON public.units;
CREATE TRIGGER trg_guard_front_desk_unit_update
  BEFORE UPDATE ON public.units FOR EACH ROW EXECUTE FUNCTION public.guard_front_desk_unit_update();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasonal_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- branches policies
CREATE POLICY "Public can read branches"
  ON public.branches FOR SELECT
  USING (TRUE);

CREATE POLICY "Owner and admin can manage branches"
  ON public.branches FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

-- room_types policies
CREATE POLICY "Public can read room types"
  ON public.room_types FOR SELECT
  USING (TRUE);

CREATE POLICY "Owner and admin can manage room types"
  ON public.room_types FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

-- seasonal_rates policies
CREATE POLICY "Public can read seasonal rates"
  ON public.seasonal_rates FOR SELECT
  USING (TRUE);

CREATE POLICY "Owner and admin can manage seasonal rates"
  ON public.seasonal_rates FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

-- units policies
CREATE POLICY "Public can read active units"
  ON public.units FOR SELECT
  USING (is_active = TRUE OR public.is_staff());

CREATE POLICY "Owner and admin can manage units"
  ON public.units FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

CREATE POLICY "Front desk can update unit housekeeping status"
  ON public.units FOR UPDATE
  USING (public.get_user_role() = 'front_desk')
  WITH CHECK (public.get_user_role() = 'front_desk');

-- blocked_dates policies (public needs date ranges for calendar availability)
CREATE POLICY "Public can read blocked dates"
  ON public.blocked_dates FOR SELECT
  USING (TRUE);

CREATE POLICY "Owner and admin can manage blocked dates"
  ON public.blocked_dates FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

CREATE POLICY "Front desk can insert blocked dates for manual bookings"
  ON public.blocked_dates FOR INSERT
  WITH CHECK (public.get_user_role() = 'front_desk' AND source IN ('walk_in', 'line', 'whatsapp'));

-- bookings policies
-- Note: Direct web bookings are created via Next.js server routes using SUPABASE_SERVICE_ROLE_KEY.
CREATE POLICY "Staff can view bookings"
  ON public.bookings FOR SELECT
  USING (public.is_staff());

CREATE POLICY "Owner and admin can manage all bookings"
  ON public.bookings FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

CREATE POLICY "Front desk can create manual bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (
    public.get_user_role() = 'front_desk'
    AND source IN ('walk_in', 'line', 'whatsapp')
  );

CREATE POLICY "Front desk can update booking status and check-in/out"
  ON public.bookings FOR UPDATE
  USING (public.get_user_role() = 'front_desk')
  WITH CHECK (public.get_user_role() = 'front_desk');

-- user_roles policies
CREATE POLICY "Users can view their own role"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin_or_owner());

CREATE POLICY "Owner and admin can manage user roles"
  ON public.user_roles FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());
