export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/habits/:path*", "/stats/:path*", "/settings/:path*"],
};
