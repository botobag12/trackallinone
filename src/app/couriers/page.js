
import Link from "next/link";
import couriers from "@/data/couriers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import CourierMarquee from "./CourierMarquee";
import CourierSearch from "./CourierSearch";
import styles from "./couriers.module.css";


export const metadata = {
  title: "Global Courier Directory | TrackAllInOne",
  description:
    "Explore courier company profiles, including company history, headquarters, delivery coverage, office networks, services and tracking information.",
  alternates: {
    canonical: "https://www.trackallinone.com/couriers",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Global Courier Directory | TrackAllInOne",
    description:
      "Explore courier company profiles, services, delivery coverage and tracking information.",
    url: "https://www.trackallinone.com/couriers",
    siteName: "TrackAllInOne",
    type: "website",
  },
};

const profileTopics = [
  {
    number: "01",
    icon: "🏢",
    title: "Company Background",
    description:
      "Learn about company introductions, history, founding year, country of origin, business type and important milestones.",
  },
  {
    number: "02",
    icon: "📍",
    title: "Headquarters & Locations",
    description:
      "Explore headquarters information, operating locations, regional presence and available office or service-centre details.",
  },
  {
    number: "03",
    icon: "🌍",
    title: "Delivery Coverage",
    description:
      "Understand the countries and regions served, including direct operations, partner networks and service-dependent coverage.",
  },
  {
    number: "04",
    icon: "🏬",
    title: "Office Network",
    description:
      "Find information about branch networks, office distribution, regional locations and available office details.",
  },
  {
    number: "05",
    icon: "📦",
    title: "Services & Solutions",
    description:
      "Discover available domestic, international, express, postal, freight, e-commerce and business delivery services.",
  },
  {
    number: "06",
    icon: "🔎",
    title: "Tracking & Customer Support",
    description:
      "Learn about shipment tracking options, tracking guidance, customer support information and frequently asked questions.",
  },
];

