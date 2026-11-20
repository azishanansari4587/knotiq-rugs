"use client";

import Script from "next/script";

const GA_MEASUREMENT_ID =
    process.env.NEXT_PUBLIC_GA_ID ||
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
    "G-8757704NY1";
const CLARITY_PROJECT_ID =
    process.env.NEXT_PUBLIC_CLARITY_ID ||
    process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID ||
    "z1lp1q9x3h";
const METRICOOL_HASH =
    process.env.NEXT_PUBLIC_METRICOOL_HASH ||
    "d970f7ea55b9bb873f78fcc062d603ed";

export default function Analytics({ nonce }: { nonce?: string } = {}) {
    return (
        <>
            {/* --- Google Analytics 4 --- */}
            {GA_MEASUREMENT_ID && (
                <>
                    <Script
                        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                        strategy="afterInteractive"
                        nonce={nonce}
                    />
                    <Script id="google-analytics" strategy="afterInteractive" nonce={nonce}>
                        {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', {
                page_path: window.location.pathname,
              });
            `}
                    </Script>
                </>
            )}

            {/* --- Microsoft Clarity (lazyOnload to prevent blocking main-thread hydration and improve INP) --- */}
            {CLARITY_PROJECT_ID && (
                <Script id="microsoft-clarity" strategy="lazyOnload" nonce={nonce}>
                    {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
          `}
                </Script>
            )}

            {/* --- Metricool Tracker --- */}
            {METRICOOL_HASH && (
                <Script id="metricool-tracker" strategy="afterInteractive" nonce={nonce}>
                    {`
            function loadScript(a){var b=document.getElementsByTagName("head")[0],c=document.createElement("script");c.type="text/javascript",c.src="https://tracker.metricool.com/resources/be.js",c.onreadystatechange=a,c.onload=a,b.appendChild(c)}loadScript(function(){beTracker.t({hash:"${METRICOOL_HASH}"})});
          `}
                </Script>
            )}
        </>
    );
}
