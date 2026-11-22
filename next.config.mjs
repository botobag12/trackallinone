
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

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
