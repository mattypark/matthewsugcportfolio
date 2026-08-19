import type { AddOn, Service } from "@/data/kit";

/**
 * What a brand can buy, and what it includes. Every tier ends at
 * "Contact for rates" — pricing is quoted per deal, never published.
 */
export function Services({
  services,
  addOns,
  email,
}: {
  services: Service[];
  addOns: AddOn[];
  email: string;
}) {
  return (
    <section className="gutter" style={{ paddingBlock: "var(--rhythm-top)" }}>
      <div className="row">
        <div className="col-3 meta">Formats</div>

        <div className="col-9">
          {services.map((service) => (
            <article
              key={service.name}
              style={{
                borderTop: "1px solid var(--color-silver)",
                paddingBlock: "2.4vw",
              }}
            >
              <h3 className="display" style={{ margin: 0 }}>
                {service.name}
              </h3>

              <p style={{ maxWidth: "34ch", marginBlock: "1.4rem 2rem" }}>{service.summary}</p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "2rem",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <h4 className="micro" style={{ color: "var(--color-ash)", margin: "0 0 0.9rem" }}>
                    Includes
                  </h4>
                  <ul className="meta" style={{ margin: 0, paddingLeft: "1.1rem" }}>
                    {service.deliverables.map((item) => (
                      <li key={item} style={{ marginBottom: "0.5rem" }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ minWidth: 0 }}>
                  <h4 className="micro" style={{ color: "var(--color-ash)", margin: "0 0 0.9rem" }}>
                    Usage
                  </h4>
                  <p className="meta" style={{ margin: 0 }}>
                    {service.usage}
                  </p>
                </div>

                <div style={{ minWidth: 0 }}>
                  <h4 className="micro" style={{ color: "var(--color-ash)", margin: "0 0 0.9rem" }}>
                    Rate
                  </h4>
                  <a
                    href={`mailto:${email}?subject=${encodeURIComponent(`${service.name} — rates`)}`}
                    className="meta"
                    style={{ borderBottom: "2px solid var(--color-ink)", paddingBottom: 2 }}
                  >
                    Contact for rates
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="row" style={{ marginTop: "var(--rhythm-section)" }}>
        <div className="col-3 meta">Add-ons</div>
        <div
          className="col-9"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "2rem",
          }}
        >
          {addOns.map((addOn) => (
            <div key={addOn.name} style={{ minWidth: 0 }}>
              <h4 className="micro" style={{ margin: "0 0 0.7rem" }}>
                {addOn.name}
              </h4>
              <p className="meta" style={{ margin: 0, color: "var(--color-hover)" }}>
                {addOn.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
