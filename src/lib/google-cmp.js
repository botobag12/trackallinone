const PUBLISHER_ID_PATTERN = /^(?:ca-)?(pub-\d{16})$/;

export const GOOGLE_CMP_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
  "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU",
  "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "GB", "CH",
];

export function normalizePublisherId(value) {
  const match = PUBLISHER_ID_PATTERN.exec(String(value || "").trim());
  return match ? match[1] : null;
}

export function getGoogleCmpConfig(env = process.env) {
  const publisherId = normalizePublisherId(
    env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID,
  );
  const enabled =
    env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED === "true" && Boolean(publisherId);

  return {
    enabled,
    publisherId,
    clientId: publisherId ? `ca-${publisherId}` : null,
  };
}

export function isCmpExcludedPath(pathname) {
  return ["/admin", "/studio", "/login", "/reset-password"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
