import type { Account, Kit } from "@/data/kit";

/** Full-bleed dark slab: who he is, where to find him, how to start. */
export function Footer({
  identity,
  accounts,
}: {
  identity: Kit["identity"];
  accounts: Account[];
}) {
  return (
    <footer
      className="gutter"
      style={{
        background: "var(--color-slab)",
        color: "var(--color-paper)",
        paddingBlock: "var(--rhythm-top)",
      }}
    >
      <div className="row">
        <div className="col-3 meta" style={{ color: "var(--color-ash)" }}>
          About
        </div>
        <div className="col-9">
          <p style={{ maxWidth: "26ch", margin: 0 }}>{identity.bio}</p>
        </div>
      </div>

      <div className="row" style={{ marginTop: "var(--rhythm-top)" }}>
        <div className="col-3 meta" style={{ color: "var(--color-ash)" }}>
          Contact
        </div>
        <div className="col-9">
          <a
            href={`mailto:${identity.email}`}
            className="display"
            style={{ color: "var(--color-paper)", display: "block", wordBreak: "break-word" }}
          >
            {identity.email}
          </a>

          <nav
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1.6rem",
              marginTop: "2.4vw",
            }}
          >
            {accounts.map((account) => (
              <a
                key={account.id}
                href={account.url}
                target="_blank"
                rel="noreferrer"
                className="meta"
                style={{ color: "var(--color-silver)" }}
              >
                {account.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div
        className="row micro"
        style={{ marginTop: "var(--rhythm-top)", color: "var(--color-ash)" }}
      >
        <div className="col-3">{identity.location}</div>
        <div className="col-3">{identity.availability}</div>
        <div className="col-3">© {new Date().getFullYear()}</div>
        <div className="col-3">{identity.name}</div>
      </div>
    </footer>
  );
}
