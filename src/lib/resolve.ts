import type { Metric, Source } from "@/data/kit";

/**
 * Precedence between the three ingest paths.
 *
 * A number Matthew reads off his own native analytics is the most accurate one
 * that exists, so `manual` outranks everything. But a stale manual entry
 * misrepresents a growing account, and growth is the thing brands are buying —
 * so a high-tier number that has gone stale loses to a low-tier number that is
 * fresh. That is the whole rule.
 */
const RANK: Record<Source, number> = {
  manual: 3,
  ingest: 2,
  scrape: 1,
  placeholder: 0,
};

const DAY_MS = 86_400_000;

/** A winning metric older than this is eligible to be unseated. */
export const STALE_DAYS = 30;

/** A challenger younger than this is eligible to unseat a stale winner. */
export const FRESH_DAYS = 7;

export function ageInDays(metric: Metric, now: number = Date.now()): number {
  const captured = Date.parse(metric.capturedAt);
  if (Number.isNaN(captured)) return Number.POSITIVE_INFINITY;
  return (now - captured) / DAY_MS;
}

export function isPlaceholder(metric: Metric): boolean {
  return metric.source === "placeholder";
}

/** Newer wins; ties broken by rank so the result is stable across runs. */
function betterOf(a: Metric, b: Metric): Metric {
  if (RANK[a.source] !== RANK[b.source]) {
    return RANK[a.source] > RANK[b.source] ? a : b;
  }
  return Date.parse(a.capturedAt) >= Date.parse(b.capturedAt) ? a : b;
}

/**
 * Pick the metric that should be shown, given every source that has an opinion.
 * Deterministic: same inputs and same `now` always give the same winner.
 */
export function resolveMetric(
  candidates: ReadonlyArray<Metric | undefined | null>,
  now: number = Date.now(),
): Metric | undefined {
  const pool = candidates.filter((m): m is Metric => Boolean(m));
  if (pool.length === 0) return undefined;

  const leader = pool.reduce(betterOf);

  // A placeholder can only ever win by default, and cannot be unseated by
  // another placeholder — bail before the staleness pass.
  if (isPlaceholder(leader)) return leader;
  if (ageInDays(leader, now) <= STALE_DAYS) return leader;

  const challengers = pool.filter(
    (m) =>
      RANK[m.source] < RANK[leader.source] &&
      !isPlaceholder(m) &&
      ageInDays(m, now) <= FRESH_DAYS,
  );

  if (challengers.length === 0) return leader;
  return challengers.reduce(betterOf);
}

/** How the UI should present a resolved metric's trustworthiness. */
export type Trust = "verified" | "reported" | "missing";

export function trustOf(metric: Metric | undefined): Trust {
  if (!metric || isPlaceholder(metric)) return "missing";
  return metric.source === "scrape" ? "verified" : "reported";
}

/** "3 days ago" — the synced badge brands read to decide if numbers are current. */
export function formatAge(metric: Metric, now: number = Date.now()): string {
  const days = ageInDays(metric, now);
  if (!Number.isFinite(days)) return "unknown";
  if (days < 1) return "today";
  if (days < 2) return "yesterday";
  if (days < 30) return `${Math.floor(days)} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
}

const COMPACT = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 16600 -> "16.6K". Placeholders never render a number. */
export function formatMetric(metric: Metric | undefined): string {
  if (!metric || isPlaceholder(metric)) return "—";
  return COMPACT.format(metric.value);
}

export function formatPercent(metric: Metric | undefined): string {
  if (!metric || isPlaceholder(metric)) return "—";
  return `${metric.value.toFixed(1)}%`;
}
