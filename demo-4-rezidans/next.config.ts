import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // STATIC_EXPORT=1 ile `out/` üretilir: Netlify Drop / surge / GitHub Pages gibi
  // git gerektirmeyen yerlere klasör olarak yüklenebilsin.
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  images: { unoptimized: true },
  // GitHub Pages proje sitesi alt dizinde yayınlanır: /portfolio/
  basePath: process.env.BASE_PATH || undefined,
  assetPrefix: process.env.BASE_PATH || undefined,
  // Geliştirme sırasında köşedeki Next.js rozetini gizle (videoyu kapatıyordu)
  devIndicators: false,
  // `output: "export"` modunda headers() desteklenmiyor; statik sunucuda
  // önbellek başlığını host tarafı (Netlify/Pages) verir.
  async headers() {
    if (process.env.STATIC_EXPORT) return [];
    if (process.env.NODE_ENV !== "production") return [];
    return [
      {
        // Video bir kez indirilir; kullanıcıya tekrar indirtme.
        // Sürüm sorgu parametresiyle (`?v=`) yeniden kurguda önbellek atlanır.
        source: "/video/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
