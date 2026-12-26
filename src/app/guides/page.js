
import GuidesExplorer from "./GuidesExplorer";
import GuidesPillarSections from "./GuidesPillarSections";
import { getGuidesSections } from "@/lib/pillar-guides";

// Daily ISR: the pillar/general sections come from one cached
// Sanity query, so visitors never trigger a fresh CMS request.
export const revalidate = 86400;

export const metadata = {
  title: "Courier Tracking Guides",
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

export default async function GuidesPage() {
  const { pillars, generalGuides } = await getGuidesSections();

  return (
    <>
      <GuidesExplorer />
      <GuidesPillarSections pillars={pillars} generalGuides={generalGuides} />
    </>
  );
}
