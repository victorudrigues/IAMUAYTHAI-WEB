import { type NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/login'];

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    const role = request.cookies.get('auth-role')?.value;
    if (role) {
      const dest =
        role === 'Admin' ? '/admin' : role === 'Teacher' ? '/teacher' : '/student';
      return NextResponse.redirect(new URL(dest, request.url));
    }
    return NextResponse.next();
  }

  if (pathname === '/') return NextResponse.next();

  const role = request.cookies.get('auth-role')?.value;
  if (!role) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname.startsWith('/admin') && role !== 'Admin') {
    const dest = role === 'Teacher' ? '/teacher' : '/student';
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
