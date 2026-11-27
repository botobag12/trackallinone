
"use client";

import { useEffect, useState } from "react";
import styles from "./ArticleRating.module.css";

function getVisitorId() {
  const storageKey = "trackallinone_visitor_id";

  let visitorId = localStorage.getItem(storageKey);

  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem(storageKey, visitorId);
  }

  return visitorId;
}

export default function ArticleRating({ articleSlug }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [average, setAverage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alreadyRated, setAlreadyRated] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRatings() {
      try {
        const response = await fetch(
          `/api/article-rating?slug=${encodeURIComponent(articleSlug)}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load ratings.");
        }

        if (active) {
          setAverage(Number(data.average_rating) || 0);
          setTotal(Number(data.total_ratings) || 0);
        }

        const rated = localStorage.getItem(
          `trackallinone_rated_${articleSlug}`
        );

        if (active && rated === "true") {
          setAlreadyRated(true);
        }
      } catch (error) {
        console.error("Unable to load article ratings:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRatings();

    return () => {
      active = false;
    };
  }, [articleSlug]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!rating || submitting || alreadyRated) return;

    setSubmitting(true);
    setMessage("");

    try {
      const visitorId = getVisitorId();

      const response = await fetch("/api/article-rating", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          articleSlug,
          visitorId,
          rating,
          comment: comment.trim() || null,
        }),
      });

      const data = await response.json();

      if (response.status === 409) {
        setAlreadyRated(true);
        setMessage(data.error);
        setMessageType("success");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to submit your rating.");
      }

      localStorage.setItem(
        `trackallinone_rated_${articleSlug}`,
        "true"
      );

      setAlreadyRated(true);
      setMessage("Thank you! Your feedback has been submitted.");
      setMessageType("success");
      setComment("");

      const summaryResponse = await fetch(
        `/api/article-rating?slug=${encodeURIComponent(articleSlug)}`,
        { cache: "no-store" }
      );

      if (summaryResponse.ok) {
        const summary = await summaryResponse.json();
        setAverage(Number(summary.average_rating) || 0);
        setTotal(Number(summary.total_ratings) || 0);
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className={styles.ratingSection}
      aria-labelledby="article-rating-title"
    >
      <div className={styles.ratingContent}>
        <span className={styles.ratingEyebrow}>
          YOUR FEEDBACK MATTERS
        </span>

        <h2 id="article-rating-title">
          Rate this article
        </h2>

        <p className={styles.ratingDescription}>
          Was this guide helpful? Share your rating and help us
          improve our courier information.
        </p>

        {loading ? (
          <p className={styles.ratingLoading}>
            Loading ratings...
          </p>
        ) : (
          <>
            {total > 0 && (
              <div className={styles.ratingSummary}>
                <span className={styles.averageRating}>
                  {average.toFixed(1)}
                </span>

                <span className={styles.summaryStars} aria-label={`${average.toFixed(1)} out of 5 stars`}>
                  ★★★★★
                </span>

                <span className={styles.totalRatings}>
                  Based on {total} {total === 1 ? "rating" : "ratings"}
                </span>
              </div>
            )}

            {alreadyRated ? (
              <div className={styles.ratingMessage}>
                {message || "Thank you! You've already rated this article."}
              </div>
            ) : (
              <form
                className={styles.ratingForm}
                onSubmit={handleSubmit}
              >
                <div
                  className={styles.starSelector}
                  role="group"
                  aria-label="Choose a rating from 1 to 5 stars"
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`${styles.starButton} ${
                        value <= rating ? styles.starActive : ""
                      }`}
                      onClick={() => setRating(value)}
                      aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                      aria-pressed={rating === value}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <p className={styles.ratingHint}>
                  {rating === 0
                    ? "Select your rating"
                    : [
                        "",
                        "Poor",
                        "Needs improvement",
                        "Good",
                        "Very good",
                        "Excellent",
                      ][rating]}
                </p>

                <label
                  className={styles.commentLabel}
                  htmlFor="article-rating-comment"
                >
                  Additional feedback
                  <span> (optional)</span>
                </label>

                <textarea
                  id="article-rating-comment"
                  className={styles.commentInput}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Tell us how we can improve this guide..."
                  maxLength={1000}
                  rows={3}
                />

                <div className={styles.formFooter}>
                  <span className={styles.characterCount}>
                    {comment.length}/1000
                  </span>

                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={!rating || submitting}
                  >
                    {submitting ? "Submitting..." : "Submit rating"}
                  </button>
                </div>

                {message && (
                  <p className={styles.errorMessage} role="alert">
                    {message}
                  </p>
                )}
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
