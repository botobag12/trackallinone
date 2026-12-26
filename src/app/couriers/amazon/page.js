import Link from "next/link";
import styles from "../../guides/guides.module.css";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, faqPage } from "@/lib/structured-data";
import { TRACKING_COURIER_COUNT } from "@/lib/site-stats";

/* Dedicated Amazon tracking page. Amazon is not one of the 22
   featured couriers in src/data/couriers.js (adding it there would
   put it in the tracking dropdown, where TBA tracking IDs cannot be
   resolved like carrier numbers), so this is a standalone page that
   explains honestly how Amazon tracking works and links to the
   detailed Amazon guides. */

export const metadata = {
  title: "Amazon Tracking: Track an Amazon Package & TBA Tracking ID",
  description:
    "Track an Amazon package: find your TBA tracking ID, check delivery status in Your Orders, and track orders shipped by USPS, UPS and other carriers.",
  alternates: {
    canonical: "https://www.trackallinone.com/couriers/amazon",
  },
  openGraph: {
    title: "Amazon Tracking: Track an Amazon Package & TBA Tracking ID",
    description:
      "Find your Amazon TBA tracking ID, check delivery status, and track Amazon orders shipped by other carriers.",
    url: "https://www.trackallinone.com/couriers/amazon",
    type: "website",
  },
};

const FAQS = [
  {
    question: "How do I track my Amazon package?",
    answer:
      "Sign in to Amazon, open Your Orders, find the order and choose Track Package. Amazon shows the current status, the expected delivery date and, for many Amazon Logistics deliveries, a live map when the driver is nearby. Our step-by-step guide walks through every screen.",
  },
  {
    question: "What is an Amazon TBA tracking ID?",
    answer:
      "A tracking ID beginning with TBA is Amazon's own delivery network, Amazon Logistics. The ID appears in your order details and shipping confirmation email once the order ships. Unlike USPS or UPS numbers, TBA IDs are tracked inside your Amazon account rather than on a public carrier tracking page.",
  },
  {
    question: "Can I track an Amazon package without an account?",
    answer:
      "Amazon tracking is tied to the account that placed the order, so there is no public tracking page where anyone can enter a TBA ID. If someone sent you a gift, ask them for the delivery update or the carrier tracking number. If the order shipped with USPS, UPS or another carrier, that carrier's number can be tracked by anyone.",
  },
  {
    question: "Why does my Amazon order show a USPS or UPS tracking number?",
    answer:
      "Amazon uses partner carriers for many deliveries. When USPS, UPS, FedEx, DHL or a local courier carries the parcel, your order details show that carrier's tracking number instead of (or as well as) a TBA ID, and you can track it with that carrier or here on TrackAllInOne.",
  },
  {
    question: "Amazon says delivered but my package is not here. What do I do?",
    answer:
      "Check the delivery photo and location note in Your Orders if one was provided, look around entrances, porches and mailrooms, and ask household members or neighbours. Amazon's official guidance is to wait until the end of the delivery day, as parcels are sometimes scanned early; if it still has not arrived, contact Amazon support from the order page.",
  },
  {
    question: "What does out for delivery mean on Amazon?",
    answer:
      "Out for delivery means the parcel is on the delivery vehicle and scheduled to arrive that day. For Amazon Logistics deliveries in supported areas, Track Package may show how many stops away the driver is once they are nearby.",
  },
];

