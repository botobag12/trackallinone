/**
 * Unique editorial content for the two guide category pages.
 *
 * Category documents in Sanity carry no description field, and a
 * bare card listing is too thin to index. A category page is only
 * indexable (and only enters the sitemap) when it has enriched
 * content here AND at least three published, due articles — see
 * isCategoryIndexable. Unknown/new categories render for users but
 * stay noindex,follow and out of the sitemap until enriched.
 */
export const CATEGORY_CONTENT = {
  "tracking-guides": {
    description:
      "Step-by-step tracking guides that explain how to track a parcel with each courier, read tracking statuses, and fix common delivery problems.",
    intro: [
      "These guides explain what actually happens between a label being created and a parcel reaching your door: where the tracking number comes from, which scans to expect, what statuses such as \"in transit\", \"out for delivery\" and \"delivery attempted\" really mean, and how long a shipment can legitimately sit without a new scan.",
      "Use the courier-specific guides when you know who is carrying your parcel, and the general status guides when you only have a status message. TrackAllInOne is independent of every courier named here: our guides explain the process, but the courier or seller holds the authoritative record for your shipment and is the only party that can change a delivery, open an investigation or refund an order.",
    ],
    howToUse: [
      "Start from the tracking number on your shipping confirmation, not the order number.",
      "Check the latest scan and its location before assuming a parcel is lost; gaps between scans are normal on international routes.",
      "If a status needs action — an address problem, customs charge or missed delivery — follow the courier's official instructions promptly, as holding periods are limited.",
      "For proof of delivery, claims or disputes, contact the courier or seller directly with the tracking number.",
    ],
    faqs: [
      {
        question: "Why has my tracking not updated for several days?",
        answer:
          "Parcels are scanned at sorting hubs, borders and delivery depots, not continuously. International shipments can travel for days between scans, and customs processing may not generate a public update. Check the last scan location, allow for weekends and holidays, and contact the courier or seller if the expected delivery date has passed.",
      },
      {
        question: "What does \"label created\" mean?",
        answer:
          "The sender has created the shipping label and the courier has the shipment details, but the parcel may not have been handed over or scanned into the network yet. Tracking usually starts moving after the first acceptance scan.",
      },
      {
        question: "Can TrackAllInOne change my delivery address or date?",
        answer:
          "No. TrackAllInOne is an independent information and tracking platform. Only the courier carrying your parcel, or the seller who shipped it, can change delivery details, rearrange a delivery or investigate a missing parcel.",
      },
    ],
  },
  "technical-support": {
    description:
      "Technical help for connecting couriers to your online store — e-commerce integrations, APIs, plugins, and troubleshooting.",
    intro: [
      "These articles are for sellers and developers connecting a store or system to a courier: choosing between a ready-made plugin, a shipping platform and a direct API integration, generating labels, passing tracking numbers back to customers, and diagnosing the errors that stop orders syncing.",
      "The right method depends on your order volume, how many couriers you use, and who maintains the connection when a courier changes its API. Whatever you choose, test with the courier's sandbox or test mode first, keep API keys and account credentials private, and confirm current requirements in the courier's official developer documentation, because endpoints, authentication and rate limits change.",
    ],
    howToUse: [
      "Decide what must be automated first: rates, labels, tracking updates, returns, or all four.",
      "Prefer an official plugin or established shipping platform for a single store; reserve direct API work for custom workflows you can maintain.",
      "Test label creation, tracking webhooks or polling, and failure handling before taking live orders.",
      "Never share courier API keys, passwords or account credentials in support tickets, screenshots or public code repositories.",
    ],
    faqs: [
      {
        question: "Plugin, shipping platform or direct API — which should I choose?",
        answer:
          "A plugin is fastest for one store and one or two couriers. A shipping platform suits sellers using several couriers who want one dashboard. A direct API integration gives the most control but makes you responsible for authentication, error handling, retries and every future API change.",
      },
      {
        question: "Why are tracking numbers not reaching my customers?",
        answer:
          "Common causes are orders fulfilled outside the connected system, tracking numbers saved to the wrong order field, email notifications disabled in the store or platform, and integrations that sync on a schedule rather than instantly. Check the order timeline in both systems before changing code.",
      },
      {
        question: "Is it safe to paste my courier API key into a support chat?",
        answer:
          "No. Treat API keys like passwords: anyone holding them may be able to create shipments or access account data. Share error messages, timestamps and redacted logs instead, and rotate any key that has been exposed.",
      },
    ],
  },
};

export const MIN_CATEGORY_POSTS_TO_INDEX = 3;

/** Indexable only with enriched unique content and enough articles. */
export function isCategoryIndexable(slug, publishedPostCount) {
  return Boolean(
    CATEGORY_CONTENT[slug] &&
      typeof publishedPostCount === "number" &&
      publishedPostCount >= MIN_CATEGORY_POSTS_TO_INDEX
  );
}
