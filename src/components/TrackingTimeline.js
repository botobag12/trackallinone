/**
 * TrackingTimeline — visual shipment tracking results.
 *
 * A reusable, honest visualisation of a tracking response:
 *  - colour-coded status chip (always with a text label)
 *  - delivery progress bar, shown ONLY when a stage can be
 *    derived from the courier's own data
 *  - a six-stage journey timeline (Label created -> Picked up ->
 *    In transit -> Arrived at destination facility ->
 *    Out for delivery -> Delivered)
 *  - exception callouts, shown ONLY when the courier's own
 *    response supports them, with a short helpful explanation
 *  - the full event history, latest event highlighted
 *
 * Stages are derived ONLY by keyword-matching the courier's
 * status text and event descriptions. A stage is shown as
 * completed when an event matches it, or when a later stage
 * is confirmed (a parcel cannot be out for delivery without
 * having been picked up). Nothing is invented: if no stage
 * can be derived, the progress bar and timeline are omitted
 * and only the honest event list is shown.
 */

import { IconAlert, IconCheck, IconClock, IconPin } from "./Icons";

/* -------------------------------------------------------
   RESPONSE EXTRACTION (mirrors HomeClient's helpers so
   this component works with any tracking response shape)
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
        value.name ?? value.description ?? value.label ?? value.value;

      if (typeof nestedValue === "string" || typeof nestedValue === "number") {
        return String(nestedValue);
      }
    }
  }

  return "";
}

function eventText(event) {
  return [
    getEventValue(event, ["status", "description", "event", "message", "activity"]),
    getEventValue(event, ["stage"]),
  ]
    .filter(Boolean)
    .join(" ");
}

function formatEventDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* -------------------------------------------------------
   CANONICAL STAGES (derived by keyword matching only)
------------------------------------------------------- */

const STAGES = [
  {
    key: "label",
    title: "Label created",
    hint: "Shipment information received",
    patterns: [
      /label created/i,
      /label printed/i,
      /label generated/i,
      /shipment information received/i,
      /information received/i,
      /booking created/i,
      /shipment created/i,
      /shipment registered/i,
      /pre-?shipment/i,
      /manifest/i,
      /electronic information/i,
      /order created/i,
    ],
  },
  {
    key: "pickup",
    title: "Picked up",
    hint: "Collected from the sender",
    patterns: [
      /picked up/i,
      /pickup/i,
      /collected/i,
      /shipment received/i,
      /parcel received/i,
      /received at/i,
      /accepted/i,
      /dropped off/i,
      /\blodged\b/i,
      /\bposted\b/i,
      /received by courier/i,
      /handover/i,
    ],
  },
  {
    key: "transit",
    title: "In transit",
    hint: "Moving through the network",
    patterns: [
      /in transit/i,
      /in-transit/i,
      /departed/i,
      /left .*facility/i,
      /on its way/i,
      /dispatched/i,
      /shipped/i,
      /processing/i,
      /processed/i,
      /at .*facility/i,
      /arrived at/i,
      /sorting/i,
      /outbound/i,
    ],
  },
  {
    key: "destination",
    title: "Arrived at destination facility",
    hint: "At the destination area",
    patterns: [
      /destination facility/i,
      /arrived at destination/i,
      /reached destination/i,
      /delivery facility/i,
      /local facility/i,
      /arrived at the delivery/i,
      /at the destination/i,
      /destination depot/i,
    ],
  },
  {
    key: "out",
    title: "Out for delivery",
    hint: "With the delivery courier",
    patterns: [
      /out for delivery/i,
      /out for despatch/i,
      /with delivery courier/i,
      /on the van/i,
      /with courier for delivery/i,
    ],
  },
  {
    key: "delivered",
    title: "Delivered",
    hint: "Delivery completed",
    patterns: [
      /\bdelivered\b/i,
      /delivery completed/i,
      /successfully delivered/i,
      /signed for/i,
    ],
  },
];

function matchStageIndex(text) {
  if (!text) return -1;

  let best = -1;

  STAGES.forEach((stage, index) => {
    if (stage.patterns.some((pattern) => pattern.test(text))) {
      best = Math.max(best, index);
    }
  });

  return best;
}

