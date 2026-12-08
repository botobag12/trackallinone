
"use client";

import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Link from "next/link";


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
    red: [122, 23, 23],
    cream: [255, 248, 237],
    dark: [25, 25, 25],
    muted: [98, 91, 85],
    border: [229, 220, 208],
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
      title: "🚚 Automatic tracking needs a hand",
      message:
        "We couldn't retrieve shipment information automatically. Select your courier below to try a manual lookup.",
    };
  }

  if (result?.carrierAttempted) {
    return {
      title: "🔎 No tracking history found",
      message:
        result?.message ||
        "The selected courier didn't return tracking history. Check the tracking number or try another courier.",
    };
  }

  if (response?.status === 429) {
    return {
      title: "⏳ Too many requests",
      message:
        "The tracking service is receiving too many requests right now. Please wait a moment and try again.",
    };
  }

  if (response?.status >= 500) {
    return {
      title: "🛠️ Tracking service temporarily unavailable",
      message:
        "We couldn't complete your request because a service is temporarily unavailable. Please try again shortly.",
    };
  }

  return {
    title: "📦 We couldn't complete your tracking request",
    message:
      result?.message ||
      "Please check your tracking number and try again.",
  };
}

/* -------------------------------------------------------
   HOMEPAGE
------------------------------------------------------- */

