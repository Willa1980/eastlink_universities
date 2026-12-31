import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https: blob:",
      "font-src 'self' https://fonts.gstatic.com",
      "connect-src 'self' https://www.google-analytics.com https://sandbox.safaricom.co.ke https://api.safaricom.co.ke",
      "frame-ancestors 'self'",
    ].join('; '),
  },
]

const nextConfig: NextConfig = {
  images: {
    // Unoptimized avoids server-side TLS/cert failures when fetching real university images.
    // Images still load from their real source URLs in the browser.
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: '*.googleusercontent.com' },
      { protocol: 'https', hostname: 'muhas.ac.tz' },
      { protocol: 'https', hostname: 'uok.ac.rw' },
      { protocol: 'https', hostname: 'www.uonbi.ac.ke' },
      { protocol: 'https', hostname: 'www.ku.ac.ke' },
      { protocol: 'https', hostname: 'www.unikin.ac.cd' },
      { protocol: 'https', hostname: 'www.saut.ac.tz' },
      { protocol: 'https', hostname: 'auca.ac.rw' },
      { protocol: 'https', hostname: 'web.auca.ac.rw' },
      { protocol: 'https', hostname: 'ayiiuniversity.edu.ss' },
      { protocol: 'https', hostname: 'drjgmu.edu.ss' },
      { protocol: 'https', hostname: 'hau.bi' },
      { protocol: 'https', hostname: 'iahs.muhas.ac.tz' },
      { protocol: 'https', hostname: 'kyu.ac.ug' },
      { protocol: 'https', hostname: 'mu.ac.ke' },
      { protocol: 'https', hostname: 'simad.edu.so' },
      { protocol: 'https', hostname: 'site.unilak.ac.rw' },
      { protocol: 'https', hostname: 'siu.edu.ss' },
      { protocol: 'https', hostname: 'strathmore.edu' },
      { protocol: 'https', hostname: 'ulk.ac.rw' },
      { protocol: 'https', hostname: 'uok.ac.rw' },
      { protocol: 'https', hostname: 'www.aru.ac.tz' },
      { protocol: 'https', hostname: 'www.cur.ac.rw' },
      { protocol: 'https', hostname: 'www.ines.ac.rw' },
      { protocol: 'https', hostname: 'www.jkuat.ac.ke' },
      { protocol: 'https', hostname: 'www.must.ac.ug' },
      { protocol: 'https', hostname: 'www.rp.ac.rw' },
      { protocol: 'https', hostname: 'www.rucu.ac.tz' },
      { protocol: 'https', hostname: 'rucu.ac.tz' },
      { protocol: 'https', hostname: 'www.sua.ac.tz' },
      { protocol: 'https', hostname: 'www.ub.edu.bi' },
      { protocol: 'https', hostname: 'www.ubg.edu.ss' },
      { protocol: 'https', hostname: 'www.unirank.org' },
      { protocol: 'https', hostname: 'www.ur.ac.rw' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'b2326392.assetcdn.net' },
      { protocol: 'https', hostname: 'pluto.sitetackle.com' },
      { protocol: 'https', hostname: 'rust.edu.ss' },
      { protocol: 'https', hostname: 'uoj.edu.ss' },
    ],
    localPatterns: [
      {
        pathname: '/api/image-proxy/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
};

export default withNextIntl(nextConfig);
