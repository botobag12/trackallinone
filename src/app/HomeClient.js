
"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import Header from "@/components/Header";
import Link from "next/link";
import TrackingTimeline from "@/components/TrackingTimeline";
import Reveal from "@/components/Reveal";
import CourierSelect from "@/components/CourierSelect";
import PageBanner, {
  bannerPrimaryLinkClassName,
  bannerSecondaryLinkClassName,
} from "@/components/PageBanner";
import couriers from "@/data/couriers";
import {
  IconAlert,
  IconBook,
  IconDocument,
  IconGlobe,
  IconInfo,
  IconTruck,
} from "@/components/Icons";

/* -------------------------------------------------------
   TRACKING RESPONSE HELPERS
------------------------------------------------------- */

function getShipmentData(result) {
  return (
    result?.data?.shipment ??
    result?.data?.tracking ??
    result?.shipment ??
    result?.tracking ??
    result?.data ??
    result
  );
}

function getStatus(result) {
  const shipment = getShipmentData(result);

  return (
    shipment?.currentStatus ??
    shipment?.current_status ??
    shipment?.status ??
    shipment?.trackingStatus ??
    shipment?.tracking_status ??
    result?.status ??
    null
  );
}

function getStatusText(result) {
  const status = getStatus(result);

  if (typeof status === "string" || typeof status === "number") {
    return String(status);
  }

  return (
    status?.name ??
    status?.description ??
    status?.label ??
    "Tracking information received"
  );
}

function getEvents(result) {
  const shipment = getShipmentData(result);

  const candidates = [
    shipment?.events,
    shipment?.history,
    shipment?.trackingHistory,
    shipment?.tracking_history,
    shipment?.checkpoints,
    shipment?.check_points,
    result?.events,
    result?.history,
    result?.data?.events,
    result?.data?.history,
  ];

  return candidates.find(Array.isArray) ?? [];
}

function getEventValue(event, keys) {
  for (const key of keys) {
    const value = event?.[key];

    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }

    if (value && typeof value === "object") {
      const nestedValue =
        value.name ??
        value.description ??
        value.label ??
        value.value;

      if (
        typeof nestedValue === "string" ||
        typeof nestedValue === "number"
      ) {
        return String(nestedValue);
      }
    }
  }

  return "";
}

function getCourierName(result) {
  const shipment = getShipmentData(result);

  const detectedCourier =
    shipment?.courierName ??
    shipment?.courier_name ??
    shipment?.carrierName ??
    shipment?.carrier_name ??
    shipment?.courier ??
    shipment?.carrier;

  if (typeof detectedCourier === "string") {
    return detectedCourier;
  }

  if (detectedCourier && typeof detectedCourier === "object") {
    return (
      detectedCourier.name ??
      detectedCourier.title ??
      "Not identified"
    );
  }

  return "Not identified";
}

function formatReceiptDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* -------------------------------------------------------
   PDF TRACKING REPORT
------------------------------------------------------- */

