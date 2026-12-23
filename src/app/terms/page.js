
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { TRACKING_COURIER_COUNT } from "@/lib/site-stats";

const courierCount = TRACKING_COURIER_COUNT;

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Read TrackAllInOne's terms for shipment tracking, courier profiles, directory listings, third-party services, tracking limitations, and user responsibilities.",
  alternates: {
    canonical: "https://www.trackallinone.com/terms",
  },
  openGraph: {
    title: "Terms & Conditions | TrackAllInOne",
    description:
      "Understand the terms, tracking limitations, courier directory information, and responsibilities associated with using TrackAllInOne.",
    url: "https://www.trackallinone.com/terms",
    siteName: "TrackAllInOne",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden px-4 py-16 text-center sm:px-6 sm:py-20">
        <div className="absolute -left-24 top-0 h-64 w-64 rounded-full bg-[#FFFBEB]/40 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-[#E2E8F0]/50 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <p className="font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">
            Legal &amp; Guidelines
          </p>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Terms &amp; Conditions
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#64748B]">
            Please review these terms before using TrackAllInOne.
            They explain our tracking services, courier directory,
            information resources, service limitations, and your
            responsibilities when using our website.
          </p>
        </div>
      </section>

      {/* TERMS CONTENT */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <article className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#64748B]">
                Last updated: November 26, 2026
              </p>

              <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                TrackAllInOne
              </span>
            </div>

            {/* 1 */}
            <section className="mt-8">
              <h2 className="text-2xl font-bold">
                1. Acceptance of Terms
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                By accessing or using TrackAllInOne at{" "}
                <a
                  href="https://www.trackallinone.com"
                  className="font-medium text-[#1D4ED8] hover:underline"
                >
                  www.trackallinone.com
                </a>
                , you agree to these Terms &amp; Conditions and
                our Privacy Policy. If you do not agree with
                these terms, please discontinue using the website.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                These terms apply to all visitors and users of
                the website, including people who use our shipment
                tracking tools, explore courier profiles, browse
                directory listings, read educational resources,
                or contact us.
              </p>
            </section>

            {/* 2 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                2. About TrackAllInOne
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne is an independent shipment tracking
                and courier information platform. We aim to make
                shipment information and courier-related resources
                easier to access through a combination of tracking
                functionality, company profiles, and educational
                content.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Our courier directory contains approximately{" "}
                {courierCount.toLocaleString()} courier and
                postal-service listings from different countries.
                Visitors can explore available listings and
                individual company profiles to learn about
                courier operations, services, delivery coverage,
                and other relevant information.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Our website may provide features including
                shipment tracking, automatic carrier detection,
                shipment status information, tracking events,
                PDF tracking summaries, courier company profiles,
                educational guides, and other informational
                resources.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Website features, directory information, and
                tracking integrations may change as the platform
                develops.
              </p>
            </section>

            {/* 3 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                3. Courier Directory and Information
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                The TrackAllInOne courier directory is an
                informational resource containing listings
                for courier companies and postal services.
                Individual profiles may provide information
                about company backgrounds, headquarters,
                country of origin, delivery coverage, office
                networks, services, logistics operations,
                tracking information, and customer support.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                The amount of information available may differ
                between profiles. Some listings may have
                more complete information than others, and
                not every directory entry necessarily has
                a detailed company profile.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Courier information is provided for general
                informational purposes. Company services,
                delivery coverage, office locations, contact
                details, and operating arrangements may change.
                Users should verify important information
                through the relevant courier's official
                communication channels.
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h3 className="font-bold text-[#1D4ED8]">
                  Directory Listing Does Not Guarantee Live Tracking
                </h3>

                <p className="mt-2 leading-7 text-[#475569]">
                  A courier appearing in our directory does
                  not mean that its shipments are currently
                  supported by our live tracking system.
                  Directory availability and tracking
                  integration availability are separate
                  things.
                </p>
              </div>
            </section>

            {/* 4 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                4. Tracking Coverage and Availability
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne provides tracking functionality
                through configured external tracking services
                and the carrier information available to those
                services. Tracking coverage may vary depending
                on the courier, shipment type, tracking number,
                and availability of external data.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Although our directory contains approximately{" "}
                {courierCount.toLocaleString()} courier and
                postal-service listings, this figure represents
                directory coverage and does not represent the
                number of couriers with confirmed live tracking
                integrations.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We are working toward broader tracking coverage
                and improved tracking results across the
                directory. However, integrations may be
                introduced progressively and depend on
                technical access, provider coverage, and
                available courier data.
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h3 className="font-bold text-[#1D4ED8]">
                  No Guaranteed Tracking Results
                </h3>

                <p className="mt-2 leading-7 text-[#475569]">
                  We do not guarantee that every tracking
                  number, courier, or shipment can be tracked
                  successfully through TrackAllInOne.
                  Tracking results depend on the availability
                  and accuracy of information supplied by
                  external systems.
                </p>
              </div>

              <p className="mt-4 leading-8 text-[#475569]">
                A tracking request may return no results,
                incomplete information, an error, or an
                unavailable status. Possible reasons include:
              </p>

              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-[#475569]">
                <li>An incorrect or incomplete tracking number.</li>
                <li>A newly generated tracking number that has not yet been registered by the courier.</li>
                <li>A courier, shipment type, or service not supported by the tracking provider.</li>
                <li>Temporary courier or tracking provider outages.</li>
                <li>Delayed, incomplete, or unavailable shipment information.</li>
                <li>Changes to external tracking systems or integration availability.</li>
                <li>Technical errors, network interruptions, or temporary service limitations.</li>
              </ul>
            </section>

            {/* 5 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                5. Automatic Carrier Detection
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                Where available, TrackAllInOne may use automatic
                carrier detection to identify the courier
                associated with a submitted tracking number.
                This process is intended to make tracking
                requests more convenient.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Automatic detection may not always identify
                the correct courier. Tracking number formats
                can overlap, and some numbers may not contain
                enough information to identify a carrier
                reliably.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                If a carrier cannot be identified or the
                tracking provider does not support the
                shipment, the tracking request may not
                return useful results.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We may update the detection process and
                supporting integrations as our tracking
                capabilities develop.
              </p>
            </section>

            {/* 6 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                6. Tracking Information and Delivery Status
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                Shipment statuses, tracking events, estimated
                delivery information, and other shipment
                details are displayed based on information
                returned by our tracking services and their
                available sources.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We do not independently verify every shipment
                update. Information may be delayed, incomplete,
                outdated, or inaccurate.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                A missing tracking result does not necessarily
                mean that a parcel has been lost, cancelled,
                or never shipped. Similarly, a displayed
                delivery status should not be treated as
                official confirmation without verification
                from the relevant courier.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Do not rely solely on TrackAllInOne for
                time-critical decisions, shipment disputes,
                insurance claims, or official proof of delivery.
                Contact the courier or seller when official
                confirmation is required.
              </p>
            </section>

            {/* 7 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                7. Courier Guides and Educational Content
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne may publish educational articles,
                tracking guides, courier-specific resources,
                and other informational content to help visitors
                understand shipment tracking and delivery
                services.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We plan to expand our courier-specific integration
                guides. These resources are intended to explain
                how to identify relevant tracking services,
                locate tracking numbers, understand shipment
                statuses, and find appropriate courier support.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                The availability and completeness of guides
                may differ between courier companies. Planned
                guides and integrations should not be interpreted
                as services that are already available.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Educational content is provided for general
                informational purposes. It does not replace
                official courier instructions, service terms,
                or customer support.
              </p>
            </section>

            {/* 8 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                8. Tracking Reports and PDF Downloads
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                Where available, TrackAllInOne allows users
                to generate and download PDF summaries of
                tracking information displayed on the website.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                The contents of a report depend on the
                shipment information available when the
                report is generated. It may include the
                tracking number, shipment status, courier
                details, and available tracking events.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                A PDF generated by TrackAllInOne is an
                informational summary only. It is not an
                official courier receipt, proof of payment,
                shipping label, booking confirmation, or
                official proof of delivery.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Users should contact the relevant courier
                for official shipment documents and
                confirmations.
              </p>
            </section>

            {/* 9 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                9. Third-Party Services and Independence
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne is an independent website.
                Unless expressly stated otherwise, we are
                not owned by, operated by, sponsored by,
                or affiliated with the courier and postal
                companies mentioned on our website.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Our tracking functionality depends on
                external tracking providers and courier
                systems. These services may change their
                features, impose usage limits, restrict
                access, modify coverage, or experience
                interruptions.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We do not control external courier databases,
                delivery operations, scanning processes,
                or the availability of third-party services.
                We cannot guarantee their accuracy,
                continuity, or suitability for a particular
                purpose.
              </p>
            </section>

            {/* 10 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                10. Website Analytics and Performance Monitoring
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                We use internal operational analytics to
                understand how our tracking system performs
                and to identify areas that require improvement.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Depending on the features and configuration
                in use, operational records may include:
              </p>

              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-[#475569]">
                <li>The number of tracking requests submitted.</li>
                <li>Successful and unsuccessful tracking outcomes.</li>
                <li>The courier associated with a tracking request, where available.</li>
                <li>Tracking provider attempts and processing results.</li>
                <li>Request identifiers and timestamps.</li>
                <li>Technical errors and information used for troubleshooting.</li>
              </ul>

              <p className="mt-4 leading-8 text-[#475569]">
                We use these records to monitor service
                availability, identify recurring failures,
                understand courier coverage, troubleshoot
                technical problems, and improve the tracking
                experience.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Our operational analytics system uses a
                Supabase-backed database for configured
                administrative and monitoring features.
                Access to administrative information is
                restricted to authorized personnel.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Operational analytics are intended for
                platform maintenance and performance
                monitoring. They do not constitute an
                independent verification of courier
                performance or a guarantee of future
                tracking availability.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Further information about information
                processing is available in our{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-[#1D4ED8] hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </section>

            {/* 11 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                11. Website Improvements and Future Development
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne is an evolving platform. Our
                development priorities include improving
                tracking coverage, presenting more informative
                shipment results, expanding courier profiles,
                and publishing more courier-specific guides.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We aim to progressively improve tracking
                capabilities across the courier and postal-service
                directory, which currently contains approximately{" "}
                {courierCount.toLocaleString()} listings.
                The availability of individual integrations
                depends on technical feasibility, external
                provider coverage, and access to courier data.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                These are development goals and do not mean
                that every planned integration, guide, or
                improvement is currently available.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We reserve the right to add, modify, suspend,
                replace, or discontinue website features when
                reasonably necessary.
              </p>
            </section>

            {/* 12 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                12. User Responsibilities and Acceptable Use
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                You are responsible for entering accurate
                tracking information and ensuring that you
                are authorized to use the tracking number
                submitted through our website.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                When using TrackAllInOne, you agree not to:
              </p>

              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-[#475569]">
                <li>Use the website for unlawful purposes.</li>
                <li>Disrupt, overload, or damage the website or its tracking integrations.</li>
                <li>Attempt unauthorized access to restricted systems, accounts, or data.</li>
                <li>Abuse automated requests or attempt to bypass reasonable service limits or security measures.</li>
                <li>Submit passwords, payment-card details, or unrelated sensitive information through tracking fields.</li>
                <li>Copy, misuse, or exploit website content in violation of applicable laws or third-party rights.</li>
                <li>Use the website in a way that interferes with other visitors' access or the normal operation of the platform.</li>
              </ul>

              <p className="mt-4 leading-8 text-[#475569]">
                We may restrict access or take reasonable
                measures when necessary to protect the website,
                its users, and its infrastructure.
              </p>
            </section>

            {/* 13 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                13. Website Availability and Maintenance
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                We aim to maintain a useful and reliable
                website, but we do not guarantee uninterrupted
                availability or error-free operation.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Access may be interrupted by scheduled
                maintenance, technical problems, hosting
                issues, provider outages, security measures,
                network failures, or circumstances beyond
                our reasonable control.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We may temporarily restrict access to
                certain features to maintain, update,
                or protect the platform.
              </p>
            </section>

            {/* 14 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                14. External Websites and Trademarks
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                TrackAllInOne may contain links to courier
                websites, postal services, and other external
                resources. We do not control external websites
                and are not responsible for their content,
                availability, security, or privacy practices.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Courier names, logos, and trademarks belong
                to their respective owners. Their appearance
                on TrackAllInOne is for identification and
                informational purposes and does not, by itself,
                imply endorsement, sponsorship, or partnership.
              </p>
            </section>

            {/* 15 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                15. Intellectual Property
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                Original TrackAllInOne branding, website
                design, and content may be protected by
                applicable intellectual property laws.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                You may access and use the website for
                lawful personal purposes. You may not
                reproduce, republish, distribute, or
                commercially exploit protected materials
                without permission where permission is
                required by law.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                This section does not claim ownership of
                third-party trademarks, logos, or content.
              </p>
            </section>

            {/* 16 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                16. Disclaimer and Limitation of Liability
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                To the extent permitted by applicable law,
                TrackAllInOne is provided on an "as is" and
                "as available" basis. We do not guarantee
                that the website, tracking results, courier
                information, educational content, or
                third-party integrations will meet every
                user's requirements.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                To the extent permitted by applicable law,
                TrackAllInOne and its operators are not
                responsible for indirect or consequential
                losses arising from the use of the website,
                unavailable or inaccurate tracking information,
                courier delays, provider interruptions,
                third-party services, or reliance on
                informational content.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                Nothing in these terms excludes or limits
                liability that cannot lawfully be excluded
                or limited under applicable law.
              </p>
            </section>

            {/* 17 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                17. Privacy and Information Handling
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                Your use of TrackAllInOne is also subject
                to our Privacy Policy, which explains how
                information may be processed through tracking
                requests, operational analytics, website
                services, and third-party integrations.
              </p>

              <Link
                href="/privacy"
                className="mt-4 inline-flex font-semibold text-[#1D4ED8] hover:underline"
              >
                Read Our Privacy Policy →
              </Link>
            </section>

            {/* 18 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                18. Changes to These Terms
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                We may revise these Terms &amp; Conditions
                when our website, tracking integrations,
                directory, features, or applicable requirements
                change. The latest version and its update
                date will be published on this page.
              </p>

              <p className="mt-4 leading-8 text-[#475569]">
                We encourage users to review these terms
                periodically. Continued use of the website
                after revisions means use subject to the
                updated terms, to the extent permitted
                by applicable law.
              </p>
            </section>

            {/* 19 */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold">
                19. Contact Us
              </h2>

              <p className="mt-4 leading-8 text-[#475569]">
                If you have questions, feedback, or concerns
                about these Terms &amp; Conditions, please
                contact TrackAllInOne through our Contact page.
              </p>

              <Link
                href="/contact"
                className="mt-5 inline-flex font-semibold text-[#1D4ED8] hover:underline"
              >
                Contact TrackAllInOne →
              </Link>
            </section>
          </article>
        </div>
      </section>

      <Footer />
    </main>
  );
}
