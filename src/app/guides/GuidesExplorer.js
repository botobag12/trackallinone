
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import couriers from "../../data/couriers";
import { countries } from "@/data/countries";
import styles from "./guides.module.css";
import Breadcrumbs from "@/components/Breadcrumbs";

function FlagIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 21V4" />
      <path d="M5 4h12l-2.5 4L17 12H5" />
    </svg>
  );
}

const guideTopics = [
  {
    number: "01",
    icon: "⌕",
    title: "Shipment tracking",
    description:
      "Learn where to enter your tracking number, how to follow shipment progress, and what to check when tracking information is unavailable.",
    tags: ["Tracking instructions", "Tracking numbers"],
  },
  {
    number: "02",
    icon: "↗",
    title: "Tracking statuses explained",
    description:
      "Understand common shipment updates, including accepted, in transit, out for delivery, delivered, and exception statuses.",
    tags: ["Status meanings", "Delivery progress"],
  },
  {
    number: "03",
    icon: <FlagIcon />,
    title: "Delivery problems and solutions",
    description:
      "Explore guidance for delayed shipments, missing updates, unsuccessful delivery attempts, and other common tracking problems.",
    tags: ["Troubleshooting", "Delivery issues"],
  },
  {
    number: "04",
    icon: "¤",
    title: "Shipping charges and pricing",
    description:
      "Find information about the factors that can affect shipping costs, such as parcel weight, dimensions, destination, and service type.",
    tags: ["Shipping costs", "Service options"],
  },
  {
    number: "05",
    icon: "▣",
    title: "Courier services and coverage",
    description:
      "Explore courier profiles and learn about the services, destinations, and delivery options described in each courier's guide.",
    tags: ["Courier services", "Destinations"],
  },
  {
    number: "06",
    icon: "⌘",
    title: "Business and API integrations",
    description:
      "Explore integration guidance for businesses that want to connect shipping operations, manage tracking information, or work with courier APIs.",
    tags: ["Business tools", "API guidance"],
  },
  {
    number: "07",
    icon: "◷",
    title: "Service updates and notices",
    description:
      "Check courier-specific guide pages for published service notices, operational information, and updates where available.",
    tags: ["Service notices", "Updates"],
  },
  {
    number: "08",
    icon: "?",
    title: "Frequently asked questions",
    description:
      "Find answers to common questions about tracking numbers, shipment progress, delivery information, and courier services.",
    tags: ["Quick answers", "Helpful information"],
  },
];

function getInitials(name) {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export default function GuidesExplorer() {
  const [search, setSearch] = useState("");
  const [countrySearch, setCountrySearch] = useState("");

  const filteredCouriers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return couriers.filter((courier) => {
      return (
        !query ||
        `${courier.name} ${courier.country} ${courier.id}`
          .toLowerCase()
          .includes(query)
      );
    });
  }, [search]);

