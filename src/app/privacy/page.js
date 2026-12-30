
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageBanner from "@/components/PageBanner";
import { CONTACT_EMAIL, CONTACT_MAILTO, COUNTS_DEFINITION, TRACKING_COURIER_COUNT, TRACKING_OUTCOMES_DEFINITION } from "@/lib/site-stats";
import { buildPageMetadata } from "@/lib/metadata";
import { getGoogleCmpConfig } from "@/lib/google-cmp";

const googleCmpEnabled = getGoogleCmpConfig().enabled;

const courierCount = TRACKING_COURIER_COUNT;

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Read how TrackAllInOne processes shipment tracking requests, operational analytics, article feedback, and website information.",
  path: "/privacy",
  robots: { index: true, follow: true },
});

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
        <strong>Article feedback:</strong> If you rate an article,
        the star rating and any optional comment you submit, together
        with a randomly generated visitor identifier stored in your
        browser&apos;s local storage (see section 10).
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
        {COUNTS_DEFINITION} The catalogue is designed to help
        visitors discover delivery companies, attempt tracking, and
        access relevant company information.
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
      "Recording article ratings and feedback you choose to submit.",
      "Maintaining and improving courier information and educational resources.",
    ],
  },
  {
    title: "8. Future Tracking Integrations and Website Development",
    paragraphs: [
      "TrackAllInOne is an evolving platform. We plan to progressively improve tracking result quality across our courier catalogue, improve the presentation of available tracking results, and develop more courier-specific resources.",
      "Our future development priorities include additional courier tracking integrations, improved carrier identification, more informative shipment results, and dedicated guides for individual courier companies.",
      "Courier-specific guides are intended to explain topics such as finding tracking numbers, using courier tracking services, understanding shipment statuses, and finding relevant customer support information.",
      "Operational performance information may help us identify which integrations need improvement and where additional technical work may be useful.",
      TRACKING_OUTCOMES_DEFINITION,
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
        <strong>Vercel (hosting):</strong> Hosts the website and
        may process technical information required for website
        operation, security and delivery.
      </>,
      <>
        <strong>Database services:</strong> Store operational records
        and information required for configured website features.
        Our operational tracking records use a Supabase-backed database.
      </>,
      <>
        <strong>Sanity (content management):</strong> Stores and
        delivers courier profiles, guides, articles and their
        images through its content delivery network.
      </>,
      <>
        <strong>Courier and postal systems:</strong> The relevant
        courier&apos;s own systems may receive the tracking number
        when a lookup is attempted and apply their own logging and
        retention practices.
      </>,
      <>
        <strong>Advertising and consent:</strong>{" "}
        {googleCmpEnabled
          ? "Google Privacy & messaging provides the consent message described in section 10. No ad units are displayed until advertising is separately approved and enabled."
          : "No advertising service is currently enabled on TrackAllInOne (see section 10), so no advertising provider currently receives information from this website."}
      </>,
    ],
    ending:
      "Third-party providers may process information under their own privacy policies, terms, and service agreements. Their data handling practices, retention periods, and processing locations may differ from ours. We do not control the independent privacy practices of external providers.",
  },
  {
    title: "10. Cookies, Local Storage, and Advertising",
    paragraphs: [
      googleCmpEnabled
        ? "TrackAllInOne does not currently display ad units. The Google AdSense tag is loaded on public pages only to deliver Google Privacy & messaging, Google's certified consent management platform (CMP), and to verify the site. For visitors in the EEA, United Kingdom and Switzerland, the CMP asks for consent through the IAB Transparency and Consent Framework before personalised advertising cookies are used. Consent Mode defaults for advertising storage, advertising user data and advertising personalisation are denied in those regions until a choice is made. You can revisit or withdraw consent through Privacy and cookie settings in the footer."
        : "TrackAllInOne does not currently display advertising. No Google AdSense script, ad units or advertising cookies are loaded by this website, and no consent management platform (CMP) is currently in use because there are no advertising cookies to consent to.",
      googleCmpEnabled
        ? "If advertising is later approved and enabled, Google and its advertising partners may process information according to the consent choices made in the CMP and their own privacy policies. Rejecting consent does not prevent use of the tracking service."
        : "If advertising is introduced in future, this policy will be updated before it is enabled. Where required in the EEA, United Kingdom and Switzerland, personalised advertising would only be enabled with consent obtained through a Google-certified consent management platform integrated with the IAB Transparency and Consent Framework, before advertising cookies are used. Until that is implemented and described here, no such consent is claimed or collected.",
      "Article ratings use your browser's local storage: a randomly generated visitor identifier (trackallinone_visitor_id) and a per-article flag recording that you have rated, so the same browser is not asked to rate twice. If you submit a rating, the rating, any optional comment and that identifier are sent to our database. Comments are feedback for us and are not published automatically. You can clear this storage at any time through your browser settings; clearing it means an article may offer the rating form again.",
      "Restricted admin and studio areas use authentication cookies set by our database/authentication provider (Supabase) and content provider (Sanity) so authorised editors can sign in. These are not used to track public visitors.",
      "Operational tracking analytics are separate from browser cookies. Our internal monitoring of tracking requests does not depend on advertising or analytics cookies, and no third-party web analytics tag is currently loaded for public visitors.",
      "You can manage or restrict cookies and local storage through your browser settings where those controls are available. Disabling certain storage may affect some website functionality, such as article ratings or admin sign-in.",
    ],
  },
  {
    title: "11. Data Retention and Security",
    paragraphs: [
      "Information should be retained only for as long as reasonably necessary for the purpose for which it was processed, including tracking operations, technical monitoring, article feedback, responding to enquiries, maintaining security, and meeting applicable legal obligations.",
      "Actual retention periods may depend on the configuration and policies of our hosting, database, content, tracking, and other third-party providers, which may process information in countries other than your own. We do not claim a single retention period applies to every category of information; contact us if you need detail about information you provided.",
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
      `Depending on where you live, you may have rights to ask what personal information we hold about you, to correct it, to ask for it to be deleted, or to object to or restrict its use. To make a request, email ${CONTACT_EMAIL} or use our Contact page.`,
      "We will review privacy-related requests and respond as appropriate under applicable requirements. Some information may need to be retained for security, operational, or legal reasons, and information held only by a courier or tracking provider may need to be requested from them.",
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

      <PageBanner
        eyebrow="Legal and privacy"
        title="Privacy Policy"
        description="Learn how TrackAllInOne processes information when you use our shipment tracking tools, explore courier profiles, read educational resources, or contact us."
        image="/images/banners/guides-banner.webp"
        imageAlt="Checking parcel information privately on a phone"
        imagePosition="center right"
      />

      {/* POLICY CONTENT */}
      <section className="px-4 pb-20 pt-10 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <article className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-6">
              <div>
                <p className="text-sm text-[#64748B]">
                  Last updated: December 30, 2026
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
                {COUNTS_DEFINITION} The catalogue helps visitors
                discover delivery companies, attempt tracking, and
                access information about their services and
                operations.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                {TRACKING_OUTCOMES_DEFINITION}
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
                  The {courierCount.toLocaleString()} figure is the
                  size of the searchable tracking catalogue, not a
                  promise that every number returns live events. We
                  cannot guarantee a successful result for every
                  tracking request.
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
                or other enquiries about this policy, email{" "}
                <a
                  href={CONTACT_MAILTO}
                  className="font-semibold text-[#1D4ED8] hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>{" "}
                or use our Contact page.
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
