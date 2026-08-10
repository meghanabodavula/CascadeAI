/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // TODO: Add image domains when using external image sources (e.g. Supabase Storage)
  images: {
    remotePatterns: [],
  },

  // Webpack config: suppress Leaflet SSR warnings
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    return config;
  },
};

module.exports = nextConfig;
