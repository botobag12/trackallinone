import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageBanner, {
  bannerPrimaryLinkClassName,
  bannerSecondaryLinkClassName,
} from "@/components/PageBanner";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = {
  ...buildPageMetadata({
    title: "Page Not Found",
    description:
      "The page you requested could not be found on TrackAllInOne. Track a parcel, browse courier guides, or explore country delivery guides instead.",
    path: "/404",
  }),
  // A 404 must never be indexed or canonicalised to the homepage.
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      <Header />
      <PageBanner
        eyebrow="404 — page not found"
        title="We could not find that page"
        description="The link may have moved, or the address may have a typo. Your parcel information is not affected: track it from the homepage, or browse our courier and country guides below."
        image="/images/banners/guides-banner.webp"
        imageAlt="Parcel tracking guides and delivery map"
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/#tracking" className={bannerPrimaryLinkClassName}>
            Track a parcel
          </Link>
          <Link href="/guides" className={bannerSecondaryLinkClassName}>
            Tracking guides
          </Link>
          <Link href="/couriers" className={bannerSecondaryLinkClassName}>
            Courier directory
          </Link>
        </div>
      </PageBanner>
      <section className="px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-extrabold">Looking for delivery help?</h2>
          <p className="mt-3 leading-7 text-[#475569]">
            Browse{" "}
            <Link href="/guides#country-directory" className="font-semibold text-[#1D4ED8] hover:underline">
              country guides
            </Link>
            , read a{" "}
            <Link href="/guides" className="font-semibold text-[#1D4ED8] hover:underline">
              courier tracking guide
            </Link>
            , or{" "}
            <Link href="/contact" className="font-semibold text-[#1D4ED8] hover:underline">
              contact us
            </Link>{" "}
            about a broken link. For a parcel problem, your courier or
            seller holds the authoritative record.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
