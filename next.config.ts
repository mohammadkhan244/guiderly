import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.in',
      },
    ],
  },
  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        // Allow Stripe Elements iframes
        {
          key: 'Content-Security-Policy',
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",
            "frame-src https://js.stripe.com",
            "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://api.anthropic.com https://api.resend.com",
            "img-src 'self' data: blob: https://*.supabase.co",
            "style-src 'self' 'unsafe-inline'",
          ].join('; '),
        },
      ],
    },
  ],
};

export default nextConfig;
