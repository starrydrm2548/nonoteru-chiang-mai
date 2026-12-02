import { Branch, GalleryItem, RoomType, SeasonalRate } from "@/types/database";

export const CENTRAL_CONTACT = {
  phone: "+66 53 271 889",
  phoneHref: "tel:+6653271889",
  email: "stay@nonoteruchiangmai.com",
  lineId: "@nonoteruchiangmai",
  lineBaseUrl: "https://line.me/R/oaMessage/@nonoteruchiangmai/?",
  whatsappNumber: "6653271889",
  wechatId: "NONOTERU_CNX",
};

export function getSmartChatUrls(branchNameTh: string, branchNameEn: string, locale: "th" | "en") {
  const message =
    locale === "th"
      ? `สนใจสอบถามห้องพัก NONOTERU ${branchNameTh}`
      : `Hello, I'm interested in rooms at NONOTERU ${branchNameEn}`;

  const encoded = encodeURIComponent(message);
  return {
    message,
    lineUrl: `${CENTRAL_CONTACT.lineBaseUrl}${encoded}`,
    whatsappUrl: `https://wa.me/${CENTRAL_CONTACT.whatsappNumber}?text=${encoded}`,
  };
}

export const MOCK_BRANCHES: Branch[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "klong-mae-kha",
    name_th: "สาขาคลองแม่ข่า",
    name_en: "Klong Mae Kha Branch",
    short_name_th: "คลองแม่ข่า",
    short_name_en: "Klong Mae Kha",
    tagline_th: "สงบ อบอุ่น ริมคลองแม่ข่าสไตล์ญี่ปุ่น-ล้านนา",
    tagline_en: "Serene Canal-side Minimalism near Klong Mae Kha",
    description_th:
      "ทำเลยอดนิยมเดินเพียง 1 นาทีถึงถนนคนเดินคลองแม่ข่า มีให้เลือกทั้งห้องส่วนตัวสำหรับคู่รัก/นักเดินทางเดี่ยว และห้องพักรวมที่ออกแบบให้เป็นเตียงล่างทั้งหมด ไม่มีเตียงบน",
    description_en:
      "Steps away from Chiang Mai's iconic Klong Mae Kha canal walkway. Offering tranquil Minimalist Private Rooms and our signature All-Lower-Bunk Dormitory.",
    logo_url: "/images/logos/klong-mae-kha.svg",
    address: "99/12 Ragang Rd, Haiya, Mueang Chiang Mai 50100",
    address_th: "99/12 ถนนระแกง (ติดคลองแม่ข่า) ต.หายยา อ.เมือง จ.เชียงใหม่ 50100",
    address_en: "99/12 Ragang Rd (Klong Mae Kha), Haiya, Mueang Chiang Mai 50100",
    map_url: "https://maps.google.com/?q=Klong+Mae+Kha+Chiang+Mai",
    badge_color: "#1E4D3B",
    hero_image_url:
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1400&q=80",
    building_image_url:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    highlights_th: [
      "เดิน 1 นาทีถึงแลนด์มาร์กคลองแม่ข่า",
      "ห้องส่วนตัว (Private Room) & ห้องพักรวมเตียงล่างทั้งหมด",
      "มุมเครื่องดื่มและพื้นที่ส่วนกลางเปิด 24 ชม.",
    ],
    highlights_en: [
      "1-minute walk to Klong Mae Kha Canal Market",
      "Private Rooms & All-Lower-Bunk Dormitory",
      "24/7 Common Lounge & Beverage Corner",
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    slug: "kamphaeng-din",
    name_th: "สาขากำแพงดิน",
    name_en: "Kamphaeng Din Branch",
    short_name_th: "กำแพงดิน",
    short_name_en: "Kamphaeng Din",
    tagline_th: "เอิร์ธโทนอบอุ่น ใกล้ไนท์บาซาร์และกำแพงเมืองเก่า",
    tagline_en: "Warm Earth-Tone Retreat near Heritage Wall & Night Bazaar",
    description_th:
      "ตั้งอยู่บนถนนกำแพงดิน เดินทางสะดวกสู่ไนท์บาซาร์และคูเมืองเชียงใหม่ โดดเด่นด้วยห้องครอบครัวขนาดใหญ่ และห้องพักรวมเอิร์ธโทนแบบเตียงล่างทั้งหมด ไม่มีเตียงบน",
    description_en:
      "Located on historic Kamphaeng Din Road near Chiang Mai Night Bazaar. Featuring spacious Family Suites and our calm Earth-Tone All-Lower-Bunk Dormitory.",
    logo_url: "/images/logos/kamphaeng-din.svg",
    address: "148/5 Kamphaeng Din Rd, Chang Khlan, Mueang Chiang Mai 50100",
    address_th: "148/5 ถนนกำแพงดิน ต.ช้างคลาน อ.เมือง จ.เชียงใหม่ 50100",
    address_en: "148/5 Kamphaeng Din Rd, Chang Khlan, Mueang Chiang Mai 50100",
    map_url: "https://maps.google.com/?q=Kamphaeng+Din+Road+Chiang+Mai",
    badge_color: "#6B705C",
    hero_image_url:
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80",
    building_image_url:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    highlights_th: [
      "ใกล้ไนท์บาซาร์และประตูท่าแพเพียง 5 นาที",
      "ห้องครอบครัว (Family Room) & ห้องพักรวมเตียงล่างทั้งหมด",
      "พื้นที่ส่วนกลางบรรยากาศสวนเอิร์ธโทนเงียบสงบ",
    ],
    highlights_en: [
      "5 minutes to Chiang Mai Night Bazaar & Tha Phae Gate",
      "Spacious Family Rooms & All-Lower-Bunk Dormitory",
      "Quiet Earth-Tone Garden & Beverage Lounge",
    ],
  },
];

