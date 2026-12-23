
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { TRACKING_COURIER_COUNT, DETAILED_COURIER_PROFILE_COUNT, COUNTRY_GUIDE_COUNT } from "@/lib/site-stats";

const courierCount = TRACKING_COURIER_COUNT;

export const metadata = {
  title: "About Us | Global Courier Directory & Tracking",
  description:
    "Learn about TrackAllInOne, our shipment tracking tools, global courier directory, delivery information, and plans for improved tracking coverage.",
  alternates: {
    canonical: "https://www.trackallinone.com/about",
  },
  openGraph: {
    title: "About TrackAllInOne | Global Courier Directory & Tracking",
    description:
      "Discover our shipment tracking platform, courier directory, company profiles, and plans to make delivery information easier to access.",
    url: "https://www.trackallinone.com/about",
    siteName: "TrackAllInOne",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

function AboutIcon({ children, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function PackageIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </AboutIcon>
  );
}

function GlobeIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </AboutIcon>
  );
}

function BuildingIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M3 21h18" />
      <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
      <path d="M15 9h4a2 2 0 0 1 2 2v10" />
      <path d="M9 7h2M9 11h2M9 15h2" />
    </AboutIcon>
  );
}

function BookIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </AboutIcon>
  );
}

function BookOpenIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2V4Z" />
      <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7V4Z" />
    </AboutIcon>
  );
}

function LandmarkIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M3 22h18" />
      <path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7" />
      <path d="m12 2 9 5H3l9-5Z" />
    </AboutIcon>
  );
}

function PinIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </AboutIcon>
  );
}

function TruckIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M1 8h13v8H1z" />
      <path d="M14 11h4l3 3v2h-7" />
      <circle cx="6" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </AboutIcon>
  );
}

function SearchIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.5-4.5" />
    </AboutIcon>
  );
}

function FileIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6M9 17h6" />
    </AboutIcon>
  );
}

function InfoIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </AboutIcon>
  );
}

function ShoppingBagIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </AboutIcon>
  );
}

function StoreIcon({ size }) {
  return (
    <AboutIcon size={size}>
      <path d="M4 9 5.5 5h13L20 9" />
      <path d="M4 9v11h16V9" />
      <path d="M4 9h16" />
      <path d="M9 20v-6h6v6" />
    </AboutIcon>
  );
}

const features = [
  {
    number: "01",
    icon: <PackageIcon size={24} />,
    title: "Shipment Tracking",
    description:
      "Submit a tracking number to retrieve available shipment information through our tracking service. The results depend on carrier coverage and the data returned by the tracking systems.",
  },
  {
    number: "02",
    icon: <GlobeIcon size={24} />,
    title: "Global Courier Directory",
    description:
      "Explore a directory of courier and postal-service listings from different countries and discover information about their operations and delivery services.",
  },
  {
    number: "03",
    icon: <BuildingIcon size={24} />,
    title: "Courier Company Profiles",
    description:
      "Learn about courier companies through dedicated profiles covering their background, headquarters, delivery coverage, office networks, and services.",
  },
  {
    number: "04",
    icon: <BookIcon size={24} />,
    title: "Tracking Guides",
    description:
      "Find educational information about tracking numbers, shipment statuses, delivery processes, and common tracking problems.",
  },
];

const steps = [
  {
    number: "01",
    title: "Enter Your Tracking Number",
    description:
      "Visit the TrackAllInOne homepage and enter the tracking number provided by your seller, sender, or courier company.",
  },
  {
    number: "02",
    title: "Submit Your Tracking Request",
    description:
      "Our tracking system processes your request through its tracking provider and the carrier coverage available for that shipment.",
  },
  {
    number: "03",
    title: "Review Available Results",
    description:
      "Review the shipment status and tracking events returned by the available tracking systems. The information may vary by courier and shipment.",
  },
];

const profileTopics = [
  {
    icon: <LandmarkIcon size={20} />,
    title: "Company Background",
    description:
      "Company introductions, history, founding information, and relevant organizational details.",
  },
  {
    icon: <PinIcon size={20} />,
    title: "Headquarters and Locations",
    description:
      "Information about company headquarters, country of origin, and available office locations.",
  },
  {
    icon: <GlobeIcon size={20} />,
    title: "Delivery Coverage",
    description:
      "An overview of domestic and international delivery coverage and the regions a courier serves.",
  },
  {
    icon: <BuildingIcon size={20} />,
    title: "Office Networks",
    description:
      "Information about service centres, branches, facilities, and the courier's wider operating network.",
  },
  {
    icon: <TruckIcon size={20} />,
    title: "Courier Services",
    description:
      "Details about available shipping, express delivery, parcel handling, and logistics services.",
  },
  {
    icon: <SearchIcon size={20} />,
    title: "Tracking and Support",
    description:
      "Information about tracking facilities, customer support channels, and where to seek shipment assistance.",
  },
];

