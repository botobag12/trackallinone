
import Link from "next/link";
import { notFound } from "next/navigation";
import couriers from "@/data/couriers";
import { client } from "@/sanity/lib/client";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import styles from "../../guides/guides.module.css";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner, { bannerPrimaryLinkClassName, bannerSecondaryLinkClassName } from "@/components/PageBanner";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, faqPage } from "@/lib/structured-data";
import { stripTitleSuffix } from "@/lib/metadata";

// ==========================================
// GROQ: COURIER PROFILE
// ==========================================

const COURIER_PROFILE_QUERY = `*[
  _type == "courierProfile" &&
  courierId == $courierId
][0] {
  companyName,
  shortDescription,
  foundedYear,
  foundingLocation,
  headquarters,
  countryOfOrigin,
  companyType,
  parentCompany,

  "companyOverview": companyOverview[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  "companyHistory": companyHistory[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  "coverageOverview": coverageOverview[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  operatingCountries[] {
    country,
    coverageType,
    details
  },

  "officeNetworkOverview": officeNetworkOverview[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  officeCount,
  officeCountDescription,
  officeCountVerifiedAt,

  officeLocations[] {
    country,
    region,
    city,
    officeCount,
    details
  },

  "servicesOverview": servicesOverview[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  services[] {
    name,
    description,
    serviceType
  },

  "logisticsNetwork": logisticsNetwork[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  "trackingInformation": trackingInformation[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  "customerSupport": customerSupport[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  },

  faqs[] {
    question,
    answer
  },

  seoTitle,
  seoDescription,
  lastVerifiedAt,

  sources[] {
    sourceName,
    url,
    sourceType,
    checkedAt,
    notes
  }
}`;

// ==========================================
// GROQ: COURIER ARTICLES
// ==========================================

const ARTICLES_QUERY = `*[
  _type == "post" &&
  courierId == $courierId &&
  defined(slug.current) &&
  defined(publishedAt) &&
  publishedAt <= now()
] | order(publishedAt desc)[0...3] {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  mainImage {
    alt,
    asset-> {
      url
    }
  }
}`;

// ==========================================
// SANITY DATA FETCHING
// ==========================================

async function getCourierProfile(courierId) {
  return client.fetch(
    COURIER_PROFILE_QUERY,
    { courierId },
    { next: { revalidate: 86400 } }
  );
}

async function getCourierArticles(courierId) {
  return client.fetch(
    ARTICLES_QUERY,
    { courierId },
    { next: { revalidate: 86400 } }
  );
}

// ==========================================
// DATE FORMATTER
// ==========================================

function formatDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

// ==========================================
// PORTABLE TEXT RENDERER
// ==========================================

