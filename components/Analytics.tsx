import Script from "next/script";

const GTM_ID = "GTM-KL2LFFW6";

/**
 * Google Tag Manager loader for GTM-KL2LFFW6.
 */
export function Analytics() {
  return (
    <>
      <Script id="gtm-data-layer" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        strategy="afterInteractive"
      />
    </>
  );
}
