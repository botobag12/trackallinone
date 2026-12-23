
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { client } from "@/sanity/lib/client";
import { countries, getCountryBySlug } from "@/data/countries";
import couriers from "@/data/couriers";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import styles from "./country-page.module.css";
import { stripTitleSuffix } from "@/lib/metadata";

export const revalidate = 86400;
export const dynamicParams = true;

const COUNTRY_GUIDE_QUERY = `*[
  _type == "countryGuide" &&
  slug.current == $slug &&
  defined(publishedAt) &&
  publishedAt <= now()
][0] {
  _id,
  countryName,
  flagEmoji,
  introduction,
  body,
  seoTitle,
  seoDescription,
  publishedAt,
  lastVerifiedAt
}`;

async function getCountryGuide(slug) {
  return client.fetch(
    COUNTRY_GUIDE_QUERY,
    { slug },
    { next: { revalidate: 86400 } }
  );
}

export async function generateStaticParams() {
  return countries.map((country) => ({
    slug: country.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const country = getCountryBySlug(slug);

  if (!country) {
    return {
      title: "Country Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const guide = await getCountryGuide(slug);
  const countryName = guide?.countryName || country.name;
  const canonicalUrl =
    `https://www.trackallinone.com/guides/countries/${country.slug}`;

  if (!guide) {
    return {
      title: `Courier Services in ${countryName}`,
      description:
        `Explore courier services, shipment tracking, and delivery information for ${countryName}. Our detailed country guide is being prepared.`,
      alternates: {
        canonical: canonicalUrl,
      },
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  return {
    title: stripTitleSuffix(
      guide.seoTitle ||
        `Courier Services and Tracking in ${countryName} | TrackAllInOne`
    ),
    description:
      guide.seoDescription ||
      guide.introduction ||
      `Learn about courier services and shipment delivery in ${countryName}.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title:
        guide.seoTitle ||
        `Courier Services in ${countryName} | TrackAllInOne`,
      description: guide.seoDescription || guide.introduction || "",
      url: canonicalUrl,
      type: "article",
    },
  };
}

// Additional names people may use when mentioning a courier.
// The official courier names are also matched automatically.
const courierAliases = {
  tcs: ["TCS Express"],
  leopards: ["Leopards", "Leopards Express"],
  blueex: ["Blue Ex", "BlueEX Logistics"],
  mp: ["M&P", "M and P", "M&P Express", "M&P Logistics"],
  "pakistan-post": ["Pakistan Postal Service"],
  trax: ["Trax Logistics"],
  usps: ["United States Postal Service"],
  fedex: ["Federal Express"],
  ups: ["United Parcel Service"],
  dhl: ["DHL Express"],
  aramex: ["Aramex Express"],
  "sf-express": ["SF Express", "SF International"],
  "royal-mail": ["Royal Mail"],
  evri: ["Hermes UK"],
  "canada-post": ["Canada Post"],
  "australia-post": ["Australia Post", "AusPost"],
  "japan-post": ["Japan Post"],
  "india-post": ["India Post"],
  "poste-italiane": ["Poste Italiane"],
  correos: ["Correos Spain"],
  gls: ["General Logistics Systems"],
  dpd: ["DPD Group"],
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Automatically links the first occurrence of each courier.
// Existing Sanity links are left untouched.
function addCourierLinks(portableText) {
  if (!Array.isArray(portableText)) {
    return portableText;
  }

  const usedCouriers = new Set();
  let generatedLinkCount = 0;

  const courierEntries = couriers
    .map((courier) => {
      const aliases = [
        courier.name,
        ...(courierAliases[courier.id] || []),
      ].filter(Boolean);

      return {
        id: courier.id,
        aliases: [...new Set(aliases)],
      };
    })
    .sort((a, b) => {
      const longestA = Math.max(...a.aliases.map((item) => item.length));
      const longestB = Math.max(...b.aliases.map((item) => item.length));
      return longestB - longestA;
    });

  const aliasLookup = new Map();

  courierEntries.forEach((courier) => {
    courier.aliases.forEach((alias) => {
      aliasLookup.set(alias.toLowerCase(), courier);
    });
  });

  const allAliases = courierEntries
    .flatMap((courier) => courier.aliases)
    .sort((a, b) => b.length - a.length);

  if (allAliases.length === 0) {
    return portableText;
  }

  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${allAliases
      .map(escapeRegex)
      .join("|")})(?![\\p{L}\\p{N}])`,
    "giu"
  );

  return portableText.map((block) => {
    if (
      block?._type !== "block" ||
      !Array.isArray(block.children)
    ) {
      return block;
    }

    const existingMarkDefs = block.markDefs || [];
    const newMarkDefs = [...existingMarkDefs];

    const children = [];

    block.children.forEach((child, childIndex) => {
      if (
        child?._type !== "span" ||
        typeof child.text !== "string" ||
        !child.text
      ) {
        children.push(child);
        return;
      }

      // Do not override text that already has a Sanity link.
      const alreadyLinked = (child.marks || []).some((mark) =>
        existingMarkDefs.some(
          (definition) =>
            definition._key === mark &&
            definition._type === "link"
        )
      );

      if (alreadyLinked) {
        children.push(child);
        return;
      }

      pattern.lastIndex = 0;

      const matches = [...child.text.matchAll(pattern)];

      if (matches.length === 0) {
        children.push(child);
        return;
      }

      let cursor = 0;
      let splitIndex = 0;

      matches.forEach((match) => {
        const matchedText = match[0];
        const start = match.index;
        const end = start + matchedText.length;

        if (start > cursor) {
          children.push({
            ...child,
            _key: `${child._key || childIndex}-text-${splitIndex++}`,
            text: child.text.slice(cursor, start),
          });
        }

        const courier = aliasLookup.get(matchedText.toLowerCase());

        if (!courier || usedCouriers.has(courier.id)) {
          children.push({
            ...child,
            _key: `${child._key || childIndex}-plain-${splitIndex++}`,
            text: matchedText,
          });
        } else {
          usedCouriers.add(courier.id);

          const markKey = `auto-courier-${generatedLinkCount++}`;

          newMarkDefs.push({
            _key: markKey,
            _type: "link",
            href: `/guides/${courier.id}`,
            autoCourierLink: true,
          });

          children.push({
            ...child,
            _key: `${child._key || childIndex}-linked-${splitIndex++}`,
            text: matchedText,
            marks: [...(child.marks || []), markKey],
          });
        }

        cursor = end;
      });

      if (cursor < child.text.length) {
        children.push({
          ...child,
          _key: `${child._key || childIndex}-end-${splitIndex}`,
          text: child.text.slice(cursor),
        });
      }
    });

    return {
      ...block,
      children,
      markDefs: newMarkDefs,
    };
  });
}

const portableTextComponents = {
  block: {
    h2: ({ children, value }) => (
      <h2
        id={`section-${value._key}`}
        className={styles.articleH2}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className={styles.articleH3}>{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className={styles.articleH4}>{children}</h4>
    ),
    normal: ({ children }) => (
      <p className={styles.articleParagraph}>{children}</p>
    ),
    blockquote: ({ children }) => (
      <blockquote className={styles.articleQuote}>
        {children}
      </blockquote>
    ),
  },

  list: {
    bullet: ({ children }) => (
      <ul className={styles.articleList}>{children}</ul>
    ),
    number: ({ children }) => (
      <ol className={styles.articleList}>{children}</ol>
    ),
  },

  marks: {
    link: ({ children, value }) => {
      const href = value?.href || "#";

      if (value?.autoCourierLink) {
        return (
          <Link
            href={href}
            className={styles.autoCourierLink}
          >
            {children}
          </Link>
        );
      }

      const isExternal = /^https?:\/\//i.test(href);

      if (!isExternal) {
        return <Link href={href}>{children}</Link>;
      }

      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {children}
        </a>
      );
    },
  },
};

/* Split a PortableText body into sections on h2 headings so each
   section can render inside its own bordered card. Blocks before
   the first h2 (the intro) stay unboxed. Block objects are passed
   through untouched, so keys and images are preserved. */
function splitBodyIntoSections(body = []) {
  const intro = [];
  const sections = [];
  let current = null;

  for (const block of body ?? []) {
    if (block?._type === "block" && block.style === "h2") {
      if (current) sections.push(current);
      current = [block];
    } else if (current) {
      current.push(block);
    } else {
      intro.push(block);
    }
  }

  if (current) sections.push(current);

  return { intro, sections };
}

export default async function CountryGuidePage({ params }) {
  const { slug } = await params;
  const country = getCountryBySlug(slug);

  if (!country) {
    notFound();
  }

  const guide = await getCountryGuide(slug);
  const countryName = guide?.countryName || country.name;
  const flagUrl = country.flagUrl;

  const linkedBody = guide?.body
    ? addCourierLinks(guide.body)
    : null;

  const { intro, sections } = splitBodyIntoSections(linkedBody);

  return (
    <div className={styles.countryPage}>
      <div className={styles.countryContainer}>
        <JsonLd
          data={breadcrumbList([
            { name: "Guides", path: "/guides" },
            { name: "Countries", path: "/guides" },
            { name: countryName, path: `/guides/countries/${slug}` },
          ])}
        />

        <Breadcrumbs
          items={[
            { label: "Guides", href: "/guides" },
            { label: "Countries", href: "/guides" },
            {
              label: countryName,
              href: `/guides/countries/${slug}`,
            },
          ]}
        />

        {guide ? (
          <>
            <header className={styles.countryHero}>
              <div className={styles.countryHeroFlag}>
                <img
                  src={flagUrl}
                  alt={`${countryName} flag`}
                  width="64"
                  height="44"
                  className={styles.countryHeroFlagImage}
                />
              </div>

              <div className={styles.countryHeroText}>
                <span className={styles.eyebrow}>
                  COUNTRY COURIER GUIDE
                </span>

                <h1>Courier Services in {countryName}</h1>

                {guide.introduction && (
                  <p>{guide.introduction}</p>
                )}
              </div>
            </header>

            <div className={styles.articleMeta}>
              <span>
                {guide.lastVerifiedAt
                  ? `Last verified: ${new Date(
                      guide.lastVerifiedAt
                    ).toLocaleDateString("en", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}`
                  : "Country courier information"}
              </span>
            </div>

            <article className={styles.countryArticle}>
              {linkedBody ? (
                <>
                  {intro.length > 0 && (
                    <div className={styles.countryIntro}>
                      <PortableText
                        value={intro}
                        components={portableTextComponents}
                      />
                    </div>
                  )}

                  {sections.map((sectionBlocks) => (
                    <section
                      key={sectionBlocks[0]._key}
                      className={styles.countrySection}
                    >
                      <PortableText
                        value={sectionBlocks}
                        components={portableTextComponents}
                      />
                    </section>
                  ))}
                </>
              ) : (
                <p>
                  Detailed information for this country is being prepared.
                </p>
              )}
            </article>

            <section className={styles.bottomNavigation}>
              <Link href="/guides" className={styles.backToGuides}>
                ← Back to all guides
              </Link>
            </section>
          </>
        ) : (
          <p>
            Detailed information for this country is being prepared.
          </p>
        )}
      </div>
    </div>
  );
}
