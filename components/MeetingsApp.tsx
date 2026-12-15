"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { encodeShare, formatClock, formatLongDate, utcMidnight, zonedParts } from "@/lib/time";
import { DEFAULT_ZONES, ZONE_CATALOG, type ZoneDef } from "@/lib/zones";

export function MeetingsApp() {
  const [selected, setSelected] = useState<string[]>(["eastern", "london", "tokyo"]);
  const [duration, setDuration] = useState(60);
  const [ready, setReady] = useState(false);
  const [localZone, setLocalZone] = useState("UTC");

  useEffect(() => {
    setLocalZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    setReady(true);
  }, []);

  const zones = selected
    .map((id) => ZONE_CATALOG.find((zone) => zone.id === id) ?? DEFAULT_ZONES.find((zone) => zone.id === id))
    .filter((zone): zone is ZoneDef => Boolean(zone));

  const suggestions = useMemo(() => {
    if (!ready || zones.length === 0) return [];
    const start = Date.now();
    const results: { ms: number; score: number }[] = [];
    for (let step = 1; step <= 7 * 24 * 2; step += 1) {
      const ms = start + step * 30 * 60000;
      const date = new Date(ms);
      let score = 0;
      let ok = true;
      for (const zone of zones) {
        const parts = zonedParts(date, zone.timeZone);
        const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
        if (weekday === 0 || weekday === 6) ok = false;
        if (parts.hour >= 9 && parts.hour < 17) score += 2;
        else if (parts.hour >= 8 && parts.hour < 19) score += 1;
        else score -= 2;
      }
      if (ok) results.push({ ms, score });
    }
    return results.sort((a, b) => b.score - a.score || a.ms - b.ms).slice(0, 8);
  }, [zones, ready]);

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <div className="panel">
      <h1>Meetings</h1>
      <p>Choose the places that need to meet. Suggested times prefer weekday hours from 9:00 to 17:00 in each place.</p>
      <div className="chip-row">
        {DEFAULT_ZONES.map((zone) => (
          <button
            key={zone.id}
            type="button"
            className={`chip${selected.includes(zone.id) ? " on" : ""}`}
            aria-pressed={selected.includes(zone.id)}
            onClick={() => toggle(zone.id)}
          >
            {zone.flag} {zone.label}
          </button>
        ))}
      </div>
      <label htmlFor="duration">Meeting length in minutes</label>
      <input
        id="duration"
        type="number"
        min={15}
        max={240}
        step={15}
        value={duration}
        onChange={(event) => setDuration(Number(event.target.value) || 60)}
      />
      <h2>Suggested times</h2>
      {suggestions.map((item) => {
        const date = new Date(item.ms);
        const parts = zonedParts(date, "UTC");
        const href = `/?t=${encodeURIComponent(encodeShare(utcMidnight(parts.year, parts.month, parts.day), item.ms))}`;
        return (
          <article className="suggest-row" key={item.ms}>
            <div>
              <strong>{formatLongDate(date, localZone)}</strong>
              <div>
                {zones.map((zone) => (
                  <span key={zone.id}>
                    {zone.label}: {formatClock(date, zone.timeZone)}
                    {" · "}
                  </span>
                ))}
              </div>
              <small>{duration} minutes</small>
            </div>
            <Link href={href}>View on timeline</Link>
          </article>
        );
      })}
    </div>
  );
}
