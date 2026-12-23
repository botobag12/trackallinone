
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import styles from "./couriers.module.css";

export default function CourierSearch({ couriers }) {
  const [query, setQuery] = useState("");

  const filteredCouriers = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) return [];

    return couriers.filter((courier) => {
      const searchableText = [
        courier.name,
        courier.country,
        courier.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(searchTerm);
    });
  }, [couriers, query]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className={styles.searchContainer} id="courier-search">
      <div className={styles.searchBox}>
        <span className={styles.searchIcon} aria-hidden="true">
          ⌕
        </span>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search courier by company name or country..."
          aria-label="Search courier companies"
          autoComplete="off"
        />

        {query && (
          <button
            type="button"
            className={styles.clearSearch}
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {hasQuery && (
        <div className={styles.searchResults} aria-live="polite">
          {filteredCouriers.length > 0 ? (
            <>
              <p className={styles.searchResultCount}>
                {filteredCouriers.length}{" "}
                {filteredCouriers.length === 1
                  ? "company found"
                  : "companies found"}
              </p>

              <ul>
                {filteredCouriers.map((courier) => (
                  <li key={courier.id}>
                    <Link href={`/couriers/${courier.id}`}>
                      <span className={styles.resultName}>
                        {courier.name}
                      </span>

                      <span className={styles.resultCountry}>
                        {courier.country}
                      </span>

                      <span className={styles.resultArrow} aria-hidden="true">
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className={styles.noSearchResults}>
              No courier companies found. Try another company name or country.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
