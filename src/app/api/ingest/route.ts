import type { Metric } from "@/data/kit";
import { paths, type MetricPatch } from "@/lib/overlay";
import { loadKit, writeIngest, writeUpload } from "@/lib/store";
import { readScreenshot, type Reading } from "@/lib/vision";

/**
 * Screenshot ingest. Multipart upload of an analytics screen.
 *
 * The raw file is always saved first. Parsing is best-effort: without an API
 * key, or if the model can't read the image, the upload still lands on disk and
 * the response says why no numbers came out of it.
 */

const ACCEPTED = {
  "image/png": true,
  "image/jpeg": true,
  "image/webp": true,
  "image/gif": true,
} as const;

type AcceptedType = keyof typeof ACCEPTED;

const MAX_BYTES = 12 * 1024 * 1024;

const EXTENSIONS: Record<AcceptedType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json(
      { error: "Expected a multipart form with a `file` field." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Missing `file`." }, { status: 400 });
  }

  if (!(file.type in ACCEPTED)) {
    return Response.json(
      { error: `Unsupported type ${file.type || "unknown"}.`, accepted: Object.keys(ACCEPTED) },
      { status: 415 },
    );
  }
  if (file.size > MAX_BYTES) {
    return Response.json(
      { error: `File is ${(file.size / 1e6).toFixed(1)}MB; the limit is 12MB.` },
      { status: 413 },
    );
  }

  const mediaType = file.type as AcceptedType;
  const bytes = Buffer.from(await file.arrayBuffer());
  const id = `${new Date().toISOString().replace(/[:.]/g, "-")}-${Math.floor(
    Math.random() * 1e6,
  )
    .toString()
    .padStart(6, "0")}`;

  const uploadPath = await writeUpload(`${id}.${EXTENSIONS[mediaType]}`, bytes);

  const result = await readScreenshot(bytes, mediaType);
  if (!result.ok) {
    return Response.json(
      { saved: uploadPath, parsed: false, reason: result.reason },
      { status: 200 },
    );
  }

  const patch = toPatch(result.reading);
  if (Object.keys(patch).length === 0) {
    return Response.json({
      saved: uploadPath,
      parsed: true,
      written: 0,
      reading: result.reading,
      reason: "Nothing readable in the screenshot — no metric was written.",
    });
  }

  const patchPath = await writeIngest(id, patch);
  const { provenance } = await loadKit();

  return Response.json({
    saved: uploadPath,
    patch: patchPath,
    parsed: true,
    written: Object.keys(patch).length,
    reading: result.reading,
    missing: provenance.filter((row) => row.trust === "missing").length,
  });
}

function toPatch(reading: Reading): MetricPatch {
  // The screenshot's own period end is when the number was true; the upload
  // time is only when it reached us. Fall back only if the model saw no date.
  const capturedAt = reading.periodEnd
    ? new Date(`${reading.periodEnd}T00:00:00.000Z`).toISOString()
    : new Date().toISOString();

  const note = [
    `Read from screenshot (${reading.confidence} confidence)`,
    reading.notes.trim(),
  ]
    .filter(Boolean)
    .join(". ");

  const patch: MetricPatch = {};
  const put = (path: string, value: number | null) => {
    if (value === null || !Number.isFinite(value)) return;
    const metric: Metric = { value, source: "ingest", capturedAt, note };
    patch[path] = metric;
  };

  put(paths.account(reading.platform, "followers"), reading.followers);
  put(paths.account(reading.platform, "views"), reading.views);
  put(paths.account(reading.platform, "engagementRate"), reading.engagementRate);

  return patch;
}