export const MOCK_ROOM_TYPES: RoomType[] = [
  {
    id: "aaaa1111-1111-4111-8111-111111111101",
    branch_id: "11111111-1111-4111-8111-111111111101",
    slug: "kmk-private-garden",
    name_th: "ห้องส่วนตัว มินิมอล วิวสวน",
    name_en: "Minimalist Private Room",
    category: "private",
    is_lower_bunk_only: false,
    base_price: 1490,
    extra_guest_fee: 350,
    base_guests: 2,
    max_guests: 3,
    multi_night_discounts: [
      { min_nights: 3, discount_percent: 10 },
      { min_nights: 7, discount_percent: 15 },
    ],
    description:
      "Bright minimalist private room with en-suite bathroom, natural oak tones, and calm courtyard views steps from Klong Mae Kha.",
    description_th:
      "ห้องพักส่วนตัวสไตล์มินิมอลอบอุ่น พร้อมห้องน้ำในตัว แสงธรรมชาติสวย บรรยากาศเงียบสงบ ใกล้คลองแม่ข่าเพียงไม่กี่ก้าว",
    description_en:
      "Bright minimalist private room with en-suite bathroom, natural oak tones, and calm courtyard views steps from Klong Mae Kha.",
    amenities_th: [
      "ห้องน้ำส่วนตัว (Rain Shower)",
      "เตียงคิงไซส์ / เตียงแฝด",
      "Wi-Fi ความเร็วสูง",
      "เครื่องปรับอากาศ",
      "โต๊ะทำงานมินิมอล",
      "ระบบคีย์การ์ดปลอดภัย",
    ],
    amenities_en: [
      "En-suite Rain Shower",
      "King / Twin Bed",
      "High-speed Wi-Fi",
      "Air Conditioning",
      "Minimalist Work Desk",
      "Keycard Security",
    ],
    images: [
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    ],
    available_units_count: 3,
  },
  {
    id: "aaaa1111-1111-4111-8111-111111111102",
    branch_id: "11111111-1111-4111-8111-111111111101",
    slug: "kmk-dorm-lower-bunk",
    name_th: "ห้องพักรวม (เตียงล่างทั้งหมด ไม่มีเตียงบน)",
    name_en: "Botanical Dormitory (Lower Bunk Only)",
    category: "dormitory",
    is_lower_bunk_only: true,
    base_price: 450,
    extra_guest_fee: 0,
    base_guests: 1,
    max_guests: 1,
    multi_night_discounts: [
      { min_nights: 3, discount_percent: 10 },
      { min_nights: 7, discount_percent: 20 },
    ],
    description:
      "Designed for effortless comfort: ALL beds are ground-level lower bunks with privacy curtains, personal reading lights, and lockers. No upper bunks.",
    description_th:
      "ออกแบบเพื่อการพักผ่อนที่สบายที่สุด: เตียงล่างทั้งหมด ไม่มีเตียงบน มีม่านกั้นความเป็นส่วนตัว ไฟอ่านหนังสือ ปลั๊กชาร์จ และตู้ล็อกเกอร์ส่วนตัว",
    description_en:
      "Designed for effortless comfort: ALL beds are ground-level lower bunks with privacy curtains, personal reading lights, and lockers. No upper bunks.",
    amenities_th: [
      "เตียงล่างทั้งหมด ไม่มีเตียงบน",
      "ม่านกั้นความเป็นส่วนตัว",
      "ตู้ล็อกเกอร์ส่วนตัว",
      "ไฟอ่านหนังสือ & ปลั๊ก Universal",
      "ห้องอาบน้ำรวมแยกชาย-หญิงสะอาดพิเศษ",
      "Wi-Fi ความเร็วสูง",
    ],
    amenities_en: [
      "All Lower Bunks Only (No Upper Bunks)",
      "Privacy Blackout Curtain",
      "Personal Locker",
      "Reading Lamp & Universal Outlet",
      "Separate Clean Rain Showers",
      "High-speed Wi-Fi",
    ],
    images: [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
    ],
    available_units_count: 4,
  },
  {
    id: "bbbb2222-2222-4222-8222-222222222201",
    branch_id: "22222222-2222-4222-8222-222222222202",
    slug: "kd-dorm-lower-bunk",
    name_th: "ห้องพักรวม เอิร์ธโทน (เตียงล่างทั้งหมด ไม่มีเตียงบน)",
    name_en: "Earth-Tone Dormitory (Lower Bunk Only)",
    category: "dormitory",
    is_lower_bunk_only: true,
    base_price: 420,
    extra_guest_fee: 0,
    base_guests: 1,
    max_guests: 1,
    multi_night_discounts: [
      { min_nights: 3, discount_percent: 10 },
      { min_nights: 7, discount_percent: 20 },
    ],
    description:
      "Calm olive & earth-tone dormitory where every single bed is a spacious lower bunk—no climbing, no upper bunks.",
    description_th:
      "ห้องพักรวมโทนเขียวมะกอกและเอิร์ธโทนสุดอบอุ่น เตียงล่างทั้งหมด ไม่มีเตียงบน ไม่ต้องปีนบันได หลับสบายพร้อมม่านทึบแสง",
    description_en:
      "Calm olive & earth-tone dormitory where every single bed is a spacious lower bunk—no climbing, no upper bunks.",
    amenities_th: [
      "เตียงล่างทั้งหมด ไม่มีเตียงบน",
      "ม่านทึบแสงส่วนตัว",
      "ลิ้นชักเก็บสัมภาระใต้เตียง",
      "ไฟอ่านหนังสือส่วนตัว",
      "มุมเครื่องดื่ม & พื้นที่ส่วนกลาง 24 ชม.",
      "Wi-Fi ความเร็วสูง",
    ],
    amenities_en: [
      "All Lower Bunks Only (No Upper Bunks)",
      "Blackout Privacy Curtain",
      "Under-bed Luggage Drawer",
      "Personal Reading Lamp",
      "24/7 Common Beverage Lounge",
      "High-speed Wi-Fi",
    ],
    images: [
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    ],
    available_units_count: 4,
  },
  {
    id: "bbbb2222-2222-4222-8222-222222222202",
    branch_id: "22222222-2222-4222-8222-222222222202",
    slug: "kd-family-suite",
    name_th: "ห้องครอบครัว คอมฟอร์ต สวีท",
    name_en: "Kamphaeng Din Family Room",
    category: "family",
    is_lower_bunk_only: false,
    base_price: 2290,
    extra_guest_fee: 400,
    base_guests: 4,
    max_guests: 5,
    multi_night_discounts: [
      { min_nights: 3, discount_percent: 10 },
      { min_nights: 7, discount_percent: 15 },
    ],
    description:
      "Spacious boutique family room featuring two queen beds, private lounge nook, and warm Chiang Mai heritage accents.",
    description_th:
      "ห้องพักครอบครัวขนาดกว้างขวาง พร้อมเตียงควีนไซส์ 2 เตียง มุมนั่งเล่นส่วนตัว และห้องน้ำแยกสัดส่วน เหมาะสำหรับครอบครัวหรือกลุ่มเพื่อน",
    description_en:
      "Spacious boutique family room featuring two queen beds, private lounge nook, and warm Chiang Mai heritage accents.",
    amenities_th: [
      "เตียงควีนไซส์ 2 เตียง",
      "ห้องน้ำส่วนตัวแยกโซนเปียก-แห้ง",
      "ตู้เย็นมินิ & กาน้ำร้อน",
      "มุมนั่งเล่นครอบครัว",
      "สมาร์ททีวี & Wi-Fi",
      "รองรับเสริมเตียงได้สูงสุด 5 ท่าน",
    ],
    amenities_en: [
      "2 Queen Beds",
      "En-suite Spacious Bathroom",
      "Mini Fridge & Electric Kettle",
      "Family Seating Nook",
      "Smart TV & High-speed Wi-Fi",
      "Accommodates up to 5 guests",
    ],
    images: [
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    ],
    available_units_count: 2,
  },
];

