export type Locale = "th" | "en";

export type BranchSlug = "klong-mae-kha" | "kamphaeng-din";

export type RoomCategory = "private" | "dormitory" | "family";

export type HousekeepingStatus = "clean" | "dirty" | "maintenance";

export type UserRole = "owner" | "front_desk" | "admin";

export type BookingSource =
  | "direct_web"
  | "walk_in"
  | "line"
  | "whatsapp"
  | "booking_com"
  | "agoda"
  | "manual_block";

export type PaymentMethod =
  | "stripe"
  | "cash"
  | "bank_transfer"
  | "credit_card_pos";

export type PaymentStatus =
  | "pending"
  | "deposit_paid"
  | "paid"
  | "refunded"
  | "cancelled";

export type BookingStatus =
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export interface MultiNightDiscountRule {
  min_nights: number;
  discount_percent: number;
}

export interface Branch {
  id: string;
  slug: BranchSlug;
  name_th: string;
  name_en: string;
  short_name_th: string;
  short_name_en: string;
  tagline_th: string;
  tagline_en: string;
  description_th: string;
  description_en: string;
  logo_url: string;
  address: string;
  address_th: string;
  address_en: string;
  map_url: string;
  badge_color: string;
  hero_image_url: string;
  building_image_url: string;
  highlights_th: string[];
  highlights_en: string[];
}

export interface RoomType {
  id: string;
  branch_id: string;
  slug: string;
  name_th: string;
  name_en: string;
  category: RoomCategory;
  is_lower_bunk_only: boolean;
  base_price: number;
  extra_guest_fee: number;
  base_guests: number;
  max_guests: number;
  multi_night_discounts: MultiNightDiscountRule[];
  description: string;
  description_th: string;
  description_en: string;
  amenities_th: string[];
  amenities_en: string[];
  images: string[];
  available_units_count?: number;
}

export interface SeasonalRate {
  id: string;
  room_type_id: string;
  name: string;
  start_date: string;
  end_date: string;
  nightly_rate: number;
  priority: number;
}

export interface Unit {
  id: string;
  room_type_id: string;
  unit_name: string;
  housekeeping_status: HousekeepingStatus;
  is_active: boolean;
  ical_import_url_booking: string | null;
  ical_import_url_agoda: string | null;
}

export interface Booking {
  id: string;
  booking_ref: string;
  branch_id: string;
  unit_id: string;
  guest_name: string;
  guest_email: string | null;
  guest_phone: string;
  guests_count: number;
  check_in: string;
  check_out: string;
  nightly_subtotal: number;
  extra_guest_total: number;
  discount_total: number;
  total_price: number;
  deposit_percent: number;
  deposit_amount: number;
  amount_paid: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  booking_status: BookingStatus;
  stripe_session_id: string | null;
  source: BookingSource;
  notes: string | null;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  branch_slug: BranchSlug;
  building_label_th: string;
  building_label_en: string;
  room_label_th: string;
  room_label_en: string;
  image_url: string;
  category: "exterior" | "room" | "lounge";
}
