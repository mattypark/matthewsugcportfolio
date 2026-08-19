"use client";

import { useCallback, useState } from "react";

import type { ProvenanceReport } from "@/lib/overlay";

/**
 * Local-only control surface for the three ingest paths, plus the provenance
 * table that says where every displayed number came from.
 *
 * The first report comes from the server so there is no fetch-on-mount; after
 * that each action re-reads /api/provenance. Not linked from the site and
 * marked noindex — this is Matthew's page, not a brand's.
 */
export function AdminPanel({ initial }: { initial: ProvenanceReport }) {
  const [report, setReport] = useState(initial);
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const { rows, counts } = report;

  const refresh = useCallback(async () => {
    const response = await fetch("/api/provenance", { cache: "no-store" });
    setReport(await response.json());
  }, []);

  const scrape = async () => {
    setBusy(true);
    setStatus("Scraping public profiles…");
    try {
      const response = await fetch("/api/scrape", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error ?? "Scrape failed.");
        return;
      }
      const lines = data.results.map(
        (r: { platform: string; status: string; reason?: string }) =>
          `${r.platform}: ${r.status}${r.reason ? ` — ${r.reason}` : ""}`,
      );
      setStatus(`Wrote ${data.written} metric(s).\n${lines.join("\n")}`);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const paste = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const path = String(form.get("path") ?? "");
    const raw = String(form.get("value") ?? "");
    const value = Number(raw);

    if (!path || !Number.isFinite(value)) {
      setStatus("Pick a metric and enter a number.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/paste", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ metrics: { [path]: value } }),
      });
      const data = await response.json();
      setStatus(
        response.ok
          ? `Saved. ${data.missing} figure(s) still unmeasured.`
          : `${data.error} ${JSON.stringify(data.unknown ?? data.detail ?? "")}`,
      );
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const ingest = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setStatus(`Reading ${file.name}…`);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/ingest", { method: "POST", body });
      const data = await response.json();
      setStatus(
        data.parsed
          ? `Read ${data.reading.platform} (${data.reading.confidence} confidence). Wrote ${data.written ?? 0} metric(s).`
          : `Saved, not parsed — ${data.reason ?? data.error}`,
      );
      await refresh();
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  return (
    <main className="gutter" style={{ paddingBlock: "var(--rhythm-top)", maxWidth: 1100 }}>
      <h1 className="display" style={{ margin: 0 }}>
        Kit admin
      </h1>

      <p className="meta" style={{ marginTop: "1.5rem" }}>
        {counts.verified} verified · {counts.reported} self-reported ·{" "}
        <span style={{ color: counts.missing ? "var(--color-flag)" : undefined }}>
          {counts.missing} placeholder
        </span>{" "}
        of {counts.total}
      </p>

      <section style={{ marginTop: "2.5rem", display: "grid", gap: "2rem" }}>
        <div>
          <h2 className="micro" style={{ margin: "0 0 0.8rem" }}>
            1 · Live scrape
          </h2>
          <button
            type="button"
            onClick={scrape}
            disabled={busy}
            className="meta"
            style={{ border: "2px solid var(--color-ink)", padding: "0.6rem 1rem" }}
          >
            Pull public counts
          </button>
        </div>

        <form onSubmit={paste}>
          <h2 className="micro" style={{ margin: "0 0 0.8rem" }}>
            2 · Manual entry
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
            <select
              name="path"
              className="meta"
              defaultValue=""
              style={{ border: "1px solid var(--color-silver)", padding: "0.6rem", minWidth: 260 }}
            >
              <option value="" disabled>
                Pick a metric…
              </option>
              {rows.map((row) => (
                <option key={row.path} value={row.path}>
                  {row.label}
                </option>
              ))}
            </select>
            <input
              name="value"
              type="number"
              step="any"
              min="0"
              placeholder="Value"
              className="meta numeral"
              style={{ border: "1px solid var(--color-silver)", padding: "0.6rem", width: 160 }}
            />
            <button
              type="submit"
              disabled={busy}
              className="meta"
              style={{ border: "2px solid var(--color-ink)", padding: "0.6rem 1rem" }}
            >
              Save
            </button>
          </div>
        </form>

        <div>
          <h2 className="micro" style={{ margin: "0 0 0.8rem" }}>
            3 · Screenshot ingest
          </h2>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={ingest}
            disabled={busy}
            className="meta"
          />
        </div>
      </section>

      {status && (
        <pre
          className="meta"
          style={{
            marginTop: "2rem",
            padding: "1rem",
            background: "var(--color-fog)",
            whiteSpace: "pre-wrap",
            overflowX: "auto",
          }}
        >
          {status}
        </pre>
      )}

      <section style={{ marginTop: "3rem", overflowX: "auto" }}>
        <table className="meta" style={{ borderCollapse: "collapse", width: "100%", minWidth: 620 }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--color-ink)" }}>
              <th style={{ padding: "0.6rem 0.8rem 0.6rem 0" }}>Metric</th>
              <th style={{ padding: "0.6rem 0.8rem" }}>Value</th>
              <th style={{ padding: "0.6rem 0.8rem" }}>Source</th>
              <th style={{ padding: "0.6rem 0.8rem" }}>Captured</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.path} style={{ borderBottom: "1px solid var(--color-fog)" }}>
                <td style={{ padding: "0.55rem 0.8rem 0.55rem 0" }}>{row.label}</td>
                <td className="numeral" style={{ padding: "0.55rem 0.8rem" }}>
                  {row.trust === "missing" ? "—" : row.value?.toLocaleString("en-US")}
                </td>
                <td
                  style={{
                    padding: "0.55rem 0.8rem",
                    color: row.trust === "missing" ? "var(--color-flag)" : undefined,
                  }}
                >
                  {row.source}
                </td>
                <td style={{ padding: "0.55rem 0.8rem", color: "var(--color-hover)" }}>
                  {row.trust === "missing" ? "never" : row.age}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
