/**
 * Narrow page banner, Menu Atlas style: one shared format on
 * every page, only the wording (and optionally the image)
 * changes. Dark scrim keeps the cream heading readable on
 * mobile and desktop; height stays narrow so content and
 * jump links are never pushed far down the page.
 */
export default function PageBanner({
  eyebrow,
  title,
  description,
  image = "/images/courier-directory-banner.webp",
  imageAlt = "",
  children,
  titleAs: TitleTag = "h1",
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[#0F172A] text-white">
      <img
        src={image}
        alt={imageAlt}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
        loading="eager"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0F172A]/95 via-[#1E40AF]/85 to-[#0F172A]/55"
      />
      <div className="mx-auto flex min-h-[190px] w-full max-w-6xl flex-col justify-center px-5 py-7 sm:min-h-[215px] sm:px-8">
        {eyebrow && (
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FCD34D]">
            {eyebrow}
          </p>
        )}
        <TitleTag className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-[#FFF7ED] sm:text-4xl md:text-[44px]">
          {title}
        </TitleTag>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#E2E8F0] sm:text-base">
            {description}
          </p>
        )}
        {children && (
          <div className="mt-5 flex w-full flex-wrap items-center gap-3">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

export const bannerPrimaryLinkClassName =
  "inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#1E40AF] transition hover:-translate-y-0.5 hover:bg-[#EFF6FF]";

export const bannerSecondaryLinkClassName =
  "inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:border-white hover:bg-white/10";
