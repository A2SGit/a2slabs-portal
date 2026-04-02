import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get("crm_session")
  const isLoggedIn = !!sessionCookie?.value

  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/dashboard") ||
    request.nextUrl.pathname.startsWith("/leads") ||
    request.nextUrl.pathname.startsWith("/users") ||
    request.nextUrl.pathname.startsWith("/progress") ||
    request.nextUrl.pathname.startsWith("/upload") ||
    request.nextUrl.pathname === "/"

  const isLoginPage = request.nextUrl.pathname === "/login"

  // Not logged in → redirect to login
  if (!isLoggedIn && isProtectedRoute) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Already logged in → redirect away from login
  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