const filteredCountries = useMemo(() => {
  const query = countrySearch.trim().toLowerCase();

  return countries.filter((country) => {
    return (
      !query ||
      `${country.name} ${country.slug} ${country.code}`
        .toLowerCase()
        .includes(query)
    );
  });
}, [countrySearch]);
  return (
    <div className={`${styles.page} ${styles.guidesLanding}`}>
      <Breadcrumbs items={[{ label: "Guides", href: "/guides" }]} />

      {/* HERO SECTION */}
      <header className={styles.guidesHero}>
        <div className={styles.guidesHeroMain}>
          <span className={styles.landingEyebrow}>
            TRACKALLINONE RESOURCE CENTRE
          </span>

          <h1>
            Everything you need to know about courier services.
          </h1>

          <p>
            Explore practical courier information, shipment tracking
            instructions, delivery statuses, common problems, shipping
            information, and business integration guides.
          </p>

          <button
            type="button"
            className={styles.heroBrowseButton}
            onClick={() => {
              document.getElementById("courier-directory")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          >
            Find your courier <span aria-hidden="true">↓</span>
          </button>
        </div>

        <div className={styles.guidesHeroPanel}>
          <span className={styles.heroPanelEyebrow}>
            INSIDE OUR GUIDES
          </span>

          <h2>Explore useful courier information</h2>

          <div className={styles.heroFeatureList}>
            <div>
              <span>01</span>
              <p>Shipment tracking instructions</p>
            </div>
            <div>
              <span>02</span>
              <p>Tracking statuses and delivery stages</p>
            </div>
            <div>
              <span>03</span>
              <p>Common problems and solutions</p>
            </div>
            <div>
              <span>04</span>
              <p>Shipping information and integrations</p>
            </div>
          </div>
        </div>

        <div className={styles.heroBottom}>
          <div>
            <span className={styles.heroBottomIcon}>⌕</span>
            <div>
              <strong>Find a courier</strong>
              <small>Browse courier profiles</small>
            </div>
          </div>

          <div>
            <span className={styles.heroBottomIcon}>▤</span>
            <div>
              <strong>Learn and understand</strong>
              <small>Explore detailed guides</small>
            </div>
          </div>

          <div>
            <span className={styles.heroBottomIcon}>↗</span>
            <div>
              <strong>Track a shipment</strong>
              <small>Check available tracking updates</small>
            </div>
          </div>
        </div>
      </header>

      <nav className={styles.guideJumpNav} aria-label="Jump to guide sections">
        <a href="#courier-directory">🚚 Courier Guides</a>
        <a href="#country-directory">🌍 Country Guides</a>
        <a href="#guide-topics">🧭 Topics</a>
        <Link href="/">📦 Track a Parcel</Link>
      </nav>

      {/* THREE-COLUMN DIRECTORY LAYOUT */}
      <div className={styles.landingLayout}>

        {/* LEFT SIDEBAR: COURIERS */}
        <aside
          className={styles.courierSidebar}
          id="courier-directory"
        >
          <div className={styles.sidebarHeading}>
            <div>
              <span className={styles.landingEyebrow}>
                FIND A COURIER
              </span>
              <h2>Browse couriers</h2>
            </div>

            <span className={styles.sidebarCount}>
              {filteredCouriers.length}
            </span>
          </div>

          <div className={styles.sidebarSearch}>
            <span aria-hidden="true">⌕</span>

            <input
              type="search"
              aria-label="Search couriers by name or country"
              placeholder="Search couriers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear courier search"
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.courierList}>
            {filteredCouriers.length > 0 ? (
              filteredCouriers.map((courier) => (
                <Link
                  href={`/guides/${courier.id}`}
                  className={styles.courierListItem}
                  key={courier.id}
                >
                  <span className={styles.courierAvatar}>
                    <span className={styles.courierInitials}>
                      {getInitials(courier.name)}
                    </span>

                    <Image
                      src={`/images/couriers/${courier.id}.webp`}
                      alt=""
                      fill
                      sizes="48px"
                      className={styles.courierAvatarImage}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </span>

                  <span className={styles.courierListText}>
                    <strong>{courier.name}</strong>
                    <small>{courier.country}</small>
                  </span>

                  <span
                    className={styles.courierListArrow}
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              ))
            ) : (
              <div className={styles.sidebarEmpty}>
                <strong>No couriers found</strong>
                <p>Try another courier name or country.</p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                >
                  Show all couriers
                </button>
              </div>
            )}
          </div>

          <p className={styles.sidebarNote}>
            Select a courier to open its dedicated guide.
          </p>
        </aside>

        {/* CENTRE: MAIN GUIDE CONTENT */}
        <main className={styles.landingMain}>
          
<section className={styles.countryGuidesIntro}>
  <div>
    <span className={styles.landingEyebrow}>
      EXPLORE THE WORLD
    </span>

    <h2>Courier services and delivery information by country</h2>

    <p>
      Explore our worldwide country directory to discover courier
      companies, postal services, delivery options, and shipment
      tracking information. Select a country to open its dedicated
      courier guide.
    </p>

    <p>
      Browse 195 published country guides, 22 detailed courier
      profiles, and tracking help for a 785-courier catalogue.
    </p>
  </div>

  <Link href="#country-directory" className={styles.countryGuidesButton}>
    Browse all countries →
  </Link>
</section>

          <section className={styles.topicsIntro} id="guide-topics">
            <span className={styles.landingEyebrow}>
              EXPLORE OUR RESOURCES
            </span>

            <h2>What can you learn from our courier guides?</h2>

            <p>
              Each courier guide brings together relevant information for
              that service. Available details vary by courier and are
              presented on the individual guide pages.
            </p>
          </section>

          <div className={styles.topicGrid}>
            {guideTopics.map((topic) => (
              <article
                className={styles.topicCard}
                key={topic.number}
              >
                <div className={styles.topicCardTop}>
                  <span
                    className={styles.topicIcon}
                    aria-hidden="true"
                  >
                    {topic.icon}
                  </span>

                  <span className={styles.topicNumber}>
                    {topic.number}
                  </span>
                </div>

                <h3>{topic.title}</h3>
                <p>{topic.description}</p>

                <div className={styles.topicTags}>
                  {topic.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <section className={styles.landingCallout}>
            <div>
              <span className={styles.landingEyebrow}>
                NEED TO TRACK A PARCEL?
              </span>

              <h2>Go straight to shipment tracking.</h2>

              <p>
                Enter your tracking number on TrackAllInOne to check for
                available shipment updates.
              </p>
            </div>

            <Link href="/" className={styles.landingCta}>
              Track a parcel <span aria-hidden="true">→</span>
            </Link>
          </section>

          <section className={styles.directoryNote}>
            <h2>Looking for a courier profile?</h2>

            <p>
              Visit our courier directory to explore company profiles and
              available courier information.
            </p>

            <Link href="/couriers">
              Browse courier directory <span aria-hidden="true">→</span>
            </Link>
          </section>
        </main>

        
       
{/* RIGHT SIDEBAR: ALL COUNTRY GUIDES */}
<aside
  className={`${styles.courierSidebar} ${styles.countryRightSidebar}`}
  id="country-directory"
>
  <div className={styles.countrySidebarHeading}>
    <div>
      <span className={styles.landingEyebrow}>
        WORLDWIDE DIRECTORY
      </span>

      <h2>Browse countries</h2>
    </div>

    <span className={styles.sidebarCount}>
      {filteredCountries.length}
    </span>
  </div>

  <div className={styles.sidebarSearch}>
    <span aria-hidden="true">⌕</span>

    <input
      type="search"
      aria-label="Search countries"
      placeholder="Search countries..."
      value={countrySearch}
      onChange={(event) => setCountrySearch(event.target.value)}
    />

    {countrySearch && (
      <button
        type="button"
        onClick={() => setCountrySearch("")}
        aria-label="Clear country search"
      >
        ×
      </button>
    )}
  </div>

  <div className={styles.countryList}>
    {filteredCountries.length > 0 ? (
      filteredCountries.map((country) => (
        <Link
          href={`/guides/countries/${country.slug}`}
          className={styles.countryListItem}
          key={country.code}
          title={`Courier services and tracking guides in ${country.name}`}
        >
          <img
  src={country.flagUrl}
  alt={`${country.name} flag`}
  className={styles.countryFlag}
  width="35"
  height="24"
  loading="lazy"
/>

          <span className={styles.countryListText}>
            <strong>{country.name}</strong>
          </span>

          <span
            className={styles.courierListArrow}
            aria-hidden="true"
          >
            →
          </span>
        </Link>
      ))
    ) : (
      <div className={styles.sidebarEmpty}>
        <strong>No countries found</strong>

        <p>
          Try another country name or search term.
        </p>

        <button
          type="button"
          onClick={() => setCountrySearch("")}
        >
          Show all countries
        </button>
      </div>
    )}
  </div>

  <p className={styles.sidebarNote}>
    Explore courier services, shipment tracking, and delivery
    information for countries around the world.
  </p>
</aside>

      </div>
    </div>
  );
}
