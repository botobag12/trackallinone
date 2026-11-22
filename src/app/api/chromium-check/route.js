
import chromium from "@sparticuz/chromium";
import { chromium as playwright } from "playwright-core";

export const runtime = "nodejs";

export async function GET() {
  let browser;

  try {
    const executablePath = await chromium.executablePath();

    browser = await playwright.launch({
      executablePath,
      headless: true,
      args: [
  "--disable-blink-features=AutomationControlled",
  "--disable-dev-shm-usage",
],
    });

    const version = browser.version();

    await browser.close();
    browser = null;

    return Response.json({
      success: true,
      browserVersion: version,
      message: "Vercel Chromium launch successful",
    });
  } catch (error) {
    if (browser) {
      await browser.close().catch(() => {});
    }

    console.error("Chromium diagnostic failed:", error);

    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
