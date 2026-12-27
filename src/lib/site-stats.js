/** Single source of truth for public counts. Keep labels distinct:
 * tracking catalogue != detailed profiles != country guides. */
export const TRACKING_COURIER_COUNT = 785;
export const DETAILED_COURIER_PROFILE_COUNT = 22;
export const COUNTRY_GUIDE_COUNT = 195;
export const PILLAR_CATEGORY_COUNT = 8;
export const CONTACT_EMAIL = "rahathussain.projects@gmail.com";
/** Mailto href for every public email link: subject is pre-tagged so
 * enquiries can be filtered. Visible text stays the plain address;
 * JSON-LD/schema email fields use CONTACT_EMAIL, never this. */
export const CONTACT_MAILTO =
  `mailto:${CONTACT_EMAIL}?subject=%5BTrackAllInOne%5D%20Website%20enquiry`;

/**
 * One truthful definition of the public counts, used wherever the
 * figures are explained (homepage, footer, About, Privacy, Terms):
 * 785 is the searchable/selectable tracking catalogue, 22 is the
 * detailed courier profiles/guides, and 195 is the published
 * country guides. A catalogue listing is not a guarantee of a live
 * result for every tracking number.
 */
export const COUNTS_DEFINITION =
  `${TRACKING_COURIER_COUNT} couriers and postal services are ` +
  `searchable and selectable in the tracking catalogue; ` +
  `${DETAILED_COURIER_PROFILE_COUNT} couriers have detailed ` +
  `profiles and tracking guides; and ${COUNTRY_GUIDE_COUNT} ` +
  `country guides are published.`;

export const TRACKING_OUTCOMES_DEFINITION =
  "A catalogue listing does not guarantee a live result for every " +
  "tracking number. Depending on the courier and the data " +
  "available, a lookup may show tracking events directly here, " +
  "direct you to the official courier for the authoritative " +
  "record, offer general guidance only, or find tracking " +
  "unavailable for that shipment.";

export const INDEPENDENCE_STATEMENT =
  "TrackAllInOne is independent and is not owned by, operated by, " +
  "sponsored by, affiliated with, or endorsed by the courier and " +
  "postal companies named on this site. Courier names, logos and " +
  "trademarks belong to their respective owners and are used only " +
  "to identify the relevant service.";
