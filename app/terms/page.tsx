import type { Metadata } from "next";
import { AppChrome } from "@/components/AppChrome";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Terms for using the Every Time Zones converter.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <AppChrome light>
      <main className="page-content">
        <h1>Terms of use</h1>
        <p>Every Time Zones provides a free visual time zone converter. The service is offered as-is for personal and business planning.</p>
        <h2>Use of the site</h2>
        <p>You may use the timeline, meeting suggestions, and local people list without creating an account. Do not misuse the site or attempt to disrupt it.</p>
        <h2>Accuracy</h2>
        <p>Times are calculated from the IANA time zone database available in your browser, including daylight saving transitions. Confirm critical schedules independently.</p>
        <h2>Changes</h2>
        <p>These terms may be updated as the service changes. Continued use means you accept the current terms.</p>
      </main>
    </AppChrome>
  );
}
