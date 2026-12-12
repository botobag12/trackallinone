/**
 * Renders one JSON-LD script from an array of schema objects
 * (null/undefined entries are dropped, e.g. an absent FAQPage).
 * Renders nothing when there is nothing valid to emit.
 */
export default function JsonLd({ data }) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean);

  if (items.length === 0) return null;

  const graph =
    items.length === 1
      ? { "@context": "https://schema.org", ...items[0] }
      : { "@context": "https://schema.org", "@graph": items };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
      }}
    />
  );
}
