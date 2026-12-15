export type DateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const partCache = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  const cached = partCache.get(timeZone);
  if (cached) return cached;
  const created = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  partCache.set(timeZone, created);
  return created;
}

export function zonedParts(instant: Date, timeZone: string): DateParts {
  const parts = formatter(timeZone).formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  let hour = read("hour");
  if (hour === 24) hour = 0;
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour,
    minute: read("minute"),
    second: read("second"),
  };
}

/** Offset of `timeZone` at `instant`, in minutes east of UTC. */
export function getOffsetMinutes(instant: Date, timeZone: string): number {
  const parts = zonedParts(instant, timeZone);
  const asUTC = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((asUTC - instant.getTime()) / 60000);
}

export function formatOffset(minutes: number): string {
  if (minutes === 0) return "GMT";
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;
  return mins ? `UTC${sign}${hours}:${String(mins).padStart(2, "0")}` : `UTC${sign}${hours}`;
}

const ABBREVIATIONS: Record<string, [string, string]> = {
  "America/Los_Angeles": ["PST", "PDT"],
  "America/Denver": ["MST", "MDT"],
  "America/Chicago": ["CST", "CDT"],
  "America/New_York": ["EST", "EDT"],
  "America/Phoenix": ["MST", "MST"],
  "America/Anchorage": ["AKST", "AKDT"],
  "Pacific/Honolulu": ["HST", "HST"],
  "America/Halifax": ["AST", "ADT"],
  "America/St_Johns": ["NST", "NDT"],
  "America/Sao_Paulo": ["-03", "-02"],
  "America/Argentina/Buenos_Aires": ["-03", "-03"],
  "Europe/London": ["GMT", "BST"],
  "Europe/Dublin": ["GMT", "IST"],
  "Europe/Lisbon": ["WET", "WEST"],
  "Europe/Berlin": ["CET", "CEST"],
  "Europe/Paris": ["CET", "CEST"],
  "Europe/Madrid": ["CET", "CEST"],
  "Europe/Rome": ["CET", "CEST"],
  "Europe/Amsterdam": ["CET", "CEST"],
  "Europe/Zurich": ["CET", "CEST"],
  "Europe/Moscow": ["MSK", "MSK"],
  "Europe/Istanbul": ["+03", "+03"],
  "Asia/Dubai": ["+04", "+04"],
  "Asia/Kolkata": ["IST", "IST"],
  "Asia/Colombo": ["+0530", "+0530"],
  "Asia/Kathmandu": ["+0545", "+0545"],
  "Asia/Singapore": ["+08", "+08"],
  "Asia/Shanghai": ["CST", "CST"],
  "Asia/Hong_Kong": ["HKT", "HKT"],
  "Asia/Tokyo": ["JST", "JST"],
  "Asia/Seoul": ["KST", "KST"],
  "Australia/Sydney": ["AEST", "AEDT"],
  "Australia/Melbourne": ["AEST", "AEDT"],
  "Australia/Brisbane": ["AEST", "AEST"],
  "Australia/Perth": ["AWST", "AWST"],
  "Australia/Adelaide": ["ACST", "ACDT"],
  "Pacific/Auckland": ["NZST", "NZDT"],
  UTC: ["UTC", "UTC"],
};

export function zoneAbbreviation(instant: Date, timeZone: string): string {
  const name =
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    })
      .formatToParts(instant)
      .find((part) => part.type === "timeZoneName")?.value ?? timeZone;
  if (name && !/^GMT/.test(name) && !/^UTC/.test(name)) return name;
  const pair = ABBREVIATIONS[timeZone];
  if (!pair) return name;
  const year = zonedParts(instant, timeZone).year;
  const january = getOffsetMinutes(new Date(Date.UTC(year, 0, 15)), timeZone);
  const july = getOffsetMinutes(new Date(Date.UTC(year, 6, 15)), timeZone);
  if (january === july) return pair[0];
  const standard = Math.min(january, july);
  return getOffsetMinutes(instant, timeZone) > standard ? pair[1] : pair[0];
}

export function formatClock(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(instant)
    .replace(/\u202f/g, " ")
    .toLowerCase();
}

export function formatEventClock(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(instant)
    .replace(/\u202f/g, " ");
}

export function zoneLongName(instant: Date, timeZone: string): string {
  return (
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "long",
    })
      .formatToParts(instant)
      .find((part) => part.type === "timeZoneName")?.value ?? timeZone
  );
}

