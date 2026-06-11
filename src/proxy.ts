import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth;
export const proxy = auth;

export const config = {
  // Run proxy on all paths except API routes, static assets, and images
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
