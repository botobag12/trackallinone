
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { TRACKING_COURIER_COUNT } from "@/lib/site-stats";

const courierCount = TRACKING_COURIER_COUNT;

export const metadata = {
  title: "Privacy Policy",
  description:
    "Read how TrackAllInOne processes shipment tracking requests, operational analytics, website information, and data from its courier directory and tracking services.",
  alternates: {
    canonical: "https://www.trackallinone.com/privacy",
  },
  openGraph: {
    title: "Privacy Policy | TrackAllInOne",
    description:
      "Understand how TrackAllInOne handles tracking requests, courier information, operational analytics, and website privacy.",
    url: "https://www.trackallinone.com/privacy",
    siteName: "TrackAllInOne",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const policySections = [
  {
    title: "3. Information We May Process",
    paragraphs: [
      "Depending on how you interact with TrackAllInOne, different categories of information may be processed. The information involved depends on the feature you use and the services required to provide it.",
    ],
    bullets: [
      <>
        <strong>Tracking information:</strong> Tracking numbers and
        courier information submitted when requesting shipment details.
      </>,
      <>
        <strong>Technical information:</strong> Information that may
        be recorded by hosting, infrastructure, or security services,
        such as IP addresses, browser details, device information,
        request timestamps, and diagnostic logs.
      </>,
      <>
        <strong>Operational analytics:</strong> Tracking request
        activity, request identifiers, associated courier information,
        processing outcomes, provider attempts, and technical errors.
      </>,
      <>
        <strong>Contact information:</strong> Information you
        voluntarily provide when contacting us, such as your email
        address and message content.
      </>,
      <>
        <strong>Website usage information:</strong> Information that
        may be processed by analytics or similar services, if enabled,
        to understand website usage and performance.
      </>,
    ],
    ending:
      "We do not ask visitors to provide payment card details or account passwords through our shipment tracking form. Please do not enter unrelated sensitive information into tracking fields or contact forms.",
  },
  {
    title: "4. How Tracking Requests Are Processed",
    paragraphs: [
      "When you submit a tracking number through TrackAllInOne, our website sends the request to its configured tracking service. The tracking provider processes the request and attempts to retrieve available shipment information through supported courier systems.",
      "Depending on the courier, tracking number, shipment, and available data, the returned information may include a shipment status, carrier information, and tracking events.",
      "Tracking numbers are processed when necessary to fulfil tracking requests. Our operational analytics records are designed to monitor request activity without intentionally storing submitted tracking numbers in those analytics records.",
      "This does not mean tracking numbers are never processed, temporarily handled, or recorded elsewhere. Our tracking provider, hosting infrastructure, and relevant courier systems may process information to fulfil requests, and their own logging and retention practices may apply.",
    ],
    bullets: [
      "A tracking number may be newly generated and not yet registered in the courier's system.",
      "The courier may not be supported by the available tracking integration.",
      "The tracking provider may not have access to the relevant shipment information.",
      "A courier may not yet have scanned or updated the shipment.",
      "Temporary technical issues may affect the availability of tracking results.",
    ],
    ending:
      "Please submit only the information necessary to identify your shipment. Do not enter passwords, payment information, or unrelated personal information in tracking fields.",
  },
  {
    title: "5. Courier Directory and Company Profiles",
    paragraphs: [
      <>
        TrackAllInOne maintains a directory containing approximately{" "}
        {courierCount.toLocaleString()} courier and postal-service
        listings. The directory is designed to help visitors discover
        delivery companies and access relevant company information.
      </>,
      "Individual courier profiles may contain information such as company background, founding history, headquarters, country of origin, operating regions, delivery coverage, office networks, services, logistics information, tracking facilities, and customer support details.",
      "These profiles are informational resources. The information may be collected, prepared, organized, and published to help visitors understand the courier companies listed on our website.",
      "Information about a courier company is not necessarily personal information about an individual visitor. However, technical information may be processed when visitors access these pages, as described elsewhere in this policy.",
    ],
    bullets: [
      "Courier company names and publicly available business information.",
      "Company history, headquarters, and country of origin.",
      "Delivery coverage, service descriptions, and office information.",
      "Publicly available customer support and tracking resources.",
      "References and sources used to prepare informational content, where available.",
    ],
    ending:
      "Courier information may change over time. We encourage visitors to verify important company details, office locations, service availability, and contact information through the relevant courier's official channels.",
  },
  {
    title: "6. Operational Analytics and Performance Monitoring",
    paragraphs: [
      "We use operational analytics to understand how TrackAllInOne performs, monitor tracking requests, and identify areas requiring technical improvements.",
      "Our internal tracking analytics system may record information such as:",
    ],
    bullets: [
      "The number of tracking requests submitted through the website.",
      "Whether requests completed successfully or encountered errors.",
      "The courier or carrier associated with a request, where available.",
      "Tracking provider attempts and processing outcomes.",
      "Courier-related performance and recurring unsuccessful attempts.",
      "Request timestamps and technical error information.",
      "Request identifiers used to associate related processing activity.",
    ],
    ending:
      "These records help us identify technical problems, understand tracking availability, evaluate provider performance, and prioritize improvements. Our operational analytics are intended for platform maintenance and performance monitoring, not as a guarantee that every courier or tracking request will be supported.",
  },
  {
    title: "7. How We Use Information",
    paragraphs: [
      "Information may be processed for the following purposes:",
    ],
    bullets: [
      "Processing tracking requests and displaying available shipment results.",
      "Monitoring tracking provider and courier performance.",
      "Identifying unsuccessful requests and technical errors.",
      "Maintaining, troubleshooting, and securing the website.",
      "Improving website functionality and user experience.",
      "Preparing and responding to questions, feedback, and contact messages.",
      "Understanding website usage where analytics services are enabled.",
      "Supporting advertising where advertising services are enabled.",
      "Maintaining and improving courier information and educational resources.",
    ],
  },
  {
    title: "8. Future Tracking Integrations and Website Development",
    paragraphs: [
      "TrackAllInOne is an evolving platform. We plan to progressively expand tracking coverage across our courier directory, improve the quality and presentation of available tracking results, and develop more courier-specific resources.",
      "Our future development priorities include additional courier tracking integrations, improved carrier identification, more informative shipment results, and dedicated guides for individual courier companies.",
      "Courier-specific guides are intended to explain topics such as finding tracking numbers, using courier tracking services, understanding shipment statuses, and finding relevant customer support information.",
      "Operational performance information may help us identify which integrations need improvement and where additional technical work may be useful.",
      "These plans do not mean that every courier in our directory currently supports live tracking or that every planned integration and guide is already available.",
      "If a new feature introduces a significant change in the types of information processed or the way information is handled, we will update this Privacy Policy where appropriate.",
    ],
  },
  {
    title: "9. Third-Party Services and Providers",
    paragraphs: [
      "TrackAllInOne relies on external services to operate and maintain parts of its functionality. Depending on the website configuration, these may include:",
    ],
    bullets: [
      <>
        <strong>Tracking providers:</strong> Process tracking requests
        and attempt to retrieve available shipment information.
      </>,
      <>
        <strong>Hosting and deployment services:</strong> Host the
        website and may process technical information required for
        website operation.
      </>,
      <>
        <strong>Database services:</strong> Store operational records
        and information required for configured website features.
        Our operational tracking records use a Supabase-backed database.
      </>,
      <>
        <strong>Content and website services:</strong> Support the
        management and delivery of courier profiles, guides, and
        other website content where configured.
      </>,
      <>
        <strong>Security and performance services:</strong> Help
        maintain website availability, security, and performance
        where enabled.
      </>,
      <>
        <strong>Analytics and advertising services:</strong> May
        process website usage information if those services are
        configured.
      </>,
    ],
    ending:
      "Third-party providers may process information under their own privacy policies, terms, and service agreements. Their data handling practices, retention periods, and processing locations may differ from ours. We do not control the independent privacy practices of external providers.",
  },
  {
    title: "10. Cookies, Analytics, and Advertising",
    paragraphs: [
      "Cookies and similar technologies may be used by TrackAllInOne or third-party services to support website functionality, security, analytics, and advertising where applicable.",
      "Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to TrackAllInOne and other websites. Google's use of advertising cookies enables Google and its partners to serve ads based on visits to this site and/or other sites on the internet.",
      "Users may opt out of personalised advertising by visiting Google Ads Settings (https://adssettings.google.com). Users may also opt out of some third-party vendors' use of cookies for personalised advertising at https://www.aboutads.info/choices/.",
      "Where required in the EEA, United Kingdom and Switzerland, advertising cookies and personalised ads are subject to consent through a Google-certified consent management platform before those cookies are used.",
      "Operational tracking analytics are separate from browser cookie-based analytics. Our internal monitoring of tracking requests does not necessarily depend on cookies.",
      "You can manage or restrict cookies through your browser settings where those controls are available. Disabling certain cookies may affect some website functionality.",
    ],
  },
  {
    title: "11. Data Retention and Security",
    paragraphs: [
      "Information should be retained only for as long as reasonably necessary for the purpose for which it was processed, including tracking operations, technical monitoring, responding to enquiries, maintaining security, and meeting applicable legal obligations.",
      "Actual retention periods may depend on the configuration and policies of our hosting, database, tracking, and other third-party providers. We do not claim a single retention period applies to every category of information.",
      "We aim to use reasonable technical and organisational safeguards to protect information and restrict access to authorized personnel where appropriate.",
      "No website, database, or internet transmission can be guaranteed completely secure. Visitors should avoid submitting unnecessary personal or sensitive information through website forms.",
    ],
  },
  {
    title: "12. External Websites and Courier Services",
    paragraphs: [
      "Our website may contain links to courier websites, postal services, tracking pages, and other external resources.",
      "When you visit an external website or use a courier's own tracking service, that service's privacy policy, terms, and information-handling practices apply to your activity.",
      "TrackAllInOne does not control the privacy practices, security procedures, or information-handling processes of external websites and courier companies.",
    ],
  },
  {
    title: "13. Your Choices and Privacy Requests",
    paragraphs: [
      "You can choose not to submit a tracking number or contact message. You may also manage cookies through your browser settings where available.",
      "If you have a question or request concerning information you have provided to us, you can contact us through our Contact page.",
      "We will review privacy-related requests and respond as appropriate under applicable requirements. Some information may need to be retained for security, operational, or legal reasons.",
    ],
  },
  {
    title: "14. Children's Privacy",
    paragraphs: [
      "TrackAllInOne is a general-purpose website and is not specifically directed toward children. We do not knowingly seek to collect personal information from children unnecessarily.",
      "If you believe a child has provided personal information to us, please contact us so that we can review the situation.",
    ],
  },
  {
    title: "15. Changes to This Privacy Policy",
    paragraphs: [
      "We may update this Privacy Policy when our website, tracking integrations, courier directory, analytics systems, or information-handling practices change.",
      "Updated versions will be published on this page with a revised date. We encourage visitors to review this page periodically to understand how information is handled.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden px-4 py-16 text-center sm:px-6 sm:py-20">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FFFBEB]/60 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#E2E8F0]/60 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#1D4ED8]">
            <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
            Legal & Privacy
          </p>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#64748B]">
            Learn how TrackAllInOne processes information when
            you use our shipment tracking tools, explore courier
            profiles, read educational resources, or contact us.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <span className="rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#64748B]">
              Shipment tracking
            </span>
            <span className="rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#64748B]">
              Courier directory
            </span>
            <span className="rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#64748B]">
              Website analytics
            </span>
          </div>
        </div>
      </section>

      {/* POLICY CONTENT */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <article className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-6">
              <div>
                <p className="text-sm text-[#64748B]">
                  Last updated: November 26, 2026
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  TrackAllInOne
                </p>
              </div>

              <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                Privacy Information
              </span>
            </div>

            {/* 1. INTRODUCTION */}
            <section className="mt-8">
              <h2 className="text-2xl font-bold">
                1. Introduction
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne operates at{" "}
                <a
                  href="https://www.trackallinone.com"
                  className="font-medium text-[#1D4ED8] hover:underline"
                >
                  www.trackallinone.com
                </a>
                . We provide shipment tracking tools, courier
                information, a courier directory, and educational
                tracking resources.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                This Privacy Policy explains what information
                may be processed when you visit our website,
                submit tracking requests, explore courier
                profiles, use our features, or contact us.
                It also describes how operational analytics
                help us monitor and improve website performance.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Please read this policy together with our{" "}
                <Link
                  href="/terms"
                  className="font-medium text-[#1D4ED8] hover:underline"
                >
                  Terms & Conditions
                </Link>
                . The information processed may vary depending
                on the features you use and the third-party
                services involved.
              </p>
            </section>

            {/* 2. DIRECTORY AND TRACKING COVERAGE */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                2. Courier Directory and Tracking Availability
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne maintains a courier and postal-service
                directory containing approximately{" "}
                <strong>{courierCount.toLocaleString()} listings</strong>.
                The directory helps visitors discover delivery
                companies and access information about their
                services and operations.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                The directory and the live tracking system serve
                different purposes. Listing a courier on our
                website does not necessarily mean that live
                tracking is available for every shipment handled
                by that courier.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Tracking support depends on the coverage provided
                by our tracking provider, the relevant courier's
                systems, the shipment, and the information
                available when a request is submitted.
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h3 className="font-bold text-[#1D4ED8]">
                  Important Tracking Notice
                </h3>

                <p className="mt-2 leading-7 text-[#475569]">
                  The number of courier directory listings is
                  not the number of confirmed live tracking
                  integrations. We cannot guarantee a successful
                  result for every tracking request.
                </p>
              </div>

              <p className="mt-4 leading-8 text-[#475569]">
                A tracking request may return no results,
                incomplete information, an error, or an
                unavailable status. Possible reasons include
                an incorrect or newly generated tracking number,
                unsupported courier coverage, delayed shipment
                registration, temporary provider issues, or
                unavailable information from the courier's systems.
              </p>
            </section>

            {/* 3–15 */}
            {policySections.map((section) => (
              <section key={section.title} className="mt-10">
                <h2 className="text-2xl font-bold">
                  {section.title}
                </h2>

                {section.paragraphs?.map((paragraph, index) => (
                  <p
                    key={index}
                    className="mt-4 leading-8 text-[#475569]"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-[#475569]">
                    {section.bullets.map((bullet, index) => (
                      <li key={index}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.ending && (
                  <p className="mt-4 leading-8 text-[#475569]">
                    {section.ending}
                  </p>
                )}
              </section>
            ))}

            {/* 16. CONTACT */}
            <section className="mt-10 border-t border-[#E2E8F0] pt-8">
              <h2 className="text-2xl font-bold">
                16. Contact Us
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                For privacy questions, information requests,
                or other enquiries about this policy, please
                contact the TrackAllInOne team through our
                Contact page.
              </p>

              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-[#1D4ED8] hover:underline"
              >
                Contact TrackAllInOne →
              </Link>
            </section>

            {/* RELATED POLICIES */}
            <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <h3 className="font-bold">
                Related Website Information
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#64748B]">
                You can also review our website terms and learn
                more about the platform and its services.
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold">
                <Link
                  href="/terms"
                  className="text-[#1D4ED8] hover:underline"
                >
                  Terms & Conditions →
                </Link>

                <Link
                  href="/about"
                  className="text-[#1D4ED8] hover:underline"
                >
                  About Us →
                </Link>

                <Link
                  href="/contact"
                  className="text-[#1D4ED8] hover:underline"
                >
                  Contact →
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <Footer />
    </main>
  );
}
