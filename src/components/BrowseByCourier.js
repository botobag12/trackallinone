import Link from "next/link";
import couriers from "@/data/couriers";
import Reveal from "@/components/Reveal";

/**
 * Browse by Courier — homepage courier discovery.
 * Uses the site's own courier data (src/data/couriers.js) and the
 * existing courier logos in /public/images/couriers/<id>.webp.
 * Every card links to the courier's profile page (/couriers/<id>),
 * the same destination as the courier directory and search.
 */
export default function BrowseByCourier() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <Reveal>
      <div className="text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1D4ED8]">
          Browse by courier
        </p>

        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
          Find your courier
        </h2>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#475569] sm:text-base">
          Choose a courier to see its profile, tracking guidance and
          helpful articles.
        </p>
      </div>
      </Reveal>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {couriers.map((courier, index) => (
          <Reveal
            key={courier.id}
            delay={Math.min(index * 60, 500)}
            className="h-full min-w-0"
          >
          <Link
            href={`/couriers/${courier.id}`}
            className="group flex h-full items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#D97706] hover:shadow-lg"
            aria-label={`${courier.name} — view profile and tracking guides`}
          >
            <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl border border-[#F1F5F9] bg-white px-2">
              <img
                src={`/images/couriers/${courier.id}.webp`}
                alt=""
                width={64}
                height={40}
                loading="lazy"
                className="max-h-10 w-auto max-w-full object-contain"
              />
            </span>

            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold text-[#1E293B] transition group-hover:text-[#1D4ED8]">
                {courier.name}
              </span>
              <span className="mt-0.5 block truncate text-xs font-semibold text-[#64748B]">
                {courier.country}
              </span>
            </span>
          </Link>
          </Reveal>
        ))}
      </div>

      <Reveal variant="fade" delay={100}>
      <div className="mt-8 text-center">
        <Link
          href="/couriers"
          className="inline-flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8] transition hover:text-[#1E40AF]"
        >
          Browse all couriers
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      </Reveal>
    </section>
  );
}
