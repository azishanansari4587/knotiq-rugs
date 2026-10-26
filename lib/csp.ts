/**
 * Content Security Policy (CSP) Configuration
 * Site: knotiqrugs.com
 *
 * Implements strict, structured CSP Level 3 with:
 * - Dynamic request nonce ('nonce-<base64>') + 'strict-dynamic'
 * - Complete origins for Google Tag Manager, GA4 (G-8757704NY1, GT-NM2G44SD), DoubleClick
 * - Complete origins for Microsoft Clarity (clarity.ms, scripts.clarity.ms, c.bing.com)
 * - Retains all existing origins for Cloudinary, Stripe, Razorpay, Unsplash, Google Fonts
 */

export interface CspDirectives {
  [directive: string]: string[];
}

export function buildCspPolicy(nonce?: string): {
  policy: string;
  directives: CspDirectives;
} {
  const scriptSources = [
    "'self'",
    "'unsafe-eval'",
    // Google Tag Manager & GA4
    "https://*.googletagmanager.com",
    "https://www.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://www.google-analytics.com",
    // Microsoft Clarity
    "https://www.clarity.ms",
    "https://*.clarity.ms",
    "https://scripts.clarity.ms",
    // Payment Gateways
    "https://checkout.razorpay.com",
    "https://*.razorpay.com",
    "https://js.stripe.com",
    "https://*.stripe.com",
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
      "https://images.unsplash.com",
      "https://images.pexels.com",
      // Google Analytics & Tag Manager & DoubleClick
      "https://*.google-analytics.com",
      "https://*.googletagmanager.com",
      "https://*.g.doubleclick.net",
      "https://*.google.com",
      // Microsoft Clarity & Bing telemetry
      "https://*.clarity.ms",
      "https://c.bing.com",
      // Payment providers
      "https://*.stripe.com",
      "https://*.razorpay.com",
    ],
    "connect-src": [
      "'self'",
      // Google Analytics (region1, telemetry, endpoints)
      "https://*.google-analytics.com",
      "https://*.analytics.google.com",
      "https://*.googletagmanager.com",
      "https://*.g.doubleclick.net",
      "https://*.google.com",
      // Microsoft Clarity & Bing telemetry
      "https://*.clarity.ms",
      "https://c.bing.com",
      // Payment & backend APIs
      "https://api.razorpay.com",
      "https://*.razorpay.com",
      "https://lumberjack.razorpay.com",
      "https://api.stripe.com",
      "https://*.stripe.com",
      "https://checkout.stripe.com",
      "https://res.cloudinary.com",
    ],
    "frame-src": [
      "'self'",
      // Google Tag Manager preview & DoubleClick
      "https://www.googletagmanager.com",
      "https://td.doubleclick.net",
      // Payment Gateways
      "https://checkout.razorpay.com",
      "https://api.razorpay.com",
      "https://*.razorpay.com",
      "https://js.stripe.com",
      "https://*.stripe.com",
      "https://checkout.stripe.com",
    ],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "media-src": ["'self'", "https://res.cloudinary.com"],
    "frame-ancestors": ["'self'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "object-src": ["'none'"],
  };

  const policy = Object.entries(directives)
    .map(([directive, sources]) => `${directive} ${sources.join(" ")}`)
    .join("; ");

  return { policy, directives };
}
