import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth-session';
import { buildCspPolicy } from '@/lib/csp';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 0. HOST CANONICALIZATION (Single-hop 301 redirect to https://www.knotiqrugs.com)
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const proto = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '');
  const isProductionDomain = host === 'knotiqrugs.com' || host === 'www.knotiqrugs.com';
  if (isProductionDomain && (host === 'knotiqrugs.com' || proto === 'http')) {
    const canonicalTarget = new URL(
      request.nextUrl.pathname + request.nextUrl.search,
      'https://www.knotiqrugs.com'
    );
    return NextResponse.redirect(canonicalTarget, 301);
  }


  // 1. ADMIN ROUTE PROTECTION (Bypasses locale handling)
  if (pathname.startsWith('/admin')) {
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

  // 2. CHECK FOR PUBLIC API OR SYSTEM FILES TO BYPASS LOCALE LOGIC
  const isApiOrSystem =
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname.startsWith('/llms.txt') ||
    pathname.startsWith('/admin');

  // 3. LOCALE RESOLUTION & ROUTE REWRITES
  let locale: string = DEFAULT_LOCALE;
  let isRewrite = false;
  let rewriteUrl: URL | null = null;

  if (!isApiOrSystem) {
    const segments = pathname.split('/').filter(Boolean);
    const firstSegment = segments[0];

    // Rule: Default locale prefix (/en or /en/...) is forbidden on external URLs -> 301 Redirect
    if (firstSegment === DEFAULT_LOCALE) {
      const remaining = segments.slice(1);
      const cleanPath = remaining.length === 0 ? '/' : `/${remaining.join('/')}`;
      const redirectUrl = new URL(cleanPath + request.nextUrl.search, request.url);
      return NextResponse.redirect(redirectUrl, 301);
    }

    // Check if path has a valid non-default locale prefix (e.g. /ar, /en-XA)
    if (firstSegment && isValidLocale(firstSegment)) {
      locale = firstSegment;
      // Valid prefix passes through directly to app/[locale]/(shop)/...
    } else {
      // No locale prefix (e.g. /rugs, /) -> default to 'en'
      locale = DEFAULT_LOCALE;
      isRewrite = true;
      rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`;
    }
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

  // 6. VISITOR TRACKING COOKIE
  const visitorId = request.cookies.get('visitor_id')?.value;
  if (!visitorId) {
    const newVisitorId = uuidv4();
    response.cookies.set('visitor_id', newVisitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 Year
      path: '/',
    });
  }

  // 7. USER COUNTRY COOKIE (from x-vercel-ip-country or Cloudflare)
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

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon)
     * - static image/asset extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf)$).*)',
  ],
};