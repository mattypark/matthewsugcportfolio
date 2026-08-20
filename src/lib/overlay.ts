import type { Kit, Metric } from "@/data/kit";
import { formatAge, resolveMetric, trustOf } from "./resolve";
import type { Trust } from "./resolve";

/**
 * Overlays address individual metrics by path so the three ingest routes can
 * write partial updates without ever rewriting the whole kit:
 *
 *   headline.followers
 *   accounts.tiktok.followers
 *   audience.age.18–24
 *   work.w1.views
 */
export type MetricPatch = Record<string, Metric>;

export type ProvenanceRow = {
  path: string;
  /** Human-facing, for the admin table. */
  label: string;
  metric: Metric | undefined;
  trust: Trust;
  age: string;
};

export const paths = {
  headline: (field: "followers" | "views") => `headline.${field}`,
  account: (id: string, field: "followers" | "views" | "engagementRate") =>
    `accounts.${id}.${field}`,
  audience: (group: "age" | "gender" | "geo", label: string) =>
    `audience.${group}.${label}`,
  work: (id: string) => `work.${id}.views`,
};

/**
 * Layer overlay patches over the committed defaults and report where every
 * displayed number came from. Pure — callers supply `now` in tests.
 */
export function resolveKit(
  base: Kit,
  overlays: ReadonlyArray<MetricPatch>,
  now: number = Date.now(),
): { kit: Kit; provenance: ProvenanceRow[] } {
  const provenance: ProvenanceRow[] = [];

  const pick = (path: string, label: string, fallback: Metric): Metric => {
    const candidates = [fallback, ...overlays.map((o) => o[path])];
    const winner = resolveMetric(candidates, now) ?? fallback;
    provenance.push({
      path,
      label,
      metric: winner,
      trust: trustOf(winner),
      age: formatAge(winner, now),
    });
    return winner;
  };

  const resolved: Kit = {
    ...base,

    headline: {
      followers: pick(
        paths.headline("followers"),
        "Total followers",
        base.headline.followers,
      ),
      views: pick(paths.headline("views"), "Total views", base.headline.views),
    },

    accounts: base.accounts.map((account) => ({
      ...account,
      followers: pick(
        paths.account(account.id, "followers"),
        `${account.label} · followers`,
        account.followers,
      ),
      views: pick(
        paths.account(account.id, "views"),
        `${account.label} · views`,
        account.views,
      ),
      engagementRate: pick(
        paths.account(account.id, "engagementRate"),
        `${account.label} · engagement`,
        account.engagementRate,
      ),
    })),

    audience: {
      age: base.audience.age.map((segment) => ({
        ...segment,
        share: pick(
          paths.audience("age", segment.label),
          `Age · ${segment.label}`,
          segment.share,
        ),
      })),
      gender: base.audience.gender.map((segment) => ({
        ...segment,
        share: pick(
          paths.audience("gender", segment.label),
          `Gender · ${segment.label}`,
          segment.share,
        ),
      })),
      geo: base.audience.geo.map((segment) => ({
        ...segment,
        share: pick(
          paths.audience("geo", segment.label),
          `Geo · ${segment.label}`,
          segment.share,
        ),
      })),
    },

    work: base.work.map((item) => ({
      ...item,
      views: pick(paths.work(item.id), `Work · ${item.title}`, item.views),
    })),
  };

  return { kit: resolved, provenance };
}

/**
 * How many figures are still unmeasured.
 *
 * The banner keys off *any* placeholder, not all of them. A kit where two
 * headline numbers are real and thirty-three are empty is exactly the state
 * that must not reach a brand — an all-or-nothing check would wave it through.
 */
export function placeholderCount(
  provenance: ReadonlyArray<ProvenanceRow>,
): number {
  return provenance.filter((row) => row.trust === "missing").length;
}

/** Flattened, JSON-safe provenance — shared by /api/provenance and /admin. */
export type ProvenanceReport = {
  rows: Array<{
    path: string;
    label: string;
    value: number | null;
    source: Metric["source"];
    capturedAt: string | null;
    trust: Trust;
    age: string;
    note: string | null;
  }>;
  counts: { total: number; verified: number; reported: number; missing: number };
};

export function serializeProvenance(
  provenance: ReadonlyArray<ProvenanceRow>,
): ProvenanceReport {
  return {
    rows: provenance.map((row) => ({
      path: row.path,
      label: row.label,
      value: row.metric?.value ?? null,
      source: row.metric?.source ?? "placeholder",
      capturedAt: row.metric?.capturedAt ?? null,
      trust: row.trust,
      age: row.age,
      note: row.metric?.note ?? null,
    })),
    counts: {
      total: provenance.length,
      verified: provenance.filter((row) => row.trust === "verified").length,
      reported: provenance.filter((row) => row.trust === "reported").length,
      missing: provenance.filter((row) => row.trust === "missing").length,
    },
  };
}
