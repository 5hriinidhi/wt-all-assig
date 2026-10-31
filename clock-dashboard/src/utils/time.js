export const LOCAL_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const ZONES = [
  { tz: "America/New_York", city: "New York" },
  { tz: "America/Los_Angeles", city: "Los Angeles" },
  { tz: "America/Sao_Paulo", city: "São Paulo" },
  { tz: "Europe/London", city: "London" },
  { tz: "Europe/Paris", city: "Paris" },
  { tz: "Europe/Moscow", city: "Moscow" },
  { tz: "Africa/Cairo", city: "Cairo" },
  { tz: "Asia/Dubai", city: "Dubai" },
  { tz: "Asia/Kolkata", city: "Mumbai" },
  { tz: "Asia/Singapore", city: "Singapore" },
  { tz: "Asia/Shanghai", city: "Shanghai" },
  { tz: "Asia/Tokyo", city: "Tokyo" },
  { tz: "Australia/Sydney", city: "Sydney" },
  { tz: "Pacific/Auckland", city: "Auckland" },
];

export function getParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  });
  const p = {};
  fmt.formatToParts(date).forEach((x) => {
    if (x.type !== "literal") p[x.type] = parseInt(x.value, 10);
  });
  p.hour = p.hour % 24;
  return p;
}

export function formatTime(date, timeZone, { hour12 = false, seconds = true } = {}) {
  return date.toLocaleTimeString("en-US", {
    timeZone,
    hour12,
    hour: "2-digit",
    minute: "2-digit",
    second: seconds ? "2-digit" : undefined,
  });
}

export function formatDate(date, timeZone) {
  return date.toLocaleDateString("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function offsetMinutes(date, timeZone) {
  const p = getParts(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

export function diffLabel(date, timeZone) {
  const diff = offsetMinutes(date, timeZone) - offsetMinutes(date, LOCAL_TZ);
  if (diff === 0) return "Same as local";
  const sign = diff > 0 ? "+" : "-";
  const abs = Math.abs(diff);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${h}h${m ? ` ${m}m` : ""} from local`;
}

export function isDaytime(date, timeZone) {
  const h = getParts(date, timeZone).hour;
  return h >= 6 && h < 18;
}
