// Online booking, payments and OTA sync are switched off until the owner is ready.
// Set NEXT_PUBLIC_BOOKING_ENABLED=true in Vercel and redeploy to turn them back on.
export const BOOKING_ENABLED = process.env.NEXT_PUBLIC_BOOKING_ENABLED === "true";
