import { kit } from "@/data/kit";
import { scrapeAll } from "@/lib/scrape";
import { files, loadKit, mergePatch } from "@/lib/store";

/**
 * Pull public counts and write them to data/live.json.
 *
 * Partial success is the normal outcome — two of five platforms are not
 * scrapeable at all — so the response reports every platform's status rather
 * than collapsing to ok/failed.
 */
export async function GET() {
  const accounts = kit.accounts.map(({ id, handle }) => ({ id, handle }));

  try {
    const report = await scrapeAll(accounts);
    const written = Object.keys(report.patch).length;

    if (written > 0) {
      await mergePatch(files.live, report.patch);
    }

    const { provenance } = await loadKit();

    return Response.json({
      capturedAt: report.capturedAt,
      written,
      results: report.results,
      verified: provenance.filter((row) => row.trust === "verified").length,
    });
  } catch (error) {
    console.error("[scrape] failed:", error);
    return Response.json(
      { error: "Scrape failed. Nothing was written." },
      { status: 502 },
    );
  }
}
