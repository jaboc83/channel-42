export const centralZone = "America/Chicago";

export function isEventDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

export function zonedEventInstant(day: string, clock: string, zone = centralZone): Date | undefined {
  if (!isEventDay(day) || !/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(clock)) return;
  const target = Date.parse(`${day}T${clock}Z`);
  if (zone === "UTC") return new Date(target);
  let formatter = formatters.get(zone);
  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit",
        day: "2-digit", hour: "numeric", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
      if (formatters.size < 16) formatters.set(zone, formatter);
    } catch { return; }
  }
  let candidate = target;
  for (let i = 0; i < 4; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(candidate).map(({ type, value }) => [type, value]));
    const wall = Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
    const delta = target - wall;
    if (!delta) return new Date(candidate);
    candidate += delta;
  }
}

export function centralWallTime(day: string, time: string | undefined): Date | undefined {
  const clock = time?.match(/^(1[0-2]|0?[1-9]):([0-5]\d)\s*([AP]M)$/i);
  if (!clock) return;
  const [, hour, minutes, suffix] = clock;
  const hour24 = (Number(hour) % 12) + (suffix.toUpperCase() === "PM" ? 12 : 0);
  return zonedEventInstant(day, `${String(hour24).padStart(2, "0")}:${minutes}:00`);
}
