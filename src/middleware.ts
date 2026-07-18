import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

const DEVELOPMENT_SECRET = "agentix-local-development-secret-not-for-production";

export async function middleware(request: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET || (process.env.NODE_ENV === "development" ? DEVELOPMENT_SECRET : undefined);

  if (!secret) {
    return NextResponse.redirect(new URL("/login?error=Configuration", request.url));
  }

  const token = await getToken({ req: request, secret });
  if (!token) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/research/library/:path*", "/admin/:path*"],
};
