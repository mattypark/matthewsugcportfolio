import type { Account } from "@/data/kit";
import { formatMetric, formatPercent } from "@/lib/resolve";
import { ProvenanceBadge } from "./ProvenanceBadge";

/**
 * Full-bleed dark slab — the reference's second list block, inverted.
 * One row per platform: who they are there, and what the numbers say.
 */
export function Accounts({ accounts }: { accounts: Account[] }) {
  return (
    <section
      className="gutter"
      style={{
        background: "var(--color-slab)",
        color: "var(--color-paper)",
        paddingBlock: "var(--rhythm-top)",
      }}
    >
      <div className="row">
        <div className="col-3 meta" style={{ color: "var(--color-ash)" }}>
          Accounts
        </div>

        <div className="col-9">
          {accounts.map((account) => (
            <article
              key={account.id}
              style={{
                borderTop: "1px solid var(--color-hairline)",
                paddingBlock: "2.4vw",
              }}
            >
              <a
                href={account.url}
                target="_blank"
                rel="noreferrer"
                className="display"
                style={{ color: "var(--color-paper)", display: "block" }}
              >
                {account.label}
              </a>

              <p
                className="meta"
                style={{ color: "var(--color-silver)", maxWidth: "44ch", marginBlock: "1rem 1.6rem" }}
              >
                @{account.handle} — {account.angle}
              </p>

              <dl
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "1.5rem",
                  margin: 0,
                }}
              >
                <Stat label="Followers" value={formatMetric(account.followers)} metric={account.followers} />
                <Stat label="Views" value={formatMetric(account.views)} metric={account.views} />
                <Stat
                  label="Engagement"
                  value={formatPercent(account.engagementRate)}
                  metric={account.engagementRate}
                />
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  metric,
}: {
  label: string;
  value: string;
  metric: Account["followers"];
}) {
  return (
    <div>
      <dt className="micro" style={{ color: "var(--color-ash)" }}>
        {label}
      </dt>
      <dd
        className="numeral"
        style={{ fontSize: "1.8rem", margin: "0.4rem 0 0.5rem", minWidth: 0 }}
      >
        {value}
      </dd>
      <ProvenanceBadge metric={metric} tone="dark" />
    </div>
  );
}
