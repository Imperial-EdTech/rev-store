import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" }, // Other sites can't frame ours (clickjacking).
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  images: {
    unoptimized: true
  },
  async redirects() {
    // Removed pages, kept working for old links, bookmarks and shared posts.
    // Temporary redirects: browsers cache permanent ones, and financing may return.
    const removed = [
      { source: "/apply", destination: "/products" },
      { source: "/apply/devices", destination: "/products" },
      { source: "/teacher-empowerment", destination: "/products" },
      { source: "/pre-order", destination: "/products" },
      { source: "/products/tablets", destination: "/products?category=tablets" },
      { source: "/partners", destination: "/" },
      { source: "/about", destination: "/" },
    ];
    return removed.map((r) => ({ ...r, permanent: false }));
  }
};

export default nextConfig;
