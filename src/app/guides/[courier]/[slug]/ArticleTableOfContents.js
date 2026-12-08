"use client";

import { useEffect, useState } from "react";
import styles from "../../guides.module.css";

function ChevronIcon() {
  return (
    <svg
      className={styles.tocChevron}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function ArticleTableOfContents({ items }) {
  const [activeId, setActiveId] = useState("");
  // Collapsed by default; on desktop the toggle is hidden and CSS
  // keeps the list visible regardless of this state, so there is no
  // hydration mismatch from reading the viewport during render.
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!items?.length) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visibleEntries.length) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: "-100px 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [items]);

  if (!items?.length) return null;

  return (
    <nav
      className={`${styles.toc} ${expanded ? "" : styles.tocCollapsed}`}
      aria-label="Table of contents"
    >
      <button
        type="button"
        className={styles.tocToggle}
        aria-expanded={expanded}
        aria-controls="article-toc-list"
        onClick={() => setExpanded((value) => !value)}
      >
        <span>In this guide</span>
        <ChevronIcon />
      </button>

      <p className={styles.tocEyebrow}>IN THIS GUIDE</p>

      <h2 className={styles.tocTitle}>Table of Contents</h2>

      <ol className={styles.tocList} id="article-toc-list">
        {items.map((item) => (
          <li
            key={item.id}
            className={
              item.level === 3
                ? styles.tocSubItem
                : styles.tocItem
            }
          >
            <a
              href={`#${item.id}`}
              className={`${styles.tocLink} ${
                activeId === item.id ? styles.tocActive : ""
              }`}
              aria-current={
                activeId === item.id ? "location" : undefined
              }
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
