"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  addCalendarDays,
  buildIcs,
  decodeLegacyHash,
  decodeShare,
  detectTimeZone,
  encodeDateOnly,
  encodeShare,
  formatClock,
  formatEventClock,
  formatLongDate,
  formatOffset,
  getOffsetMinutes,
  localDateKey,
  monthName,
  rangeLabel,
  snapToQuarter,
  utcMidnight,
  ymdKey,
  zonedParts,
  zonedWallTimeToUtc,
  zoneAbbreviation,
  zoneLongName,
} from "@/lib/time";
import { CITY_SEO_LIST, DEFAULT_ZONES, ZONE_CATALOG, type ZoneDef, zoneDetail } from "@/lib/zones";

const STORAGE_KEY = "etz-zones";

type DayBlock = {
  key: string;
  label: string;
  left: number;
  width: number;
  active: boolean;
};

function localToday() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

function loadZones(): ZoneDef[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const ids = JSON.parse(raw) as string[];
    const found = ids
      .map((id) => ZONE_CATALOG.find((zone) => zone.id === id) ?? DEFAULT_ZONES.find((zone) => zone.id === id))
      .filter((zone): zone is ZoneDef => Boolean(zone));
    return found.length ? found : null;
  } catch {
    return null;
  }
}

function shareHref(refUtcMidnight: number, selectedMs: number): string {
  return `/?t=${encodeURIComponent(encodeShare(refUtcMidnight, selectedMs))}`;
}

function refDateForShare(decoded: { refYear: number; refMonth: number; refDay: number; selectedMs: number | null }) {
  const ref = { year: decoded.refYear, month: decoded.refMonth, day: decoded.refDay };
  if (decoded.selectedMs == null) return ref;
  const midnight = utcMidnight(ref.year, ref.month, ref.day);
  const initial = midnight - 86400000;
  const end = initial + 4 * 86400000;
  if (decoded.selectedMs >= initial && decoded.selectedMs <= end) return ref;
  const selected = new Date(decoded.selectedMs);
  return {
    year: selected.getUTCFullYear(),
    month: selected.getUTCMonth() + 1,
    day: selected.getUTCDate(),
  };
}