/* -------------------------------------------------------
   EXCEPTIONS (only when the courier's response says so)
------------------------------------------------------- */

const EXCEPTION_RULES = [
  {
    patterns: [/attempt/i, /failed delivery/i, /delivery failed/i, /could not deliver/i, /unable to deliver/i, /delivery unsuccessful/i],
    title: "Delivery attempted",
    explanation:
      "The courier tried to deliver but couldn't complete it. Check the event details for redelivery or collection options.",
  },
  {
    patterns: [/address/i],
    title: "Address issue",
    explanation:
      "There may be a problem with the delivery address. Contact the courier or the sender to confirm it.",
  },
  {
    patterns: [/customs/i],
    title: "Customs clearance pending",
    explanation:
      "The shipment is going through customs checks. This can add time, and the receiver may need to provide documents.",
  },
  {
    patterns: [/delay/i],
    title: "Shipment delayed",
    explanation:
      "The shipment is delayed. It is still moving, but the delivery date may change.",
  },
  {
    patterns: [/held/i, /on hold/i, /awaiting/i],
    title: "Shipment held",
    explanation:
      "The shipment is being held. Check the event details or contact the courier for the reason.",
  },
  {
    patterns: [/returned/i, /refused/i, /damaged/i, /\blost\b/i, /missing/i, /undeliverable/i],
    title: "Delivery problem",
    explanation:
      "This shipment has a serious delivery problem. Contact the courier with your tracking number for help.",
  },
  {
    patterns: [/exception/i, /problem/i, /issue/i],
    title: "Delivery exception",
    explanation:
      "Something unexpected affected this shipment. Check the latest event for details.",
  },
];

function detectException(text) {
  if (!text) return null;

  for (const rule of EXCEPTION_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      return rule;
    }
  }

  return null;
}

/* -------------------------------------------------------
   STATUS CLASSIFICATION
------------------------------------------------------- */

const TONES = {
  delivered: {
    chip: "border-green-200 bg-green-50 text-green-800",
    dot: "bg-green-600",
    label: "Delivered",
  },
  transit: {
    chip: "border-amber-200 bg-amber-50 text-amber-900",
    dot: "bg-amber-500",
    label: "In transit",
  },
  info: {
    chip: "border-blue-200 bg-blue-50 text-blue-800",
    dot: "bg-[#1D4ED8]",
    label: "Label created",
  },
  exception: {
    chip: "border-red-200 bg-red-50 text-red-800",
    dot: "bg-red-600",
    label: "Exception",
  },
  unknown: {
    chip: "border-neutral-200 bg-neutral-50 text-neutral-600",
    dot: "bg-neutral-400",
    label: "Status unavailable",
  },
};

function classifyStatus({ delivered, statusText, currentStage, latestText }) {
  const hay = `${statusText || ""} ${currentStage || ""} ${latestText || ""}`;

  if (delivered || /\bdelivered\b/i.test(hay)) {
    return TONES.delivered;
  }

  if (detectException(hay)) {
    return TONES.exception;
  }

  if (/out for delivery|out for despatch/i.test(hay)) {
    return { ...TONES.transit, label: "Out for delivery" };
  }

  if (/in transit|in-transit|departed|processing|dispatched|shipped|arrived at/i.test(hay)) {
    return TONES.transit;
  }

  if (/picked up|collected|accepted|received/i.test(hay)) {
    return { ...TONES.transit, label: "Picked up" };
  }

  if (/label created|information received|booking created|pre-?shipment/i.test(hay)) {
    return TONES.info;
  }

  return TONES.unknown;
}

/* -------------------------------------------------------
   COMPONENT
------------------------------------------------------- */

