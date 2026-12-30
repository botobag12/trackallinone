"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { getGoogleCmpConfig, isCmpExcludedPath } from "@/lib/google-cmp";

const config = getGoogleCmpConfig();

export default function GoogleCmp() {
  const pathname = usePathname();

  if (!config.enabled || isCmpExcludedPath(pathname || "/")) {
    return null;
  }

  return (
    <Script
        id="google-adsense-cmp-tag"
        async
        strategy="afterInteractive"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.clientId}`}
      crossOrigin="anonymous"
    />
  );
}
