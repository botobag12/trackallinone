import Link from "next/link";
import { client } from "@/sanity/lib/client";
import { getCountryBySlug } from "@/data/countries";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/couriers", label: "Courier Directory" },
  { href: "/guides", label: "Tracking Guides" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const categoryLinks = [
  { href: "/guides/category/tracking-guides", label: "Tracking Guides" },
  { href: "/guides/category/technical-support", label: "Technical Support" },
];

/**
 * Countries related to the site's couriers — the distinct `country`
 * values in src/data/couriers.js, mapped to country-guide slugs in
 * src/data/countries.js. "International" (DHL, Aramex) and "Europe"
 * (GLS) are not countries and have no country page, so they are
 * excluded; "China / International" maps to China and
 * "Europe / United Kingdom" maps to the United Kingdom.
 */
const COURIER_COUNTRIES = [
  { name: "Australia", slug: "australia" },
  { name: "Canada", slug: "canada" },
  { name: "China", slug: "china" },
  { name: "India", slug: "india" },
  { name: "Italy", slug: "italy" },
  { name: "Japan", slug: "japan" },
  { name: "Pakistan", slug: "pakistan" },
  { name: "Spain", slug: "spain" },
  { name: "United Kingdom", slug: "united-kingdom" },
  { name: "United States", slug: "usa" },
];

const PUBLISHED_COUNTRY_GUIDES_QUERY = `*[
  _type == "countryGuide" &&
  defined(publishedAt) &&
  publishedAt <= now()
] {
  "slug": slug.current
}`;

/**
 * Footer country list = courier-related countries UNION the country
 * guides actually published in Sanity, deduplicated by slug and
 * sorted alphabetically. Every related country is linked now, and a
 * country guide published later appears automatically without
 * another footer change. If the Sanity fetch fails, the
 * courier-related list alone is used.
 */
async function getFooterCountries() {
  const bySlug = new Map(
    COURIER_COUNTRIES.map((country) => [country.slug, country])
  );

  try {
    const published = await client.fetch(
      PUBLISHED_COUNTRY_GUIDES_QUERY,
      {},
      { next: { revalidate: 60 } }
    );

    for (const doc of published ?? []) {
      if (!doc?.slug || bySlug.has(doc.slug)) continue;
      const country = getCountryBySlug(doc.slug);
      bySlug.set(doc.slug, {
        name: country?.name ?? doc.slug,
        slug: doc.slug,
      });
    }
  } catch {
    // Fall back to the courier-related list alone.
  }

  return [...bySlug.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

const contactLinks = [
  {
    label: "WhatsApp",
    href: "https://wa.me/923315069439",
    color: "hover:text-[#25D366]",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7a8.5 8.5 0 1 1 16.3-3.8Z" />
        <path d="M8.5 8.5c.3 2.2 2.8 4.7 5 5l1.2-1.2 2 .9c.2.1.3.3.2.5-.3 1-1.2 1.5-2.3 1.4-3.3-.4-6.7-3.8-7.1-7.1-.1-1.1.4-2 1.4-2.3.2-.1.4 0 .5.2l.9 2-1.8.6Z" />
      </svg>
    ),
  },
  {
    label: "Phone",
    href: "tel:+923315069439",
    color: "hover:text-[#1D4ED8]",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M7 3h3l1.5 4-2 1.5a15 15 0 0 0 6 6l1.5-2 4 1.5v3c0 1.1-.9 2-2 2C10.7 19 5 13.3 5 5c0-1.1.9-2 2-2Z" />
      </svg>
    ),
  },
  {
    label: "Email",
    href: "mailto:botobag47@gmail.com",
    color: "hover:text-[#D97706]",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
];

const navLinkClassName =
  "w-fit text-sm text-[#475569] transition hover:translate-x-1 hover:text-[#1D4ED8]";

function FooterColumn({ title, children }) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#1E293B]">
        {title}
      </h2>

      <nav aria-label={`Footer — ${title}`} className="mt-5 flex flex-col gap-3">
        {children}
      </nav>
    </div>
  );
}

export default async function Footer() {
  const countries = await getFooterCountries();

  return (
    <footer className="border-t-2 border-[#CBD5E1] bg-[#F8FAFC] px-5 pb-7 pt-14 text-[#1E293B] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-10 border-b border-[#E2E8F0] pb-10 md:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div className="col-span-2 max-w-sm md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label="TrackAllInOne home"
            >
              <img
                src="/TRACK.png"
                alt="TrackAllInOne"
                className="h-11 w-auto rounded-md border border-[#E2E8F0] bg-white object-contain p-1"
              />
            </Link>

            <p className="mt-5 text-sm leading-7 text-[#475569]">
              One simple place to track shipments across supported courier
              and postal services. Enter your tracking number and follow
              your shipment updates with ease.
            </p>

            <Link
              href="/#tracking"
              className="mt-5 inline-flex items-center rounded-full bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1E40AF]"
            >
              Track a Shipment
              <span className="ml-2" aria-hidden="true">
                →
              </span>
            </Link>

            {/* Contact icons */}
            <div className="mt-7">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#1E293B]">
                Get in Touch
              </h2>

              <div className="mt-4 flex items-center gap-3">
                {contactLinks.map((contact) => (
                  <a
                    key={contact.label}
                    href={contact.href}
                    target={
                      contact.label === "WhatsApp" ? "_blank" : undefined
                    }
                    rel={
                      contact.label === "WhatsApp"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    aria-label={contact.label}
                    title={contact.label}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#64748B] transition hover:-translate-y-1 hover:border-[#D97706] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] ${contact.color}`}
                  >
                    {contact.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Explore */}
          <FooterColumn title="Explore">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={navLinkClassName}
              >
                {link.label}
              </Link>
            ))}
          </FooterColumn>

          {/* Categories */}
          <FooterColumn title="Categories">
            {categoryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={navLinkClassName}
              >
                {link.label}
              </Link>
            ))}
          </FooterColumn>

          {/* Country Guides */}
          {countries.length > 0 && (
            <FooterColumn title="Country Guides">
              {countries.map((country) => (
                <Link
                  key={country.slug}
                  href={`/guides/countries/${country.slug}`}
                  className={navLinkClassName}
                >
                  {country.name}
                </Link>
              ))}

              <Link
                href="/guides#country-directory"
                className="w-fit text-sm font-bold text-[#1D4ED8] transition hover:translate-x-1 hover:text-[#1E40AF]"
              >
                Browse all countries →
              </Link>
            </FooterColumn>
          )}

          {/* About the service */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#1E293B]">
              TrackAllInOne
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#475569]">
              An independent shipment tracking platform. Courier names,
              logos and tracking services belong to their respective owners.
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <Link
                href="/privacy"
                className="w-fit text-sm text-[#475569] transition hover:text-[#1D4ED8]"
              >
                Privacy Policy
              </Link>

              <Link
                href="/terms"
                className="w-fit text-sm text-[#475569] transition hover:text-[#1D4ED8]"
              >
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs leading-6 text-[#64748B]">
            © {new Date().getFullYear()} TrackAllInOne. All rights reserved.
          </p>

          <p className="text-xs text-[#64748B]">
            Made to make shipment tracking simpler.
          </p>
        </div>
      </div>
    </footer>
  );
}