export default function CouriersPage() {
  return (
    <main className={styles.page}>
      <Header />

      <Breadcrumbs items={[{ label: "Couriers" }]} />

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />

        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <span className={styles.heroEyebrow}>
              <span className={styles.eyebrowDot} />
              YOUR GLOBAL COURIER DIRECTORY
            </span>

            <h1>
              Discover the
              <span> Companies Behind Your Deliveries.</span>
            </h1>

            <p className={styles.heroDescription}>
              Explore courier and postal companies from around the world.
              Learn about their history, headquarters, delivery networks,
              services and more through dedicated company profiles.
            </p>

            <div className={styles.heroActions}>
              <Link href="#courier-directory" className={styles.primaryButton}>
                Explore courier directory
                <span aria-hidden="true">→</span>
              </Link>

              <Link href="/" className={styles.secondaryButton}>
                Track a shipment
              </Link>
            </div>

            <div className={styles.heroStats}>
              <div>
                <strong>{couriers.length}+</strong>
                <span>Directory listings</span>
              </div>

              <div className={styles.statDivider} />

              <div>
                <strong>Global</strong>
                <span>Courier coverage</span>
              </div>

              <div className={styles.statDivider} />

              <div>
                <strong>Detailed</strong>
                <span>Company profiles</span>
              </div>
            </div>
          </div>

          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.visualCircle}>
              <div className={styles.visualCircleInner}>
                <span className={styles.globeIcon}>◎</span>
                <span className={styles.globeCaption}>GLOBAL LOGISTICS</span>
              </div>
            </div>

            <div className={`${styles.visualCard} ${styles.visualCardTop}`}>
              <span className={styles.visualIcon}>🏢</span>
              <span>
                <strong>Company profiles</strong>
                <small>Background & history</small>
              </span>
            </div>

            <div className={`${styles.visualCard} ${styles.visualCardBottom}`}>
              <span className={styles.visualIcon}>🌍</span>
              <span>
                <strong>Global coverage</strong>
                <small>Locations & networks</small>
              </span>
            </div>

            <div className={styles.visualAccent}>
              <span>EXPLORE</span>
              <strong>01 — 06</strong>
            </div>
          </div>
        </div>

        <div className={styles.heroBottomLine}>
          <span>COMPANY INFORMATION</span>
          <span>DELIVERY NETWORKS</span>
          <span>COURIER SERVICES</span>
          <span>TRACKING GUIDANCE</span>
        </div>
      </section>

      {/* MOVING DIRECTORY */}
      <section
        id="courier-directory"
        className={styles.directorySection}
      >
        <div className={styles.sectionContainer}>
          <div className={styles.directoryHeading}>
            <div>
              <span className={styles.sectionEyebrow}>
                FIND A COMPANY
              </span>

              <h2>Explore the Courier Directory</h2>

              <p>
                Choose a courier to visit its dedicated company profile.
              </p>
            </div>

            <span className={styles.directoryLabel}>
              BROWSE COMPANIES <span>↗</span>
            </span>
          </div>
        </div>

       <CourierMarquee couriers={couriers} />

<CourierSearch couriers={couriers} />

<p className={styles.marqueeHint}>
  Browse the moving directory or search for a courier by name or country.
</p>
      </section>

      {/* PROFILE INFORMATION */}
      <section className={styles.informationSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>
              MORE THAN A DIRECTORY
            </span>

            <h2>
              Get to Know the Companies
              <span> Behind Your Deliveries</span>
            </h2>

            <p>
              Individual courier profile pages bring together useful
              information about each company. Explore the details available
              for a company instead of relying on its name alone.
            </p>
          </div>

          <div className={styles.topicGrid}>
            {profileTopics.map((topic) => (
              <article className={styles.topicCard} key={topic.number}>
                <div className={styles.topicTop}>
                  <span className={styles.topicIcon}>
                    {topic.icon}
                  </span>

                  <span className={styles.topicNumber}>
                    {topic.number}
                  </span>
                </div>

                <h3>{topic.title}</h3>

                <p>{topic.description}</p>

                <div className={styles.topicBottom}>
                  <span>EXPLORE IN COMPANY PROFILES</span>
                  <span aria-hidden="true">↗</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROFILE EXPLANATION */}
      <section className={styles.profileSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.profileLayout}>
            <div className={styles.profileContent}>
              <span className={styles.sectionEyebrow}>
                INDIVIDUAL COMPANY PROFILES
              </span>

              <h2>
                Useful Company Information.
                <span> All in One Place.</span>
              </h2>

              <p>
                Every individual courier profile is a dedicated information
                page. Select a company from the directory above to explore
                the details available about that business.
              </p>

              <p>
                Depending on the information available, profiles may include
                company history, operating regions, office locations,
                logistics services, tracking guidance and customer support.
              </p>

              <p className={styles.profileNote}>
                Information availability varies by company. Details that
                have not been verified or published may not appear on a
                profile.
              </p>
            </div>

            <div className={styles.profilePanel}>
              <span className={styles.panelEyebrow}>
                WHAT YOU CAN EXPLORE
              </span>

              {[
                "Company introduction and history",
                "Headquarters and operating locations",
                "Delivery coverage and service regions",
                "Branches and office networks",
                "Courier and logistics services",
                "Shipment tracking information",
                "Customer support and FAQs",
              ].map((item, index) => (
                <div className={styles.panelItem} key={item}>
                  <span className={styles.panelCheck}>✓</span>
                  <span>{item}</span>
                  <span className={styles.panelNumber}>
                    0{index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRACKING CTA */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaBox}>
          <span className={styles.ctaEyebrow}>
            NEED TO CHECK A DELIVERY?
          </span>

          <h2 >Ready to Track Your Shipment?</h2>

          <p>
            Enter your tracking number on TrackAllInOne to check for
            available shipment updates.
          </p>

          <Link href="/" className={styles.ctaButton}>
            Track a shipment <span>→</span>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