export default function Home({ latestGuides }) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState("");

  const [trackingResult, setTrackingResult] = useState(null);
  const [analyticsRequestId, setAnalyticsRequestId] = useState(null);

  // Manual courier selection
  const [needsCarrierSelection, setNeedsCarrierSelection] =
    useState(false);

  const [carrierQuery, setCarrierQuery] = useState("");
  const [carrierOptions, setCarrierOptions] = useState([]);
  const [selectedCarrier, setSelectedCarrier] = useState(null);
  const [carrierFields, setCarrierFields] = useState({});

  const [carrierSearchLoading, setCarrierSearchLoading] =
    useState(false);

  /* -----------------------------------------------------
     CARRIER SEARCH
  ----------------------------------------------------- */

  useEffect(() => {
    const query = carrierQuery.trim();

    if (query.length < 2) {
      setCarrierOptions([]);
      setCarrierSearchLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setCarrierSearchLoading(true);

      try {
        const response = await fetch(
          `/api/carriers?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (response.ok && result?.success) {
          setCarrierOptions(result.carriers || []);
        } else {
          setCarrierOptions([]);
        }
      } catch (searchError) {
        if (searchError.name !== "AbortError") {
          setCarrierOptions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarrierSearchLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [carrierQuery]);

  /* -----------------------------------------------------
     DERIVED TRACKING DATA
  ----------------------------------------------------- */

  const shipmentStatus = trackingResult
    ? getStatus(trackingResult)
    : null;

  const trackingEvents = trackingResult
    ? getEvents(trackingResult)
    : [];

  const displayedStatus = trackingResult
    ? getStatusText(trackingResult)
    : "";

  const displayedCourier = trackingResult
    ? getCourierName(trackingResult)
    : "";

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

      setErrorTitle("📄 Couldn't create the report");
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
      setErrorTitle("📦 Tracking number needed");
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
        body: JSON.stringify({
          trackingNumber: cleanTrackingNumber,
          ...(carrierId ? { carrier: carrierId } : {}),
          ...(carrierId ? { carrierFields } : {}),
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
        }

        return;
      }

      // Successful tracking response
      setTrackingResult(result);
      setAnalyticsRequestId(null);
      setNeedsCarrierSelection(false);

      setSelectedCarrier(null);
      setCarrierQuery("");
      setCarrierOptions([]);
      setCarrierFields({});
    } catch (trackingError) {
      console.error("Tracking request failed:", trackingError);

      setErrorTitle("🌐 Connection problem");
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

    setSelectedCarrier(null);
    setCarrierQuery("");
    setCarrierOptions([]);
    setCarrierFields({});
  };

  /* -----------------------------------------------------
     SELECT COURIER
  ----------------------------------------------------- */

  const handleSelectCarrier = (carrier) => {
    setSelectedCarrier(carrier);
    setCarrierQuery(carrier.name);
    setCarrierOptions([]);
    setCarrierFields({});

    setError("");
    setErrorTitle("");
  };

  /* -----------------------------------------------------
     PAGE
  ----------------------------------------------------- */

  
  return (
    <main className="min-h-screen overflow-hidden bg-[#FFF8ED] text-[#242424]">
      <Header />

      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[500px] w-[500px] rounded-full bg-[#7A1717]/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[450px] w-[450px] rounded-full bg-[#DCCABD]/40 blur-3xl" />

        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">

            {/* HERO INTRODUCTION */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E8D5C9] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#7A1717] shadow-sm">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7A1717] opacity-30" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#7A1717]" />
                </span>
                Your shipment tracking destination
              </div>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-[#242424] sm:text-5xl md:text-6xl">
                Your parcels.
                <br />
                Your updates.
                <br />
                <span className="text-[#7A1717]">
                  One simple place.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#625A53] sm:text-lg lg:mx-0">
                Track shipments from supported courier and postal
                services around the world. Enter your tracking number
                and let TrackAllInOne help you find the latest
                available shipment information.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                <a
                  href="#tracking"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1717] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7A1717]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#5F1010] hover:shadow-xl"
                >
                  Track a shipment
                  <span aria-hidden="true">→</span>
                </a>

                <a
                  href="/couriers"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCCABD] bg-white px-6 py-3.5 text-sm font-bold text-[#7A1717] transition duration-200 hover:-translate-y-0.5 hover:border-[#7A1717] hover:bg-[#FFF8ED]"
                >
                  Explore couriers
                </a>
              </div>

              {/* INFORMATION CARDS */}
              <div className="mt-9 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E8DCD0] bg-white/90 p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7EAE5] text-xl">
                      🌍
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-[#7A1717]">
                        780
                      </p>
                      <p className="text-xs font-semibold text-[#776D65]">
                        Courier listings
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-[#776D65]">
                    Explore courier and postal service profiles
                    from around the world.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E8DCD0] bg-white/90 p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7EAE5] text-xl">
                      🔎
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-[#7A1717]">
                        Two ways
                      </p>
                      <p className="text-xs font-semibold text-[#776D65]">
                        To find your courier
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-[#776D65]">
                    Start with automatic detection or select a
                    courier manually.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-3 text-xs font-semibold text-[#625A53] lg:justify-start">
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#7A1717]">✓</span>
                  Automatic detection
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#7A1717]">✓</span>
                  Manual courier search
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#7A1717]">✓</span>
                  Tracking history
                </span>
              </div>
            </div>

            {/* TRACKING CARD */}
            <div
              id="tracking"
              className="scroll-mt-28 overflow-hidden rounded-[28px] border border-[#E8DCD0] bg-white shadow-[0_24px_80px_rgba(55,30,20,0.12)]"
            >
              <div className="h-2 bg-[#7A1717]" />

              <div className="p-5 sm:p-8">
                <div className="mb-7 flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F7EAE5] text-3xl">
                    📦
                  </div>

                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#7A1717]">
                      Shipment lookup
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#242424] sm:text-3xl">
                      Track your parcel
                    </h2>
                    <p className="mt-1 text-sm text-[#776D65]">
                      Enter your tracking details below.
                    </p>
                  </div>
                </div>

                {/* TRACKING NUMBER */}
                <label
                  htmlFor="tracking-number"
                  className="mb-2 block text-sm font-bold text-[#342C27]"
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
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !loading) {
                      handleTrack(selectedCarrier?.id || null);
                    }
                  }}
                  placeholder="e.g. Enter your tracking number"
                  autoComplete="off"
                  maxLength={100}
                  className="w-full min-w-0 rounded-xl border border-[#E4D8CC] bg-[#FFFCF8] px-4 py-4 text-base text-[#242424] outline-none transition placeholder:text-[#A69A90] hover:border-[#C9A994] focus:border-[#7A1717] focus:ring-4 focus:ring-[#7A1717]/10"
                />

                {/* MANUAL COURIER SELECTION */}
                {!trackingResult && (
                  <div className="mt-5 rounded-2xl border border-[#E8DCD0] bg-[#FFFCF8] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7EAE5] text-xl">
                        🚚
                      </div>

                      <div>
                        <h3 className="font-extrabold text-[#242424]">
                          Know your courier?
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-[#776D65]">
                          Search for your delivery company and
                          select it for a manual tracking attempt.
                        </p>
                      </div>
                    </div>

                    <label
                      htmlFor="carrier-search"
                      className="mb-2 mt-5 block text-sm font-bold text-[#342C27]"
                    >
                      Search courier
                    </label>

                    <input
                      id="carrier-search"
                      type="text"
                      value={carrierQuery}
                      onChange={(event) => {
                        setCarrierQuery(event.target.value);
                        setSelectedCarrier(null);
                      }}
                      placeholder="Search TCS, DHL, FedEx..."
                      autoComplete="off"
                      className="w-full rounded-xl border border-[#E4D8CC] bg-white px-4 py-3.5 text-[#242424] outline-none transition placeholder:text-[#A69A90] focus:border-[#7A1717] focus:ring-4 focus:ring-[#7A1717]/10"
                    />

                    {carrierSearchLoading && (
                      <p className="mt-3 text-sm text-[#776D65]">
                        Searching available couriers...
                      </p>
                    )}

                    {!carrierSearchLoading &&
                      carrierQuery.trim().length >= 2 &&
                      carrierOptions.length === 0 &&
                      !selectedCarrier && (
                        <p className="mt-3 text-sm text-[#776D65]">
                          No matching courier found. Try another name.
                        </p>
                      )}

                    {/* SEARCH RESULTS */}
                    {carrierOptions.length > 0 && !selectedCarrier && (
                      <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-[#E4D8CC] bg-white">
                        {carrierOptions.map((carrier) => (
                          <button
                            key={carrier.id}
                            type="button"
                            onClick={() => handleSelectCarrier(carrier)}
                            className="flex w-full items-center justify-between gap-3 border-b border-[#F0E8DF] px-4 py-3.5 text-left transition last:border-b-0 hover:bg-[#FFF8ED]"
                          >
                            <span className="min-w-0">
                              <span className="block font-bold text-[#342C27]">
                                {carrier.name}
                              </span>
                              <span className="mt-1 block text-xs text-[#776D65]">
                                {carrier.countries?.join(", ") ||
                                  "International"}
                              </span>
                            </span>

                            <span className="shrink-0 text-sm font-bold text-[#7A1717]">
                              Select →
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* SELECTED COURIER */}
                    {selectedCarrier && (
                      <div className="mt-4 rounded-xl border border-[#DCCABD] bg-white p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#776D65]">
                              Selected courier
                            </p>
                            <p className="mt-1 font-extrabold text-[#7A1717]">
                              {selectedCarrier.name}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCarrier(null);
                              setCarrierQuery("");
                              setCarrierFields({});
                              setError("");
                              setErrorTitle("");
                            }}
                            className="text-sm font-bold text-[#776D65] underline transition hover:text-[#7A1717]"
                          >
                            Change
                          </button>
                        </div>

                        {(selectedCarrier.requirements || [])
                          .filter(
                            (requirement) =>
                              requirement.required !== false
                          )
                          .map((requirement) => (
                            <div
                              key={requirement.field}
                              className="mt-4"
                            >
                              <label
                                htmlFor={`carrier-field-${requirement.field}`}
                                className="mb-2 block text-sm font-bold text-[#342C27]"
                              >
                                {requirement.label || requirement.field}
                              </label>

                              <input
                                id={`carrier-field-${requirement.field}`}
                                type={requirement.type || "text"}
                                value={
                                  carrierFields[requirement.field] || ""
                                }
                                onChange={(event) =>
                                  setCarrierFields((previous) => ({
                                    ...previous,
                                    [requirement.field]:
                                      event.target.value,
                                  }))
                                }
                                placeholder={
                                  requirement.label || requirement.field
                                }
                                maxLength={
                                  requirement.maxLength || undefined
                                }
                                pattern={
                                  requirement.pattern || undefined
                                }
                                inputMode={
                                  requirement.inputMode || "text"
                                }
                                autoComplete={
                                  requirement.autoComplete || "off"
                                }
                                className="w-full rounded-xl border border-[#E4D8CC] bg-white px-4 py-3.5 text-[#242424] outline-none transition placeholder:text-[#A69A90] focus:border-[#7A1717] focus:ring-4 focus:ring-[#7A1717]/10"
                              />

                              {requirement.help && (
                                <p className="mt-2 text-xs leading-5 text-[#776D65]">
                                  {requirement.help}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TRACK BUTTON */}
                {!trackingResult && (
                  <button
                    type="button"
                    onClick={() =>
                      handleTrack(selectedCarrier?.id || null)
                    }
                    disabled={loading}
                    className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#7A1717] px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-[#7A1717]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#5F1010] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        Checking shipment...
                      </>
                    ) : (
                      <>
                        Track Shipment
                        <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#776D65]">
                  <span>
                    <span className="font-bold text-[#7A1717]">✓</span>{" "}
                    Automatic detection
                  </span>
                  <span>
                    <span className="font-bold text-[#7A1717]">✓</span>{" "}
                    Manual courier search
                  </span>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <div
                    role="alert"
                    className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-lg">
                        ⚠️
                      </span>

                      <div>
                        <h3 className="font-extrabold text-red-900">
                          {errorTitle ||
                            "📦 Tracking information unavailable"}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-red-800">
                          {error}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TRACKING RESULTS */}
                {trackingResult && (
                  <section
                    aria-live="polite"
                    className="mt-8 overflow-hidden rounded-2xl border border-[#E8DCD0] bg-[#FFFCF8]"
                  >
                    <div className="border-b border-[#E8DCD0] bg-white p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#7A1717]">
                          Shipment results
                        </p>

                        <span className="rounded-full border border-[#E8DCD0] bg-[#FFF8ED] px-3 py-1.5 text-xs font-bold text-[#625A53]">
                          Response received
                        </span>
                      </div>

                      <h2 className="mt-4 break-all text-xl font-extrabold text-[#242424] sm:text-2xl">
                        {trackingNumber.trim()}
                      </h2>

                      <p className="mt-2 text-sm text-[#776D65]">
                        Courier:{" "}
                        <span className="font-bold text-[#342C27]">
                          {displayedCourier}
                        </span>
                      </p>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5">
                        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#776D65]">
                          Current shipment status
                        </p>

                        <p className="mt-3 break-words text-xl font-extrabold text-[#7A1717] sm:text-2xl">
                          {displayedStatus}
                        </p>
                      </div>

                      {/* TRACKING EVENTS */}
                      {trackingEvents.length > 0 && (
                        <div className="mt-8">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7A1717]">
                                Tracking updates
                              </p>
                              <h3 className="mt-1 text-xl font-extrabold text-[#242424]">
                                Shipment journey
                              </h3>
                            </div>

                            <span className="rounded-full bg-[#F7EAE5] px-3 py-1.5 text-xs font-bold text-[#7A1717]">
                              {trackingEvents.length} updates
                            </span>
                          </div>

                          <ol className="mt-7 space-y-5">
                            {trackingEvents.map((event, index) => {
                              const eventStatus = getEventValue(
                                event,
                                [
                                  "status",
                                  "description",
                                  "event",
                                  "message",
                                  "activity",
                                ]
                              );

                              const location = getEventValue(
                                event,
                                [
                                  "location",
                                  "city",
                                  "place",
                                  "address",
                                ]
                              );

                              const date = getEventValue(
                                event,
                                [
                                  "date",
                                  "datetime",
                                  "timestamp",
                                  "time",
                                  "createdAt",
                                  "created_at",
                                ]
                              );

                              return (
                                <li
                                  key={`${date}-${index}`}
                                  className="relative border-l-2 border-[#E4CFC1] pb-2 pl-7 last:border-l-0"
                                >
                                  <span
                                    className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-[#FFFCF8] ${
                                      index === 0
                                        ? "bg-[#7A1717] ring-4 ring-[#F7EAE5]"
                                        : "bg-[#C9A994]"
                                    }`}
                                  />

                                  <div className="rounded-xl border border-[#EEE4DA] bg-white p-4">
                                    <p className="font-bold text-[#342C27]">
                                      {eventStatus || "Shipment update"}
                                    </p>

                                    {location && (
                                      <p className="mt-2 text-sm text-[#625A53]">
                                        <span className="font-semibold text-[#7A1717]">
                                          Location:
                                        </span>{" "}
                                        {location}
                                      </p>
                                    )}

                                    {date && (
                                      <p className="mt-2 text-xs text-[#776D65]">
                                        {date}
                                      </p>
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      )}

                      {!shipmentStatus &&
                        trackingEvents.length === 0 && (
                          <p className="mt-5 rounded-xl border border-[#E8DCD0] bg-white p-4 text-sm leading-6 text-[#625A53]">
                            The tracking service returned information,
                            but we could not identify a current status
                            or event history in the response.
                          </p>
                        )}

                      {/* PDF REPORT */}
                      <button
                        type="button"
                        onClick={handleDownloadReceipt}
                        className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#7A1717] px-5 py-4 font-extrabold text-white shadow-md shadow-[#7A1717]/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#5F1010] hover:shadow-lg active:scale-[0.99]"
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

                      <p className="mt-3 text-center text-xs leading-5 text-[#776D65]">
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
                          setSelectedCarrier(null);
                          setCarrierQuery("");
                          setCarrierOptions([]);
                          setCarrierFields({});
                        }}
                        className="mt-5 w-full text-center text-sm font-extrabold text-[#7A1717] underline underline-offset-4 transition hover:text-[#5F1010]"
                      >
                        Track another shipment
                      </button>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>

          {/* HOW TRACKALLINONE WORKS */}
          <div className="mt-16 border-t border-[#E6D9CC] pt-12">
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#7A1717]">
                Simple tracking process
              </p>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#242424] sm:text-3xl">
                How TrackAllInOne works
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#625A53] sm:text-base">
                Find shipment information through a straightforward
                process, whether you know your courier or need help
                identifying it.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EAE5] text-2xl">
                  <span>01</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#242424]">
                  Enter your number
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#776D65]">
                  Add the tracking number provided by your courier
                  or online store to begin your shipment lookup.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EAE5] text-2xl">
                  <span>02</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#242424]">
                  Find your courier
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#776D65]">
                  Automatic detection may identify the courier.
                  If needed, search the directory and select a
                  supported service manually.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EAE5] text-2xl">
                  <span>03</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#242424]">
                  Review your updates
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#776D65]">
                  Review the available shipment status and tracking
                  history. You can also generate a PDF report of
                  the returned information.
                </p>
              </div>
            </div>
          </div>

          {/* EXPLORE DIRECTORIES */}
          <div className="mt-16 border-t border-[#E6D9CC] pt-12">
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#7A1717]">
                Explore TrackAllInOne
              </p>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#242424] sm:text-3xl">
                More resources for your shipments
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#625A53] sm:text-base">
                Explore courier profiles, learn about shipment
                tracking, and discover how our independent platform
                brings available tracking information together.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">

              {/* COURIER DIRECTORY */}
              <a
                href="/couriers"
                className="group flex flex-col rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#C9A994] hover:shadow-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EAE5] text-2xl transition group-hover:bg-[#7A1717] group-hover:text-white">
                  🚚
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#242424] transition group-hover:text-[#7A1717]">
                  Courier Directory
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#776D65]">
                  Explore courier and postal service listings
                  worldwide. Discover individual courier profiles,
                  service information, supported countries, and
                  available tracking resources.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#7A1717]">
                  Browse courier services
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>

              {/* TRACKING GUIDES */}
              <a
                href="/guides"
                className="group flex flex-col rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#C9A994] hover:shadow-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EAE5] text-2xl transition group-hover:bg-[#7A1717] group-hover:text-white">
                  📖
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#242424] transition group-hover:text-[#7A1717]">
                  Tracking Guides
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#776D65]">
                  Read helpful articles about courier services,
                  tracking procedures, shipment statuses, delivery
                  updates, and common tracking questions.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#7A1717]">
                  Read tracking guides
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>

              {/* ABOUT */}
              <a
                href="/about"
                className="group flex flex-col rounded-2xl border border-[#E8DCD0] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#C9A994] hover:shadow-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EAE5] text-2xl transition group-hover:bg-[#7A1717] group-hover:text-white">
                  ℹ️
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#242424] transition group-hover:text-[#7A1717]">
                  About TrackAllInOne
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#776D65]">
                  Learn how our independent tracking platform
                  works, how courier detection operates, and what
                  to expect from the tracking information provided.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[#7A1717]">
                  Learn about our platform
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>
{/* FULL-WIDTH COUNTRY COURIER GUIDES */}
<section className="md:col-span-2 lg:col-span-3 w-full">
  <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-6 rounded-2xl border border-[#E8C9BD] bg-gradient-to-r from-[#F4DCD2] via-[#F9EAE3] to-[#FCEEE7] px-7 py-8 md:px-10 md:py-9 shadow-sm">

    {/* LEFT CONTENT */}
    <div className="flex-1">
      <span className="text-xs font-bold uppercase tracking-widest text-[#8B2924]">
        Worldwide Courier Directory
      </span>

      <h2 className="mt-3 text-2xl md:text-3xl font-bold text-[#5F1010]">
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
        className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#7A1717] px-7 py-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#5F1010] hover:shadow-lg"
      >
        Browse Country Guides
        <span aria-hidden="true" className="text-lg">→</span>
      </Link>
    </div>

  </div>
</section>
            </div>
          </div>

          {/* BOTTOM CALL TO ACTION */}
          <div className="mt-14 overflow-hidden rounded-3xl bg-[#242424] px-6 py-10 text-center shadow-xl sm:px-10 sm:py-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#E7B8A5]">
              Ready to check a shipment?
            </p>

            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              Start tracking in one place.
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#E5DDD5]">
              Enter your tracking number and explore the available
              shipment information from supported courier services.
            </p>

            <a
              href="#tracking"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1717] px-7 py-3.5 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#5F1010]"
            >
              Track your shipment
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* LATEST SANITY ARTICLES */}
      {latestGuides}

      <Footer />
    </main>
  );

}
