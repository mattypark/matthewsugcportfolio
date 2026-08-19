import type { Metric } from "@/data/kit";
import { formatAge, trustOf } from "@/lib/resolve";

/**
 * The trust contract, rendered.
 *
 * A brand looking at this page has to be able to tell, at a glance, which
 * numbers were measured and which are still empty. Verified and self-reported
 * both look normal; a placeholder is loud on purpose, because the failure mode
 * we care about is a plausible invented figure reaching a client.
 */
export function ProvenanceBadge({
  metric,
  tone = "light",
  now,
}: {
  metric: Metric | undefined;
  tone?: "light" | "dark";
  now?: number;
}) {
  const trust = trustOf(metric);

  if (trust === "missing") {
    return (
      <span
        className="micro"
        style={{
          color: "var(--color-flag)",
          borderBottom: "2px solid var(--color-flag)",
          paddingBottom: 2,
        }}
      >
        Placeholder — not yet measured
      </span>
    );
  }

  const muted = tone === "dark" ? "var(--color-ash)" : "var(--color-hover)";
  const label = trust === "verified" ? "Synced" : "Self-reported";

  return (
    <span className="micro" style={{ color: muted }}>
      {label} · {formatAge(metric!, now)}
    </span>
  );
}
