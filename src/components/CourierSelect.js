"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import couriers from "@/data/couriers";
import {
  IconCheck,
  IconChevronDown,
  IconSearch,
  IconTruck,
} from "@/components/Icons";

const AUTOMATIC_OPTION = {
  id: null,
  name: "Automatic",
  country: "Auto-detect",
};

// The full tracking catalog has ~785 carriers (SELECTABLE_CARRIERS
// in universal-parcel-scraper), served by the existing backend
// endpoint GET /api/carriers?q=<query> (max 30 results, enabled
// carriers only). The 22 site couriers in src/data/couriers.js
// are the featured quick picks shown before the user starts
// typing — the guides are only for those 22, but tracking
// covers the whole catalog.

/**
 * CourierSelect — searchable courier combobox for the homepage
 * tracking bar.
 *
 * A button showing the current selection ("Automatic" by default)
 * opens a panel with a search input and a courier list.
 * "Automatic" is always listed first so the user can reset to
 * auto-detect.
 *
 * Option sourcing:
 * - No search text yet: the 22 featured couriers, under a
 *   "Popular couriers" label.
 * - Search text (2+ characters): the full catalog, via a
 *   debounced (250ms) query to /api/carriers — the same
 *   endpoint and timing the previous search UI used. Each
 *   option shows the carrier name and its countries
 *   (or "International"), exactly as the previous UI did.
 * - If the endpoint fails, the dropdown falls back to the 22
 *   featured couriers filtered locally, so it stays usable.
 *
 * The value passed up is { id, name, country }. The id is
 * either a featured courier's site id (the backend maps it to
 * its catalog id via CARRIER_MAP) or a catalog carrier id
 * (the backend passes it through unchanged) — exactly the
 * carrier value the previous search UI sent to /api/track.
 *
 * Keyboard: ArrowDown/ArrowUp/Enter/Space opens from the button;
 * ArrowUp/ArrowDown moves the active option, Enter selects it,
 * Escape closes. Click-outside closes. The panel is absolutely
 * positioned inside the tracking bar below the banner, with a high
 * stacking order so following page sections cannot cover it.
 *
 * Props:
 * - value: null (Automatic) or { id, name, country }.
 * - onChange: called with the new value (null or courier object).
 * - open / onOpenChange: controlled open state, so the homepage
 *   can open the panel when automatic tracking asks the user to
 *   pick a courier.
 * - highlight: adds a blue ring when the user is being asked to
 *   pick a courier after an automatic attempt failed.
 */