function renderPortableText(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return null;
  }

  return blocks.map((block, index) => {
    if (block._type === "image") {
      if (!block.url) return null;

      return (
        <figure key={block._key || index} className="my-8">
          <img
            src={block.url}
            alt={block.alt || "Courier information"}
            className="h-auto w-full rounded-xl"
            loading="lazy"
          />
          {block.alt && (
            <figcaption className="mt-2 text-sm text-[#64748B]">
              {block.alt}
            </figcaption>
          )}
        </figure>
      );
    }

    if (block._type !== "block") {
      return null;
    }

    const children = (block.children || []).map((child, childIndex) => {
      let content = child.text || "";

      if (child.marks?.length) {
        child.marks.forEach((mark) => {
          if (mark === "strong") {
            content = (
              <strong key={`${child._key}-${mark}`}>
                {content}
              </strong>
            );
          } else if (mark === "em") {
            content = (
              <em key={`${child._key}-${mark}`}>
                {content}
              </em>
            );
          } else {
            const definition = block.markDefs?.find(
              (item) => item._key === mark
            );

            if (definition?.href) {
              content = (
                <a
                  key={`${child._key}-${mark}`}
                  href={definition.href}
                  target={
                    definition.href.startsWith("http")
                      ? "_blank"
                      : undefined
                  }
                  rel={
                    definition.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="font-semibold text-[#1D4ED8] underline hover:text-[#1E40AF]"
                >
                  {content}
                </a>
              );
            }
          }
        });
      }

      return (
        <span key={child._key || childIndex}>
          {content}
        </span>
      );
    });

    const content = children;

    switch (block.style) {
      case "h1":
        return (
          <h2
            key={block._key || index}
            className="mb-4 mt-8 text-3xl font-bold text-[#1E293B]"
          >
            {content}
          </h2>
        );

      case "h2":
        return (
          <h2
            key={block._key || index}
            className="mb-4 mt-8 text-2xl font-bold text-[#1E293B]"
          >
            {content}
          </h2>
        );

      case "h3":
        return (
          <h3
            key={block._key || index}
            className="mb-3 mt-7 text-xl font-bold text-[#1E293B]"
          >
            {content}
          </h3>
        );

      case "h4":
        return (
          <h4
            key={block._key || index}
            className="mb-3 mt-6 text-lg font-bold text-[#1E293B]"
          >
            {content}
          </h4>
        );

      case "blockquote":
        return (
          <blockquote
            key={block._key || index}
            className="my-6 border-l-4 border-[#1D4ED8] pl-5 italic leading-8 text-[#475569]"
          >
            {content}
          </blockquote>
        );

      default:
        if (block.listItem === "bullet") {
          return (
            <ul
              key={block._key || index}
              className="my-3 list-disc pl-6 leading-8 text-[#475569]"
            >
              <li>{content}</li>
            </ul>
          );
        }

        return (
          <p
            key={block._key || index}
            className="mb-4 leading-8 text-[#475569]"
          >
            {content}
          </p>
        );
    }
  });
}

// ==========================================
// REUSABLE CONTENT SECTION
// ==========================================

function ContentSection({ title, content }) {
  if (!content?.length) return null;

  return (
    <section className="mt-12">
      <h2 className="mb-5 text-2xl font-bold text-[#1E293B]">
        {title}
      </h2>

      <div>
        {renderPortableText(content)}
      </div>
    </section>
  );
}

// ==========================================
// SEO METADATA
// ==========================================

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const courier = couriers.find((item) => item.id === slug);

  if (!courier) {
    return {
      title: "Courier Not Found",
      description:
        "The requested courier tracking page could not be found.",
    };
  }

  let profile = null;

  try {
    profile = await getCourierProfile(courier.id);
  } catch (error) {
    console.error("Courier metadata fetch error:", error);
  }

  const title = stripTitleSuffix(
    profile?.seoTitle?.trim() ||
      `${courier.name} Tracking | TrackAllInOne`
  );

  const description =
    profile?.seoDescription?.trim() ||
    `Learn about ${courier.name} tracking, company information, delivery services, and shipment updates with TrackAllInOne.`;

  const canonicalUrl =
    `https://www.trackallinone.com/couriers/${courier.id}`;

  return {
    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "TrackAllInOne",
      type: "website",
      images: [
        {
          url: "/TRACK.png",
          width: 1200,
          height: 630,
          alt: `${courier.name} Tracking - TrackAllInOne`,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/TRACK.png"],
    },
  };
}

// ==========================================
// STATIC ROUTES
// ==========================================

export function generateStaticParams() {
  return couriers.map((courier) => ({
    slug: courier.id,
  }));
}

// ==========================================
// MAIN COURIER PAGE
// ==========================================

