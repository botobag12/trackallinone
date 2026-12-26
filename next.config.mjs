
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  // Permanent redirects for URLs that earned Search Console
  // impressions/clicks but now 404 (checked live 2026-12-12).
  // Each points at the closest live equivalent. The Amazon cluster,
  // generic how-to and status-meaning guides were recreated as real
  // pages at their original URLs on 2026-12-12, so their stopgap
  // redirects were removed.
  async redirects() {
    const permanent = (source, destination) => ({
      source,
      destination,
      permanent: true,
    });

    return [
      permanent("/couriers/yodel", "/guides/countries/united-kingdom"),

      // USPS posts.
      permanent(
        "/guides/how-long-does-it-take-for-usps-to-deliver",
        "/guides/usps/the-ultimate-usps-tracking-guide-master-your-shipments-with-trackallinone"
      ),
      permanent(
        "/guides/usps-tracking-not-updating",
        "/guides/usps/usps-current-issues-troubleshooting"
      ),
      permanent(
        "/guides/how-to-find-usps-tracking-number",
        "/guides/usps/the-ultimate-usps-tracking-guide-master-your-shipments-with-trackallinone"
      ),

      // UPS / FedEx posts.
      permanent(
        "/guides/ups-tracking-not-updating",
        "/guides/ups/ultimate-guide-to-ups-delivery-problems-and-troubleshooting"
      ),
      permanent(
        "/guides/fedex-tracking-not-updating",
        "/guides/fedex/fedex-tracking-problems-solutions"
      ),
      permanent(
        "/guides/how-long-does-fedex-take-to-deliver",
        "/guides/fedex/a-complete-guide-to-fedex-tracking-statuses-exceptions-and-solutions"
      ),
      permanent("/guides/how-to-track-a-fedex-package", "/guides/fedex"),
    ];
  },

  // Long-lived caching for static public assets (banners, courier
  // logos, brand image, favicon). Not immutable: filenames are not
  // hashed, so a replaced asset must be able to refresh within a day.
  async headers() {
    const staticCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=86400, stale-while-revalidate=604800",
      },
    ];
    return [
      { source: "/images/:path*", headers: staticCache },
      { source: "/TRACK.png", headers: staticCache },
      { source: "/favicon.ico", headers: staticCache },
    ];
  },

  outputFileTracingIncludes: {
    "/api/track": [
      "./node_modules/@sparticuz/chromium/bin/**/*",
      "./node_modules/playwright-core/**/*",
    ],

    "/api/chromium-check": [
      "./node_modules/@sparticuz/chromium/bin/**/*",
      "./node_modules/playwright-core/**/*",
    ],
  },
};

export default nextConfig;
