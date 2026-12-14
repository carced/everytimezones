import type { Metadata } from "next";
import { AppChrome } from "@/components/AppChrome";
import { MeetingsApp } from "@/components/MeetingsApp";

export const metadata: Metadata = {
  title: "Meeting times across time zones",
  description: "Pick cities and see suggested meeting times that fall within local business hours.",
  alternates: { canonical: "/meetings" },
};

export default function MeetingsPage() {
  return (
    <AppChrome>
      <main>
        <MeetingsApp />
      </main>
    </AppChrome>
  );
}
