-- ============================================================================
-- NONOTERU CHIANG MAI - Seed Data
-- Branches: Klong Mae Kha & Kamphaeng Din
-- ============================================================================

INSERT INTO public.branches (
  id, slug, name_th, name_en, logo_url, address, address_th, address_en, map_url, badge_color, hero_image_url
)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'klong-mae-kha',
    'โนโนเทรุ สาขาคลองแม่ข่า',
    'NONOTERU Klong Mae Kha',
    '/images/logos/klong-mae-kha.svg',
    '99/12 Ragang Rd, Tambon Haiya, Mueang Chiang Mai District, Chiang Mai 50100',
    '99/12 ถนนระแกง (ติดคลองแม่ข่า) ตำบลหายยา อำเภอเมืองเชียงใหม่ เชียงใหม่ 50100',
    '99/12 Ragang Rd (Klong Mae Kha Canal), Haiya, Mueang Chiang Mai 50100',
    'https://maps.google.com/?q=Klong+Mae+Kha+Chiang+Mai',
    '#1E4D3B',
    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1400&q=80'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'kamphaeng-din',
    'โนโนเทรุ สาขากำแพงดิน',
    'NONOTERU Kamphaeng Din',
    '/images/logos/kamphaeng-din.svg',
    '148/5 Kamphaeng Din Rd, Tambon Chang Khlan, Mueang Chiang Mai District, Chiang Mai 50100',
    '148/5 ถนนกำแพงดิน ตำบลช้างคลาน อำเภอเมืองเชียงใหม่ เชียงใหม่ 50100',
    '148/5 Kamphaeng Din Rd, Chang Khlan, Mueang Chiang Mai 50100',
    'https://maps.google.com/?q=Kamphaeng+Din+Road+Chiang+Mai',
    '#6B705C',
    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80'
  )
ON CONFLICT (slug) DO NOTHING;

-- Room Types
INSERT INTO public.room_types (
  id, branch_id, slug, name_th, name_en, category, is_lower_bunk_only,
  base_price, extra_guest_fee, base_guests, max_guests, multi_night_discounts,
  description, description_th, description_en, amenities, images, sort_order
)
VALUES
  -- Klong Mae Kha: Private Room
  (
    'aaaa1111-1111-4111-8111-111111111101',
    '11111111-1111-4111-8111-111111111101',
    'kmk-private-garden',
    'ห้องส่วนตัว มินิมอล วิวสวน',
    'Minimalist Private Room',
    'private',
    FALSE,
    1490.00,
    350.00,
    2,
    3,
    '[{"min_nights": 3, "discount_percent": 10}, {"min_nights": 7, "discount_percent": 15}]'::jsonb,
    'Bright minimalist private room with en-suite bathroom, natural oak tones, and calm courtyard views steps from Klong Mae Kha.',
    'ห้องพักส่วนตัวสไตล์มินิมอลอบอุ่น พร้อมห้องน้ำในตัว แสงธรรมชาติสวย บรรยากาศเงียบสงบ ใกล้คลองแม่ข่าเพียงไม่กี่ก้าว',
    'Bright minimalist private room with en-suite bathroom, natural oak tones, and calm courtyard views steps from Klong Mae Kha.',
    '["En-suite Bathroom", "King / Twin Bed", "High-speed Wi-Fi", "Air Conditioning", "Work Desk", "Keycard Access"]'::jsonb,
    ARRAY[
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'
    ],
    1
  ),
  -- Klong Mae Kha: Dormitory (LOWER BUNK ONLY)
  (
    'aaaa1111-1111-4111-8111-111111111102',
    '11111111-1111-4111-8111-111111111101',
    'kmk-dorm-lower-bunk',
    'ห้องพักรวม (เตียงล่างทั้งหมด ไม่มีเตียงบน)',
    'Botanical Dormitory (Lower Bunk Only)',
    'dormitory',
    TRUE,
    450.00,
    0.00,
    1,
    1,
    '[{"min_nights": 3, "discount_percent": 10}, {"min_nights": 7, "discount_percent": 20}]'::jsonb,
    'Designed for effortless comfort: ALL beds are ground-level lower bunks with privacy curtains, personal reading lights, and lockers. No upper bunks.',
    'ออกแบบเพื่อการพักผ่อนที่สบายที่สุด: เตียงล่างทั้งหมด ไม่มีเตียงบน มีม่านกั้นความเป็นส่วนตัว ไฟอ่านหนังสือ ปลั๊กชาร์จ และตู้ล็อกเกอร์ส่วนตัว',
    'Designed for effortless comfort: ALL beds are ground-level lower bunks with privacy curtains, personal reading lights, and lockers. No upper bunks.',
    '["All Lower Bunks Only", "Privacy Curtain", "Personal Locker", "Reading Lamp & Universal Outlet", "Shared Refreshing Rain Shower", "High-speed Wi-Fi"]'::jsonb,
    ARRAY[
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80'
    ],
    2
  ),
  -- Kamphaeng Din: Dormitory (LOWER BUNK ONLY)
  (
    'bbbb2222-2222-4222-8222-222222222201',
    '22222222-2222-4222-8222-222222222202',
    'kd-dorm-lower-bunk',
    'ห้องพักรวม เอิร์ธโทน (เตียงล่างทั้งหมด ไม่มีเตียงบน)',
    'Earth-Tone Dormitory (Lower Bunk Only)',
    'dormitory',
    TRUE,
    420.00,
    0.00,
    1,
    1,
    '[{"min_nights": 3, "discount_percent": 10}, {"min_nights": 7, "discount_percent": 20}]'::jsonb,
    'Calm olive & earth-tone dormitory where every single bed is a spacious lower bunk—no climbing, no upper bunks.',
    'ห้องพักรวมโทนเขียวมะกอกและเอิร์ธโทนสุดอบอุ่น เตียงล่างทั้งหมด ไม่มีเตียงบน ไม่ต้องปีนบันได หลับสบายพร้อมม่านทึบแสง',
    'Calm olive & earth-tone dormitory where every single bed is a spacious lower bunk—no climbing, no upper bunks.',
    '["All Lower Bunks Only", "Blackout Privacy Curtain", "Under-bed Luggage Drawer", "Reading Lamp", "High-speed Wi-Fi", "Shared Beverage Lounge"]'::jsonb,
    ARRAY[
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'
    ],
    1
  ),
  -- Kamphaeng Din: Family Room
  (
    'bbbb2222-2222-4222-8222-222222222202',
    '22222222-2222-4222-8222-222222222202',
    'kd-family-suite',
    'ห้องครอบครัว คอมฟอร์ต สวีท',
    'Kamphaeng Din Family Room',
    'family',
    FALSE,
    2290.00,
    400.00,
    4,
    5,
    '[{"min_nights": 3, "discount_percent": 10}, {"min_nights": 7, "discount_percent": 15}]'::jsonb,
    'Spacious boutique family room featuring two queen beds, private lounge nook, and warm Chiang Mai heritage accents.',
    'ห้องพักครอบครัวขนาดกว้างขวาง พร้อมเตียงควีนไซส์ 2 เตียง มุมนั่งเล่นส่วนตัว และห้องน้ำแยกสัดส่วน เหมาะสำหรับครอบครัวหรือกลุ่มเพื่อน',
    'Spacious boutique family room featuring two queen beds, private lounge nook, and warm Chiang Mai heritage accents.',
    '["2 Queen Beds", "En-suite Bathroom", "Mini Fridge & Kettle", "Seating Area", "High-speed Wi-Fi", "Smart TV"]'::jsonb,
    ARRAY[
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
    ],
    2
  )
