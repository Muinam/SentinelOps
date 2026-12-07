// format.ts
// Is file ka kaam: waqt, muddat aur text ko insaan ke parhne layak banana.

// Waqt me timezone likha hai? ("Z" ya "+05:00" / "-0500" aakhir me)
const HAS_ZONE = /(Z|[+-]\d{2}:?\d{2})$/i;

// Backend ka waqt text ko Date me badalta hai.
// IMPORTANT: SQLite naive waqt deta hai ("2026-10-12T10:00:00", bina timezone) jo asal me UTC hota hai.
// JS usko local samajhta, isliye bina timezone wale par "Z" laga dete hain. Postgres ka waqt timezone ke sath aata hai.
export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null; // Khali
  const normalized = HAS_ZONE.test(value) ? value : `${value.replace(" ", "T")}Z`; // Timezone na ho to UTC maano
  const date = new Date(normalized); // Date banao
  return Number.isNaN(date.getTime()) ? null : date; // Kharab ho to null
}

// "just now", "5 min ago", "3 h ago", "2 d ago", warna tareekh
export function formatRelative(value: string | null | undefined, now: Date = new Date()): string {
  const date = parseDate(value); // Date me badlo
  if (!date) return "-"; // Waqt hi nahi
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000); // Kitne second pehle
  if (seconds < 45) return "just now"; // 45 second se kam (ya future)
  const minutes = Math.floor(seconds / 60); // Minutes
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60); // Ghante
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24); // Din
  if (days < 7) return `${days} d ago`;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date); // Purana: tareekh
}

// Poora waqt ("12 Oct 2026, 10:04")
export function formatDateTime(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return "-";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

// Sirf waqt ("10:04:12") - timeline ke liye
export function formatClock(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return "-";
  return new Intl.DateTimeFormat(undefined, { timeStyle: "medium" }).format(date);
}

// Muddat (milliseconds) ko "42 s", "5 min 3 s", "2 h 10 min", "3 d 4 h" me
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "-"; // Kharab value
  const totalSeconds = Math.round(ms / 1000); // Second me
  if (totalSeconds < 1) return "<1 s";
  if (totalSeconds < 60) return `${totalSeconds} s`;
  const minutes = Math.floor(totalSeconds / 60); // Minutes
  const seconds = totalSeconds % 60; // Bache hue second
  if (minutes < 60) return seconds ? `${minutes} min ${seconds} s` : `${minutes} min`;
  const hours = Math.floor(minutes / 60); // Ghante
  const restMinutes = minutes % 60;
  if (hours < 24) return restMinutes ? `${hours} h ${restMinutes} min` : `${hours} h`;
  const days = Math.floor(hours / 24); // Din
  const restHours = hours % 24;
  return restHours ? `${days} d ${restHours} h` : `${days} d`;
}

// 0.8 -> "80%" (null ho to "-")
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return `${Math.round(value * 100)}%`;
}

// Lamba text kaat kar "..." lagata hai
export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}