export function formatLongDate(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(instant);
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function monthName(month: number): string {
  return MONTHS[month - 1] ?? "";
}

export function addCalendarDays(
  year: number,
  month: number,
  day: number,
  delta: number,
): { year: number; month: number; day: number } {
  const utc = new Date(Date.UTC(year, month - 1, day + delta));
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
}

export function ymdKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Convert a wall time in `timeZone` to a UTC instant. */
export function zonedWallTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): number {
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  let instant = utcGuess;
  for (let i = 0; i < 4; i += 1) {
    const offset = getOffsetMinutes(new Date(instant), timeZone);
    const next = utcGuess - offset * 60000;
    if (next === instant) break;
    instant = next;
  }
  return instant;
}

export function snapToQuarter(instantMs: number): number {
  const date = new Date(instantMs);
  const remainder = date.getMinutes() % 15;
  date.setMinutes(date.getMinutes() - remainder, 0, 0);
  return date.getTime();
}

export function localDateKey(instant: Date, timeZone: string): string {
  const parts = zonedParts(instant, timeZone);
  return ymdKey(parts.year, parts.month, parts.day);
}

export function detectTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function utcMidnight(year: number, month: number, day: number): number {
  return Date.UTC(year, month - 1, day, 0, 0, 0, 0);
}

export function encodeShare(refUtcMidnight: number, selectedMs: number): string {
  const start = Math.floor(refUtcMidnight / 1000).toString(16);
  const offsetMinutes = Math.floor((selectedMs - refUtcMidnight) / 60000).toString(16);
  return `${start},${offsetMinutes}`;
}

export function encodeDateOnly(refUtcMidnight: number): string {
  return Math.floor(refUtcMidnight / 1000).toString(16);
}

export type ShareState = {
  refYear: number;
  refMonth: number;
  refDay: number;
  selectedMs: number | null;
};

export function decodeShare(token: string): ShareState | null {
  const [startRaw, offsetRaw] = token.split(",");
  if (!startRaw || !/^-?[0-9a-f]+$/i.test(startRaw)) return null;
  const seconds = Number.parseInt(startRaw, 16);
  if (!Number.isFinite(seconds)) return null;
  const ref = new Date(seconds * 1000);
  if (Number.isNaN(ref.getTime())) return null;
  const refYear = ref.getUTCFullYear();
  const refMonth = ref.getUTCMonth() + 1;
  const refDay = ref.getUTCDate();
  let selectedMs: number | null = null;
  if (offsetRaw !== undefined && offsetRaw !== "") {
    const minutes = Number.parseInt(offsetRaw, 16);
    if (Number.isFinite(minutes)) selectedMs = ref.getTime() + minutes * 60000;
  }
  return { refYear, refMonth, refDay, selectedMs };
}

/** Legacy hash links: #yyyy-M-d,minutes */
export function decodeLegacyHash(hash: string): ShareState | null {
  const raw = hash.replace(/^#/, "");
  const [dateRaw, minuteRaw] = raw.split(",");
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateRaw ?? "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const minutes = Number.parseInt(minuteRaw ?? "0", 10);
  const noon = Date.UTC(year, month - 1, day, 12, 0, 0);
  const selected = noon + (Number.isFinite(minutes) ? minutes : 0) * 60000;
  const selectedDate = new Date(selected);
  return {
    refYear: selectedDate.getUTCFullYear(),
    refMonth: selectedDate.getUTCMonth() + 1,
    refDay: selectedDate.getUTCDate(),
    selectedMs: selected,
  };
}

export function rangeLabel(year: number, month: number, day: number): string {
  const start = addCalendarDays(year, month, day, -2);
  const end = addCalendarDays(year, month, day, 3);
  if (start.month === end.month && start.year === end.year) {
    return `${monthName(start.month)} ${start.day} – ${end.day}`;
  }
  return `${monthName(start.month)} ${start.day} – ${monthName(end.month)} ${end.day}`;
}

export function buildIcs(selectedMs: number, title = "Selected time"): string {
  const start = new Date(selectedMs);
  const end = new Date(selectedMs + 30 * 60000);
  const stamp = (date: Date) =>
    date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Every Time Zones//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${selectedMs}@everytimezones.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${title.replace(/[,;\\]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
