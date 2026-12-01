export const money = (amount: number) => `৳ ${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Bangladesh time (UTC+6, no daylight saving), independent of the phone's locale support. */
const dhaka = (iso: string) => new Date(new Date(iso).getTime() + 6 * 3600_000);

export function date(iso?: string) {
  if (!iso) return "";
  const d = dhaka(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function dateTime(iso?: string) {
  if (!iso) return "";
  const d = dhaka(iso);
  const h = d.getUTCHours();
  const time = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${time}`;
}

export const isPhone = (v: string) => /^01[3-9]\d{8}$/.test(v);

/** Product descriptions come as simple HTML; show them as paragraphs and bullet points. */
export function htmlToLines(html: string): { text: string; bullet: boolean }[] {
  return html
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<(br|\/p|p|\/li|\/ul|\/ol|\/h\d|\/div)[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l !== "•")
    .map((l) => ({ text: l.replace(/^•\s*/, ""), bullet: l.startsWith("•") }));
}
