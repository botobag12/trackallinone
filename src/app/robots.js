
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /api/ JSON is for the site's own fetch calls, not the index.
        // /admin/ is deliberately NOT disallowed: crawlers must be
        // able to fetch it to see its noindex metadata.
        disallow: ["/studio/", "/api/"],
      },
    ],
    sitemap: "https://www.trackallinone.com/sitemap.xml",
    host: "https://www.trackallinone.com",
  };
}
