
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./couriers.module.css";

function CourierItem({ courier, duplicate = false }) {
  const [imageError, setImageError] = useState(false);

  const initials = courier.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <Link
      href={`/couriers/${courier.id}`}
      className={styles.courierItem}
      aria-label={duplicate ? undefined : `Explore ${courier.name} profile`}
      tabIndex={duplicate ? -1 : undefined}
    >
      <span className={styles.courierImage}>
        {!imageError ? (
          <Image
            src={`/images/couriers/${courier.id}.webp`}
            alt=""
            width={64}
            height={64}
            sizes="64px"
            onError={() => setImageError(true)}
          />
        ) : (
          <span className={styles.courierInitials}>
            {initials}
          </span>
        )}
      </span>

      <span className={styles.courierText}>
        <strong>{courier.name}</strong>
        <small>{courier.country}</small>
      </span>

      <span className={styles.courierArrow} aria-hidden="true">
        ↗
      </span>
    </Link>
  );
}

export default function CourierMarquee({ couriers }) {
  return (
    <div className={styles.marquee}>
      <div className={styles.marqueeTrack}>
        <div className={styles.marqueeGroup}>
          {couriers.map((courier) => (
            <CourierItem key={courier.id} courier={courier} />
          ))}
        </div>

        <div className={styles.marqueeGroup} aria-hidden="true">
          {couriers.map((courier) => (
            <CourierItem
              key={`duplicate-${courier.id}`}
              courier={courier}
              duplicate
            />
          ))}
        </div>
      </div>
    </div>
  );
}
