"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <Link className="navbar-brand" href="/">
        <svg className="brand-mark" viewBox="0 0 339 132.65" aria-hidden="true">
          <rect height="24.75" rx="9.9" width="255.13" x="34.69" y="107.9" />
          <rect height="24.75" rx="9.9" width="255.13" x="83.87" y="53.95" />
          <rect height="24.75" rx="9.9" width="255.13" />
        </svg>
        Every Time Zone
      </Link>
      <p className="navbar-slogan">
        <Link href="/">
          Never warp your brain with
          <br />
          time zone math again.
        </Link>
      </p>
      <button
        className="nav-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((value) => !value)}
      >
        Menu
      </button>
      <nav id="site-nav" className={`nav-links${open ? " open" : ""}`} aria-label="Primary">
        <div className="nav-group">
          <Link className={pathname === "/" ? "active" : ""} href="/" title="Time Zone Converter — find the best time for a meeting by seeing time zones differences visually">
            Timeline
          </Link>
          <Link className={pathname === "/meetings" ? "active" : ""} href="/meetings">
            Meetings
          </Link>
          <Link className={pathname === "/people" ? "active" : ""} href="/people">
            People
          </Link>
        </div>
      </nav>
    </header>
  );
}
