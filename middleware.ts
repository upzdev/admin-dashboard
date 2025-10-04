import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from '@/lib/i18n/routing';
import { jwtDecode } from 'jwt-decode';
import { Locale } from '@/lib/i18n/config';

const intlMiddleware = createIntlMiddleware(routing);

export default function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Extract locale from pathname
  const pathnameSegments = pathname.split('/');
  const potentialLocale = pathnameSegments[1];
  const locale = routing.locales.includes(potentialLocale as Locale) 
    ? potentialLocale 
    : routing.defaultLocale;
  
  // Check if it's a dashboard or login route
  const isDashboard = pathname.includes('/dashboard');
  const isLogin = pathname.includes('/login');
  
  if (isDashboard || isLogin) {
    // Get token and check if valid
    const token = request.cookies.get('upz_access_token')?.value;
    let isValidToken = false;
    
    if (token) {
      try {
        const decoded = jwtDecode<{ exp: number }>(token);
        isValidToken = decoded.exp > Date.now() / 1000;
      } catch {
        isValidToken = false;
      }
    }
    
    // Redirect if needed
    if (!isValidToken && isDashboard) {
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    
    if (isValidToken && isLogin) {
      const redirectTo = request.nextUrl.searchParams.get('redirect');
      const dashboardUrl = new URL(redirectTo || `/${locale}/dashboard`, request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }
  
  // Apply internationalization
  return intlMiddleware(request);
}

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)'
};