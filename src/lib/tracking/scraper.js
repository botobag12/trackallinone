
import { createTracker } from "universal-parcel-scraper/node";

const providers = [
  "ParcelsApp",
  "Ship24",
  "17TRACK",
  "UPU",
];

// Cache the asynchronous Chromium extraction for warm Vercel instances.
let vercelChromiumPathPromise;

async function getChromiumPath(carrier) {
  // Direct-only carriers do not need a browser.
  if (carrier !== "royal-mail") {
    return undefined;
  }

  // Vercel needs its Linux Chromium binary.
  if (process.env.VERCEL === "1") {
    vercelChromiumPathPromise ??= import("@sparticuz/chromium").then(
      ({ default: chromium }) => chromium.executablePath()
    );

    return vercelChromiumPathPromise;
  }

  // Local Windows development uses the installed Chrome executable.
  return process.env.TRACKING_CHROMIUM_PATH || undefined;
}

// Reusable tracker for detection and recognition.
const tracker = createTracker({
  providers,
});

/**
 * Track a shipment.
 */
export async function trackShipment(
  trackingNumber,
  carrier = null,
  options = {}
) {
  if (
    typeof trackingNumber !== "string" ||
    !trackingNumber.trim()
  ) {
    throw new Error("A valid tracking number is required.");
  }

  const input = {
    number: trackingNumber.trim(),
  };

  if (typeof carrier === "string" && carrier.trim()) {
    input.carrier = carrier.trim();
  }

  if (
    typeof options.postcode === "string" &&
    options.postcode.trim()
  ) {
    input.postcode = options.postcode.trim();
  }

  if (
    typeof options.trackingUrl === "string" &&
    options.trackingUrl.trim()
  ) {
    input.trackingUrl = options.trackingUrl.trim();
  }

  const hasRecorder =
    options.recorder &&
    typeof options.recorder.step === "function" &&
    typeof options.recorder.lookup === "function";

  // Resolve Chromium only for Royal Mail.
  const chromiumPath = await getChromiumPath(carrier);

  const needsRequestTracker = hasRecorder || Boolean(chromiumPath);

  const activeTracker = needsRequestTracker
    ? createTracker({
        chromiumPath,
        providers,
        ...(hasRecorder ? { recorder: options.recorder } : {}),
      })
    : tracker;

  return await activeTracker.track(input);
}

/**
 * Identify a possible carrier from user input.
 */
export function detectShipmentCarrier(input) {
  if (typeof input !== "string" || !input.trim()) {
    throw new Error("Tracking input is required.");
  }

  return tracker.detect(input.trim());
}

/**
 * Find possible carrier matches.
 */
export async function recognizeShipmentCarrier(input) {
  if (typeof input !== "string" || !input.trim()) {
    throw new Error("Tracking input is required.");
  }

  return tracker.recognize(input.trim());
}
