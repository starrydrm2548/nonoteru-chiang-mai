import { RoomType, SeasonalRate } from "@/types/database";

export interface PriceBreakdown {
  nights: number;
  nightlySubtotal: number;
  extraGuestNightsFee: number;
  discountPercent: number;
  discountTotal: number;
  totalPrice: number;
  depositPercent: number;
  depositAmount: number;
  remainingBalance: number;
  hasSeasonalRate: boolean;
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = parseLocalDate(checkIn);
  const end = parseLocalDate(checkOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

export function calculateStayPrice(params: {
  roomType: RoomType;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  seasonalRates?: SeasonalRate[];
  depositPercent?: number;
}): PriceBreakdown {
  const {
    roomType,
    checkIn,
    checkOut,
    guestsCount,
    seasonalRates = [],
    depositPercent = 100,
  } = params;

  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    return {
      nights: 0,
      nightlySubtotal: 0,
      extraGuestNightsFee: 0,
      discountPercent: 0,
      discountTotal: 0,
      totalPrice: 0,
      depositPercent,
      depositAmount: 0,
      remainingBalance: 0,
      hasSeasonalRate: false,
    };
  }

  let nightlySubtotal = 0;
  let hasSeasonalRate = false;
  const cursor = parseLocalDate(checkIn);

  for (let i = 0; i < nights; i++) {
    const iso = formatDateISO(cursor);
    const matchingSeason = seasonalRates
      .filter(
        (r) =>
          r.room_type_id === roomType.id &&
          iso >= r.start_date &&
          iso <= r.end_date
      )
      .sort((a, b) => b.priority - a.priority)[0];

    if (matchingSeason) {
      nightlySubtotal += matchingSeason.nightly_rate;
      hasSeasonalRate = true;
    } else {
      nightlySubtotal += roomType.base_price;
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  const extraGuests = Math.max(0, guestsCount - roomType.base_guests);
  const extraGuestNightsFee = extraGuests * roomType.extra_guest_fee * nights;

  const applicableRule = [...(roomType.multi_night_discounts || [])]
    .filter((rule) => nights >= rule.min_nights)
    .sort((a, b) => b.min_nights - a.min_nights)[0];

  const discountPercent = applicableRule ? applicableRule.discount_percent : 0;
  const preDiscountTotal = nightlySubtotal + extraGuestNightsFee;
  const discountTotal = Math.round((preDiscountTotal * discountPercent) / 100);
  const totalPrice = Math.max(0, preDiscountTotal - discountTotal);

  const clampedDepositPercent = Math.min(100, Math.max(1, depositPercent));
  const depositAmount =
    clampedDepositPercent === 100
      ? totalPrice
      : Math.round((totalPrice * clampedDepositPercent) / 100);
  const remainingBalance = Math.max(0, totalPrice - depositAmount);

  return {
    nights,
    nightlySubtotal,
    extraGuestNightsFee,
    discountPercent,
    discountTotal,
    totalPrice,
    depositPercent: clampedDepositPercent,
    depositAmount,
    remainingBalance,
    hasSeasonalRate,
  };
}

export function formatTHB(amount: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(amount);
}