const developmentPlans = [
  {
    number: "01",
    title: "Courier-Specific Integration Guides",
    description:
      "We plan to develop dedicated guides for individual courier companies. These resources will explain how to find tracking numbers, use the relevant tracking services, understand shipment updates, and identify the appropriate support channels.",
  },
  {
    number: "02",
    title: "Broader Tracking Coverage",
    description:
      "Our tracking catalogue covers 785 couriers and postal services, with 22 detailed courier profiles and 195 published country guides. An important development priority is to improve tracking coverage across this directory, progressively expanding the number of carriers for which useful tracking results can be retrieved.",
  },
  {
    number: "03",
    title: "More Informative Tracking Results",
    description:
      "We aim to improve how shipment information is presented, making available tracking events, shipment statuses, and delivery progress easier to understand.",
  },
  {
    number: "04",
    title: "More Complete Courier Profiles",
    description:
      "We plan to continue expanding company profiles with more useful information about delivery networks, services, locations, coverage, and customer support.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAFC] text-[#1E293B]">
      <Header />

      {/* HERO */}
      <section className="relative px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
        <div className="absolute -right-32 top-0 h-80 w-80 rounded-full bg-[#FFFBEB]/50 blur-3xl" />
        <div className="absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-[#E2E8F0]/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">
              <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
              About TrackAllInOne
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Bringing courier information and shipment tracking
              <span className="text-[#1D4ED8]"> together.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#64748B] sm:text-lg">
              TrackAllInOne is an independent shipment tracking and
              courier information platform. We bring tracking tools,
              courier company profiles, and practical delivery
              resources together to help people better understand
              their shipments and the companies delivering them.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1D4ED8]/15 transition hover:-translate-y-0.5 hover:bg-[#1E40AF]"
              >
                Track a Shipment →
              </Link>

              <Link
                href="/couriers"
                className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-bold text-[#1D4ED8] transition hover:border-[#1D4ED8]"
              >
                Explore Couriers
              </Link>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#FFFBEB] blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-[#E2E8F0] blur-3xl" />

            <div className="relative rounded-[30px] border border-[#E2E8F0] bg-white p-6 shadow-[0_25px_70px_rgba(15,23,42,0.10)] sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#94A3B8]">
                    About TrackAllInOne
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold">
                    One place for delivery information
                  </h2>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
                  <PackageIcon size={24} />
                </div>
              </div>

              <div className="mt-7 rounded-2xl bg-[#F8FAFC] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1D4ED8]">
                    <SearchIcon size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Shipment tracking</p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Check available delivery updates
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex h-12 items-center rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm text-[#94A3B8]">
                  Enter tracking number...
                </div>

                <div className="mt-3 rounded-xl bg-[#1D4ED8] py-3 text-center text-sm font-bold text-white">
                  Track Shipment →
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <span className="text-[#1D4ED8]"><GlobeIcon size={20} /></span>
                  <p className="mt-3 text-2xl font-extrabold tabular-nums">
                    {courierCount.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#64748B]">
                    Couriers in tracking catalogue
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <span className="text-[#1D4ED8]"><BookOpenIcon size={20} /></span>
                  <p className="mt-3 text-lg font-extrabold">
                    Resources
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#64748B]">
                    Profiles and tracking guides
                  </p>
                </div>
              </div>

              <p className="mt-5 text-xs leading-6 text-[#64748B]">
                Directory listings represent courier information
                availability, not guaranteed live tracking support
                for every carrier.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="border-y border-[#E2E8F0] bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
              Who We Are
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Making courier and shipment information easier to access.
            </h2>

            <p className="mt-6 leading-8 text-[#64748B]">
              Finding shipment information can sometimes involve
              visiting different courier websites, identifying
              the correct tracking service, and understanding
              unfamiliar delivery terminology. TrackAllInOne aims
              to make this process more convenient by bringing
              useful resources together in one place.
            </p>

            <p className="mt-4 leading-8 text-[#64748B]">
              TrackAllInOne combines a shipment tracking facility
              with a courier directory and company information.
              Visitors can explore courier profiles, learn about
              delivery services, and consult educational resources
              without treating every courier listing as a
              supported live tracking integration.
            </p>

            <p className="mt-4 leading-8 text-[#64748B]">
              We aim to serve online shoppers, individuals,
              senders, recipients, online sellers, and businesses
              that want a clearer understanding of parcel
              delivery and courier operations.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-2xl">
                    {feature.icon}
                  </div>
                  <span className="text-sm font-extrabold text-[#94A3B8]">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-extrabold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#64748B]">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* OUR PURPOSE */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
              Our Mission
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              A more accessible way to understand the delivery journey.
            </h2>
          </div>

          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-9">
            <p className="leading-8 text-[#64748B]">
              Our mission is to make shipment tracking and courier
              information more accessible through practical tools,
              informative company profiles, and useful educational
              content.
            </p>

            <p className="mt-4 leading-8 text-[#64748B]">
              We believe that a useful tracking platform should
              provide more than a shipment status. It should also
              help visitors understand the courier responsible
              for delivery, the services it provides, its operating
              coverage, and where to find relevant assistance.
            </p>

            <p className="mt-4 leading-8 text-[#64748B]">
              We are continuously working to improve the platform,
              expand its information resources, and make available
              tracking results easier to understand.
            </p>
          </div>
        </div>
      </section>

      {/* COURIER DIRECTORY */}
      <section className="border-y border-[#E2E8F0] bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
              Global Courier Directory
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore courier companies beyond their tracking numbers.
            </h2>

            <p className="mt-6 leading-8 text-[#64748B]">
              Our courier directory brings together approximately{" "}
              {courierCount.toLocaleString()} courier and postal-service
              listings. It is designed to help visitors discover
              delivery companies and access information about
              their operations.
            </p>

            <p className="mt-4 leading-8 text-[#64748B]">
              Each available company profile is intended to provide
              useful information about its background, country
              of origin, headquarters, delivery coverage, office
              network, services, and customer support.
            </p>

            <p className="mt-4 leading-8 text-[#64748B]">
              The directory is an information resource. A listing
              does not automatically mean that the courier is
              currently integrated with our live tracking system.
            </p>

            <Link
              href="/couriers"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1E40AF]"
            >
              Browse Courier Directory →
            </Link>
          </div>

          <div className="rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-9">
            <h3 className="text-xl font-extrabold">
              What you can find in courier profiles
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#64748B]">
              Individual profiles are designed to organize
              company-specific information in one convenient place.
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {profileTopics.map((topic) => (
                <div key={topic.title} className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl">
                    {topic.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold">
                      {topic.title}
                    </h4>
                    <p className="mt-1 text-xs leading-6 text-[#64748B]">
                      {topic.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    
{/* COUNTRY COURIER GUIDES */}
<section className="border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 py-16 sm:px-6 sm:py-20">
  <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
    <div>
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
        Country-Specific Courier Guides
      </p>

      <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Discover courier services across countries around the world.
      </h2>

      <p className="mt-6 leading-8 text-[#64748B]">
        TrackAllInOne is expanding its educational resources with
        country-specific courier guides. Visitors can browse countries
        and explore information about the courier companies, postal
        services, and delivery options serving each location.
      </p>

      <p className="mt-4 leading-8 text-[#64748B]">
        These guides are designed to make it easier to understand
        how parcel delivery works in different countries, discover
        relevant courier services, and find useful shipment tracking
        information.
      </p>

      <p className="mt-4 leading-8 text-[#64748B]">
        Our country directory includes 195 published country guides. Coverage and detail vary by country, and guides are reviewed and expanded over time.
      </p>

      <Link
        href="/guides#country-directory"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1E40AF]"
      >
        Explore Country Guides →
      </Link>
    </div>

    <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-9">
      <h3 className="text-xl font-extrabold">
        What country guides cover
      </h3>

      <div className="mt-7 grid gap-6">
        {[
          {
            icon: "🌍",
            title: "Local courier companies",
            description:
              "Discover courier and postal-service providers operating in individual countries.",
          },
          {
            icon: "📦",
            title: "Delivery services",
            description:
              "Learn about parcel delivery options and the services available in each location.",
          },
          {
            icon: "🔎",
            title: "Shipment tracking",
            description:
              "Find useful information about tracking parcels and understanding shipment updates.",
          },
          {
            icon: "🌐",
            title: "International shipping",
            description:
              "Explore information relevant to domestic and international delivery services.",
          },
        ].map((item) => (
          <div key={item.title} className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFFBEB] text-xl">
              {item.icon}
            </div>
            <div>
              <h4 className="font-extrabold">{item.title}</h4>
              <p className="mt-1 text-sm leading-7 text-[#64748B]">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
</section>


      {/* HOW TRACKING WORKS */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
              Tracking Process
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              How TrackAllInOne Works
            </h2>

            <p className="mt-4 leading-7 text-[#64748B]">
              A straightforward process for requesting and
              reviewing available shipment information.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7"
              >
                <span className="text-4xl font-black text-[#BFDBFE]">
                  {step.number}
                </span>

                <h3 className="mt-5 text-lg font-extrabold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#64748B]">
                  {step.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-9 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                <InfoIcon size={20} />
              </div>

              <div>
                <h3 className="font-extrabold">
                  Understanding tracking availability
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#64748B]">
                  Tracking availability depends on the courier,
                  tracking number, shipment type, and information
                  returned by the external tracking systems. Some
                  shipments may have delayed, incomplete, or
                  unavailable updates. For the most authoritative
                  shipment information, users should also consult
                  the relevant courier directly.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-9 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#1E40AF]"
            >
              Start Tracking →
            </Link>
          </div>
        </div>
      </section>

      {/* FUTURE DEVELOPMENT */}
      <section className="border-y border-[#E2E8F0] bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
              Looking Ahead
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Building a more informative and capable tracking platform.
            </h2>

            <p className="mt-5 leading-8 text-[#64748B]">
              TrackAllInOne is an evolving platform. Our future
              development priorities focus on expanding tracking
              capabilities, improving the quality of available
              shipment information, and providing more detailed
              resources for individual courier companies.
            </p>
          </div>

          <div className="mt-11 grid gap-5 md:grid-cols-2">
            {developmentPlans.map((plan) => (
              <article
                key={plan.number}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-[#BFDBFE]">
                    {plan.number}
                  </span>
                  <span className="rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                    Development Priority
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-extrabold">
                  {plan.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#64748B]">
                  {plan.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-2xl bg-[#1E293B] p-6 text-white sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FCD34D]">
              Our Long-Term Direction
            </p>
            <h3 className="mt-3 text-2xl bg-gradient-to-r from-[#FCD34D] to-[#E2E8F0] bg-clip-text text-transparent font-extrabold">
              Connecting courier information with more useful tracking experiences.
            </h3>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#E2E8F0]">
              Our long-term objective is to make the courier directory
              and tracking experience more closely connected. We aim
              to provide more carrier-specific guidance, improve
              tracking coverage progressively, and make shipment
              information more understandable for visitors around
              the world. These are development goals, not claims
              that every planned integration is already available.
            </p>
          </div>
        </div>
      </section>

      {/* GUIDES AND RESOURCES */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          <article className="rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
              <FileIcon size={24} />
            </div>

            <h2 className="mt-6 text-2xl font-extrabold">
              Tracking Reports and PDF Downloads
            </h2>

            <p className="mt-4 leading-8 text-[#64748B]">
              Where available, users can download a PDF summary
              of the tracking information displayed by TrackAllInOne.
              These reports are intended to help users keep a
              personal reference of the available shipment details.
            </p>

            <p className="mt-4 text-sm leading-7 text-[#64748B]">
              A TrackAllInOne report is not an official courier
              document, proof of payment, shipping receipt, or
              independent confirmation of delivery.
            </p>
          </article>

          <article className="rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
              <BookIcon size={24} />
            </div>

            <h2 className="mt-6 text-2xl font-extrabold">
              Educational Tracking Guides
            </h2>

            <p className="mt-4 leading-8 text-[#64748B]">
              Our educational resources aim to explain tracking
              terminology, common shipment statuses, tracking
              number formats, and situations where shipment
              updates may not appear as expected.
            </p>

            <Link
              href="/guides"
              className="mt-6 inline-flex items-center gap-2 font-bold text-[#1D4ED8] hover:underline"
            >
              Explore Tracking Guides →
            </Link>
          </article>
        </div>
      </section>

      {/* TRANSPARENCY AND INDEPENDENCE */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-6xl rounded-3xl bg-[#1E293B] p-7 text-white sm:p-10 lg:p-12">
          <div className="max-w-4xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FCD34D]">
              Transparency and Independence
            </p>

            <h2 className="mt-4 text-3xl bg-gradient-to-r from-[#FCD34D] to-[#E2E8F0] bg-clip-text text-transparent font-extrabold tracking-tight sm:text-4xl">
              An independent platform, with clear information about its limitations.
            </h2>

            <p className="mt-6 leading-8 text-[#E2E8F0]">
              TrackAllInOne is an independent shipment tracking
              and courier information website. Unless expressly
              stated otherwise, we are not owned by, operated by,
              or affiliated with the courier and postal companies
              mentioned on TrackAllInOne.
            </p>

            <p className="mt-4 leading-8 text-[#E2E8F0]">
              Courier names, logos, trademarks, and company
              information belong to their respective owners.
              Their inclusion is for identification and
              informational purposes.
            </p>

            <p className="mt-4 leading-8 text-[#E2E8F0]">
              Tracking information is obtained through available
              external tracking services and carrier systems.
              We do not control the source courier's scanning
              process, update frequency, delivery operations,
              or accuracy of the original shipment data.
            </p>

            <p className="mt-4 leading-8 text-[#E2E8F0]">
              Information on courier profiles and guides should
              be treated as general informational content.
              Company services, office locations, coverage,
              and contact details can change. Users should
              verify important information through the
              relevant courier's official channels.
            </p>

            <p className="mt-4 leading-8 text-[#E2E8F0]">
              For official delivery confirmation, shipment
              documentation, claims, or delivery disputes,
              users should contact the relevant courier directly.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/couriers"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#1D4ED8] transition hover:bg-[#F8FAFC]"
              >
                Explore Courier Directory →
              </Link>

              <Link
                href="/privacy"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* WHO CAN USE THE PLATFORM */}
      <section className="border-y border-[#E2E8F0] bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
              Who We Serve
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Useful shipment information for different delivery needs.
            </h2>

            <p className="mt-4 leading-7 text-[#64748B]">
              Our resources are intended for people and organizations
              who need to follow parcels or learn more about courier
              services.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <ShoppingBagIcon size={24} />,
                title: "Online Shoppers",
                description:
                  "Check available updates for purchases and deliveries from online stores.",
              },
              {
                icon: <PackageIcon size={24} />,
                title: "Senders and Recipients",
                description:
                  "Follow parcels and learn about the courier handling a shipment.",
              },
              {
                icon: <StoreIcon size={24} />,
                title: "Online Sellers",
                description:
                  "Access courier information and shipment resources useful for order fulfilment.",
              },
              {
                icon: <BuildingIcon size={24} />,
                title: "Businesses",
                description:
                  "Explore delivery companies, shipping services, and available tracking resources.",
              },
            ].map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-2xl">
                  {item.icon}
                </div>
                <h3 className="mt-5 font-extrabold">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#64748B]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* EDITORIAL OWNERSHIP */}
      <section id="editorial" className="border-y border-[#E2E8F0] bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">Editorial Ownership</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Owned and reviewed by Rahat Hussain.</h2>
          <p className="mt-6 leading-8 text-[#64748B]">TrackAllInOne is owned and edited by Rahat Hussain. Guides are published by the TrackAllInOne Editorial Team and reviewed by Rahat Hussain for accuracy, clarity and independence. We use official courier sources where available, label uncertainty honestly, and correct confirmed errors. TrackAllInOne is independent and is not affiliated with or endorsed by the couriers named on this site.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/guides#courier-directory" className="rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white">Courier Guides →</Link>
            <Link href="/guides#country-directory" className="rounded-xl border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-bold text-[#1D4ED8]">Country Guides →</Link>
            <Link href="/contact" className="rounded-xl border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-bold text-[#1D4ED8]">Contact the Editor →</Link>
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl rounded-3xl border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-sm sm:px-12 sm:py-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1D4ED8]">
            Get in Touch
          </p>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Help us make TrackAllInOne better.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[#64748B]">
            Have a question, found information that needs updating,
            or have a suggestion for improving our courier directory
            and tracking resources? We welcome feedback from our visitors.
          </p>

          <Link
            href="/contact"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#1E40AF]"
          >
            Contact TrackAllInOne →
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
