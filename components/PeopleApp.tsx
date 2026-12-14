"use client";

import { FormEvent, useEffect, useState } from "react";
import { formatClock, formatLongDate } from "@/lib/time";
import { ZONE_CATALOG } from "@/lib/zones";

type Person = { id: string; name: string; zoneId: string };

const KEY = "etz-people";

export function PeopleApp() {
  const [people, setPeople] = useState<Person[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [name, setName] = useState("");
  const [zoneId, setZoneId] = useState("london");

  useEffect(() => {
    try {
      setPeople(JSON.parse(localStorage.getItem(KEY) || "[]") as Person[]);
    } catch {
      setPeople([]);
    }
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  function persist(next: Person[]) {
    setPeople(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    persist([...people, { id: `${Date.now()}`, name: name.trim(), zoneId }]);
    setName("");
  }

  return (
    <div className="panel">
      <h1>People</h1>
      <p>Add people and see the current local time in their city. This list stays on this device.</p>
      <form onSubmit={onSubmit}>
        <label htmlFor="person-name">Name</label>
        <input id="person-name" value={name} onChange={(event) => setName(event.target.value)} required />
        <label htmlFor="person-zone">City or time zone</label>
        <select id="person-zone" value={zoneId} onChange={(event) => setZoneId(event.target.value)}>
          {ZONE_CATALOG.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.label}
            </option>
          ))}
        </select>
        <p>
          <button className="btn btn-primary btn-xs" type="submit">Add person</button>
        </p>
      </form>
      {people.length === 0 && <p>No people added yet.</p>}
      {people.map((person) => {
        const zone = ZONE_CATALOG.find((item) => item.id === person.zoneId);
        const date = new Date(now);
        return (
          <div className="people-row" key={person.id}>
            <div>
              <strong>{person.name}</strong>
              <div>{zone ? `${zone.flag} ${zone.label}` : person.zoneId}</div>
              <div>
                {zone ? formatClock(date, zone.timeZone) : ""}
                {zone ? ` · ${formatLongDate(date, zone.timeZone)}` : ""}
              </div>
            </div>
            <button className="btn btn-primary btn-xs" type="button" onClick={() => persist(people.filter((item) => item.id !== person.id))}>
              Remove
            </button>
          </div>
        );
      })}
    </div>
  );
}
