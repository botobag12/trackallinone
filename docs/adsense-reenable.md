# AdSense re-enable checklist (disabled before approval)

State on 2026-12-26: **no AdSense script, no ad units, no ads.txt,
no CMP, no ad placeholders anywhere on the site.** The previous
site-wide `beforeInteractive` adsbygoogle script was removed from
`src/app/layout.js` because there were no units to serve and no
consent mechanism, while the Privacy Policy must not claim one.

## Re-enable only when ALL are true

1. The AdSense account and this site are approved for serving.
2. A Google-certified CMP integrated with IAB TCF (for example
   Google Privacy & messaging) is live for EEA/UK/Switzerland, with
   consent obtained before advertising cookies are used, and a
   persistent footer link to revisit/withdraw consent. A home-grown
   banner does not satisfy this.
3. `public/ads.txt` is published with the exact publisher ID from
   the AdSense account (verify it matches the account; do not copy
   an ID from old code without checking), and the Privacy Policy is
   updated in the same release to describe advertising accurately.
4. Placements below are approved by the owner and implemented as
   manual units with reserved heights (no layout shift).

## Loading rules

- Load adsbygoogle with `strategy="afterInteractive"` at the
  earliest — never `beforeInteractive`.
- Load only on monetisable templates. Never on `/admin`, `/studio`,
  login/reset pages, the 404 page, empty/"coming soon" states, or
  pure tracking-result/error states.
- Manual placements first. Do not enable Auto ads anchor/vignette
  formats that can cover the tracking bar, courier dropdown, mobile
  menu or PDF/download buttons.

## Placement protection (accidental-click prevention)

- Nothing between the homepage banner and the tracking bar, and
  nothing adjacent to the tracking number field, courier dropdown,
  Track button, tracking results, error/empty states, or the
  PDF/download button.
- First possible homepage slot is below "How TrackAllInOne works";
  consider keeping the homepage ad-free while indexing/CTR goals
  are the priority.
- Articles/guides: at most one in-content unit after the intro or
  second section and one near the end above the rating box, each in
  a reserved-height container, clearly separated from navigation,
  FAQ accordions, official-contact buttons and the rating stars.
- Never style content cards to look like ads, never add arrows or
  "support us / click" language near a unit, and label a unit only
  "Advertisement" or "Sponsored" if a label is used.
- Sponsored listings, if ever sold, must be labelled sponsored and
  kept separate from editorial content (see Terms section 14).