export default function TrackingTimeline({ result }) {
  const shipment = getShipmentData(result);
  const events = getEvents(result);

  const statusText =
    (typeof shipment?.status === "string" ? shipment.status : null) ??
    shipment?.currentStatus ??
    shipment?.current_status ??
    shipment?.trackingStatus ??
    result?.status ??
    "";

  const currentStage =
    shipment?.currentStage ?? shipment?.current_stage ?? result?.currentStage ?? "";

  const delivered =
    shipment?.delivered === true ||
    result?.delivered === true ||
    /\bdelivered\b/i.test(`${statusText} ${currentStage}`);

  const expectedDelivery =
    shipment?.expectedDelivery ?? shipment?.expected_delivery ?? result?.expectedDelivery ?? null;

  const lastUpdate =
    shipment?.lastUpdate ?? shipment?.last_update ?? result?.lastUpdate ?? null;

  const historyTruncated =
    shipment?.historyTruncated ?? result?.historyTruncated ?? false;

  const latestText = events.length ? eventText(events[0]) : "";
  const tone = classifyStatus({ delivered, statusText, currentStage, latestText });
  const exception = delivered ? null : detectException(`${statusText} ${currentStage} ${latestText}`);

  /* Derive the journey from the events + overall status.
     Events are newest-first, so walk oldest-first to find
     the first event that matches each stage. */
  const chronological = [...events].reverse();
  const stageDates = STAGES.map((stage) => {
    const match = chronological.find((event) =>
      stage.patterns.some((pattern) => pattern.test(eventText(event)))
    );
    return match
      ? getEventValue(match, ["date", "datetime", "timestamp", "time", "createdAt", "created_at"])
      : null;
  });

  const matchedIndexes = new Set();
  events.forEach((event) => {
    const index = matchStageIndex(eventText(event));
    if (index >= 0) matchedIndexes.add(index);
  });
  const statusStageIndex = matchStageIndex(`${statusText} ${currentStage}`);
  if (statusStageIndex >= 0) matchedIndexes.add(statusStageIndex);

  let currentIndex = matchedIndexes.size ? Math.max(...matchedIndexes) : -1;
  if (delivered) currentIndex = STAGES.length - 1;

  const hasJourney = currentIndex >= 0;
  const progressPct = hasJourney ? Math.round((currentIndex / (STAGES.length - 1)) * 100) : 0;

  const chipText =
    typeof statusText === "string" && statusText.trim() && statusText.toLowerCase() !== "unknown"
      ? statusText
      : tone.label;

  return (
    <div>
      {/* ---------- STATUS CHIP + KEY FACTS ---------- */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#64748B]">
          Current shipment status
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span
            role="status"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-bold ${tone.chip}`}
          >
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${tone.dot}`} />
            {chipText}
          </span>

          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#475569]">
            {tone.label}
          </span>
        </div>

        {(expectedDelivery || lastUpdate) && (
          <dl className="mt-4 grid gap-3 border-t border-[#F1F5F9] pt-4 text-sm sm:grid-cols-2">
            {expectedDelivery && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Expected delivery
                </dt>
                <dd className="mt-1 font-bold text-[#1E293B]">
                  {formatEventDate(expectedDelivery)}
                </dd>
              </div>
            )}

            {lastUpdate && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Last update
                </dt>
                <dd className="mt-1 font-bold text-[#1E293B]">
                  {formatEventDate(lastUpdate)}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {/* ---------- PROGRESS BAR (only when derivable) ---------- */}
      {hasJourney && (
        <div className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#1D4ED8]">
              Delivery progress
            </p>

            <p className="text-sm font-bold text-[#1E293B]">
              {delivered
                ? "Delivered — journey complete"
                : `Stage ${currentIndex + 1} of ${STAGES.length} — ${STAGES[currentIndex].title}`}
            </p>
          </div>

          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Delivery progress: stage ${currentIndex + 1} of ${STAGES.length}`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                delivered
                  ? "bg-gradient-to-r from-[#1D4ED8] to-[#059669]"
                  : exception
                    ? "bg-[#DC2626]"
                    : "bg-gradient-to-r from-[#1D4ED8] to-[#D97706]"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* ---------- JOURNEY TIMELINE (only when derivable) ---------- */}
      {hasJourney && (
        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-6 sm:gap-2">
          {STAGES.map((stage, index) => {
            const isCompleted = index < currentIndex || delivered;
            const isCurrent = index === currentIndex && !delivered;
            const isUpcoming = index > currentIndex;
            const isExceptionStage = isCurrent && exception;

            return (
              <li key={stage.key} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:gap-0 sm:text-center">
                {/* connector line (desktop) */}
                {index < STAGES.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-6 top-3 hidden h-0.5 w-full sm:block ${
                      index < currentIndex || delivered ? "bg-[#1D4ED8]" : "bg-[#E2E8F0]"
                    }`}
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                    isExceptionStage
                      ? "border-[#DC2626] bg-[#DC2626] text-white"
                      : isCompleted
                        ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                        : isCurrent
                          ? "border-[#D97706] bg-white text-[#D97706] ring-4 ring-[#EFF6FF]"
                          : "border-[#CBD5E1] bg-white text-[#94A3B8]"
                  }`}
                >
                  {isCompleted || delivered ? (
                    <IconCheck className="h-3.5 w-3.5" />
                  ) : isExceptionStage ? (
                    <span className="text-xs font-extrabold leading-none">!</span>
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-current" />
                  )}
                </span>

                <span className="sm:mt-3">
                  <span
                    className={`block text-sm font-bold leading-5 ${
                      isUpcoming ? "text-[#94A3B8]" : "text-[#1E293B]"
                    }`}
                  >
                    {stage.title}
                  </span>

                  <span className="mt-0.5 block text-xs leading-5 text-[#64748B]">
                    {isCompleted
                      ? "Completed"
                      : isCurrent
                        ? "Current stage"
                        : stage.hint}
                  </span>

                  {stageDates[index] && (isCompleted || isCurrent) && (
                    <span className="mt-0.5 block text-xs leading-5 text-[#64748B]">
                      {formatEventDate(stageDates[index])}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {/* ---------- EXCEPTION CALLOUT ---------- */}
      {exception && (
        <div
          role="alert"
          className="mt-8 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
            <IconAlert className="h-5 w-5" />
          </span>

          <div>
            <h3 className="font-extrabold text-red-900">{exception.title}</h3>
            <p className="mt-1 text-sm leading-6 text-red-800">{exception.explanation}</p>
          </div>
        </div>
      )}

      {/* ---------- EVENT HISTORY ---------- */}
      {events.length > 0 && (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#1D4ED8]">
                Tracking updates
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#1E293B]">Shipment journey</h3>
            </div>

            <span className="rounded-full bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8]">
              {events.length} update{events.length === 1 ? "" : "s"}
            </span>
          </div>

          <ol className="mt-7 space-y-5">
            {events.map((event, index) => {
              const eventStatus =
                getEventValue(event, ["status", "description", "event", "message", "activity"]) ||
                "Shipment update";
              const location = getEventValue(event, ["location", "city", "place", "address"]);
              const date = getEventValue(event, [
                "date",
                "datetime",
                "timestamp",
                "time",
                "createdAt",
                "created_at",
              ]);
              const description = getEventValue(event, ["description"]);

              return (
                <li
                  key={`${date}-${index}`}
                  className="relative border-l-2 border-[#E2E8F0] pb-2 pl-7 last:border-l-0"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                      index === 0 ? "bg-[#1D4ED8] ring-4 ring-[#EFF6FF]" : "bg-[#93C5FD]"
                    }`}
                  />

                  <div
                    className={`rounded-xl border p-4 ${
                      index === 0
                        ? "border-[#CBD5E1] bg-white shadow-sm"
                        : "border-[#F1F5F9] bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-[#1E293B]">{eventStatus}</p>

                      {index === 0 && (
                        <span className="rounded-full bg-[#1D4ED8] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
                          Latest update
                        </span>
                      )}
                    </div>

                    {description && description !== eventStatus && (
                      <p className="mt-2 text-sm leading-6 text-[#475569]">{description}</p>
                    )}

                    {location && (
                      <p className="mt-2 flex items-start gap-1.5 text-sm text-[#475569]">
                        <IconPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                        <span>
                          <span className="font-semibold text-[#1D4ED8]">Location:</span> {location}
                        </span>
                      </p>
                    )}

                    {date && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-[#64748B]">
                        <IconClock className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                        {formatEventDate(date)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {!hasJourney && events.length === 0 && !shipment?.status && (
        <p className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm leading-6 text-[#475569]">
          The tracking service returned information, but we could not identify a current status or
          event history in the response.
        </p>
      )}

      {historyTruncated && (
        <p className="mt-5 text-xs leading-5 text-[#64748B]">
          Showing the most recent tracking updates — the full history may be longer.
        </p>
      )}
    </div>
  );
}
