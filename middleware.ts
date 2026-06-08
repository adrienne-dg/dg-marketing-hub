import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'workspace_auth';
const COOKIE_VALUE = '1';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow login page and auth API routes
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/api/auth')
  ) {
    return NextResponse.next();
  }

  const auth = req.cookies.get(COOKIE_NAME);
  if (auth?.value === COOKIE_VALUE) {
    return NextResponse.next();
  }

  // Redirect to login
  const loginUrl = new URL('/login', req.url);
  loginUrl.searchParams.set('from', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
