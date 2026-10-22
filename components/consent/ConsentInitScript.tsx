import React from "react";
import { CONSENT_COOKIE_KEY, CONSENT_VERSION } from "@/lib/consent-config";

/**
 * ConsentInitScript
 *
 * Runs BEFORE any Google Tag (gtag / GTM) or Microsoft Clarity tag to establish:
 * 1. Google Consent Mode v2 default states (denied for tracking).
 * 2. Microsoft Clarity Consent v2 stub and default denied states.
 * 3. Immediate update if a returning user has saved consent in localStorage.
 * 4. Privacy redactions (ads_data_redaction, url_passthrough).
 */
export default function ConsentInitScript({ nonce }: { nonce?: string } = {}) {
  const initScript = `
    // --- 1. Google Consent Mode v2 Setup ---
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;

    gtag('consent', 'default', {
      'ad_storage': 'denied',
      'ad_user_data': 'denied',
      'ad_personalization': 'denied',
      'analytics_storage': 'denied',
      'functionality_storage': 'granted',
      'security_storage': 'granted',
      'wait_for_update': 500
    });
    gtag('set', 'ads_data_redaction', true);
    gtag('set', 'url_passthrough', true);

    // --- 2. Microsoft Clarity Consent v2 Setup & Stub ---
    window.clarity = window.clarity || function(){(window.clarity.q = window.clarity.q || []).push(arguments);};
    window.clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: 'denied'
    });

    // --- 3. Immediately apply saved choices for returning visitors before tags load ---
    try {
      var saved = localStorage.getItem('${CONSENT_COOKIE_KEY}');
      if (saved) {
        var c = JSON.parse(saved);
        if (c && c.version === ${CONSENT_VERSION}) {
          // Google Consent Mode update
          gtag('consent', 'update', {
            'analytics_storage': c.analytics ? 'granted' : 'denied',
            'ad_storage': c.marketing ? 'granted' : 'denied',
            'ad_user_data': c.marketing ? 'granted' : 'denied',
            'ad_personalization': c.marketing ? 'granted' : 'denied'
          });

          // Microsoft Clarity Consent update
          window.clarity('consentv2', {
            ad_Storage: c.marketing ? 'granted' : 'denied',
            analytics_Storage: c.analytics ? 'granted' : 'denied'
          });

          // If analytics is not granted, clear any existing Clarity cookies
          if (!c.analytics) {
            var cookies = ['_clck', '_clsk', 'CLID', 'MUID', 'MR', 'ANONCHK'];
            for (var i = 0; i < cookies.length; i++) {
              document.cookie = cookies[i] + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;';
            }
          }

          window.dataLayer.push({
            event: 'consent_updated',
            consent_analytics: !!c.analytics,
            consent_marketing: !!c.marketing
          });
        }
      }
    } catch (e) {}
  `;

  return (
    <script
      id="google-and-clarity-consent-mode-init"
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: initScript }}
    />
  );
}
