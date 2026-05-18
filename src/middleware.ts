import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = createMiddlewareClient ? NextResponse.next() : NextResponse.next()
  
  try {
    const supabase = createMiddlewareClient({ req, res })
    const { data: { session } } = await supabase.auth.getSession()

    const isAuthRoute      = req.nextUrl.pathname.startsWith('/auth')
    const isDashboardRoute = req.nextUrl.pathname.startsWith('/dashboard')
    const isApiRoute       = req.nextUrl.pathname.startsWith('/api')
    const isPublic         = req.nextUrl.pathname === '/'

    // Redirect unauthenticated users away from dashboard
    if (isDashboardRoute && !session) {
      return NextResponse.redirect(new URL('/auth/login', req.url))
    }

    // Redirect authenticated users away from auth pages
    if (isAuthRoute && session) {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    return res
  } catch {
    // On middleware error, allow request to proceed (API routes handle auth independently)
    return res
  }
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/auth/:path*',
    '/api/((?!_next|favicon).*)',
  ],
}
