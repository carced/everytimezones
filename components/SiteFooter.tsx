"use client";

import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer">
      © 2026 Every Time Zones
      {"  "}
      <Link href="/terms">Terms</Link>
      {"  "}
      <Link href="/privacy">Privacy</Link>
      {"  "}
      <button
        className="linkish"
        type="button"
        onClick={() => window.dispatchEvent(new Event("etz-open-help"))}
      >
        Help
      </button>
      {"  "}
      <Link href="/help">Support</Link>
    </footer>
  );
}
