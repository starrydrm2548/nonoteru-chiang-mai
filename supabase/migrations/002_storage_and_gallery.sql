-- ============================================================================
-- NONOTERU CHIANG MAI - Migration 002: Storage Bucket, Gallery & iCal Logs
-- ============================================================================

-- 1. Gallery Items Table (Linked to branches and Supabase Storage)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  branch_slug TEXT NOT NULL,
  building_label_th TEXT NOT NULL,
  building_label_en TEXT NOT NULL,
  room_label_th TEXT NOT NULL,
  room_label_en TEXT NOT NULL,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  category TEXT NOT NULL DEFAULT 'room' CHECK (category IN ('exterior', 'room', 'lounge')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_items_branch_slug ON public.gallery_items(branch_slug);

ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read gallery items"
  ON public.gallery_items FOR SELECT
  USING (TRUE);

CREATE POLICY "Owner and admin can manage gallery items"
  ON public.gallery_items FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

-- 2. iCal Sync Logs Table (For Admin PMS monitoring)
CREATE TABLE IF NOT EXISTS public.ical_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('booking_com', 'agoda')),
  status TEXT NOT NULL CHECK (status IN ('success', 'error')),
  events_synced INTEGER NOT NULL DEFAULT 0,
  message TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ical_sync_logs_unit ON public.ical_sync_logs(unit_id, synced_at DESC);

ALTER TABLE public.ical_sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read ical sync logs"
  ON public.ical_sync_logs FOR SELECT
  USING (public.is_staff());

CREATE POLICY "Owner and admin can manage ical sync logs"
  ON public.ical_sync_logs FOR ALL
  USING (public.is_admin_or_owner())
  WITH CHECK (public.is_admin_or_owner());

-- 3. Supabase Storage Bucket: hotel-media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'hotel-media',
  'hotel-media',
  TRUE,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for hotel-media
DROP POLICY IF EXISTS "Public read access for hotel-media" ON storage.objects;
CREATE POLICY "Public read access for hotel-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'hotel-media');

DROP POLICY IF EXISTS "Owner and admin can upload hotel-media" ON storage.objects;
CREATE POLICY "Owner and admin can upload hotel-media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'hotel-media'
    AND public.is_admin_or_owner()
  );

DROP POLICY IF EXISTS "Owner and admin can update hotel-media" ON storage.objects;
CREATE POLICY "Owner and admin can update hotel-media"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'hotel-media'
    AND public.is_admin_or_owner()
  );

DROP POLICY IF EXISTS "Owner and admin can delete hotel-media" ON storage.objects;
CREATE POLICY "Owner and admin can delete hotel-media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'hotel-media'
    AND public.is_admin_or_owner()
  );