export default function CourierSelect({
  value,
  onChange,
  open,
  onOpenChange,
  highlight = false,
}) {
  const [query, setQuery] = useState("");
  const [catalogResults, setCatalogResults] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const buttonRef = useRef(null);

  const searching = query.trim().length >= 2;

  // Full-catalog search, matching the previous search UI:
  // 250ms debounce, minimum 2 characters, AbortController so a
  // stale request never overwrites newer results.
  useEffect(() => {
    const q = query.trim();

    if (q.length < 2) {
      // Defer the reset out of the effect body (lint rule
      // react-hooks/set-state-in-effect) — same pattern as the
      // open-reset effect below.
      const frame = requestAnimationFrame(() => {
        setCatalogResults([]);
        setCatalogError(false);
        setCatalogLoading(false);
      });
      return () => cancelAnimationFrame(frame);
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setCatalogLoading(true);

      try {
        const response = await fetch(
          `/api/carriers?q=${encodeURIComponent(q)}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (response.ok && result?.success) {
          setCatalogResults(result.carriers || []);
          setCatalogError(false);
        } else {
          setCatalogResults([]);
          setCatalogError(true);
        }
      } catch (searchError) {
        if (searchError.name !== "AbortError") {
          setCatalogResults([]);
          setCatalogError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCatalogLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  // The list behind the panel. Before searching, the 22 featured
  // couriers. While searching, the catalog results — or, when the
  // endpoint fails, the featured couriers filtered locally, so
  // the dropdown keeps working.
  const list = useMemo(() => {
    if (!searching) {
      return couriers;
    }

    if (catalogError) {
      const q = query.trim().toLowerCase();
      return couriers.filter((courier) =>
        `${courier.name} ${courier.country}`
          .toLowerCase()
          .includes(q)
      );
    }

    return catalogResults.map((carrier) => ({
      id: carrier.id,
      name: carrier.name,
      country: (carrier.countries || []).join(", ") || "International",
    }));
  }, [searching, query, catalogResults, catalogError]);

  const options = useMemo(
    () => [AUTOMATIC_OPTION, ...list],
    [list]
  );

  // Clamp the active index during render instead of syncing it
  // in an effect — the list shrinks as the user types and as
  // catalog results arrive.
  const safeActiveIndex =
    options.length === 0
      ? 0
      : Math.min(activeIndex, options.length - 1);

  // Reset the search and focus it whenever the panel opens.
  // The state resets run in the animation frame callback (not
  // synchronously in the effect body).
  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      setQuery("");
      setActiveIndex(0);
      searchRef.current?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, [open]);

  // Click outside the combobox closes the panel.
  useEffect(() => {
    if (!open) return;

    const handler = (event) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target)
      ) {
        onOpenChange(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () =>
      document.removeEventListener("mousedown", handler);
  }, [open, onOpenChange]);

  const select = (option) => {
    onChange(
      option.id
        ? {
            id: option.id,
            name: option.name,
            country: option.country,
          }
        : null
    );
    onOpenChange(false);
  };

  // Option clicks read the option from the element itself so the
  // handler can be passed by reference (the lint rule for refs
  // allows direct handler references). Focus returns to the
  // trigger button after a selection.
  const handleOptionClick = (event) => {
    const id = event.currentTarget.dataset.optionId;
    const option =
      id === "automatic"
        ? AUTOMATIC_OPTION
        : options.find((item) => item.id === id);

    if (option) {
      select(option);
    }

    buttonRef.current?.focus();
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        Math.min(index + 1, options.length - 1)
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (options[safeActiveIndex]) {
        select(options[safeActiveIndex]);
        buttonRef.current?.focus();
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      onOpenChange(false);
      buttonRef.current?.focus();
    }
  };

  const handleButtonKeyDown = (event) => {
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      onOpenChange(true);
    }
  };

  const handleQueryChange = (nextQuery) => {
    setQuery(nextQuery);

    // When the user is searching, start on the first courier
    // match (index 1 — Automatic stays at 0) so Enter picks the
    // courier they typed, not the reset option.
    setActiveIndex(nextQuery.trim().length > 0 ? 1 : 0);
  };

  const selected = value || AUTOMATIC_OPTION;
  const activeOption = options[safeActiveIndex];
  const activeId = activeOption
    ? `courier-option-${activeOption.id ?? "automatic"}`
    : undefined;

  return (
    <div ref={rootRef} className="relative z-[80] min-w-0">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Courier — Automatic detection is on. Choose a courier to track with a specific company."
        onClick={() => onOpenChange(!open)}
        onKeyDown={handleButtonKeyDown}
        className={`flex w-full items-center gap-3 rounded-xl border bg-white px-4 py-3 text-left outline-none transition lg:rounded-none lg:border-0 lg:py-2 ${
          highlight
            ? "border-[#1D4ED8] ring-4 ring-[#1D4ED8]/15"
            : "border-[#E2E8F0] hover:border-[#93C5FD] focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/10"
        }`}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
          <IconTruck className="h-5 w-5" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-extrabold text-[#1E293B]">
            {selected.name}
          </span>
          <span className="block truncate text-xs text-[#64748B]">
            {selected.id ? selected.country : "Auto-detect"}
          </span>
        </span>

        <IconChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[100] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
          <div className="border-b border-[#F1F5F9] p-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 focus-within:border-[#1D4ED8] focus-within:ring-4 focus-within:ring-[#1D4ED8]/10">
              {catalogLoading ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#CBD5E1] border-t-[#1D4ED8]"
                />
              ) : (
                <IconSearch className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              )}
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(event) =>
                  handleQueryChange(event.target.value)
                }
                onKeyDown={handleSearchKeyDown}
                placeholder="Search couriers…"
                aria-label="Search couriers"
                role="combobox"
                aria-expanded={open}
                aria-controls="courier-listbox"
                aria-activedescendant={activeId}
                autoComplete="off"
                className="w-full min-w-0 bg-transparent py-2.5 text-sm text-[#1E293B] outline-none placeholder:text-[#94A3B8]"
              />
            </div>
          </div>

          {!searching && (
            <p className="border-b border-[#F1F5F9] px-4 pb-1.5 pt-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#94A3B8]">
              Popular couriers
            </p>
          )}

          {searching && catalogError && (
            <p className="border-b border-[#F1F5F9] bg-[#FFFBEB] px-4 py-2 text-xs text-[#92400E]">
              Full list unavailable — showing popular couriers.
            </p>
          )}

          <ul
            id="courier-listbox"
            role="listbox"
            aria-label="Couriers"
            className="max-h-72 overflow-y-auto p-1.5"
          >
            {options.length === 1 ? (
              <li className="px-3 py-3 text-sm text-[#64748B]">
                {searching && catalogLoading
                  ? "Searching couriers…"
                  : "No matching courier found. Try another name."}
              </li>
            ) : (
              options.map((option, index) => {
                const isSelected =
                  (value?.id ?? null) === option.id;
                const isActive = index === safeActiveIndex;

                return (
                  <li
                    key={option.id ?? "automatic"}
                    id={`courier-option-${option.id ?? "automatic"}`}
                    data-option-id={option.id ?? "automatic"}
                    role="option"
                    aria-selected={isSelected}
                    onClick={handleOptionClick}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left ${
                      isActive ? "bg-[#EFF6FF]" : ""
                    }`}
                  >
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-sm font-bold ${
                          isSelected
                            ? "text-[#1D4ED8]"
                            : "text-[#1E293B]"
                        }`}
                      >
                        {option.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#64748B]">
                        {option.id
                          ? option.country
                          : "We detect the courier for you"}
                      </span>
                    </span>

                    {isSelected && (
                      <IconCheck className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
