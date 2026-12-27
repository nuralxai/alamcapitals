import type { NextConfig } from "next";
const csp = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
  "font-src 'self'", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", // The registration form is answered with a redirect to WhatsApp.
  "form-action 'self' https://wa.me https://api.whatsapp.com https://web.whatsapp.com", "object-src 'none'",
].join("; ");
const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["nodemailer"], // stays a package of its own, so that deploy/alert-setup.mjs can use it too
  // alamcap.com (no www) goes to the one address that is indexed. Only applies if the proxy passes the Host header on.
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "alamcap.com" }], destination: "https://www.alamcap.com/:path*", permanent: true },
      ...(process.env.NEXT_PUBLIC_OFFER_OPEN === "1" ? [{ source: "/invest", destination: "/investors", permanent: false }] : []),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: csp },
      // One week to begin with. Browsers only honour it over HTTPS. Raise it once HTTPS has proved stable.
      { key: "Strict-Transport-Security", value: "max-age=604800" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }, { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }, { key: "Referrer-Policy", value: "same-origin" }] }];
  },
};
export default config;
