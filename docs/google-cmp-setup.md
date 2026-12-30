# Google-certified CMP setup for TrackAllInOne

Google Privacy & messaging is the free Google-certified CMP. It is
delivered through the AdSense tag, so code alone cannot activate it:
the European regulations message must be created and published in
Rahat's AdSense account, and the exact publisher ID must be supplied
through environment variables. No publisher ID is stored in this repo.

Current code state: CMP integration is implemented but **disabled by
default**. With the variables unset/false, no AdSense tag, consent
banner, footer consent button or ads.txt is served, and the Privacy
Policy accurately says no CMP is in use. No ad units or Auto ads are
implemented.

## Rahat's AdSense account steps (do not submit review yet)

1. Sign in to AdSense. Open **Account > Settings > Account
   information** and copy the exact publisher ID (`pub-` followed by
   16 digits). Do not paste it into chat or commit it to Git.
2. Open **Sites** and confirm `trackallinone.com` is listed. Do not
   click **Request review** during CMP setup.
3. Open **Ads > By site** for TrackAllInOne and turn **Auto ads off**
   before enabling the tag, so no ads can appear before approval and
   approved manual placements.
4. Open **Privacy & messaging**. On **European regulations**, choose
   **Create** or **Manage > Create message**.
5. Select `trackallinone.com`. Set the privacy policy URL to
   `https://www.trackallinone.com/privacy`. Add the TrackAllInOne logo
   if AdSense requires one.
6. Default language: English. Add other languages only if desired.
7. User choices: enable **Consent**, **Do not consent** and **Manage
   options** for EEA, UK and Switzerland, so rejecting is as easy as
   accepting.
8. In European regulations settings, keep the commonly used ad
   technology providers unless there is a specific reason to customise,
   and enable **Consent Mode** so choices are passed to Google tags.
   Consider **maximize message coverage** as the fallback safety net.
9. Click **Publish** and confirm the message status is **Published**.

## Vercel environment variables (Production)

Set these in Vercel project settings, then redeploy:

```text
NEXT_PUBLIC_GOOGLE_CMP_ENABLED=true
NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=pub-XXXXXXXXXXXXXXXX
```

Replace the X value with the exact ID from step 1. These are public
identifiers, not secrets, but they must match the account exactly.
Invalid or missing IDs fail closed: the tag and ads.txt stay off.

## What the code does when enabled

- Sets Consent Mode defaults to denied for `ad_storage`,
  `ad_user_data`, `ad_personalization` and `analytics_storage` in EEA,
  UK and Switzerland before the AdSense tag loads.
- Loads the AdSense tag afterInteractive on public pages only, never
  `/admin`, `/studio`, `/login` or `/reset-password`. This tag delivers
  the published Google Privacy & messaging CMP (IAB TCF).
- Adds a footer **Privacy and cookie settings** button that calls
  Google's revocation flow.
- Serves `/ads.txt` with the exact configured publisher ID.
- Privacy Policy text switches to describe the active CMP accurately.
- Still no ad units and no Auto ads in code. Ads require separate
  approval, account approval and approved manual placements.

## Verification after owner merge, env setup and deploy

1. Open the homepage and confirm `/ads.txt` contains the exact ID.
2. Test from EEA/UK/Switzerland (or Google's message preview/test
   parameters) in a fresh browser profile: consent message appears
   with Consent, Do not consent and Manage options.
3. Reject consent and confirm tracking still works and no personalised
   advertising cookies are set.
4. Use footer **Privacy and cookie settings** to reopen the message.
5. In browser console, check `__tcfapi` responds and the TC string is
   present after a choice.
6. Confirm no ads appear anywhere and admin/Studio remain unaffected.
7. Only then consider requesting AdSense review, as a separate owner
   decision.

Official references:
- https://support.google.com/adsense/answer/12169212?hl=en
- https://support.google.com/adsense/answer/10959060
- https://support.google.com/adsense/answer/17341119
- https://developers.google.com/tag-platform/security/guides/consent
