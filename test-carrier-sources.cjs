
const { createTracker } = require("universal-parcel-scraper/node");

const tracker = createTracker();

const tests = [
  { name: "USPS", carrier: "usps", number: "9400111899223856928499" },
  { name: "UPS", carrier: "ups", number: "1Z999AA10123456784" },
  { name: "FedEx", carrier: "fedex", number: "123456789012" },
  { name: "DHL", carrier: "dhl", number: "1234567890" },
  { name: "SF Express", carrier: "sf-express", number: "SF1234567890123" },
  { name: "DPD", carrier: "dpd", number: "12345678901234" },
];

async function runTests() {
  for (const test of tests) {
    console.log(`\n========== ${test.name} ==========`);

    try {
      const result = await tracker.track({
        number: test.number,
        carrier: test.carrier,
      });

      console.log("RESULT:", JSON.stringify(result, null, 2));
    } catch (error) {
      console.log("ERROR NAME:", error.name);
      console.log("ERROR MESSAGE:", error.message);
      console.log("SOURCE:", error.source);
      console.log(
        "ATTEMPTS:",
        JSON.stringify(error.attempts ?? [], null, 2)
      );
    }
  }
}

runTests().catch(console.error);
