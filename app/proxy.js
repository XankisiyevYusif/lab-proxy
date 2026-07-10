import { NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "token";
const AUTH_API_URL = "http://localhost:8080/api/me";

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const authCookie = request.cookies.get(AUTH_COOKIE_NAME);

  if (!authCookie) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  try {
    const cookieHeader = request.headers.get("cookie");

    const response = await fetch(AUTH_API_URL, {
      method: "GET",
      headers: {
        cookie: cookieHeader ?? "",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }

    const user = await response.json();

    if (pathname.startsWith("/admin") && user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/auth", request.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};