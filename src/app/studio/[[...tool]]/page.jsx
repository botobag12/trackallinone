/**
 * Built-in Sanity Studio authoring environment:
 * https://www.sanity.io/docs/studio
 */
import { NextStudio } from "next-sanity/studio";
import { metadata as studioMetadata } from "next-sanity/studio";
import config from "../../../../sanity.config";

export const dynamic = "force-static";

export { viewport } from "next-sanity/studio";

export const metadata = {
  ...studioMetadata,
  title: "Studio | TrackAllInOne",
  description: "Restricted TrackAllInOne content studio.",
  // Utility pages must not inherit the homepage canonical/OG card.
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  return <NextStudio config={config} />;
}
