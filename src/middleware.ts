import { withAuth } from "next-auth/middleware"

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl

        // Public routes that don't require authentication
        const publicRoutes = ['/auth/signin', '/auth/signup']
        
        if (publicRoutes.includes(pathname)) {
          return true
        }

        // API routes that don't require authentication
        if (pathname.startsWith('/api/auth') || pathname.startsWith('/api/zones') || pathname === '/api/users') {
          return true
        }

        // Admin-only routes
        if (pathname.startsWith('/admin')) {
          return token?.role === 'ADMIN'
        }

        // All other routes require authentication
        return !!token
      },
    },
    pages: {
      signIn: '/auth/signin',
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
