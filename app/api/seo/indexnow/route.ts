import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSiteUrl } from "@/lib/site";
import { seoPageUrls, topicalDrillUrls } from "@/lib/seo-pages";
import { indexNowCronAuthorization } from "@/lib/indexnow-auth";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * IndexNow pinger.
 *
 * Public GET ?key=<INDEXNOW_KEY> is an ownership-verification endpoint only:
 * it returns the key on an exact match and never submits URLs.
 * Cron GET (Vercel) and POST require a configured CRON_SECRET bearer token.
 * Missing configuration fails closed so an absent secret cannot expose the
 * bulk-submission operation.
 */
function keyMaterial(): string {
  const fromEnv = process.env.INDEXNOW_KEY?.trim();
  if (fromEnv) return fromEnv;
  return crypto
    .createHash("sha256")
    .update(`indexnow:${getSiteUrl()}`)
    .digest("hex")
    .slice(0, 32);
}

function cronAuthorizationResponse(request: Request): Response | null {
  const result = indexNowCronAuthorization(
    process.env.CRON_SECRET,
    request.headers.get("authorization"),
  );
  if (result === "authorized") return null;
  if (result === "missing_secret") {
    return NextResponse.json(
      { ok: false, error: "cron authentication is not configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(
    { ok: false, error: "unauthorized" },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key");
  // Any key-verification request is handled here and can never fall through
  // into the cron submission path, including an invalid key.
  if (key !== null) {
    if (key === keyMaterial()) {
      return new Response(keyMaterial(), {
        status: 200,
        headers: {
          "Content-Type": "text/plain",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
    return NextResponse.json(
      { ok: false, error: "invalid key" },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
  const authResponse = cronAuthorizationResponse(request);
  if (authResponse) return authResponse;
  return pingAll();
}

export async function POST(request: Request) {
  const authResponse = cronAuthorizationResponse(request);
  if (authResponse) return authResponse;
  return pingAll();
}

async function pingAll(): Promise<Response> {
  const siteUrl = getSiteUrl();
  const key = keyMaterial();
  const host = new URL(siteUrl).host;
  const urlList = [...seoPageUrls(siteUrl), ...topicalDrillUrls(siteUrl)];
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, urlList }),
      signal: AbortSignal.timeout(20_000),
    });
    return NextResponse.json({
      ok: res.ok,
      status: res.status,
      submitted: urlList.length,
      siteUrl,
    });
  } catch (err) {
    console.error("[indexnow] ping failed:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "ping failed" },
      { status: 502 },
    );
  }
}
