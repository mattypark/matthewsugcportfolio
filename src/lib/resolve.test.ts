import { describe, expect, it } from "vitest";

import type { Metric, Source } from "@/data/kit";
import {
  FRESH_DAYS,
  STALE_DAYS,
  formatAge,
  formatMetric,
  formatPercent,
  resolveMetric,
  trustOf,
} from "./resolve";

const NOW = Date.parse("2026-08-19T12:00:00.000Z");
const DAY = 86_400_000;

function metric(source: Source, daysAgo: number, value = 1): Metric {
  return {
    value,
    source,
    capturedAt: new Date(NOW - daysAgo * DAY).toISOString(),
  };
}

const placeholder: Metric = {
  value: 0,
  source: "placeholder",
  capturedAt: "1970-01-01T00:00:00.000Z",
};

describe("resolveMetric", () => {
  it("returns undefined when nothing has an opinion", () => {
    expect(resolveMetric([], NOW)).toBeUndefined();
    expect(resolveMetric([undefined, null], NOW)).toBeUndefined();
  });

  it("falls back to the placeholder when it is the only candidate", () => {
    expect(resolveMetric([placeholder], NOW)).toBe(placeholder);
  });

  it("prefers any real source over a placeholder", () => {
    const scrape = metric("scrape", 200);
    expect(resolveMetric([placeholder, scrape], NOW)).toBe(scrape);
  });

  it("ranks manual over ingest over scrape when all are fresh", () => {
    const manual = metric("manual", 1, 3);
    const ingest = metric("ingest", 0, 2);
    const scrape = metric("scrape", 0, 1);
    expect(resolveMetric([scrape, ingest, manual], NOW)).toBe(manual);
    expect(resolveMetric([scrape, ingest], NOW)).toBe(ingest);
  });

  it("breaks same-source ties by taking the newer capture", () => {
    const older = metric("scrape", 5, 1);
    const newer = metric("scrape", 1, 2);
    expect(resolveMetric([older, newer], NOW)).toBe(newer);
    expect(resolveMetric([newer, older], NOW)).toBe(newer);
  });

  it("lets a fresh low-tier metric unseat a stale high-tier one", () => {
    const staleManual = metric("manual", STALE_DAYS + 1, 100);
    const freshScrape = metric("scrape", 1, 200);
    expect(resolveMetric([staleManual, freshScrape], NOW)).toBe(freshScrape);
  });

  it("keeps the high-tier metric when the challenger is also stale", () => {
    const staleManual = metric("manual", STALE_DAYS + 1, 100);
    const staleScrape = metric("scrape", FRESH_DAYS + 1, 200);
    expect(resolveMetric([staleManual, staleScrape], NOW)).toBe(staleManual);
  });

  it("keeps the high-tier metric while it is still inside the stale window", () => {
    const manual = metric("manual", STALE_DAYS - 1, 100);
    const freshScrape = metric("scrape", 0, 200);
    expect(resolveMetric([manual, freshScrape], NOW)).toBe(manual);
  });

  it("never lets a placeholder unseat a stale real metric", () => {
    const staleManual = metric("manual", 400, 100);
    expect(resolveMetric([staleManual, placeholder], NOW)).toBe(staleManual);
  });

  it("picks the highest-ranked challenger when several are fresh", () => {
    const staleManual = metric("manual", 90, 1);
    const freshScrape = metric("scrape", 0, 2);
    const freshIngest = metric("ingest", 3, 3);
    expect(resolveMetric([staleManual, freshScrape, freshIngest], NOW)).toBe(
      freshIngest,
    );
  });

  it("is order-independent", () => {
    const pool = [
      metric("scrape", 0, 1),
      metric("manual", 90, 2),
      metric("ingest", 2, 3),
      placeholder,
    ];
    const first = resolveMetric(pool, NOW);
    const reversed = resolveMetric([...pool].reverse(), NOW);
    expect(first).toBe(reversed);
  });

  it("treats an unparseable date as infinitely stale", () => {
    const broken: Metric = { value: 5, source: "manual", capturedAt: "not-a-date" };
    const freshScrape = metric("scrape", 0, 9);
    expect(resolveMetric([broken, freshScrape], NOW)).toBe(freshScrape);
  });
});

describe("trustOf", () => {
  it("marks scrapes verified, self-entry reported, placeholders missing", () => {
    expect(trustOf(metric("scrape", 0))).toBe("verified");
    expect(trustOf(metric("manual", 0))).toBe("reported");
    expect(trustOf(metric("ingest", 0))).toBe("reported");
    expect(trustOf(placeholder)).toBe("missing");
    expect(trustOf(undefined)).toBe("missing");
  });
});

describe("formatting", () => {
  it("never renders a number for a placeholder", () => {
    expect(formatMetric(placeholder)).toBe("—");
    expect(formatMetric(undefined)).toBe("—");
    expect(formatPercent(placeholder)).toBe("—");
  });

  it("renders real values compactly", () => {
    expect(formatMetric(metric("scrape", 0, 16_600))).toBe("16.6K");
    expect(formatMetric(metric("manual", 0, 30_000_000))).toBe("30M");
    expect(formatPercent(metric("manual", 0, 8.4))).toBe("8.4%");
  });

  it("describes age in the words the badge uses", () => {
    expect(formatAge(metric("scrape", 0), NOW)).toBe("today");
    expect(formatAge(metric("scrape", 1.5), NOW)).toBe("yesterday");
    expect(formatAge(metric("scrape", 3), NOW)).toBe("3 days ago");
    expect(formatAge(metric("scrape", 60), NOW)).toBe("2 months ago");
    expect(formatAge(placeholder, NOW)).toBe("56 years ago");
  });
});