function downloadTrackingReceipt({
  trackingNumber,
  courierName,
  status,
  events,
}) {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const generatedAt = new Date();

  const colors = {
    red: [29, 78, 216],
    cream: [239, 246, 255],
    dark: [30, 41, 59],
    muted: [100, 116, 139],
    border: [226, 232, 240],
    white: [255, 255, 255],
  };

  let y = 0;

  const ensureSpace = (needed = 12) => {
    if (y + needed > pageHeight - 22) {
      pdf.addPage();
      y = 20;
    }
  };

  const addSectionTitle = (title) => {
    ensureSpace(15);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(...colors.red);
    pdf.text(title, margin, y);

    y += 7;
  };

  const addWrappedText = (
    text,
    { fontSize = 10, color = colors.dark, bold = false } = {}
  ) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);

    const lines = pdf.splitTextToSize(
      String(text || "Not available"),
      contentWidth
    );

    const lineHeight = fontSize * 0.48 + 1.5;

    ensureSpace(lines.length * lineHeight + 2);

    pdf.text(lines, margin, y);
    y += lines.length * lineHeight + 2;
  };

  // Header
  pdf.setFillColor(...colors.red);
  pdf.rect(0, 0, pageWidth, 43, "F");

  pdf.setTextColor(...colors.white);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.text("TrackAllInOne", margin, 18);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text("SHIPMENT TRACKING REPORT", margin, 27);

  pdf.setFontSize(8);
  pdf.text("Generated tracking information", margin, 34);

  y = 54;

  // Shipment details
  addSectionTitle("Shipment Details");

  const details = [
    ["Tracking Number", trackingNumber],
    ["Courier", courierName],
    ["Current Status", status],
    ["Report Generated", formatReceiptDate(generatedAt)],
  ];

  for (const [label, value] of details) {
    ensureSpace(17);

    pdf.setFillColor(...colors.cream);
    pdf.setDrawColor(...colors.border);

    pdf.roundedRect(
      margin,
      y - 4,
      contentWidth,
      13,
      2,
      2,
      "FD"
    );

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...colors.muted);
    pdf.text(label, margin + 4, y + 1);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(...colors.dark);

    const valueLines = pdf.splitTextToSize(
      String(value || "Not available"),
      contentWidth - 48
    );

    pdf.text(valueLines[0], margin + 48, y + 1);

    y += 16;
  }

  y += 4;

  // Tracking history
  addSectionTitle("Tracking History");

  if (events.length === 0) {
    addWrappedText(
      "No individual tracking events were available in the tracking response. Please check the current status on the official courier website.",
      { color: colors.muted }
    );
  } else {
    events.forEach((event, index) => {
      const eventStatus =
        getEventValue(event, [
          "status",
          "description",
          "event",
          "message",
          "activity",
          "checkpoint_status",
        ]) || "Shipment update";

      const location = getEventValue(event, [
        "location",
        "city",
        "place",
        "address",
      ]);

      const date = getEventValue(event, [
        "date",
        "datetime",
        "timestamp",
        "time",
        "createdAt",
        "created_at",
        "eventDate",
        "event_date",
      ]);

      const descriptionLines = pdf.splitTextToSize(
        eventStatus,
        contentWidth - 8
      );

      const locationLines = location
        ? pdf.splitTextToSize(
            `Location: ${location}`,
            contentWidth - 8
          )
        : [];

      const dateLines = date
        ? pdf.splitTextToSize(
            `Date: ${formatReceiptDate(date)}`,
            contentWidth - 8
          )
        : [];

      const blockHeight =
        descriptionLines.length * 5 +
        locationLines.length * 4.5 +
        dateLines.length * 4.5 +
        10;

      ensureSpace(blockHeight);

      pdf.setDrawColor(...colors.border);
      pdf.setFillColor(...colors.cream);

      pdf.roundedRect(
        margin,
        y - 4,
        contentWidth,
        blockHeight,
        2,
        2,
        "FD"
      );

      let eventY = y + 3;

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(...colors.red);

      pdf.text(
        `${index + 1}. ${descriptionLines[0]}`,
        margin + 4,
        eventY
      );

      eventY += 5;

      if (descriptionLines.length > 1) {
        pdf.setFont("helvetica", "bold");

        pdf.text(
          descriptionLines.slice(1),
          margin + 4,
          eventY
        );

        eventY += (descriptionLines.length - 1) * 5;
      }

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(...colors.muted);

      if (locationLines.length > 0) {
        pdf.text(locationLines, margin + 4, eventY);
        eventY += locationLines.length * 4.5;
      }

      if (dateLines.length > 0) {
        pdf.text(dateLines, margin + 4, eventY);
      }

      y += blockHeight + 5;
    });
  }

  // Disclaimer
  y += 3;

  addSectionTitle("Important Information");

  addWrappedText(
    "This tracking report is generated by TrackAllInOne using information returned by the tracking service. It is not an official courier receipt, proof of payment, proof of booking, or independent proof of delivery. Shipment information may change, may be incomplete, and depends on the tracking provider and courier."
  );

  // Footer on every page
  const totalPages = pdf.internal.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    pdf.setPage(page);

    pdf.setDrawColor(...colors.border);

    pdf.line(
      margin,
      pageHeight - 15,
      pageWidth - margin,
      pageHeight - 15
    );

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...colors.muted);

    pdf.text(
      "TrackAllInOne | www.trackallinone.com",
      margin,
      pageHeight - 9
    );

    pdf.text(
      `Page ${page} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 9,
      { align: "right" }
    );
  }

  const safeTrackingNumber =
    String(trackingNumber)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 60) || "shipment";

  pdf.save(
    `TrackAllInOne-Receipt-${safeTrackingNumber}.pdf`
  );
}

/* -------------------------------------------------------
   FRIENDLY ERROR MESSAGES
------------------------------------------------------- */

function getFriendlyTrackingError(result, response) {
  if (result?.needsCarrierSelection) {
    return {
      title: "Automatic tracking needs a hand",
      message:
        "We couldn't retrieve shipment information automatically. Select your courier below to try a manual lookup.",
    };
  }

  if (result?.carrierAttempted) {
    return {
      title: "No tracking history found",
      message:
        result?.message ||
        "The selected courier didn't return tracking history. Check the tracking number or try another courier.",
    };
  }

  if (response?.status === 429) {
    return {
      title: "Too many requests",
      message:
        "The tracking service is receiving too many requests right now. Please wait a moment and try again.",
    };
  }

  if (response?.status >= 500) {
    return {
      title: "Tracking service temporarily unavailable",
      message:
        "We couldn't complete your request because a service is temporarily unavailable. Please try again shortly.",
    };
  }

  return {
    title: "We couldn't complete your tracking request",
    message:
      result?.message ||
      "Please check your tracking number and try again.",
  };
}

/* -------------------------------------------------------
   HOMEPAGE
------------------------------------------------------- */

export default function Home({ latestGuides, browseByCourier, popularGuides, stats, footer }) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState("");

  const [trackingResult, setTrackingResult] = useState(null);
  const [analyticsRequestId, setAnalyticsRequestId] = useState(null);

  // Manual courier selection — the dropdown in the tracking bar.
  // null means Automatic (auto-detect). A value is
  // { id, name, country }, where id is either a featured
  // courier's site id (from src/data/couriers.js — the backend
  // maps it to its catalog id) or a catalog carrier id from
  // /api/carriers (the backend passes it through unchanged).
  const [needsCarrierSelection, setNeedsCarrierSelection] =
    useState(false);

  const [selectedCourier, setSelectedCourier] = useState(null);
  const [courierMenuOpen, setCourierMenuOpen] = useState(false);

  /* -----------------------------------------------------
     DERIVED TRACKING DATA
  ----------------------------------------------------- */

  const trackingEvents = trackingResult
    ? getEvents(trackingResult)
    : [];

  const displayedStatus = trackingResult
    ? getStatusText(trackingResult)
    : "";

  const displayedCourier = trackingResult
    ? getCourierName(trackingResult)
    : "";

  // Recommendation details only for a manually selected detailed
  // courier. Automatic/catalogue-only results show no extra details.
  const selectedDetailedCourier = selectedCourier
    ? couriers.find((courier) => courier.id === selectedCourier.id)
    : null;

  /* -----------------------------------------------------
     PDF DOWNLOAD
  ----------------------------------------------------- */

  const handleDownloadReceipt = () => {
    if (!trackingResult) return;

    try {
      downloadTrackingReceipt({
        trackingNumber: trackingNumber.trim(),
        courierName: displayedCourier,
        status: displayedStatus,
        events: trackingEvents,
      });

      setError("");
      setErrorTitle("");
    } catch (downloadError) {
      console.error(
        "Receipt generation failed:",
        downloadError
      );

      setErrorTitle("Couldn't create the report");
      setError(
        "We couldn't generate the PDF report. Please try again."
      );
    }
  };

  /* -----------------------------------------------------
     TRACK SHIPMENT
  ----------------------------------------------------- */

  const handleTrack = async (carrierId = null) => {
    const cleanTrackingNumber = trackingNumber.trim();

    if (!cleanTrackingNumber) {
      setErrorTitle("Tracking number needed");
      setError("Please enter your tracking number to get started.");
      setTrackingResult(null);
      return;
    }

    // Automatic tracking starts a new logical request.
    // Manual attempts reuse the previous analytics ID.
    const currentAnalyticsRequestId = carrierId
      ? analyticsRequestId
      : null;

    if (!carrierId) {
      setAnalyticsRequestId(null);
    }

    setError("");
    setErrorTitle("");
    setTrackingResult(null);
    setLoading(true);

    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // The carrier is a website courier ID (e.g. "tcs") or
        // omitted for automatic detection. No courier has extra
        // required fields, so no carrierFields are sent.
        body: JSON.stringify({
          trackingNumber: cleanTrackingNumber,
          ...(carrierId ? { carrier: carrierId } : {}),
          ...(currentAnalyticsRequestId
            ? { analyticsRequestId: currentAnalyticsRequestId }
            : {}),
        }),
      });

      const result = await response.json().catch(() => null);

      // Preserve the analytics ID even when tracking fails.
      // The next manual attempt can reuse it.
      if (result?.analyticsRequestId) {
        setAnalyticsRequestId(result.analyticsRequestId);
      }

      if (
        !response.ok ||
        !result ||
        result.success !== true
      ) {
        const friendlyError = getFriendlyTrackingError(
          result,
          response
        );

        setErrorTitle(friendlyError.title);
        setError(friendlyError.message);

        if (result?.needsCarrierSelection || carrierId) {
          setNeedsCarrierSelection(true);
          // Open the courier dropdown so the user can pick one.
          setCourierMenuOpen(true);
        }

        return;
      }

      // Successful tracking response. The courier selection is
      // kept so the bar still shows which courier was used.
      setTrackingResult(result);
      setAnalyticsRequestId(null);
      setNeedsCarrierSelection(false);
    } catch (trackingError) {
      console.error("Tracking request failed:", trackingError);

      setErrorTitle("Connection problem");
      setError(
        "We couldn't connect to the tracking service. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* -----------------------------------------------------
     TRACKING NUMBER CHANGE
  ----------------------------------------------------- */

  const handleTrackingNumberChange = (value) => {
    setTrackingNumber(value);
    setAnalyticsRequestId(null);

    setError("");
    setErrorTitle("");
    setTrackingResult(null);

    setNeedsCarrierSelection(false);

    // The courier selection is deliberately kept while the
    // number is edited — the dropdown is independent of it.
  };

  /* -----------------------------------------------------
     PAGE
  ----------------------------------------------------- */

  
  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAFC] text-[#1E293B]">
      <Header />

      <PageBanner
        titleAs="p"
        eyebrow="Independent courier tracking"
        title="Track parcels worldwide, understand every status"
        description="Tracking for 785 couriers and postal services, with complete guides and support information for 22 couriers."
      >
        <a href="#tracking" className={bannerPrimaryLinkClassName}>
          Track a parcel <span aria-hidden="true">→</span>
        </a>
        <Link href="/couriers" className={bannerSecondaryLinkClassName}>
          Courier directory
        </Link>
        <Link href="/guides" className={bannerSecondaryLinkClassName}>
          Tracking guides
        </Link>
      </PageBanner>

      {/* HERO SECTION — single centred column with one
          prominent full-width tracking bar. */}
      <section className="relative isolate overflow-hidden px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[500px] w-[500px] rounded-full bg-[#1D4ED8]/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[450px] w-[450px] rounded-full bg-[#D97706]/[0.08] blur-3xl" />

        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <Reveal delay={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#1D4ED8] shadow-sm">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1D4ED8] opacity-30" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" />
                </span>
                Your shipment tracking destination
              </div>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight text-[#1E293B] sm:text-5xl md:text-6xl">
                Your parcels.
                <br />
                <span className="text-[#1D4ED8]">
                  Your updates.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#475569] sm:text-lg">
                Track shipments from supported courier and postal
                services around the world. Enter your tracking number
                and let TrackAllInOne help you find the latest
                available shipment information.
              </p>
            </Reveal>

            {/* UNIFIED TRACKING BAR — one bar, one action:
                [tracking number] [courier dropdown] [Track].
                Full container width on desktop, stacked on mobile. */}
            <Reveal delay={240}>
              <div
                id="tracking"
                className="mx-auto mt-10 w-full scroll-mt-28"
              >
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!loading) {
                      handleTrack(selectedCourier?.id || null);
                    }
                  }}
                  className="flex flex-col gap-3 rounded-[20px] border border-[#E2E8F0] bg-white p-2.5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] sm:p-3 lg:flex-row lg:items-stretch lg:gap-0 lg:divide-x lg:divide-[#E2E8F0]"
                >
                  {/* TRACKING NUMBER */}
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="tracking-number"
                      className="sr-only"
                    >
                      Tracking number
                    </label>
                    <input
                      id="tracking-number"
                      type="text"
                      value={trackingNumber}
                      onChange={(event) =>
                        handleTrackingNumberChange(event.target.value)
                      }
                      placeholder="Enter your tracking number"
                      autoComplete="off"
                      maxLength={100}
                      className="w-full min-w-0 rounded-xl border border-[#E2E8F0] bg-white px-4 py-4 text-base text-[#1E293B] outline-none transition placeholder:text-[#94A3B8] hover:border-[#93C5FD] focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/10 lg:rounded-none lg:border-0 lg:py-3 lg:hover:border-transparent lg:focus:bg-[#F8FAFC] lg:focus:ring-0"
                    />
                  </div>

                  {/* COURIER DROPDOWN */}
                  <div className="shrink-0 lg:w-72 lg:px-1">
                    <CourierSelect
                      value={selectedCourier}
                      onChange={(courier) => {
                        setSelectedCourier(courier);
                        setError("");
                        setErrorTitle("");
                        setNeedsCarrierSelection(false);
                      }}
                      open={courierMenuOpen}
                      onOpenChange={setCourierMenuOpen}
                      highlight={
                        needsCarrierSelection && !trackingResult
                      }
                    />
                  </div>

                  {/* TRACK BUTTON */}
                  <div className="shrink-0 lg:pl-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex h-full w-full items-center justify-center gap-3 rounded-xl bg-[#1D4ED8] px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-[#1D4ED8]/15 transition duration-200 hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto lg:py-3"
                    >
                      {loading ? (
                        <>
                          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Checking…
                        </>
                      ) : (
                        <>
                          Track
                          <span aria-hidden="true">→</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* HELPER LINE */}
                <p className="mt-4 text-sm text-[#64748B]">
                  Don&apos;t know your courier? Leave it on
                  Automatic — we&apos;ll detect it for you.
                </p>
              </div>
            </Reveal>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="mx-auto mt-6 w-full rounded-2xl border border-red-200 bg-red-50 p-5 text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                    <IconAlert className="h-5 w-5" />
                  </span>

                  <div>
                    <h3 className="font-extrabold text-red-900">
                      {errorTitle ||
                        "Tracking information unavailable"}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-red-800">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TRACKING RESULTS — the tracking history */}
            {trackingResult && (
              <section
                aria-live="polite"
                className="mx-auto mt-8 w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-left"
              >
                <div className="border-b border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#1D4ED8]">
                      Shipment results
                    </p>

                    <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#475569]">
                      Response received
                    </span>
                  </div>

                  <h2 className="mt-4 break-all text-xl font-extrabold text-[#1E293B] sm:text-2xl">
                    {trackingNumber.trim()}
                  </h2>

                  <p className="mt-2 text-sm text-[#64748B]">
                    Courier:{" "}
                    <span className="font-bold text-[#1E293B]">
                      {displayedCourier}
                    </span>
                  </p>
                </div>

                <div className="p-5 sm:p-6">
                  <TrackingTimeline result={trackingResult} />

                  {selectedDetailedCourier && (
                    <aside className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
                      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#1D4ED8]">Recommended next step</p>
                      <h3 className="mt-2 font-extrabold text-[#1E293B]">Need help with this {selectedDetailedCourier.name} shipment?</h3>
                      <p className="mt-2 text-sm leading-6 text-[#64748B]">Read our {selectedDetailedCourier.name} tracking guide for status meanings and delivery problems, or contact {selectedDetailedCourier.name} through its official website with your tracking number.</p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link href={`/guides/${selectedDetailedCourier.id}`} className="rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-extrabold text-white">Read {selectedDetailedCourier.name} Guide →</Link>
                        <a href={selectedDetailedCourier.contactUrl || selectedDetailedCourier.officialUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-extrabold text-[#1D4ED8]">Official {selectedDetailedCourier.name} Contact ↗</a>
                      </div>
                    </aside>
                  )}

                  {/* PDF REPORT */}
                  <button
                    type="button"
                    onClick={handleDownloadReceipt}
                    className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#1D4ED8] px-5 py-4 font-extrabold text-white shadow-md shadow-[#1D4ED8]/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1E40AF] hover:shadow-lg active:scale-[0.99]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download Tracking Report (PDF)
                  </button>

                  <p className="mt-3 text-center text-xs leading-5 text-[#64748B]">
                    This is a generated tracking report, not an
                    official courier receipt or proof of delivery.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setTrackingResult(null);
                      setError("");
                      setErrorTitle("");
                      setAnalyticsRequestId(null);
                      setNeedsCarrierSelection(false);
                      setSelectedCourier(null);
                      setCourierMenuOpen(false);
                    }}
                    className="mt-5 w-full text-center text-sm font-extrabold text-[#1D4ED8] underline underline-offset-4 transition hover:text-[#1E40AF]"
                  >
                    Track another shipment
                  </button>
                </div>
              </section>
            )}

            {/* VERIFIED STATISTICS — counts come from the real
                data sources (courier list + published Sanity docs),
                passed in as props from page.js. A count that could
                not be fetched is omitted instead of guessed. */}
            <div className="mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-3 text-left">
              <Reveal className="min-w-0" delay={320}>
                <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                    <IconGlobe className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-2xl font-extrabold text-[#1D4ED8]">
                    {stats?.couriers ?? "—"}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#64748B]">
                    Supported couriers
                  </p>
                </div>
              </Reveal>

              {typeof stats?.guides === "number" && (
                <Reveal className="min-w-0" delay={380}>
                  <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                      <IconBook className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-[#1D4ED8]">
                      {stats.guides}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#64748B]">
                      Major tracking guides
                    </p>
                  </div>
                </Reveal>
              )}

              {typeof stats?.articles === "number" && (
                <Reveal className="min-w-0" delay={440}>
                  <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                      <IconDocument className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-2xl font-extrabold text-[#1D4ED8]">
                      {stats.articles}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#64748B]">
                      Help articles
                    </p>
                  </div>
                </Reveal>
              )}
            </div>

            {/* EXPLORE COURIERS + FEATURE CHECKMARKS */}
            <Reveal variant="fade" delay={480}>
              <div className="mt-8 flex flex-col items-center justify-center gap-5">
                <a
                  href="/couriers"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-bold text-[#1D4ED8] transition duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:bg-[#F8FAFC]"
                >
                  Explore couriers
                </a>

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-semibold text-[#475569]">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[#1D4ED8]">✓</span>
                    Automatic detection
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[#1D4ED8]">✓</span>
                    Manual courier search
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[#1D4ED8]">✓</span>
                    Tracking history
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* HOW TRACKALLINONE WORKS */}
          <div className="mt-16 border-t border-[#E2E8F0] pt-12">
            <Reveal>
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1D4ED8]">
                Simple tracking process
              </p>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
                How TrackAllInOne works
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#475569] sm:text-base">
                Find shipment information through a straightforward
                process, whether you know your courier or need help
                identifying it.
              </p>
            </div>
            </Reveal>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <Reveal delay={0} className="min-w-0">
              <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-2xl">
                  <span>01</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#1E293B]">
                  Enter your number
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#64748B]">
                  Add the tracking number provided by your courier
                  or online store to begin your shipment lookup.
                </p>
              </div>
              </Reveal>

              <Reveal delay={80} className="min-w-0">
              <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-2xl">
                  <span>02</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#1E293B]">
                  Find your courier
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#64748B]">
                  Automatic detection may identify the courier.
                  If needed, search the directory and select a
                  supported service manually.
                </p>
              </div>
              </Reveal>

              <Reveal delay={160} className="min-w-0">
              <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-2xl">
                  <span>03</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#1E293B]">
                  Review your updates
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#64748B]">
                  Review the available shipment status and tracking
                  history. You can also generate a PDF report of
                  the returned information.
                </p>
              </div>
              </Reveal>
            </div>
          </div>

          {/* EXPLORE DIRECTORIES */}
          <div className="mt-16 border-t border-[#E2E8F0] pt-12">
            <Reveal>
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1D4ED8]">
                Explore TrackAllInOne
              </p>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
                More resources for your shipments
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#475569] sm:text-base">
                Explore courier profiles, learn about shipment
                tracking, and discover how TrackAllInOne
                brings available tracking information together.
              </p>
            </div>
            </Reveal>

            <div className="mt-8 grid gap-5 md:grid-cols-3">

              {/* COURIER DIRECTORY */}
              <Reveal delay={0} className="min-w-0">
              <a
                href="/couriers"
                className="group flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] transition group-hover:bg-[#1D4ED8] group-hover:text-white">
                  <IconTruck className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#1E293B] transition group-hover:text-[#1D4ED8]">
                  Courier Directory
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#64748B]">
                  Explore courier and postal service listings
                  worldwide. Discover individual courier profiles,
                  service information, supported countries, and
                  available tracking resources.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8]">
                  Browse courier services
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>
              </Reveal>

              {/* TRACKING GUIDES */}
              <Reveal delay={80} className="min-w-0">
              <a
                href="/guides"
                className="group flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] transition group-hover:bg-[#1D4ED8] group-hover:text-white">
                  <IconBook className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#1E293B] transition group-hover:text-[#1D4ED8]">
                  Tracking Guides
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#64748B]">
                  Read helpful articles about courier services,
                  tracking procedures, shipment statuses, delivery
                  updates, and common tracking questions.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8]">
                  Read tracking guides
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>
              </Reveal>

              {/* ABOUT */}
              <Reveal delay={160} className="min-w-0">
              <a
                href="/about"
                className="group flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] transition group-hover:bg-[#1D4ED8] group-hover:text-white">
                  <IconInfo className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#1E293B] transition group-hover:text-[#1D4ED8]">
                  About TrackAllInOne
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#64748B]">
                  Learn how TrackAllInOne works, how courier
                  detection operates, and what to expect from the
                  tracking information provided.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8]">
                  Learn about TrackAllInOne
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>
              </Reveal>
{/* FULL-WIDTH COUNTRY COURIER GUIDES */}
<Reveal delay={240} className="md:col-span-2 lg:col-span-3 w-full min-w-0">
<section className="w-full">
  <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-6 rounded-2xl border border-[#E2E8F0] bg-white px-7 py-8 md:px-10 md:py-9 shadow-sm">

    {/* LEFT CONTENT */}
    <div className="flex-1">
      <span className="text-xs font-bold uppercase tracking-widest text-[#1E40AF]">
        Worldwide Courier Directory
      </span>

      <h2 className="mt-3 text-2xl md:text-3xl font-bold text-[#1E40AF]">
        Explore Courier Services Around the World
      </h2>

      <p className="mt-3 max-w-4xl text-sm md:text-base leading-7 text-gray-700">
        Discover courier companies, postal services, and delivery
        options across countries around the world. Our country guides
        provide useful information about local courier services,
        shipment tracking, parcel delivery, and international shipping.
        Choose a country to explore the available services and learn
        more about how deliveries work there.
      </p>
    </div>

    {/* RIGHT BUTTON */}
    <div className="flex-shrink-0">
      <Link
        href="/guides#country-directory"
        className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#1D4ED8] px-7 py-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#1E40AF] hover:shadow-lg"
      >
        Browse Country Guides
        <span aria-hidden="true" className="text-lg">→</span>
      </Link>
    </div>

  </div>
</section>
</Reveal>
            </div>
          </div>

          {/* BOTTOM CALL TO ACTION */}
          <Reveal>
          <div className="mt-14 overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1D4ED8]">
              Ready to check a shipment?
            </p>

            <h2 className="mt-3 text-2xl font-extrabold text-[#1E293B] sm:text-3xl">
              Start tracking in one place.
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#475569]">
              Enter your tracking number and explore the available
              shipment information from supported courier services.
            </p>

            <a
              href="#tracking"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#1E40AF]"
            >
              Track your shipment
              <span aria-hidden="true">→</span>
            </a>
          </div>
          </Reveal>
        </div>
      </section>

      {/* LATEST SANITY ARTICLES */}
      {latestGuides}

      {/* BROWSE BY COURIER */}
      {browseByCourier}

      {/* POPULAR GUIDES */}
      {popularGuides}

      {footer}
    </main>
  );

}
