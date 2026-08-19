import type { Kit, Segment } from "@/data/kit";
import { isPlaceholder } from "@/lib/resolve";
import { ProvenanceBadge } from "./ProvenanceBadge";

/**
 * What he makes, and who watches it — the two things a brand checks to decide
 * whether this audience is their buyer.
 */
export function Audience({
  niches,
  audience,
}: {
  niches: string[];
  audience: Kit["audience"];
}) {
  return (
    <section className="gutter" style={{ paddingBlock: "var(--rhythm-top)" }}>
      <div className="row">
        <div className="col-3 meta">Niches</div>
        <div className="col-9">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {niches.map((niche) => (
              <li key={niche} className="display">
                {niche}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="row" style={{ marginTop: "var(--rhythm-section)" }}>
        <div className="col-3 meta">Audience</div>
        <div
          className="col-9"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "2.5rem",
          }}
        >
          <Breakdown title="Age" segments={audience.age} />
          <Breakdown title="Gender" segments={audience.gender} />
          <Breakdown title="Geography" segments={audience.geo} />
        </div>
      </div>
    </section>
  );
}

function Breakdown({ title, segments }: { title: string; segments: Segment[] }) {
  // Bars encode value as width, not transform — so they survive the flattened
  // styles that print and image export apply.
  return (
    <div style={{ minWidth: 0 }}>
      <h3 className="micro" style={{ color: "var(--color-ash)", margin: "0 0 1.2rem" }}>
        {title}
      </h3>

      {segments.map((segment) => {
        const empty = isPlaceholder(segment.share);
        return (
          <div key={segment.label} style={{ marginBottom: "1.1rem" }}>
            <div
              className="meta"
              style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}
            >
              <span>{segment.label}</span>
              <span className="numeral">{empty ? "—" : `${segment.share.value.toFixed(0)}%`}</span>
            </div>
            <div
              style={{
                height: 3,
                background: "var(--color-silver)",
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: empty ? "100%" : `${Math.min(100, segment.share.value)}%`,
                  background: empty ? "var(--color-flag)" : "var(--color-ink)",
                  opacity: empty ? 0.25 : 1,
                }}
              />
            </div>
          </div>
        );
      })}

      <ProvenanceBadge metric={segments[0]?.share} />
    </div>
  );
}
