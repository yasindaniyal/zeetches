import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if we're accessing an admin route
  if (pathname.startsWith('/admin')) {
    // Allow access to login page and auth API
    if (pathname === '/admin/login' || pathname.startsWith('/api/admin/auth')) {
      return NextResponse.next()
    }

    // Check admin session cookie
    const adminSession = request.cookies.get('admin_session')

    if (!adminSession || adminSession.value !== 'true') {
      const loginUrl = new URL('/admin/login', request.url)
      // Pass the original URL as a redirect query parameter if wanted
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
