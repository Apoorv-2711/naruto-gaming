const UNITS: [number, Intl.RelativeTimeFormatUnit][] = [
  [60, "second"],
  [60, "minute"],
  [24, "hour"],
  [7, "day"],
  [4.345, "week"],
  [12, "month"],
  [Number.POSITIVE_INFINITY, "year"],
];

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function timeAgo(iso: string, now = Date.now()): string {
  let diff = (new Date(iso).getTime() - now) / 1000;
  if (Math.abs(diff) < 45) return "just now";
  for (const [step, unit] of UNITS) {
    if (Math.abs(diff) < step) return rtf.format(Math.round(diff), unit);
    diff /= step;
  }
  return "";
}

export function joinedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en", { month: "long", year: "numeric" });
}

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
    : `${m}:${String(r).padStart(2, "0")}`;
}
