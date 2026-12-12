/**
 * Canonical path for a guide post.
 *
 * Courier posts live at /guides/<courierId>/<slug>. General posts
 * (courierId "general" — Amazon and status-meaning guides not tied
 * to one courier) live at /guides/<slug>; /guides/general/<slug>
 * does not exist and 404s. Always build post links through here.
 */
export function articlePath(article) {
  return article.courierId === "general"
    ? `/guides/${article.slug}`
    : `/guides/${article.courierId}/${article.slug}`;
}
