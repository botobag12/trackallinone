
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  // Permanent redirects for URLs that earned Search Console
  // impressions/clicks but now 404 (checked live 2026-12-12).
  // Each points at the closest live equivalent. The Amazon and
  // generic status-meaning clusters have no true equivalent yet —
  // they redirect to the tracking homepage / guides index for now
  // and are flagged for content recreation; remove those entries
  // when real pages exist.
  async redirects() {
    const permanent = (source, destination) => ({
      source,
      destination,
      permanent: true,
    });

    return [
      // Amazon cluster — no Amazon courier/guide page exists yet.
      permanent("/couriers/amazon", "/"),
      permanent("/guides/how-to-track-an-amazon-package", "/"),
      permanent("/guides/amazon-tracking-id-explained", "/"),

      // Generic guides with a close live equivalent.
      permanent(
        "/guides/how-to-track-a-package",
        "/guides/usps/how-to-track-a-package-in-the-usa"
      ),
      permanent("/couriers/yodel", "/guides/countries/united-kingdom"),

      // Status-meaning cluster — no generic equivalent yet.
      permanent("/guides/what-does-in-transit-mean", "/guides"),
      permanent("/guides/what-does-out-for-delivery-mean", "/guides"),
      permanent(
        "/guides/what-does-awaiting-delivery-scan-mean",
        "/guides"
      ),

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
