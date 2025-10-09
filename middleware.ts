// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';
// import createIntlMiddleware from 'next-intl/middleware';
// import { routing } from '@/lib/i18n/routing';
// import { jwtDecode } from 'jwt-decode';
// import { Locale } from '@/lib/i18n/config';

// const intlMiddleware = createIntlMiddleware(routing);

// export default function middleware(request: NextRequest) {
//   const pathname = request.nextUrl.pathname;

//   // Extract locale from pathname
//   const pathnameSegments = pathname.split('/');
//   const potentialLocale = pathnameSegments[1];
//   const locale = routing.locales.includes(potentialLocale as Locale)
//     ? potentialLocale
//     : routing.defaultLocale;

//   // Check if it's a dashboard or login route
//   const isDashboard = pathname.includes('/dashboard');
//   const isLogin = pathname.includes('/login');

//   if (isDashboard || isLogin) {
//     // Get token and check if valid
//     const token = request.cookies.get('upz_access_token')?.value;
//     let isValidToken = false;

//     if (token) {
//       try {
//         const decoded = jwtDecode<{ exp: number }>(token);
//         isValidToken = decoded.exp > Date.now() / 1000;
//       } catch {
//         isValidToken = false;
//       }
//     }

//     // Redirect if needed
//     if (!isValidToken && isDashboard) {
//       const loginUrl = new URL(`/${locale}/login`, request.url);
//       loginUrl.searchParams.set('redirect', pathname);
//       return NextResponse.redirect(loginUrl);
//     }

//     if (isValidToken && isLogin) {
//       const redirectTo = request.nextUrl.searchParams.get('redirect');
//       const dashboardUrl = new URL(redirectTo || `/${locale}/dashboard`, request.url);
//       return NextResponse.redirect(dashboardUrl);
//     }
//   }

//   // Apply internationalization
//   return intlMiddleware(request);
// }

// export const config = {
//   matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)'
// };

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";
import { jwtDecode } from "jwt-decode";
import { Locale } from "@/lib/i18n/config";

const intlMiddleware = createIntlMiddleware(routing);

// Define public routes that don't require authentication
const publicRoutes = ["/login", "/register", "/forgot-password"];

export default function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Extract locale from pathname
  const pathnameSegments = pathname.split("/");
  const potentialLocale = pathnameSegments[1];
  const locale = routing.locales.includes(potentialLocale as Locale)
    ? (potentialLocale as Locale)
    : routing.defaultLocale;

  // Get the path without locale
  const pathWithoutLocale = pathname.replace(`/${locale}`, "") || "/";

  // Check if it's a public route
  const isPublicRoute = publicRoutes.some((route) =>
    pathWithoutLocale.startsWith(route),
  );

  // Check if it's a dashboard route (protected route)
  const isDashboardRoute = pathWithoutLocale.startsWith("/dashboard");

  // If it's a protected route, check authentication
  if (isDashboardRoute) {
    const token = request.cookies.get("upz_access_token")?.value;
    let isValidToken = false;

    if (token) {
      try {
        const decoded = jwtDecode<{ exp: number }>(token);
        // Check if token is not expired
        isValidToken = decoded.exp * 1000 > Date.now(); // JWT exp is in seconds, Date.now() is in ms
      } catch (error) {
        console.error("Token decode error:", error);
        isValidToken = false;
      }
    }

    // Redirect to login if token is invalid
    if (!isValidToken) {
      const loginUrl = new URL(`/${locale}/login`, request.url);
      // Preserve the original path for redirect after login
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If user is authenticated and trying to access login page
  if (isPublicRoute && pathWithoutLocale === "/login") {
    const token = request.cookies.get("upz_access_token")?.value;

    if (token) {
      try {
        const decoded = jwtDecode<{ exp: number }>(token);
        const isValidToken = decoded.exp * 1000 > Date.now();

        if (isValidToken) {
          // Redirect to dashboard or the redirect param
          const redirectTo = request.nextUrl.searchParams.get("redirect");
          const dashboardUrl = redirectTo
            ? new URL(redirectTo, request.url)
            : new URL(`/${locale}/dashboard`, request.url);
          return NextResponse.redirect(dashboardUrl);
        }
      } catch {
        // Invalid token, let them access login page
      }
    }
  }

  // Apply internationalization middleware
  return intlMiddleware(request);
}

export const config = {
  // Match all routes except static files and API routes
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).+)"],
};
