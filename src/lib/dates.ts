// YYYY-MM-DD in the browser's local time zone.
// toISOString() uses UTC, which is the previous day before 07:00 in Thailand.
export function localYmd(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