ON CONFLICT (branch_id, slug) DO NOTHING;

-- Units (Rooms and individual Lower Bunk Beds)
INSERT INTO public.units (room_type_id, unit_name, housekeeping_status)
VALUES
  -- Klong Mae Kha Private Rooms
  ('aaaa1111-1111-4111-8111-111111111101', 'KMK-P201', 'clean'),
  ('aaaa1111-1111-4111-8111-111111111101', 'KMK-P202', 'clean'),
  ('aaaa1111-1111-4111-8111-111111111101', 'KMK-P203', 'dirty'),
  -- Klong Mae Kha Dormitory Beds (Lower Bunks Only)
  ('aaaa1111-1111-4111-8111-111111111102', 'KMK-D1-Bed1', 'clean'),
  ('aaaa1111-1111-4111-8111-111111111102', 'KMK-D1-Bed2', 'clean'),
  ('aaaa1111-1111-4111-8111-111111111102', 'KMK-D1-Bed3', 'clean'),
  ('aaaa1111-1111-4111-8111-111111111102', 'KMK-D1-Bed4', 'clean'),
  -- Kamphaeng Din Dormitory Beds (Lower Bunks Only)
  ('bbbb2222-2222-4222-8222-222222222201', 'KD-D1-Bed1', 'clean'),
  ('bbbb2222-2222-4222-8222-222222222201', 'KD-D1-Bed2', 'clean'),
  ('bbbb2222-2222-4222-8222-222222222201', 'KD-D1-Bed3', 'maintenance'),
  ('bbbb2222-2222-4222-8222-222222222201', 'KD-D1-Bed4', 'clean'),
  -- Kamphaeng Din Family Rooms
  ('bbbb2222-2222-4222-8222-222222222202', 'KD-F301', 'clean'),
  ('bbbb2222-2222-4222-8222-222222222202', 'KD-F302', 'clean')
ON CONFLICT (room_type_id, unit_name) DO NOTHING;

-- Sample Seasonal Rates (Yi Peng Festival & Winter High Season)
INSERT INTO public.seasonal_rates (room_type_id, name, start_date, end_date, nightly_rate, priority)
VALUES
  ('aaaa1111-1111-4111-8111-111111111101', 'Chiang Mai Winter High Season', '2026-12-15', '2027-01-15', 1890.00, 1),
  ('aaaa1111-1111-4111-8111-111111111102', 'Chiang Mai Winter High Season', '2026-12-15', '2027-01-15', 550.00, 1),
  ('bbbb2222-2222-4222-8222-222222222201', 'Chiang Mai Winter High Season', '2026-12-15', '2027-01-15', 520.00, 1),
  ('bbbb2222-2222-4222-8222-222222222202', 'Chiang Mai Winter High Season', '2026-12-15', '2027-01-15', 2790.00, 1);
