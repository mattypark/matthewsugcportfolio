import { z } from "zod";

import { kit } from "@/data/kit";
import type { Metric } from "@/data/kit";
import { resolveKit, type MetricPatch } from "@/lib/overlay";
import { files, loadKit, mergePatch } from "@/lib/store";

/**
 * Manual entry: numbers Matthew reads off his own native analytics.
 *
 * Highest-trust source, so it is also the one worth validating hardest — a
 * typo'd path would silently write a metric nothing ever reads.
 */

// The set of addressable metrics, derived from the committed defaults so the
// allowlist can never drift from the data model.
const KNOWN_PATHS = new Set(
  resolveKit(kit, [], 0).provenance.map((row) => row.path),
);

const Body = z.object({
  capturedAt: z.iso.datetime().optional(),
  metrics: z.record(z.string(), z.number().finite().nonnegative()),
  note: z.string().max(280).optional(),
});

export async function POST(request: Request) {
  let parsed: z.infer<typeof Body>;

  try {
    parsed = Body.parse(await request.json());
  } catch (error) {
    return Response.json(
      {
        error: "Invalid body.",
        detail: error instanceof z.ZodError ? error.issues : String(error),
      },
      { status: 400 },
    );
  }

  const unknown = Object.keys(parsed.metrics).filter(
    (path) => !KNOWN_PATHS.has(path),
  );
  if (unknown.length > 0) {
    return Response.json(
      { error: "Unknown metric paths.", unknown, known: [...KNOWN_PATHS] },
      { status: 400 },
    );
  }

  const capturedAt = parsed.capturedAt ?? new Date().toISOString();
  const patch: MetricPatch = {};

  for (const [path, value] of Object.entries(parsed.metrics)) {
    const metric: Metric = { value, source: "manual", capturedAt };
    if (parsed.note) metric.note = parsed.note;
    patch[path] = metric;
  }

  await mergePatch(files.overrides, patch);
  const { provenance } = await loadKit();

  return Response.json({
    written: Object.keys(patch).length,
    capturedAt,
    missing: provenance.filter((row) => row.trust === "missing").length,
  });
}
