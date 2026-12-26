/**
 * Right-size Sanity CDN images instead of shipping full-size
 * originals to every card/hero. Sanity's image pipeline resizes,
 * recompresses and serves modern formats via query parameters;
 * the result is CDN-cached, so this costs no extra requests.
 * Non-Sanity URLs (local /images, flagcdn, logos) pass through.
 */
export function optimisedImageUrl(url, width) {
  if (!url || typeof url !== "string") return url;
  if (!url.includes("cdn.sanity.io")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}w=${width}&auto=format&q=75&fit=max`;
}
