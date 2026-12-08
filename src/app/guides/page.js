
import GuidesExplorer from "./GuidesExplorer";

export const metadata = {
  title: "Courier Tracking Guides | TrackAllInOne",
  description:
    "Explore courier tracking guides, country-specific courier information, shipment statuses, and delivery services.",
  alternates: {
    canonical: "https://www.trackallinone.com/guides",
  },
  openGraph: {
    title: "Courier Tracking Guides | TrackAllInOne",
    description:
      "Explore courier tracking and country-specific delivery information.",
    url: "https://www.trackallinone.com/guides",
    type: "website",
  },
};

export default function GuidesPage() {
  return <GuidesExplorer />;
}
