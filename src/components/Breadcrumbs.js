
import Link from "next/link";

export default function Breadcrumbs({ items = [] }) {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    ...items,
  ];

  return (
    <nav
      aria-label="Breadcrumb"
      className="mx-auto w-full max-w-7xl px-4 pt-5 sm:px-6 lg:px-8"
    >
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {breadcrumbs.map((item, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              {index > 0 && (
                <span className="text-[#94A3B8]" aria-hidden="true">
                  /
                </span>
              )}

              {isLast ? (
                <span
                  className="font-medium text-[#1E293B]"
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-[#1D4ED8] transition-colors hover:text-[#1E40AF] hover:underline"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
