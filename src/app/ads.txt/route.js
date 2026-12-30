import { getGoogleCmpConfig } from "@/lib/google-cmp";

export const dynamic = "force-static";

export function GET() {
  const { enabled, publisherId } = getGoogleCmpConfig();
  if (!enabled || !publisherId) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(
    `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
