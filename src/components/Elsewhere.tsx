import type { Elsewhere as Link } from "@/data/kit";

/**
 * Outbound links to Matthew's other sites, in the same giant-list treatment as
 * Work — a brand that wants the fuller picture goes from here, not from a
 * buried footer line.
 */
export function Elsewhere({ links }: { links: Link[] }) {
  if (links.length === 0) return null;

  return (
    <section className="gutter" style={{ paddingBlock: "var(--rhythm-top)" }}>
      <div className="row">
        <div className="col-3 meta" style={{ paddingTop: "1.2vw" }}>
          Elsewhere
        </div>

        <div className="col-9">
          {links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="link-out"
              style={{ display: "block", marginBottom: "2.4vw" }}
            >
              <span
                className="display"
                style={{
                  display: "inline-flex",
                  alignItems: "baseline",
                  gap: "0.3em",
                  borderBottom: "0.06em solid transparent",
                  transition: "border-color 0.25s",
                }}
              >
                {link.label}
                <Arrow />
              </span>
              <span
                className="meta"
                style={{ display: "block", color: "var(--color-hover)", marginTop: "0.6rem" }}
              >
                {link.blurb}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Stands in for the reference's Lottie arrow — same gesture, no dependency. */
function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      style={{ width: "0.42em", height: "0.42em", overflow: "visible" }}
    >
      <path
        d="M4 20 L20 4 M9 4 H20 V15"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="square"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
