import Script from "next/script";

/**
 * Google Analytics 4 loader.
 * Analytics stays disabled until NEXT_PUBLIC_GA_MEASUREMENT_ID is set.
 * Do not hardcode a Measurement ID.
 */
export function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!measurementId) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId.replace(/'/g, "")}');`}
      </Script>
    </>
  );
}
