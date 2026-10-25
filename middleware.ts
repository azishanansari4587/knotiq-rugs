import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth-session';
import { buildCspPolicy } from '@/lib/csp';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. ADMIN ROUTE PROTECTION
  if (pathname.startsWith('/admin')) {
    const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(sessionToken);

    if (pathname === '/admin/login') {
      // If already authenticated as ADMIN, redirect straight to dashboard
      if (session && session.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
      // Allow unauthenticated staff to reach /admin/login
    } else {
      if (!session || session.role !== 'ADMIN') {
        const loginUrl = new URL('/admin/login', request.url);
        // Prevent open redirect: only store valid relative paths starting with /
        const safeCallback = pathname.startsWith('/') && !pathname.startsWith('//') && !pathname.startsWith('/\\')
          ? pathname
          : '/admin/dashboard';
        loginUrl.searchParams.set('callbackUrl', safeCallback);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  // 2. GENERATE CRYPTOGRAPHIC NONCE & CSP HEADER
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('x-pathname', pathname);

  // Build unified CSP policy
  const { policy: cspPolicy } = buildCspPolicy(nonce);
  requestHeaders.set('content-security-policy', cspPolicy);

  // Create response with modified request headers so Next.js can pass nonce to layout/scripts
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // 3. VISITOR TRACKING COOKIE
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

  // 4. CORE SECURITY HEADERS & CSP
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');

  // Enforce CSP (or Report-Only if CSP_REPORT_ONLY=true is set in environment)
  const isReportOnly = process.env.CSP_REPORT_ONLY === 'true';
  response.headers.set(
    isReportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    cspPolicy
  );

  // 5. USER COUNTRY COOKIE (from x-vercel-ip-country)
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
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};