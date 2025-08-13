import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Security headers
  const response = NextResponse.next()

  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("X-XSS-Protection", "1; mode=block")
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:;",
  )

  // Protected routes that require authentication
  const protectedRoutes = ["/accounts", "/api/accounts", "/api/transfers"]
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

  if (isProtectedRoute) {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      // Redirect to login for page routes
      if (!pathname.startsWith("/api")) {
        return NextResponse.redirect(new URL("/login", request.url))
      }
      // Return 401 for API routes
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    try {
      // Validate token
      const payload = JSON.parse(Buffer.from(token, "base64").toString())
      if (Date.now() > payload.exp) {
        // Token expired - clear cookie and redirect
        const response = pathname.startsWith("/api")
          ? NextResponse.json({ error: "Token expired" }, { status: 401 })
          : NextResponse.redirect(new URL("/login", request.url))

        response.cookies.delete("auth-token")
        return response
      }
    } catch (error) {
      // Invalid token
      const response = pathname.startsWith("/api")
        ? NextResponse.json({ error: "Invalid token" }, { status: 401 })
        : NextResponse.redirect(new URL("/login", request.url))

      response.cookies.delete("auth-token")
      return response
    }
  }

  // Redirect authenticated users away from login page
  if (pathname === "/login") {
    const token = request.cookies.get("auth-token")?.value
    if (token) {
      try {
        const payload = JSON.parse(Buffer.from(token, "base64").toString())
        if (Date.now() <= payload.exp) {
          return NextResponse.redirect(new URL("/accounts", request.url))
        }
      } catch (error) {
        // Invalid token, allow access to login
      }
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
}
