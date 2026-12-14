import type { Metadata } from "next";
import { AppChrome } from "@/components/AppChrome";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Every Time Zones handles information stored in your browser.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <AppChrome light>
      <main className="page-content">
        <h1>Privacy</h1>
        <p>Every Time Zones does not require an account. Timeline customization, people, and support drafts are stored in your browser on this device.</p>
        <h2>Information you enter</h2>
        <p>Names, cities, and support messages stay in local storage unless you choose to email support. Clearing site data removes them.</p>
        <h2>Analytics</h2>
        <p>Google Analytics is disabled unless a measurement ID is configured by the site operator. When enabled, it may collect standard usage information according to Google’s policies.</p>
        <h2>Contact</h2>
        <p>Questions can be sent to <a href="mailto:support@everytimezones.com">support@everytimezones.com</a>.</p>
      </main>
    </AppChrome>
  );
}
