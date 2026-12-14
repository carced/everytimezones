import type { Metadata } from "next";
import { AppChrome } from "@/components/AppChrome";

export const metadata: Metadata = {
  title: "Help",
  description: "How to compare time zones, share a selected time, and customize the timeline.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return (
    <AppChrome light>
      <main className="page-content">
        <h1>Help</h1>
        <h2>Compare times</h2>
        <p>Drag the green handle, tap a point on the timeline, or use the left and right arrow keys to move the selected time in 15-minute steps.</p>
        <h2>Change the date</h2>
        <p>Select the date range above the timeline and choose another day.</p>
        <h2>Share a time</h2>
        <p>Share Link copies a URL that opens the same selected moment. Share iCal downloads a calendar file for that moment.</p>
        <h2>Customize</h2>
        <p>Add, remove, or reorder cities. The selection is saved on this device.</p>
        <p>Email <a href="mailto:support@everytimezones.com">support@everytimezones.com</a> if you need more help.</p>
      </main>
    </AppChrome>
  );
}
