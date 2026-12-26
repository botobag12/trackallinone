/**
 * Approved realistic page banner: the photograph spans the full
 * width, the right side stays sharp, and the text side is lightened
 * and softened so blue hero text remains clearly readable on mobile
 * and desktop. Each page supplies a different contextual image.
 * Country guides use their existing unique flag instead of a shared
 * photograph: the flag fills the banner as a soft ambient backdrop,
 * with the sharp flag kept visible on the right.
 */
export default function PageBanner({
  eyebrow,
  title,
  description,
  image = "/images/banners/home-banner.webp",
  imageAlt = "",
  imagePosition = "center",
  imageTreatment = "photo",
  children,
  titleAs: TitleTag = "h1",
}) {
  return (
    <section className="relative isolate overflow-hidden bg-white text-[#0F172A]">
      {imageTreatment === "flag" ? (
        <>
          <img
            src={image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-35 blur-md"
            loading="eager"
            decoding="async"
          />
          <img
            src={image}
            alt={imageAlt}
            style={{ objectPosition: imagePosition }}
            className="absolute inset-0 -z-20 h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(15,23,42,0.18)]"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </>
      ) : (
        <img
          src={image}
          alt={imageAlt}
          style={{ objectPosition: imagePosition }}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      )}
      {/* Soft blurred/light panel over the text side only. */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 -z-10 w-[88%] bg-gradient-to-r from-white/95 via-white/85 to-white/0 backdrop-blur-[2px] sm:w-[72%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-white/35 via-transparent to-transparent"
      />
      <div className="mx-auto flex min-h-[210px] w-full min-w-0 max-w-6xl flex-col justify-center px-5 py-8 sm:min-h-[240px] sm:px-8">
        {eyebrow && (
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1D4ED8]">
            {eyebrow}
          </p>
        )}
        <TitleTag className="mt-3 max-w-2xl break-words text-3xl font-extrabold leading-tight tracking-tight text-[#1E3A8A] sm:text-4xl md:text-[44px]">
          {title}
        </TitleTag>
        {description && (
          <p className="mt-3 max-w-xl text-sm font-medium leading-7 text-[#334155] sm:text-base">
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
  "inline-flex max-w-full items-center justify-center gap-2 rounded-xl text-center bg-[#1D4ED8] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#1D4ED8]/20 transition hover:-translate-y-0.5 hover:bg-[#1E40AF]";

export const bannerSecondaryLinkClassName =
  "inline-flex max-w-full items-center justify-center gap-2 rounded-xl text-center border border-[#93C5FD] bg-white/90 px-5 py-3 text-sm font-extrabold text-[#1D4ED8] transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:bg-white";