export default function AmazonCourierPage() {
  return (
    <main className={styles.articlePage}>
      <JsonLd
        data={[
          breadcrumbList([
            { name: "Couriers", path: "/couriers" },
            { name: "Amazon", path: "/couriers/amazon" },
          ]),
          faqPage(FAQS),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: "Couriers", href: "/couriers" },
          { label: "Amazon" },
        ]}
      />

      <div className={styles.articleContainer}>
        <header className={styles.articleHeader}>
          <span className={styles.articleEyebrow}>AMAZON TRACKING</span>
          <h1 className={styles.articleTitle}>
            Amazon Tracking: Track an Amazon Package
          </h1>
          <p className={styles.articleExcerpt}>
            Amazon delivers through its own network, Amazon Logistics,
            and through partner carriers such as USPS and UPS. How you
            track an order depends on which one is carrying it — this
            page explains both, and where to find your tracking ID.
          </p>
        </header>

        <div className={styles.articleLayout}>
          <div className={styles.articleBody}>
            <div className={styles.articleIntro}>
              <p>
                The fastest way to track any Amazon order is{" "}
                <strong>Your Orders → Track Package</strong> in your
                Amazon account or the Amazon app. That page always shows
                the current status and expected delivery date, whichever
                carrier is delivering. For the full walkthrough, read{" "}
                <Link
                  href="/guides/how-to-track-an-amazon-package"
                  className={styles.articleLink}
                >
                  how to track an Amazon package
                </Link>
                .
              </p>
            </div>

            <section className={styles.articleSection}>
              <h2 className={styles.articleH2}>
                TBA tracking IDs: Amazon Logistics deliveries
              </h2>
              <p>
                If your tracking ID starts with <strong>TBA</strong>,
                Amazon's own drivers are delivering your parcel. The ID
                is shown in your order details and shipping confirmation
                email. Amazon does not run a public tracking page for TBA
                IDs the way USPS or UPS do — live status, the delivery
                map (where available) and the delivery photo are shown
                inside your Amazon account. Our guide to the{" "}
                <Link
                  href="/guides/amazon-tracking-id-explained"
                  className={styles.articleLink}
                >
                  Amazon tracking ID
                </Link>{" "}
                explains the format and where to find it.
              </p>
            </section>

            <section className={styles.articleSection}>
              <h2 className={styles.articleH2}>
                When Amazon uses another carrier
              </h2>
              <p>
                Many Amazon orders are carried by partner couriers. When
                that happens, your order details show that carrier's
                tracking number, and you can track it like any other
                parcel — including here on TrackAllInOne, where{" "}
                {TRACKING_COURIER_COUNT} couriers and postal services
                are searchable and selectable from one tracking bar
                (a catalogue listing does not guarantee a live result
                for every number). Common carriers for
                Amazon orders include{" "}
                <Link href="/couriers/usps" className={styles.articleLink}>
                  USPS
                </Link>
                ,{" "}
                <Link href="/couriers/ups" className={styles.articleLink}>
                  UPS
                </Link>
                ,{" "}
                <Link href="/couriers/fedex" className={styles.articleLink}>
                  FedEx
                </Link>{" "}
                and{" "}
                <Link href="/couriers/dhl" className={styles.articleLink}>
                  DHL
                </Link>
                , plus local couriers in many countries.
              </p>
            </section>

            <section className={styles.articleSection}>
              <h2 className={styles.articleH2}>
                Amazon delivery statuses explained
              </h2>
              <ul className={styles.articleList}>
                <li>
                  <strong>Ordered / Preparing for shipment</strong> — the
                  order is confirmed but has not left Amazon yet, so there
                  may be no tracking ID yet.
                </li>
                <li>
                  <strong>Shipped</strong> — the parcel has left the
                  fulfilment centre and a tracking ID is available.
                </li>
                <li>
                  <strong>Out for delivery</strong> — the parcel is on the
                  delivery vehicle and due that day. See{" "}
                  <Link
                    href="/guides/what-does-out-for-delivery-mean"
                    className={styles.articleLink}
                  >
                    what out for delivery means
                  </Link>
                  .
                </li>
                <li>
                  <strong>Delivered</strong> — the driver has marked the
                  parcel delivered, often with a photo and location note
                  in Your Orders.
                </li>
                <li>
                  <strong>Delayed / running late</strong> — Amazon has
                  revised the expected date; the order page shows the new
                  estimate and your options if it passes.
                </li>
              </ul>
            </section>

            <section className={styles.articleSection}>
              <h2 id="faqs" className={styles.articleH2}>
                Frequently asked questions
              </h2>
              <div className={styles.guideFaqList}>
                {FAQS.map((faq) => (
                  <details key={faq.question} className={styles.guideFaq}>
                    <summary>
                      <span>{faq.question}</span>
                      <span className={styles.guideFaqIcon}>+</span>
                    </summary>
                    <div className={styles.guideFaqAnswer}>
                      <p>{faq.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className={styles.articleSidebar}>
            <div className={styles.sidebarMore}>
              <span className={styles.sidebarEyebrow}>KEEP EXPLORING</span>
              <h2>Amazon tracking guides</h2>
              <p>
                Step-by-step help for Amazon orders, tracking IDs and
                delivery problems.
              </p>
              <Link
                href="/guides/how-to-track-an-amazon-package"
                className={styles.sidebarButton}
              >
                How to track an Amazon package →
              </Link>
              <Link
                href="/guides/amazon-tracking-id-explained"
                className={styles.sidebarTextLink}
              >
                Amazon tracking ID explained
              </Link>
              <Link href="/guides" className={styles.sidebarTextLink}>
                Browse all tracking guides
              </Link>
            </div>
          </aside>
        </div>

        <div className={styles.articleBottomNav}>
          <Link href="/couriers" className={styles.readLink}>
            ← All couriers
          </Link>
          <Link href="/guides" className={styles.readLink}>
            All tracking guides →
          </Link>
        </div>
      </div>
    </main>
  );
}