export default async function CourierPage({ params }) {
  const { slug } = await params;

  const courier = couriers.find((item) => item.id === slug);

  if (!courier) {
    notFound();
  }

  // Fetch profile and articles independently.
  let profile = null;
  let articles = [];

  try {
    [profile, articles] = await Promise.all([
      getCourierProfile(courier.id),
      getCourierArticles(courier.id),
    ]);
  } catch (error) {
    console.error("Courier page data fetch error:", error);
  }

  // Sanity FAQs take priority.
  // Existing local FAQs remain as a fallback.
  const faqs =
    profile?.faqs?.length > 0
      ? profile.faqs
      : courier.faqs || [];

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Header />

      <JsonLd
        data={[
          breadcrumbList([
            { name: "Couriers", path: "/couriers" },
            { name: courier.name, path: `/couriers/${courier.id}` },
          ]),
          faqPage(faqs),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: "Couriers", href: "/couriers" },
          { label: courier.name },
        ]}
      />

      {/* Existing per-courier image in the approved banner style:
          full-width photograph, sharp right side, blurred/light
          text side with blue hero text. No generic banner. */}
      <PageBanner
        eyebrow={courier.country}
        title={`${courier.name} Tracking`}
        description={
          profile?.shortDescription ||
          `Find information about ${courier.name} shipments and return to TrackAllInOne to submit a tracking request for supported shipments.`
        }
        image={`/images/couriers/${courier.id}.webp`}
        imageAlt={`${courier.name} courier delivery banner`}
      >
        <Link href="/#tracking" className={bannerPrimaryLinkClassName}>
          Track a Shipment →
        </Link>
        <Link
          href={`/guides/${courier.id}`}
          className={bannerSecondaryLinkClassName}
        >
          {courier.name} Guide
        </Link>
      </PageBanner>

      <section className="px-6 py-10 md:py-14">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/couriers"
            className="font-medium text-[#1D4ED8] transition hover:text-[#1E40AF]"
          >
            ← All Couriers
          </Link>

          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm md:p-12">

            {/* TRACKING PANEL */}

            <div className="mt-10 rounded-2xl bg-[#F8FAFC] p-6">
              <h2 className="text-2xl font-bold">
                Track Your Shipment
              </h2>

              <p className="mt-3 leading-7 text-[#475569]">
                You can start a tracking request from the
                TrackAllInOne homepage. Enter your tracking number
                and select the appropriate courier if it is
                available in the tracking tool.
              </p>

              <Link
                href="/"
                className="mt-6 inline-flex rounded-xl bg-[#1D4ED8] px-7 py-4 font-bold text-white transition hover:bg-[#1E40AF]"
              >
                Track on TrackAllInOne →
              </Link>

              <p className="mt-4 text-sm leading-6 text-[#475569]">
                Live tracking availability depends on the courier
                and our tracking provider&apos;s coverage. A courier
                appearing in this directory does not guarantee
                that its shipments can be tracked through the
                homepage tool.
              </p>
            </div>

            {/* COMPANY OVERVIEW */}

            <ContentSection
              title={`About ${profile?.companyName || courier.name}`}
              content={profile?.companyOverview}
            />

            {/* COMPANY HISTORY */}

            <ContentSection
              title={`${profile?.companyName || courier.name} History`}
              content={profile?.companyHistory}
            />

            {/* COMPANY FACTS */}

            {(profile?.foundedYear ||
              profile?.foundingLocation ||
              profile?.headquarters ||
              profile?.countryOfOrigin ||
              profile?.companyType ||
              profile?.parentCompany) && (
              <section className="mt-12">
                <h2 className="mb-6 text-2xl font-bold">
                  Company Information
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["Founded", profile.foundedYear],
                    ["Founding Location", profile.foundingLocation],
                    ["Headquarters", profile.headquarters],
                    ["Country of Origin", profile.countryOfOrigin],
                    ["Company Type", profile.companyType],
                    ["Parent Company", profile.parentCompany],
                  ]
                    .filter((item) => item[1])
                    .map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                      >
                        <p className="text-sm font-semibold text-[#1D4ED8]">
                          {label}
                        </p>

                        <p className="mt-2 font-medium text-[#1E293B]">
                          {value}
                        </p>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* GEOGRAPHICAL COVERAGE */}

            <ContentSection
              title="Countries and Delivery Coverage"
              content={profile?.coverageOverview}
            />

            {profile?.operatingCountries?.length > 0 && (
              <section className="mt-8">
                <h3 className="mb-5 text-xl font-bold">
                  Countries Covered
                </h3>

                <div className="space-y-4">
                  {profile.operatingCountries.map((item, index) => (
                    <div
                      key={`${item.country}-${index}`}
                      className="rounded-xl border border-[#E2E8F0] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h4 className="font-bold">
                          {item.country}
                        </h4>

                        <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold capitalize text-[#1D4ED8]">
                          {item.coverageType?.replaceAll("-", " ")}
                        </span>
                      </div>

                      {item.details && (
                        <p className="mt-3 leading-7 text-[#475569]">
                          {item.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* OFFICE NETWORK */}

            <ContentSection
              title="Office and Branch Network"
              content={profile?.officeNetworkOverview}
            />

            {profile?.officeCount !== undefined &&
              profile?.officeCount !== null && (
                <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                  <p className="text-sm font-semibold text-[#1D4ED8]">
                    Reported Office / Branch Count
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {profile.officeCount.toLocaleString("en")}
                  </p>

                  {profile.officeCountDescription && (
                    <p className="mt-3 leading-7 text-[#475569]">
                      {profile.officeCountDescription}
                    </p>
                  )}

                  {profile.officeCountVerifiedAt && (
                    <p className="mt-3 text-xs text-[#64748B]">
                      Office count last verified:{" "}
                      {formatDate(profile.officeCountVerifiedAt)}
                    </p>
                  )}
                </div>
              )}

            {profile?.officeLocations?.length > 0 && (
              <section className="mt-8">
                <h3 className="mb-5 text-xl font-bold">
                  Regional Office Distribution
                </h3>

                <div className="max-w-full overflow-x-clip">
                  <table className="w-full table-fixed border-collapse text-left text-sm [overflow-wrap:anywhere]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                        <th className="p-3">Country</th>
                        <th className="p-3">Region</th>
                        <th className="p-3">City</th>
                        <th className="p-3">Offices</th>
                      </tr>
                    </thead>

                    <tbody>
                      {profile.officeLocations.map((location, index) => (
                        <tr
                          key={index}
                          className="border-b border-[#E2E8F0]"
                        >
                          <td className="p-3">
                            {location.country || "—"}
                          </td>

                          <td className="p-3">
                            {location.region || "—"}
                          </td>

                          <td className="p-3">
                            {location.city || "—"}
                          </td>

                          <td className="p-3">
                            {location.officeCount !== undefined &&
                            location.officeCount !== null
                              ? location.officeCount.toLocaleString("en")
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {profile.officeLocations.some((item) => item.details) && (
                  <div className="mt-5 space-y-3">
                    {profile.officeLocations
                      .filter((item) => item.details)
                      .map((item, index) => (
                        <p
                          key={index}
                          className="text-sm leading-7 text-[#475569]"
                        >
                          <strong>
                            {item.city || item.region || item.country}:
                          </strong>{" "}
                          {item.details}
                        </p>
                      ))}
                  </div>
                )}
              </section>
            )}

            {/* SERVICES */}

            <ContentSection
              title={`${profile?.companyName || courier.name} Services`}
              content={profile?.servicesOverview}
            />

            {profile?.services?.length > 0 && (
              <section className="mt-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  {profile.services.map((service, index) => (
                    <article
                      key={`${service.name}-${index}`}
                      className="rounded-xl border border-[#E2E8F0] p-5"
                    >
                      <h3 className="text-lg font-bold">
                        {service.name}
                      </h3>

                      {service.serviceType && (
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                          {service.serviceType.replaceAll("-", " ")}
                        </p>
                      )}

                      {service.description && (
                        <p className="mt-3 leading-7 text-[#475569]">
                          {service.description}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* LOGISTICS NETWORK */}

            <ContentSection
              title="Logistics and Delivery Network"
              content={profile?.logisticsNetwork}
            />

            {/* TRACKING INFORMATION */}

            <ContentSection
              title={`How ${profile?.companyName || courier.name} Tracking Works`}
              content={profile?.trackingInformation}
            />

            {/* FALLBACK TRACKING INFORMATION */}

            {!profile?.trackingInformation?.length && (
              <section className="mt-12">
                <h2 className="text-2xl font-bold">
                  About {courier.name} Tracking
                </h2>

                <p className="mt-4 leading-8 text-[#475569]">
                  A tracking number is a reference used to identify
                  a shipment within a courier&apos;s tracking system.
                  You can normally find it on a shipping receipt,
                  order confirmation, email, SMS notification, or
                  shipping label, depending on how the shipment was
                  booked.
                </p>

                <p className="mt-4 leading-8 text-[#475569]">
                  TrackAllInOne provides courier information and a
                  tracking tool for supported shipments. Available
                  shipment statuses and tracking events depend on
                  the information returned by the tracking provider.
                  Results may be delayed, incomplete, or unavailable.
                </p>
              </section>
            )}

            {/* CUSTOMER SUPPORT */}

            <ContentSection
              title={`${profile?.companyName || courier.name} Customer Support`}
              content={profile?.customerSupport}
            />

            {/* TRACKING INSTRUCTIONS */}

            <section className="mt-12">
              <h2 className="text-2xl font-bold">
                How to Start Tracking a {courier.name} Shipment
              </h2>

              <ol className="mt-5 space-y-3 leading-7 text-[#475569]">
                <li>
                  <strong className="text-[#0F172A]">1.</strong>{" "}
                  Find your shipment tracking number on your
                  receipt, order confirmation, or shipping label.
                </li>

                <li>
                  <strong className="text-[#0F172A]">2.</strong>{" "}
                  Return to the TrackAllInOne homepage using
                  the button above.
                </li>

                <li>
                  <strong className="text-[#0F172A]">3.</strong>{" "}
                  Enter your tracking number and select the
                  matching courier if it is supported by the
                  tracking tool.
                </li>

                <li>
                  <strong className="text-[#0F172A]">4.</strong>{" "}
                  Submit the request and review the shipment
                  information returned, if available.
                </li>
              </ol>

              <Link
                href="/"
                className="mt-6 inline-flex font-semibold text-[#1D4ED8] hover:underline"
              >
                Return to the TrackAllInOne homepage →
              </Link>
            </section>

            {/* COURIER-SPECIFIC PUBLISHED GUIDES */}

            {articles.length > 0 && (
              <section className="mt-14 border-t border-[#E2E8F0] pt-10">
                <div className="mb-8">
                  <span className={styles.sectionEyebrow}>
                    COURIER-SPECIFIC ARTICLES
                  </span>

                  <h2 className="mt-2 text-2xl font-bold">
                    Latest {courier.name} Tracking Guides
                  </h2>

                  <p className="mt-3 leading-7 text-[#475569]">
                    Explore our latest {courier.name} guides for
                    tracking information, delivery updates, and
                    helpful shipment advice.
                  </p>
                </div>

                <div className={styles.grid}>
                  {articles.map((article) => (
                    <article
                      className={styles.articleCard}
                      key={article._id}
                    >
                      <Link
                        href={`/guides/${courier.id}/${article.slug}`}
                        className={styles.thumbnailWrap}
                        aria-label={`Read ${article.title}`}
                      >
                        {article.mainImage?.asset?.url ? (
                          <img
                            src={article.mainImage.asset.url}
                            alt={
                              article.mainImage.alt ||
                              `Featured image for ${article.title}`
                            }
                            className={styles.thumbnail}
                            loading="lazy"
                          />
                        ) : (
                          <div className={styles.thumbnailPlaceholder}>
                            <span>{courier.name}</span>
                            <span>Tracking Guide</span>
                          </div>
                        )}
                      </Link>

                      <div className={styles.articleCardBody}>
                        <div className={styles.cardMeta}>
                          <span className={styles.categoryTag}>
                            {courier.name}
                          </span>

                          <span className={styles.articleDate}>
                            {formatDate(article.publishedAt)}
                          </span>
                        </div>

                        <h3 className={styles.articleTitle}>
                          <Link
                            href={`/guides/${courier.id}/${article.slug}`}
                          >
                            {article.title}
                          </Link>
                        </h3>

                        {article.excerpt && (
                          <p className={styles.articleExcerpt}>
                            {article.excerpt}
                          </p>
                        )}

                        <div className={styles.articleCardFooter}>
                          <Link
                            href={`/guides/${courier.id}/${article.slug}`}
                            className={styles.readLink}
                          >
                            Read Guide{" "}
                            <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mt-8">
                  <Link
                    href={`/guides/${courier.id}`}
                    className="inline-flex font-semibold text-[#1D4ED8] transition hover:text-[#1E40AF] hover:underline"
                  >
                    View All {courier.name} Guides →
                  </Link>
                </div>
              </section>
            )}

            {/* SOURCE REFERENCES */}

            {profile?.sources?.length > 0 && (
              <section className="mt-14 border-t border-[#E2E8F0] pt-10">
                <h2 className="text-2xl font-bold">
                  Sources and Verification
                </h2>

                <p className="mt-3 leading-7 text-[#475569]">
                  The following sources were used to verify
                  information presented on this page.
                </p>

                <ul className="mt-5 space-y-4">
                  {profile.sources.map((source, index) => (
                    <li
                      key={`${source.url}-${index}`}
                      className="rounded-xl border border-[#E2E8F0] p-5"
                    >
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#1D4ED8] underline hover:text-[#1E40AF]"
                      >
                        {source.sourceName || "View Source"}
                      </a>

                      {source.sourceType && (
                        <p className="mt-2 text-xs capitalize text-[#64748B]">
                          {source.sourceType.replaceAll("-", " ")}
                        </p>
                      )}

                      {source.notes && (
                        <p className="mt-2 text-sm leading-7 text-[#475569]">
                          {source.notes}
                        </p>
                      )}

                      {source.checkedAt && (
                        <p className="mt-2 text-xs text-[#64748B]">
                          Checked: {formatDate(source.checkedAt)}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {profile?.lastVerifiedAt && (
              <p className="mt-6 text-xs text-[#64748B]">
                Company profile last verified:{" "}
                {formatDate(profile.lastVerifiedAt)}
              </p>
            )}

            {/* INDEPENDENCE DISCLAIMER */}

            <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="text-sm leading-6 text-[#475569]">
                TrackAllInOne is an independent tracking website
                and is not affiliated with {courier.name} unless
                expressly stated otherwise. Courier names and
                trademarks belong to their respective owners.
                TrackAllInOne does not guarantee shipment status
                or delivery times. For official confirmation,
                contact the relevant courier.
              </p>
            </div>
          </div>

          {/* FAQ SECTION */}

          {faqs.length > 0 && (
            <section className="mt-12 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 md:p-10">
              <div className="mx-auto max-w-4xl">
                <p className="text-sm font-bold uppercase tracking-[0.15em] text-[#1D4ED8]">
                  Frequently Asked Questions
                </p>

                <h2 className="mt-3 text-2xl font-bold text-[#1E293B] sm:text-3xl">
                  {courier.name} Tracking FAQs
                </h2>

                <p className="mt-3 text-sm leading-7 text-[#64748B]">
                  Find answers to common questions about {courier.name}{" "}
                  tracking, delivery updates, and shipment status.
                </p>

                <div className="mt-8 divide-y divide-[#E2E8F0]">
                  {faqs.map((faq, index) => (
                    <details
                      key={faq._key || index}
                      className="group py-5"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#1E293B] marker:hidden">
                        <span>{faq.question}</span>

                        <span className="shrink-0 text-xl text-[#1D4ED8] transition-transform duration-200 group-open:rotate-45">
                          +
                        </span>
                      </summary>

                      <p className="mt-4 pr-6 text-sm leading-7 text-[#64748B]">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
