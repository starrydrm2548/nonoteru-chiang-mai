import { Resend } from "resend";
import { formatTHB } from "./pricing";
import { CENTRAL_CONTACT } from "@/data/mockData";

/** Escapes text before it goes into the email HTML (guest names come from a public form). */
function esc(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Gmail and Outlook do not render SVG images, so emails fall back to the raster logo. */
const EMAIL_SAFE_LOGO = "/images/logos/nonoteru-logo.jpg";

export interface BookingNotificationPayload {
  bookingRef: string;
  guestName: string;
  guestEmail?: string | null;
  guestPhone: string;
  branchSlug: string;
  branchNameTh: string;
  branchNameEn: string;
  branchAddress: string;
  branchMapUrl: string;
  branchLogoUrl: string;
  branchColor: string;
  roomNameTh: string;
  roomNameEn: string;
  unitName: string;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  totalPrice: number;
  amountPaid: number;
  depositPercent: number;
  source: string;
}

export async function sendBookingConfirmationEmail(
  payload: BookingNotificationPayload
): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL ||
    "NONOTERU CHIANG MAI <onboarding@resend.dev>";

  if (!apiKey || !payload.guestEmail) {
    return {
      sent: false,
      error: !apiKey
        ? "RESEND_API_KEY not configured"
        : "Guest email missing",
    };
  }

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const logoPath = /\.svg($|\?)/i.test(payload.branchLogoUrl)
    ? EMAIL_SAFE_LOGO
    : payload.branchLogoUrl;
  const fullLogoUrl = logoPath.startsWith("http") ? logoPath : `${siteUrl}${logoPath}`;
  const mapUrl = /^https:\/\//i.test(payload.branchMapUrl)
    ? payload.branchMapUrl
    : "https://maps.google.com";

  const remainingBalance = Math.max(0, payload.totalPrice - payload.amountPaid);

  const html = `
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>Booking Confirmation - ${esc(payload.bookingRef)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F9FAF9;font-family:'Helvetica Neue',Arial,sans-serif;color:#1C2823;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #D4E7DE;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background:${esc(payload.branchColor)};padding:28px 32px;color:#FFFFFF;">
              <img src="${esc(fullLogoUrl)}" alt="${esc(payload.branchNameEn)}" style="height:44px;display:block;background:#FFFFFF;padding:6px 12px;border-radius:10px;margin-bottom:16px;" />
              <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;opacity:0.9;">Booking Confirmed</div>
              <h1 style="margin:6px 0 0;font-size:24px;font-weight:700;">ยืนยันการจองห้องพัก · ${esc(payload.bookingRef)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
                สวัสดีคุณ <strong>${esc(payload.guestName)}</strong> (Dear ${esc(payload.guestName)}),<br/>
                ขอบคุณที่เลือกเข้าพักกับ <strong>${esc(payload.branchNameTh)} (${esc(payload.branchNameEn)})</strong> การจองและการชำระเงินของคุณได้รับการยืนยันเรียบร้อยแล้ว
              </p>

              <div style="background:#F4F9F6;border:1px solid #CBE0D5;border-radius:14px;padding:18px 20px;margin-bottom:20px;">
                <div style="font-size:12px;font-weight:700;color:${esc(payload.branchColor)};text-transform:uppercase;letter-spacing:1px;">Selected Branch / สาขาที่เข้าพัก</div>
                <div style="font-size:18px;font-weight:700;margin-top:4px;">${esc(payload.branchNameTh)} (${esc(payload.branchNameEn)})</div>
                <div style="font-size:13px;color:#4C5F56;margin-top:4px;">${esc(payload.branchAddress)}</div>
                <div style="margin-top:12px;">
                  <a href="${esc(mapUrl)}" target="_blank" style="display:inline-block;background:${esc(payload.branchColor)};color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:999px;">
                    เปิดแผนที่ Google Maps นำทาง →
                  </a>
                </div>
              </div>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;margin-bottom:20px;">
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#5B7066;">รหัสการจอง (Booking Ref)</td>
                  <td align="right" style="font-weight:700;">${esc(payload.bookingRef)}</td>
                </tr>
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#5B7066;">ประเภทห้องพัก (Room)</td>
                  <td align="right" style="font-weight:700;">${esc(payload.roomNameTh)} (${esc(payload.unitName)})</td>
                </tr>
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#5B7066;">เช็กอิน (Check-in 14:00)</td>
                  <td align="right" style="font-weight:700;">${esc(payload.checkIn)}</td>
                </tr>
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#5B7066;">เช็กเอาต์ (Check-out 11:00)</td>
                  <td align="right" style="font-weight:700;">${esc(payload.checkOut)}</td>
                </tr>
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#5B7066;">จำนวนผู้เข้าพัก (Guests)</td>
                  <td align="right" style="font-weight:700;">${esc(payload.guestsCount)} ท่าน</td>
                </tr>
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#5B7066;">ยอดรวมทั้งสิ้น (Total)</td>
                  <td align="right" style="font-weight:700;">${formatTHB(payload.totalPrice)}</td>
                </tr>
                <tr style="border-bottom:1px solid #EEF4F1;">
                  <td style="color:#1E4D3B;font-weight:700;">ชำระแล้ว (${payload.depositPercent}%)</td>
                  <td align="right" style="color:#1E4D3B;font-weight:700;">${formatTHB(payload.amountPaid)}</td>
                </tr>
                ${
                  remainingBalance > 0
                    ? `<tr>
                  <td style="color:#8C6D46;font-weight:700;">ยอดค้างชำระ ณ วันเช็กอิน</td>
                  <td align="right" style="color:#8C6D46;font-weight:700;">${formatTHB(remainingBalance)}</td>
                </tr>`
                    : ""
                }
              </table>

              <p style="margin:0;font-size:12px;color:#5B7066;line-height:1.6;">
                หากต้องการสอบถามเพิ่มเติม โทร ${esc(CENTRAL_CONTACT.phone)} หรืออีเมล ${esc(CENTRAL_CONTACT.email)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [payload.guestEmail],
      subject: `[Confirmed] ${payload.bookingRef} - ${payload.branchNameEn}`,
      html,
    });

    if (error) {
      console.error("Resend email error:", error);
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error("Resend exception:", message);
    return { sent: false, error: message };
  }
}

export async function sendLineAdminAlert(
  payload: BookingNotificationPayload,
  options: { overbooked?: boolean } = {}
): Promise<{ sent: boolean; error?: string }> {
  const channelToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const adminUserId = process.env.LINE_ADMIN_USER_ID;

  if (!channelToken || !adminUserId) {
    return {
      sent: false,
      error: "LINE_CHANNEL_ACCESS_TOKEN or LINE_ADMIN_USER_ID not configured",
    };
  }

  const remaining = Math.max(0, payload.totalPrice - payload.amountPaid);
  const textMessage = [
    ...(options.overbooked
      ? [
          `⚠️ จองซ้อน! ลูกค้าจ่ายเงินแล้วแต่ห้อง/เตียงนี้ถูกใช้ไปแล้ว`,
          `ยังไม่ได้ส่งอีเมลยืนยันให้ลูกค้า กรุณาย้ายห้องหรือคืนเงิน`,
        ]
      : [`🏨 มีการจองใหม่ชำระเงินแล้ว!`]),
    `รหัส: ${payload.bookingRef}`,
    `สาขา: ${payload.branchNameTh}`,
    `ห้อง/เตียง: ${payload.roomNameTh} (${payload.unitName})`,
    `เข้าพัก: ${payload.checkIn} → ${payload.checkOut}`,
    `ผู้เข้าพัก: ${payload.guestName} (${payload.guestsCount} ท่าน)`,
    `โทร: ${payload.guestPhone}`,
    `ยอดชำระ: ${formatTHB(payload.amountPaid)} / ${formatTHB(payload.totalPrice)}${remaining > 0 ? ` (ค้างชำระ ${formatTHB(remaining)})` : " (จ่ายครบ)"}`,
    `ช่องทาง: ${payload.source}`,
  ].join("\n");

  try {
    const res = await fetch("https://api.line.me/v2/bot/message/push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${channelToken}`,
      },
      body: JSON.stringify({
        to: adminUserId,
        messages: [{ type: "text", text: textMessage }],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error("LINE push error:", errBody);
      return { sent: false, error: errBody };
    }
    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown LINE error";
    console.error("LINE push exception:", message);
    return { sent: false, error: message };
  }
}
