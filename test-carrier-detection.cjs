
const { createTracker } = require("universal-parcel-scraper/node");

const tracker = createTracker();

const tests = [
  { carrier: "USPS", number: "9400111899223856928499" },
  { carrier: "UPS", number: "1Z999AA10123456784" },
  { carrier: "FedEx", number: "123456789012" },
  { carrier: "DHL", number: "1234567890" },
  { carrier: "SF Express", number: "SF1234567890123" },
  { carrier: "DPD", number: "12345678901234" },
];

for (const test of tests) {
  console.log(`\n========== ${test.carrier} ==========`);

  try {
    console.log(
      "Detection:",
      JSON.stringify(tracker.detect(test.number), null, 2)
    );

    console.log(
      "Recognition:",
      JSON.stringify(tracker.recognize(test.number), null, 2)
    );
  } catch (error) {
    console.log("ERROR:", error.message);
  }
}