export const MOCK_SEASONAL_RATES: SeasonalRate[] = [
  {
    id: "sr-1",
    room_type_id: "aaaa1111-1111-4111-8111-111111111101",
    name: "Chiang Mai Winter High Season",
    start_date: "2026-12-15",
    end_date: "2027-01-15",
    nightly_rate: 1890,
    priority: 1,
  },
  {
    id: "sr-2",
    room_type_id: "aaaa1111-1111-4111-8111-111111111102",
    name: "Chiang Mai Winter High Season",
    start_date: "2026-12-15",
    end_date: "2027-01-15",
    nightly_rate: 550,
    priority: 1,
  },
  {
    id: "sr-3",
    room_type_id: "bbbb2222-2222-4222-8222-222222222201",
    name: "Chiang Mai Winter High Season",
    start_date: "2026-12-15",
    end_date: "2027-01-15",
    nightly_rate: 520,
    priority: 1,
  },
  {
    id: "sr-4",
    room_type_id: "bbbb2222-2222-4222-8222-222222222202",
    name: "Chiang Mai Winter High Season",
    start_date: "2026-12-15",
    end_date: "2027-01-15",
    nightly_rate: 2790,
    priority: 1,
  },
];

export const MOCK_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-1",
    branch_slug: "klong-mae-kha",
    building_label_th: "ตึกสาขาคลองแม่ข่า · โซนด้านหน้า",
    building_label_en: "Klong Mae Kha Building · Exterior",
    room_label_th: "ทางเข้าสไตล์มินิมอลริมคลอง",
    room_label_en: "Minimalist Canal Entrance",
    image_url:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
    category: "exterior",
  },
  {
    id: "gal-2",
    branch_slug: "klong-mae-kha",
    building_label_th: "สาขาคลองแม่ข่า · ชั้น 2",
    building_label_en: "Klong Mae Kha · 2F",
    room_label_th: "ห้องส่วนตัว มินิมอล วิวสวน",
    room_label_en: "Minimalist Private Room",
    image_url:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80",
    category: "room",
  },
  {
    id: "gal-3",
    branch_slug: "klong-mae-kha",
    building_label_th: "สาขาคลองแม่ข่า · โซนห้องพักรวม",
    building_label_en: "Klong Mae Kha · Dormitory Wing",
    room_label_th: "ห้องพักรวม (เตียงล่างทั้งหมด)",
    room_label_en: "Dormitory (Lower Bunk Only)",
    image_url:
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
    category: "room",
  },
  {
    id: "gal-4",
    branch_slug: "kamphaeng-din",
    building_label_th: "ตึกสาขากำแพงดิน · โซนหน้าตึก",
    building_label_en: "Kamphaeng Din Building · Facade",
    room_label_th: "อาคารเอิร์ธโทนกำแพงดิน",
    room_label_en: "Earth-Tone Heritage Facade",
    image_url:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
    category: "exterior",
  },
  {
    id: "gal-5",
    branch_slug: "kamphaeng-din",
    building_label_th: "สาขากำแพงดิน · ชั้น 3",
    building_label_en: "Kamphaeng Din · 3F",
    room_label_th: "ห้องครอบครัว คอมฟอร์ต สวีท",
    room_label_en: "Kamphaeng Din Family Room",
    image_url:
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80",
    category: "room",
  },
  {
    id: "gal-6",
    branch_slug: "kamphaeng-din",
    building_label_th: "สาขากำแพงดิน · พื้นที่ส่วนกลาง",
    building_label_en: "Kamphaeng Din · Common Lounge",
    room_label_th: "พื้นที่ส่วนกลาง & มุมเครื่องดื่ม",
    room_label_en: "Common Lounge & Beverage Corner",
    image_url:
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80",
    category: "lounge",
  },
];