function Timeline() {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const contentRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [width, setWidth] = useState(1200);
  const [zones, setZones] = useState<ZoneDef[]>(DEFAULT_ZONES);
  const [localZone, setLocalZone] = useState("UTC");
  const [refDate, setRefDate] = useState(localToday);
  const [selectedMs, setSelectedMs] = useState(() => Date.now());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [shareOpen, setShareOpen] = useState(false);
  const [eventNotice, setEventNotice] = useState<number | null>(null);
  const [shareAnchor, setShareAnchor] = useState({ left: 16, top: 48 });
  const [copied, setCopied] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [calMonth, setCalMonth] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() + 1 }));
  const dragRef = useRef({ active: false, moved: false });
  const selectedRef = useRef(selectedMs);
  selectedRef.current = selectedMs;

  const dayWidth = Math.max(width / 4, 80);
  const refMidnight = utcMidnight(refDate.year, refDate.month, refDate.day);
  const initialTime = refMidnight - 24 * 60 * 60 * 1000;

  const positionForTime = useCallback(
    (time: number) => ((time - initialTime) / 60000) * (dayWidth / (60 * 24)),
    [dayWidth, initialTime],
  );

  const timeForPosition = useCallback(
    (position: number) => initialTime + (position / dayWidth) * 24 * 60 * 60000,
    [dayWidth, initialTime],
  );

  const persistUrl = useCallback(
    (nextSelected: number, date = refDate) => {
      const url = shareHref(utcMidnight(date.year, date.month, date.day), nextSelected);
      window.history.replaceState(window.history.state, "", url);
    },
    [refDate],
  );

  useEffect(() => {
    const tz = detectTimeZone();
    setLocalZone(tz);
    const stored = loadZones();
    let nextZones = stored ?? DEFAULT_ZONES;
    if (!stored) {
      const noon = Date.now();
      const localOffset = getOffsetMinutes(new Date(noon), tz);
      const represented = nextZones.some((zone) => getOffsetMinutes(new Date(noon), zone.timeZone) === localOffset);
      if (!represented) {
        const label = tz.split("/").pop()?.replace(/_/g, " ") ?? tz;
        nextZones = [
          ...nextZones,
          { id: `local-${tz}`, label: `${label}`, flag: "📍", timeZone: tz, search: tz.toLowerCase() },
        ];
      }
    }
    nextZones = [...nextZones].sort(
      (a, b) => getOffsetMinutes(new Date(), a.timeZone) - getOffsetMinutes(new Date(), b.timeZone),
    );
    setZones(nextZones);
    setReady(true);
    setMounted(true);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = /(?:^|[?&])t=([^&]*)/.exec(window.location.search)?.[1];
    let token = params.get("t");
    if (raw) {
      try {
        token = decodeURIComponent(raw);
      } catch {
        token = raw;
      }
    }
    let applied = false;
    let noticeMs: number | null = null;
    if (token) {
      const decoded = decodeShare(token);
      if (decoded) {
        setRefDate(refDateForShare(decoded));
        if (decoded.selectedMs != null) {
          setSelectedMs(decoded.selectedMs);
          noticeMs = decoded.selectedMs;
        } else {
          const midnight = utcMidnight(decoded.refYear, decoded.refMonth, decoded.refDay);
          const now = Date.now();
          const initial = midnight - 86400000;
          if (now < initial || now > initial + 72 * 3600000) setSelectedMs(midnight + 12 * 3600000);
          else setSelectedMs(now);
        }
        applied = true;
      }
    }
    if (!applied && window.location.hash) {
      const legacy = decodeLegacyHash(window.location.hash);
      if (legacy) {
        setRefDate(refDateForShare(legacy));
        if (legacy.selectedMs != null) {
          setSelectedMs(legacy.selectedMs);
          noticeMs = legacy.selectedMs;
        }
      }
    }
    let skipNotice = false;
    try {
      skipNotice = sessionStorage.getItem("etz-skip-event-popup") === "1";
      if (skipNotice) sessionStorage.removeItem("etz-skip-event-popup");
    } catch {
      skipNotice = false;
    }
    setEventNotice(skipNotice ? null : noticeMs);
  }, [searchKey]);

  useEffect(() => {
    if (eventNotice == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEventNotice(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [eventNotice]);

  useEffect(() => {
    const measure = () => {
      if (contentRef.current) setWidth(contentRef.current.clientWidth);
    };
    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, [ready]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const applyPosition = useCallback(
    (clientX: number, snap: boolean) => {
      const el = contentRef.current;
      if (!el) return selectedRef.current;
      const rect = el.getBoundingClientRect();
      const bumper = 50;
      let x = clientX - rect.left;
      x = Math.max(bumper, Math.min(rect.width - bumper, x));
      let next = timeForPosition(x);
      if (snap) next = snapToQuarter(next);
      setSelectedMs(next);
      return next;
    },
    [timeForPosition],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      event.preventDefault();
      const delta = event.key === "ArrowLeft" ? -15 : 15;
      let next = snapToQuarter(selectedRef.current + delta * 60000);
      const x = positionForTime(next);
      if (x < 100) next = snapToQuarter(timeForPosition(100));
      if (x > width - 100) next = snapToQuarter(timeForPosition(width - 100));
      setSelectedMs(next);
      persistUrl(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [persistUrl, positionForTime, timeForPosition, width]);

  const localOffset = getOffsetMinutes(new Date(selectedMs), localZone);
  const selectedX = positionForTime(selectedMs);
  const currentX = positionForTime(nowMs);
  const currentVisible = currentX > 8 && currentX < width - 8;

  const displayZones = useMemo(() => {
    return zones.map((zone) => {
      const instant = new Date(selectedMs);
      const offset = getOffsetMinutes(instant, zone.timeZone);
      const abbreviation = zoneAbbreviation(instant, zone.timeZone);
      const offsetLabel = formatOffset(offset);
      return {
        zone,
        offset,
        isLocal: offset === localOffset,
        time: formatClock(instant, zone.timeZone),
        detail: zoneDetail(instant, zone, abbreviation, offsetLabel),
      };
    });
  }, [zones, selectedMs, localOffset]);

  const maxLabel = Math.min(280, Math.max(140, width * 0.22));
  const labelsOnRight = selectedX < maxLabel + 50;
  const labelShift = labelsOnRight ? Math.max(0, width - maxLabel - 25) : 0;
  const timesOnLeft = selectedX > width - 90;

  function daysFor(zone: ZoneDef, isLocal: boolean): DayBlock[] {
    const selectedKey = localDateKey(new Date(selectedMs), zone.timeZone);
    const blocks: DayBlock[] = [];
    for (let delta = -2; delta <= 3; delta += 1) {
      const date = addCalendarDays(refDate.year, refDate.month, refDate.day, delta);
      const start = zonedWallTimeToUtc(date.year, date.month, date.day, 0, 0, zone.timeZone);
      const nextDate = addCalendarDays(date.year, date.month, date.day, 1);
      const end = zonedWallTimeToUtc(nextDate.year, nextDate.month, nextDate.day, 0, 0, zone.timeZone);
      const left = positionForTime(start);
      const widthPx = Math.max(8, ((end - start) / 86400000) * dayWidth - 2);
      const key = ymdKey(date.year, date.month, date.day);
      blocks.push({
        key,
        label: `${monthName(date.month)} ${date.day}`,
        left,
        width: widthPx,
        active: selectedKey === key,
      });
    }
    void isLocal;
    return blocks;
  }

  function openShare(event: React.MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setShareAnchor({ left: Math.min(rect.left, window.innerWidth - 340), top: rect.bottom + 8 });
    setShareOpen(true);
    setCopied(false);
    persistUrl(selectedMs);
  }

  const shareUrl =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${shareHref(refMidnight, selectedMs)}`;

  async function copyShare() {
    persistUrl(selectedMs);
    const url = `${window.location.origin}${shareHref(refMidnight, selectedMs)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      const input = document.getElementById("share-url") as HTMLInputElement | null;
      input?.select();
      setCopied(false);
    }
  }

  function downloadIcs() {
    const blob = new Blob([buildIcs(selectedMs, "Every Time Zones selection")], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "every-time-zones.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  function chooseDate(year: number, month: number, day: number) {
    const midnight = utcMidnight(year, month, day);
    const params = new URLSearchParams(window.location.search);
    const existing = params.get("t");
    let offset: string | undefined;
    if (existing?.includes(",")) offset = existing.split(",")[1];
    const token = offset ? `${encodeDateOnly(midnight)},${offset}` : encodeDateOnly(midnight);
    try {
      sessionStorage.setItem("etz-skip-event-popup", "1");
    } catch {
      // Date changes still work when session storage is unavailable.
    }
    window.location.assign(`/?t=${encodeURIComponent(token)}`);
  }

  function saveZones(next: ZoneDef[]) {
    const sorted = [...next].sort(
      (a, b) => getOffsetMinutes(new Date(selectedMs), a.timeZone) - getOffsetMinutes(new Date(selectedMs), b.timeZone),
    );
    setZones(sorted);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted.map((zone) => zone.id)));
  }

  const catalogMatches = ZONE_CATALOG.filter((zone) => {
    if (!query.trim()) return true;
    return zone.search.includes(query.trim().toLowerCase()) || zone.label.toLowerCase().includes(query.trim().toLowerCase());
  }).slice(0, 40);

  const calDays = useMemo(() => {
    const first = new Date(Date.UTC(calMonth.year, calMonth.month - 1, 1));
    const startWeekday = first.getUTCDay();
    const daysInMonth = new Date(Date.UTC(calMonth.year, calMonth.month, 0)).getUTCDate();
    const cells: { year: number; month: number; day: number; muted: boolean }[] = [];
    for (let i = 0; i < startWeekday; i += 1) {
      const prev = addCalendarDays(calMonth.year, calMonth.month, 1, i - startWeekday);
      cells.push({ ...prev, muted: true });
    }
    for (let day = 1; day <= daysInMonth; day += 1) cells.push({ year: calMonth.year, month: calMonth.month, day, muted: false });
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1];
      cells.push({ ...addCalendarDays(last.year, last.month, last.day, 1), muted: true });
    }
    return cells;
  }, [calMonth]);

  const contentHeight = Math.max(420, displayZones.length * 56 + 90);

  if (!mounted) {
    return (
      <div className="zones-wrapper">
        <div className="zones-header">
          <p className="zones-daterange"><span>Time zone timeline</span></p>
        </div>
        <div className="zones-content loading" aria-busy="true" />
        <section className="seo-copy">
          <h1>Time zone converter</h1>
          <p>
            Compare local times across the world, see daylight saving changes, and find a meeting time that works.
            Drag the green handle to move the selected moment. Your local time zone is detected automatically.
          </p>
          <h2>Cities and time zones</h2>
          <p>
            Convert timezones and find the best time for your meeting in {CITY_SEO_LIST}.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="zones-wrapper">
      {eventNotice != null && (
        <div
          className="event-begin-backdrop"
          onClick={() => setEventNotice(null)}
        >
          <div
            className="event-begin"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-begin-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="event-begin-title">This event will begin</h2>
            <p className="event-begin-time">{formatEventClock(new Date(eventNotice), localZone)}</p>
            <p className="event-begin-date">{formatLongDate(new Date(eventNotice), localZone)}</p>
            <p className="event-begin-zone">{zoneLongName(new Date(eventNotice), localZone)}</p>
          </div>
        </div>
      )}
      <div className="zones-header">
        <button
          className="zones-daterange"
          type="button"
          onClick={() => {
            setCalMonth({ year: refDate.year, month: refDate.month });
            setCalendarOpen((value) => !value);
            setShareOpen(false);
          }}
          aria-haspopup="dialog"
          aria-expanded={calendarOpen}
        >
          <svg width="12" height="12" viewBox="0 0 8 8" aria-hidden="true">
            <path fill="#fff" d="m0 0v2h7v-2zm0 3v4.91c0 .05.04.09.09.09h6.81c.05 0 .09-.04.09-.09v-4.91h-7zm1 1h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm-4 2h1v1h-1zm2 0h1v1h-1z" />
          </svg>
          <span>{rangeLabel(refDate.year, refDate.month, refDate.day)}</span>
        </button>
        <div className="zones-controls">
          <div className="zones-controls-left">
            <button className="btn btn-primary btn-xs" type="button" onClick={openShare}>
              Share Link
            </button>
            <button className="btn btn-primary btn-xs" type="button" onClick={downloadIcs}>
              Share iCal
            </button>
          </div>
          <div className="zones-controls-right">
            <button className="btn btn-primary btn-xs" type="button" onClick={() => setCustomizeOpen((value) => !value)}>
              Customize
            </button>
          </div>
        </div>
      </div>

      {calendarOpen && (
        <div className="calendar-pop" role="dialog" aria-label="Choose a date" style={{ left: 16, top: 96 }}>
          <div className="cal-head">
            <button type="button" className="icon-btn" onClick={() => setCalMonth((value) => {
              const month = value.month === 1 ? 12 : value.month - 1;
              const year = value.month === 1 ? value.year - 1 : value.year;
              return { year, month };
            })} aria-label="Previous month">‹</button>
            <strong>{monthName(calMonth.month)} {calMonth.year}</strong>
            <button type="button" className="icon-btn" onClick={() => setCalMonth((value) => {
              const month = value.month === 12 ? 1 : value.month + 1;
              const year = value.month === 12 ? value.year + 1 : value.year;
              return { year, month };
            })} aria-label="Next month">›</button>
          </div>
          <div className="cal-grid">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <span className="cal-dow" key={day}>{day}</span>
            ))}
            {calDays.map((cell) => (
              <button
                key={`${cell.year}-${cell.month}-${cell.day}-${cell.muted ? "m" : "d"}`}
                type="button"
                className={`${cell.muted ? "muted" : ""} ${cell.year === refDate.year && cell.month === refDate.month && cell.day === refDate.day ? "selected" : ""}`}
                onClick={() => chooseDate(cell.year, cell.month, cell.day)}
              >
                {cell.day}
              </button>
            ))}
          </div>
        </div>
      )}

      {customizeOpen && (
        <div className="customize-pop" role="dialog" aria-label="Customize timeline">
          <h2>Customize timeline</h2>
          <p>Choose the cities and time zones shown on the timeline. Changes stay on this device.</p>
          {zones.map((zone, index) => (
            <div className="zone-edit" key={`${zone.id}-${index}`}>
              <span>{zone.flag} {zone.label}</span>
              <span>
                <button type="button" aria-label={`Move ${zone.label} up`} disabled={index === 0} onClick={() => {
                  const next = [...zones];
                  [next[index - 1], next[index]] = [next[index], next[index - 1]];
                  saveZones(next);
                }}>↑</button>
                <button type="button" aria-label={`Move ${zone.label} down`} disabled={index === zones.length - 1} onClick={() => {
                  const next = [...zones];
                  [next[index + 1], next[index]] = [next[index], next[index + 1]];
                  saveZones(next);
                }}>↓</button>
                <button type="button" aria-label={`Remove ${zone.label}`} onClick={() => saveZones(zones.filter((item) => item.id !== zone.id))}>×</button>
              </span>
            </div>
          ))}
          <label htmlFor="zone-search">Add a city or time zone</label>
          <input id="zone-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cities" />
          <div className="catalog-list">
            {catalogMatches.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  if (zones.some((item) => item.id === zone.id)) return;
                  saveZones([...zones, zone]);
                }}
              >
                {zone.flag} {zone.label}
              </button>
            ))}
          </div>
          <div className="share-actions customize-actions">
            <button className="btn btn-primary btn-xs" type="button" onClick={() => {
              localStorage.removeItem(STORAGE_KEY);
              setZones(DEFAULT_ZONES);
            }}>Reset defaults</button>
            <button className="btn btn-primary btn-xs" type="button" onClick={() => setCustomizeOpen(false)}>Done</button>
          </div>
        </div>
      )}

      {shareOpen && (
        <div className="share-pop" role="dialog" aria-label="Share this event time" style={{ left: Math.max(8, shareAnchor.left), top: shareAnchor.top }}>
          <h2>Share this event time</h2>
          <p className="share-when">
            {formatLongDate(new Date(selectedMs), localZone)} · {formatClock(new Date(selectedMs), localZone)} your local time
          </p>
          <label className="sr-only" htmlFor="share-url">Share link</label>
          <input id="share-url" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
          <div className="share-actions">
            <button className="btn btn-primary btn-xs" type="button" onClick={copyShare}>Copy link</button>
            <a className="btn btn-primary btn-xs" href={shareUrl}>Open link</a>
            <button className="btn btn-primary btn-xs" type="button" onClick={() => setShareOpen(false)}>Close</button>
          </div>
          {copied && <p role="status">Copied to clipboard</p>}
        </div>
      )}

      <div
        ref={contentRef}
        className={`zones-content${ready ? "" : " loading"}`}
        id="zones-content"
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button, input, a")) return;
          dragRef.current = { active: true, moved: false };
          (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
          setCalendarOpen(false);
        }}
        onPointerMove={(event) => {
          if (!dragRef.current.active) return;
          dragRef.current.moved = true;
          applyPosition(event.clientX, true);
        }}
        onPointerUp={(event) => {
          if (!dragRef.current.active) return;
          if ((event.target as HTMLElement).closest("button, input, a")) {
            dragRef.current.active = false;
            return;
          }
          const next = applyPosition(event.clientX, true);
          persistUrl(next);
          dragRef.current.active = false;
        }}
      >
        {currentVisible && (
          <div className="marker current-now" style={{ left: currentX }} aria-hidden="true">
            <span>{formatClock(new Date(nowMs), localZone)}</span>
            <span className="now-info">current local time</span>
            <span className="time-line" style={{ height: contentHeight }} />
          </div>
        )}

        <div
          className="marker selected-now"
          style={{ left: selectedX, marginTop: 0 }}
          role="slider"
          tabIndex={0}
          aria-label="Selected local time"
          aria-valuetext={`${formatClock(new Date(selectedMs), localZone)} your local time`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((selectedX / Math.max(width, 1)) * 100)}
        >
          <span className="drag1" />
          <span className="drag2" />
          <span>
            <span>{formatClock(new Date(selectedMs), localZone)}</span>
            <span className="now-info">{formatLongDate(new Date(selectedMs), localZone)}</span>
            <span className="now-info">your local time</span>
          </span>
          <button
            className="btn btn-outline-green btn-xxs link-on-handle"
            type="button"
            onClick={openShare}
          >
            link
          </button>
          <span className="time-line" style={{ height: contentHeight }} />
        </div>

        <div style={{ height: 52 }} aria-hidden="true" />

        {displayZones.map(({ zone, isLocal, time, detail }) => (
          <div className="zone" key={zone.id}>
            <div className="zone-info" style={{ transform: labelsOnRight ? `translate(${labelShift}px, 0)` : undefined }}>
              {zone.flag} {zone.label}
              {detail ? <small className="zone-info-detail">{detail}</small> : null}
            </div>
            <div
              className="zone-time"
              style={{ left: timesOnLeft ? selectedX - 78 : selectedX }}
            >
              <span className="zone-time-text">{time}</span>
            </div>
            <div className="zone-dates">
              {daysFor(zone, isLocal).map((day) => (
                <div
                  key={day.key}
                  className={`zone-date ${day.active ? (isLocal ? "localg" : "activeg") : "defaultg"}`}
                  style={{ left: day.left, width: day.width }}
                >
                  <span className="zone-date-overlay" />
                  <span className="zone-date-text">{day.label}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <table className="sr-only">
          <caption>Local time in each time zone for the selected moment</caption>
          <thead>
            <tr>
              <th>Place</th>
              <th>Local time</th>
              <th>Offset</th>
            </tr>
          </thead>
          <tbody>
            {displayZones.map(({ zone, time, detail }) => (
              <tr key={`sr-${zone.id}`}>
                <td>{zone.label}</td>
                <td>{time}</td>
                <td>{detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="seo-copy">
        <h1>Time zone converter</h1>
        <p>
          Compare local times across the world, see daylight saving changes, and find a meeting time that works.
          Drag the green handle to move the selected moment. Your local time zone is detected automatically.
        </p>
        <h2>Cities and time zones</h2>
        <p>
          Convert timezones and find the best time for your meeting in {CITY_SEO_LIST}.
        </p>
      </section>
    </div>
  );
}

export function TimelineApp() {
  return (
    <Suspense
      fallback={
        <div className="zones-wrapper">
          <div className="zones-header">
            <p className="zones-daterange"><span>Time zone timeline</span></p>
          </div>
          <div className="zones-content loading" aria-busy="true" />
        </div>
      }
    >
      <Timeline />
    </Suspense>
  );
}
