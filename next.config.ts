import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Files from public/ are served by the CDN; a server function bundles only those it reads itself. Without
  // this every function carried the whole public folder (~105 MB), filling Vercel's Functions Storage.
  // Keys are route patterns matched against '/app/<route>' (how Next names app routes); '!{…}' means every
  // route except those listed.
  outputFileTracingExcludes: {
    // Never read by server code.
    '*': ['./public/downloads/**/*', './public/silk_sarees_collages.zip', './public/videos/**/*'],
    // Garment images: only Try-On, the catalogue (photo route for Live Try-On, preparation, checks), the admin
    // live check and the poster route read them from disk.
    '!{/app/api/ai/master-image,/app/api/maharaja/catalogue,/app/api/maharaja/catalogue/**,/app/api/admin/live-check,/app/api/maharaja/posters}': ['./public/images/**/*'],
    // Audio: only the two routes that build the branded video files.
    '!{/app/api/video/status,/app/api/video/webhook}': ['./public/audio/**/*'],
  },
  // ffmpeg-static resolves its binary at runtime. Include it only with the
  // routes that create the branded customer and showroom MP4 files.
  outputFileTracingIncludes: {
    '/api/video/status': [
      './node_modules/ffmpeg-static/ffmpeg',
      './public/maharaja-logo.png',
      './public/audio/maharaja/**/*',
    ],
    // Promo uploads are checked (length, frame size) with ffmpeg before they reach the Go Live TV.
    '/api/maharaja/promos': [
      './node_modules/ffmpeg-static/ffmpeg',
    ],
    '/api/video/webhook': [
      './node_modules/ffmpeg-static/ffmpeg',
      './public/maharaja-logo.png',
      './public/audio/maharaja/**/*',
    ],
  },
  async headers() {
    const noStoreHeaders = [
      { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0' },
      { key: 'CDN-Cache-Control', value: 'no-store' },
      { key: 'Vercel-CDN-Cache-Control', value: 'no-store' },
    ];
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Content-Security-Policy', value: `default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'self'; img-src 'self' data: blob: https://storage.googleapis.com https://firebasestorage.googleapis.com https://www.pothys.com https://clothsvilla.com https://www.mohifashion.com; media-src 'self' blob: https://storage.googleapis.com https://firebasestorage.googleapis.com; connect-src 'self' data: blob: https://storage.googleapis.com https://firebasestorage.googleapis.com https://*.googleapis.com https://fal.run wss://fal.run https://*.fal.ai wss://*.fal.ai; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}; style-src 'self' 'unsafe-inline'; font-src 'self' data:; ${process.env.NODE_ENV === 'development' ? '' : 'upgrade-insecure-requests'}` },
        ],
      },
      {
        source: '/tv',
        headers: noStoreHeaders,
      },
      {
        source: '/maharaja/tv',
        headers: noStoreHeaders,
      },
      {
        source: '/api/live/:path*',
        headers: noStoreHeaders,
      },
      {
        source: '/api/version',
        headers: noStoreHeaders,
      },
      {
        source: '/api/tv/:path*',
        headers: noStoreHeaders,
      },
      {
        source: '/maharaja/tv/:path*',
        headers: noStoreHeaders,
      },
    ];
  },
};

export default nextConfig;
