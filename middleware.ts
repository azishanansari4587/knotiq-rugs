import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid'; // npm install uuid aur @types/uuid kar lena

export default function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // 1. Check karo ki 'visitor_id' cookie hai ya nahi
  const visitorId = request.cookies.get('visitor_id')?.value;

  if (!visitorId) {
    // 2. Agar nahi hai, to naya unique ID banao
    const newVisitorId = uuidv4();

    // 3. Cookie set karo (1 saal ke liye)
    response.cookies.set('visitor_id', newVisitorId, {
      httpOnly: true, // JavaScript isse read nahi kar payega (Security)
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 365, // 1 Year
      path: '/',
    });
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - admin (admin panel track karke fayda nahi)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|admin).*)',
  ],
};