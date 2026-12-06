import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth-session';
import { buildCspPolicy } from '@/lib/csp';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';
import {
  ROOT_DOMAIN,
  buildTargetSubdomainUrl,
  getStoreSubdomainFromHost,
  getTargetSubdomainForCountry,
  isBotUserAgent,
  isBypassHost,
  isProductionKnotiqHost,
  isValidStoreSubdomain,
  normalizeHostname,
} from '@/lib/geo-routing';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const hostname = normalizeHostname(host);
  const proto = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '');
  const storeSubdomain = getStoreSubdomainFromHost(host);

  // 0. HOST CANONICALIZATION
  // - Apex knotiqrugs.com -> 301 https://www.knotiqrugs.com
  // - http:// on any *.knotiqrugs.com -> 301 https:// on the SAME host (preserves country subdomains)
  if (isProductionKnotiqHost(hostname)) {
    if (hostname === ROOT_DOMAIN) {
      const canonicalTarget = new URL(
        pathname + request.nextUrl.search,
        `https://www.${ROOT_DOMAIN}`
      );
      return NextResponse.redirect(canonicalTarget, 301);
    }
    if (proto === 'http') {
      const httpsTarget = new URL(
        pathname + request.nextUrl.search,
        `https://${hostname}`
      );
      return NextResponse.redirect(httpsTarget, 301);
    }
  }

  // 1. RESTRICT /admin TO www HOST ONLY IN PRODUCTION
  if (pathname.startsWith('/admin')) {
    if (isProductionKnotiqHost(hostname) && storeSubdomain !== 'www') {
      return new NextResponse('Not Found', { status: 404 });
    }

    const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(sessionToken);

    if (pathname === '/admin/login') {
      if (session && session.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    } else {
      if (!session || session.role !== 'ADMIN') {
        const loginUrl = new URL('/admin/login', request.url);
        const safeCallback =
          pathname.startsWith('/') && !pathname.startsWith('//') && !pathname.startsWith('/\\')
            ? pathname
            : '/admin/dashboard';
        loginUrl.searchParams.set('callbackUrl', safeCallback);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  // 2. CHECK FOR PUBLIC API OR SYSTEM FILES TO BYPASS LOCALE & GEO LOGIC
  const isApiOrSystem =
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname.startsWith('/llms.txt') ||
    pathname.startsWith('/.well-known') ||
    pathname.startsWith('/admin');

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  // 2b. BLOCK DIRECT PUBLIC ACCESS TO INTERNAL [store] PATHS (e.g. /ae/..., /in/...)
  if (!isApiOrSystem && firstSegment && isValidStoreSubdomain(firstSegment)) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // 2c. GEO 307 REDIRECT ON www (behind GEO_REDIRECT_ENABLED === 'true', default OFF)
  const geoRedirectEnabled = process.env.GEO_REDIRECT_ENABLED === 'true';
  if (
    geoRedirectEnabled &&
    !isApiOrSystem &&
    !isBypassHost(host) &&
    storeSubdomain === 'www' &&
    !isBotUserAgent(request.headers.get('user-agent')) &&
    !request.cookies.get('geo_choice')?.value
  ) {
    const country =
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry');
    const targetSub = getTargetSubdomainForCountry(country);

    if (targetSub && targetSub !== 'www') {
      const targetUrl = buildTargetSubdomainUrl(
        targetSub,
        pathname,
        request.nextUrl.search
      );
      return NextResponse.redirect(targetUrl, {
        status: 307,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      });
    }
  }

  // 3. LOCALE RESOLUTION & ROUTE REWRITES
  let locale: string = DEFAULT_LOCALE;
  let isRewrite = false;
  let rewriteUrl: URL | null = null;

  if (!isApiOrSystem) {
    // Rule: Default locale prefix (/en or /en/...) is forbidden on external URLs -> 301 Redirect
    if (firstSegment === DEFAULT_LOCALE) {
      const remaining = segments.slice(1);
      const cleanPath = remaining.length === 0 ? '/' : `/${remaining.join('/')}`;
      const redirectUrl = new URL(cleanPath + request.nextUrl.search, request.url);
      return NextResponse.redirect(redirectUrl, 301);
    }

    // Check if path has a valid non-default locale prefix (e.g. /ar, /en-XA)
    let cleanPath = pathname;
    if (firstSegment && isValidLocale(firstSegment)) {
      locale = firstSegment;
      const remaining = segments.slice(1);
      cleanPath = remaining.length === 0 ? '/' : `/${remaining.join('/')}`;
    } else {
      locale = DEFAULT_LOCALE;
      cleanPath = pathname;
    }

    // Route all public/shop/cart/checkout/auth paths through internal /[store]/[locale]/...
    isRewrite = true;
    rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/${storeSubdomain}/${locale}${cleanPath === '/' ? '' : cleanPath}`;
  }

  // 4. GENERATE CRYPTOGRAPHIC NONCE & CSP HEADER
  const isAdminRoute = pathname.startsWith('/admin');
  const nonce = isAdminRoute ? Buffer.from(crypto.randomUUID()).toString('base64') : undefined;
  const requestHeaders = new Headers(request.headers);
  if (nonce) {
    requestHeaders.set('x-nonce', nonce);
  }
  requestHeaders.set('x-pathname', pathname);
  requestHeaders.set('x-locale', locale);
  // Anti-spoofing: always delete any client-supplied x-store-subdomain before setting
  requestHeaders.delete('x-store-subdomain');
  requestHeaders.set('x-store-subdomain', storeSubdomain);

  // Build unified CSP policy (nonce strictly scoped to admin; static allowed-origins for public/shop)
  const { policy: cspPolicy } = buildCspPolicy(nonce);
  requestHeaders.set('content-security-policy', cspPolicy);

  // 5. CREATE APPROPRIATE RESPONSE (Rewrite or Next)
  const response = isRewrite && rewriteUrl
    ? NextResponse.rewrite(rewriteUrl, {
        request: {
          headers: requestHeaders,
        },
      })
    : NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });

  // 6. USER COUNTRY COOKIE (Scoped strictly to cart & checkout; public pages remain Set-Cookie free)
  const isCartOrCheckout = /^\/(?:[a-zA-Z]{2}(?:-[a-zA-Z]{2})?\/)?(cart|checkout)(?:\/|$)/.test(pathname);
  if (isCartOrCheckout) {
    const userCountry = request.cookies.get('user-country')?.value;
    if (!userCountry) {
      const detectedCountry =
        request.headers.get('x-vercel-ip-country') ||
        request.headers.get('cf-ipcountry') ||
        'IN';
      response.cookies.set('user-country', detectedCountry, {
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        sameSite: 'lax',
      });
    }
  }

  // 8. CORE SECURITY HEADERS & CSP
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');

  const isReportOnly = process.env.CSP_REPORT_ONLY === 'true';
  if (!pathname.startsWith('/api/')) {
    response.headers.set(
      isReportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
      cspPolicy
    );
  }

  // 9. PREVIEW & OPTIONAL SUBDOMAIN NOINDEX GUARD
  const isPreviewHost =
    hostname.endsWith('.vercel.app') || process.env.VERCEL_ENV === 'preview';
  const isSubdomainNoindex =
    process.env.GEO_SUBDOMAINS_NOINDEX === 'true' && storeSubdomain !== 'www';
  if (isPreviewHost || isSubdomainNoindex) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static chunks)
     * - _next/image (image optimization)
     * - favicon.ico, robots.txt, sitemap.xml, llms.txt (root SEO & metadata files)
     * - static image/font/doc/asset extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf|txt|xml|woff|woff2|ttf|eot|css|js|map)$).*)',
  ],
};
