import type { Metadata, Viewport } from "next";
import { Analytics } from "@/components/Analytics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://everytimezones.com"),
  title: {
    default: "Every Time Zones: time zone converter and meeting time finder",
    template: "%s · Every Time Zones",
  },
  description:
    "Compare time zones visually, check daylight saving differences, and find a meeting time that works across cities.",
  applicationName: "Every Time Zones",
  keywords: [
    "time zone converter",
    "time zones",
    "world clock",
    "meeting planner",
    "daylight saving time",
    "UTC",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://everytimezones.com",
    siteName: "Every Time Zones",
    title: "Every Time Zones Converter",
    description:
      "Compare time zones visually and find a meeting time across cities, with daylight saving time handled automatically.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Every Time Zones Converter",
    description: "Compare time zones visually and find a meeting time across cities.",
  },
  robots: { index: true, follow: true },
  verification: {
    google: "3JUo7iIZs9nhu0X2Ed7BlDxu27ppOTTJyMKzNJ4--48",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e054d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Every Time Zones",
    url: "https://everytimezones.com",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    description:
      "A visual time zone converter for comparing local times and finding meeting hours across cities.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
