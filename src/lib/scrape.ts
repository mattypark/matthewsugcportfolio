import type { Metric, PlatformId } from "@/data/kit";
import { paths, type MetricPatch } from "./overlay";

/**
 * Public follower/view counts, scraped from profile pages.
 *
 * Only three of the five platforms are reachable this way and that is not a bug
 * to be fixed later — X's public counts are behind the paid API and LinkedIn is
 * auth-walled. Both report why they were skipped rather than silently returning
 * nothing, so the admin page can say so out loud.
 */

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const TIMEOUT_MS = 12_000;

export type ScrapeStatus = "ok" | "blocked" | "unsupported" | "error";

export type ScrapeResult = {
  platform: PlatformId;
  status: ScrapeStatus;
  followers?: number;
  views?: number;
  /** Always populated when status is not "ok". */
  reason?: string;
};

export type ScrapeReport = {
  capturedAt: string;
  results: ScrapeResult[];
  patch: MetricPatch;
};

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

/** "1.2M" / "16.6K" / "1,234" -> number. Returns null on anything unexpected. */
export function parseCount(raw: string | number | undefined | null): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (!raw) return null;

  const match = /([\d.,]+)\s*([KMB])?/i.exec(raw.trim());
  if (!match) return null;

  const digits = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(digits)) return null;

  const scale = { K: 1e3, M: 1e6, B: 1e9 }[match[2]?.toUpperCase() ?? ""] ?? 1;
  return Math.round(digits * scale);
}

async function scrapeTikTok(handle: string): Promise<ScrapeResult> {
  const html = await fetchText(`https://www.tiktok.com/@${handle}`);

  // TikTok ships state in a script tag; the counts sit on the user's stats
  // object regardless of where in the blob it lands.
  const followers = parseCount(/"followerCount":\s*(\d+)/.exec(html)?.[1]);

  if (followers === null) {
    return {
      platform: "tiktok",
      status: "blocked",
      reason: "Profile served without stats — TikTok is rate-limiting this IP.",
    };
  }
  // The page also exposes heartCount, but that is likes. Total views are not
  // public on TikTok at all, so views stays unset rather than passing likes off
  // as something it isn't.
  return { platform: "tiktok", status: "ok", followers };
}

async function scrapeYouTube(handle: string): Promise<ScrapeResult> {
  const html = await fetchText(`https://www.youtube.com/@${handle}`);

  const subs = parseCount(
    /"subscriberCountText":\{"simpleText":"([^"]+?)\s*subscribers?"/.exec(html)?.[1] ??
      /(\d[\d.,]*[KMB]?)\s*subscribers/.exec(html)?.[1],
  );
  const views = parseCount(/([\d,]+)\s*views"/.exec(html)?.[1]);

  if (subs === null) {
    return {
      platform: "youtube",
      status: "blocked",
      reason: "Channel page served without subscriber count (consent interstitial).",
    };
  }
  return { platform: "youtube", status: "ok", followers: subs, views: views ?? undefined };
}

async function scrapeInstagram(handle: string): Promise<ScrapeResult> {
  const html = await fetchText(`https://www.instagram.com/${handle}/`);

  const followers = parseCount(
    /"edge_followed_by":\{"count":(\d+)\}/.exec(html)?.[1] ??
      /([\d.,]+[KMB]?)\s+Followers/.exec(html)?.[1],
  );

  if (followers === null) {
    return {
      platform: "instagram",
      status: "blocked",
      reason: "Login wall. Instagram serves counts to signed-in sessions only.",
    };
  }
  return { platform: "instagram", status: "ok", followers };
}

const UNSUPPORTED: Partial<Record<PlatformId, string>> = {
  x: "Public counts moved behind the paid X API. Use manual paste or a screenshot.",
  linkedin: "Auth-walled. Use a screenshot of your creator analytics.",
};

async function scrapeOne(
  platform: PlatformId,
  handle: string,
): Promise<ScrapeResult> {
  const unsupported = UNSUPPORTED[platform];
  if (unsupported) {
    return { platform, status: "unsupported", reason: unsupported };
  }

  try {
    switch (platform) {
      case "tiktok":
        return await scrapeTikTok(handle);
      case "youtube":
        return await scrapeYouTube(handle);
      case "instagram":
        return await scrapeInstagram(handle);
      default:
        return { platform, status: "unsupported", reason: "No scraper for this platform." };
    }
  } catch (error) {
    // One platform failing must never take the others down with it.
    return {
      platform,
      status: "error",
      reason: error instanceof Error ? error.message : "Unknown failure",
    };
  }
}

export async function scrapeAll(
  accounts: ReadonlyArray<{ id: PlatformId; handle: string }>,
  capturedAt: string = new Date().toISOString(),
): Promise<ScrapeReport> {
  const results = await Promise.all(
    accounts.map((account) => scrapeOne(account.id, account.handle)),
  );

  const patch: MetricPatch = {};
  const stamp = (value: number): Metric => ({
    value,
    source: "scrape",
    capturedAt,
  });

  for (const result of results) {
    if (result.status !== "ok") continue;
    if (typeof result.followers === "number") {
      patch[paths.account(result.platform, "followers")] = stamp(result.followers);
    }
    if (typeof result.views === "number") {
      patch[paths.account(result.platform, "views")] = stamp(result.views);
    }
  }

  return { capturedAt, results, patch };
}
