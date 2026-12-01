/**
 * Content Security Policy (CSP) Configuration
 * Site: knotiqrugs.com
 *
 * Implements strict, structured CSP Level 3 with:
 * - Dynamic request nonce ('nonce-<base64>') + 'strict-dynamic'
 * - Complete origins for Google Tag Manager, GA4 (G-8757704NY1, GT-NM2G44SD), DoubleClick, Ads
 * - Complete origins for Microsoft Clarity (clarity.ms, scripts.clarity.ms, c.bing.com, bat.bing.com)
 * - Metricool Analytics Tracker (HTTPS + WebSockets)
 * - Web Workers & Child iframes (worker-src / child-src 'self' blob:)
 * - Retains all existing origins for Cloudinary, Stripe, Razorpay, Unsplash, Google Fonts
 */

export interface CspDirectives {
  [directive: string]: string[];
}

export function buildCspPolicy(nonce?: string): {
  policy: string;
  directives: CspDirectives;
} {
  const isDev = process.env.NODE_ENV === "development";

  const scriptSources = [
    "'self'",
    "'unsafe-eval'",
    // Google Tag Manager, GA4 & Google Ads/DoubleClick
    "https://*.googletagmanager.com",
    "https://www.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://www.google-analytics.com",
    "https://pagead2.googlesyndication.com",
    "https://adservice.google.com",
    // Microsoft Clarity & Bing Ads telemetry
    "https://www.clarity.ms",
    "https://*.clarity.ms",
    "https://scripts.clarity.ms",
    "https://bat.bing.com",
    // Metricool Analytics Tracker
    "https://tracker.metricool.com",
    "https://*.metricool.com",
    // Meta / Facebook Pixel (if loaded via GTM)
    "https://connect.facebook.net",
    // Payment Gateways
    "https://checkout.razorpay.com",
    "https://*.razorpay.com",
    "https://js.stripe.com",
    "https://*.stripe.com",
    // Cloudinary Upload Widget & Scripts
    "https://widget.cloudinary.com",
    "https://*.cloudinary.com",
    "https://upload-widget.cloudinary.com",
    // CDNs
    "https://cdnjs.cloudflare.com",
    // Cloudflare Web Analytics
    "https://static.cloudflareinsights.com",
    "https://cloudflareinsights.com",
  ];

  if (nonce) {
    scriptSources.push(`'nonce-${nonce}'`);
    scriptSources.push("'strict-dynamic'");
    // 'unsafe-inline' is ignored by modern browsers when nonce is present,
    // but acts as fallback for older browsers
    scriptSources.push("'unsafe-inline'");
  } else {
    scriptSources.push("'unsafe-inline'");
  }

  const directives: CspDirectives = {
    "default-src": ["'self'"],
    "script-src": scriptSources,
    "script-src-elem": scriptSources,
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      // CDNs & Stock imagery
      "https://res.cloudinary.com",
      "https://*.cloudinary.com",
      "https://images.unsplash.com",
      "https://images.pexels.com",
      // Google Analytics & Tag Manager & DoubleClick & Google Ads
      "https://*.google-analytics.com",
      "https://*.googletagmanager.com",
      "https://*.g.doubleclick.net",
      "https://*.google.com",
      "https://pagead2.googlesyndication.com",
      "https://adservice.google.com",
      "https://googleads.g.doubleclick.net",
      // Microsoft Clarity & Bing telemetry
      "https://*.clarity.ms",
      "https://c.bing.com",
      "https://*.bing.com",
      "https://bat.bing.com",
      // Metricool tracking pixel / beacon
      "https://tracker.metricool.com",
      "https://*.metricool.com",
      // Meta / Facebook Pixel
      "https://www.facebook.com",
      "https://*.facebook.com",
      // Payment providers
      "https://*.stripe.com",
      "https://*.razorpay.com",
    ],
    "connect-src": [
      "'self'",
      "blob:",
      // Google Analytics (region1, telemetry, endpoints, Ads signals)
      "https://*.google-analytics.com",
      "https://*.analytics.google.com",
      "https://*.googletagmanager.com",
      "https://*.g.doubleclick.net",
      "https://*.google.com",
      "https://pagead2.googlesyndication.com",
      "https://adservice.google.com",
      "https://googleads.g.doubleclick.net",
      // Microsoft Clarity & Bing telemetry
      "https://*.clarity.ms",
      "https://c.bing.com",
      "https://*.bing.com",
      "https://bat.bing.com",
      // Metricool telemetry & live WebSockets
      "https://tracker.metricool.com",
      "https://*.metricool.com",
      "wss://tracker.metricool.com",
      "wss://*.metricool.com",
      // Meta / Facebook Pixel telemetry
      "https://connect.facebook.net",
      "https://*.facebook.com",
      // Payment & backend APIs
      "https://api.razorpay.com",
      "https://*.razorpay.com",
      "https://lumberjack.razorpay.com",
      "https://api.stripe.com",
      "https://*.stripe.com",
      "https://checkout.stripe.com",
      // Cloudinary APIs & Upload endpoints
      "https://res.cloudinary.com",
      "https://api.cloudinary.com",
      "https://*.cloudinary.com",
      "https://widget.cloudinary.com",
      "https://upload-widget.cloudinary.com",
      // Cloudflare Web Analytics beacon
      "https://cloudflareinsights.com",
      "https://*.cloudflareinsights.com",
      // Local development HMR & WebSockets
      ...(isDev
        ? ["ws://localhost:*", "http://localhost:*", "ws://127.0.0.1:*", "http://127.0.0.1:*"]
        : []),
    ],
    "worker-src": ["'self'", "blob:"],
    "child-src": ["'self'", "blob:"],
    "frame-src": [
      "'self'",
      // Google Tag Manager preview & DoubleClick
      "https://www.googletagmanager.com",
      "https://td.doubleclick.net",
      "https://bid.g.doubleclick.net",
      // Meta / Facebook
      "https://www.facebook.com",
      "https://*.facebook.com",
      // Payment Gateways
      "https://checkout.razorpay.com",
      "https://api.razorpay.com",
      "https://*.razorpay.com",
      "https://js.stripe.com",
      "https://*.stripe.com",
      "https://checkout.stripe.com",
      // Cloudinary Upload Widget iframe
      "https://widget.cloudinary.com",
      "https://*.cloudinary.com",
      "https://upload-widget.cloudinary.com",
    ],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "media-src": ["'self'", "https://res.cloudinary.com", "https://*.cloudinary.com"],
    "frame-ancestors": ["'self'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'", "https://checkout.stripe.com", "https://api.razorpay.com"],
    "object-src": ["'none'"],
  };

  const policy = Object.entries(directives)
    .map(([directive, sources]) => `${directive} ${sources.join(" ")}`)
    .join("; ");

  return { policy, directives };
}
