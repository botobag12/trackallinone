
import GuidesExplorer from "./GuidesExplorer";
import GuidesPillarSections from "./GuidesPillarSections";
import { getGuidesSections } from "@/lib/pillar-guides";
import { buildPageMetadata } from "@/lib/metadata";

// Daily ISR: the pillar/general sections come from one cached
// Sanity query, so visitors never trigger a fresh CMS request.
export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "Courier Tracking Guides",
  description:
    "Explore courier tracking guides, country-specific courier information, shipment statuses, and delivery services.",
  path: "/guides",
});

export default async function GuidesPage() {
  const { pillars, generalGuides } = await getGuidesSections();

  return (
    <>
      <GuidesExplorer />
      <GuidesPillarSections pillars={pillars} generalGuides={generalGuides} />
    </>
  );
}
