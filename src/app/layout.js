
import "./globals.css";
import { Inter, Manrope } from "next/font/google";

// Self-hosted via next/font (subset + display:swap, preloaded):
// replaces the render-blocking Google Fonts CSS @import and the
// extra third-party origin. Variables feed globals.css.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-manrope",
});
import { CONTACT_EMAIL } from "@/lib/site-stats";
import GoogleCmp from "@/components/GoogleCmp";
import Script from "next/script";
import { GOOGLE_CMP_REGIONS, getGoogleCmpConfig } from "@/lib/google-cmp";

const googleCmpConfig = getGoogleCmpConfig();

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata = {
  metadataBase: new URL("https://www.trackallinone.com"),

  title: {
    default: "TrackAllInOne - Universal Shipment Tracking",
    template: "%s | TrackAllInOne",
  },

  description:
    "Track shipments from major courier and postal services worldwide. Select your courier, enter your tracking number, and get official tracking updates.",

 keywords: [
  "shipment tracking",
  "package tracking",
  "parcel tracking",
  "courier tracking",
  "international shipment tracking",
  "global parcel tracking",
  "universal courier tracking",
  "online shipment tracking",
  "track my parcel",
  "track my package",
  "tracking number lookup",
  "multi courier tracking",
  "TCS tracking",
  "Leopards Courier tracking",
  "BlueEX tracking",
  "M&P tracking",
  "DHL tracking",
  "FedEx tracking",
  "UPS tracking",
  "USPS tracking",
  "Royal Mail tracking",
  "Canada Post tracking",
],

  authors: [{ name: "TrackAllInOne" }],
  creator: "TrackAllInOne",
  publisher: "TrackAllInOne",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  openGraph: {
    title: "TrackAllInOne - Universal Shipment Tracking",
    description:
      "Track shipments from major courier and postal services worldwide from one convenient place.",
    url: "https://www.trackallinone.com",
    siteName: "TrackAllInOne",
    type: "website",
    images: [
      {
        url: "/TRACK.png",
        width: 900,
        height: 600,
        alt: "TrackAllInOne - Universal Shipment Tracking",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "TrackAllInOne - Universal Shipment Tracking",
    description:
      "Track shipments from major courier and postal services worldwide.",
    images: ["/TRACK.png"],
  },

  alternates: {
    canonical: "https://www.trackallinone.com",
  },
};

export default function RootLayout({ children }) {
  const structuredData = {
    "@context": "https://schema.org",

    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.trackallinone.com/#website",
        url: "https://www.trackallinone.com",
        name: "TrackAllInOne",
        description:
          "Universal shipment tracking for major courier and postal services.",
      },

      {
        "@type": "Organization",
        "@id": "https://www.trackallinone.com/#organization",
        name: "TrackAllInOne",
        url: "https://www.trackallinone.com",
        logo: {
          "@type": "ImageObject",
          url: "https://www.trackallinone.com/TRACK.png",
        },
        email: CONTACT_EMAIL,
        contactPoint: {
          "@type": "ContactPoint",
          email: CONTACT_EMAIL,
          contactType: "customer support",
          url: "https://www.trackallinone.com/contact",
        },
      },
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      {/*
        Google Privacy & messaging CMP is env-gated and OFF by
        default. It loads only when NEXT_PUBLIC_GOOGLE_CMP_ENABLED
        is "true" and a valid NEXT_PUBLIC_ADSENSE_PUBLISHER_ID is
        configured. No ad units or Auto ads are implemented here;
        keep Auto ads off in AdSense until site approval and
        approved manual placements. See docs/google-cmp-setup.md.
      */}

      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />

        {googleCmpConfig.enabled ? (
          <Script id="google-consent-defaults" strategy="beforeInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                region: ${JSON.stringify(GOOGLE_CMP_REGIONS)},
                wait_for_update: 500
              });
              gtag('set', 'ads_data_redaction', true);
              gtag('set', 'url_passthrough', false);
            `}
          </Script>
        ) : null}
        <GoogleCmp />
        {children}
      </body>
    </html>
  );
}
