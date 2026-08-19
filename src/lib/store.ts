import { promises as fs } from "node:fs";
import path from "node:path";

import { kit as base } from "@/data/kit";
import { resolveKit, type MetricPatch, type ProvenanceRow } from "./overlay";
import type { Kit } from "@/data/kit";

/**
 * Overlay storage. No database — this is a single-user document, and the
 * numbers in it are small enough that JSON on disk is the honest answer.
 *
 * With none of these files present the site renders committed defaults, every
 * figure flagged as placeholder. A fresh clone works with zero config.
 */
// Every path below is written as an explicit `process.cwd(), "data", …` join so
// the bundler's static analysis can see the access is scoped to data/. Hoisting
// the prefix into a variable makes it opaque, and Turbopack then traces the
// whole project into the server output.
export const files = {
  live: path.join(process.cwd(), "data", "live.json"),
  overrides: path.join(process.cwd(), "data", "overrides.json"),
};

async function readPatch(file: string): Promise<MetricPatch> {
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as MetricPatch;
  } catch (error) {
    // Missing file is the expected state on a fresh clone, not an error.
    if (isNotFound(error)) return {};
    console.error(`[store] unreadable overlay ${file}:`, error);
    return {};
  }
}

async function readIngestPatches(): Promise<MetricPatch[]> {
  let entries: string[];
  try {
    entries = await fs.readdir(path.join(process.cwd(), "data", "ingest"));
  } catch (error) {
    if (isNotFound(error)) return [];
    console.error("[store] unreadable ingest directory:", error);
    return [];
  }

  const jsonFiles = entries.filter((name) => name.endsWith(".json")).sort();
  return Promise.all(
    jsonFiles.map((name) =>
      readPatch(path.join(process.cwd(), "data", "ingest", name)),
    ),
  );
}

/**
 * Read every overlay and resolve it against the committed defaults.
 *
 * Order matters only as a tiebreak — `resolveMetric` decides by source rank and
 * capture date, not by array position.
 */
export async function loadKit(
  now: number = Date.now(),
): Promise<{ kit: Kit; provenance: ProvenanceRow[] }> {
  const [overrides, live, ingest] = await Promise.all([
    readPatch(files.overrides),
    readPatch(files.live),
    readIngestPatches(),
  ]);

  return resolveKit(base, [overrides, live, ...ingest], now);
}

/** Merge a patch into an overlay file, creating the directory if needed. */
export async function mergePatch(
  file: string,
  patch: MetricPatch,
): Promise<MetricPatch> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const existing = await readPatch(file);
  const merged = { ...existing, ...patch };
  await fs.writeFile(file, `${JSON.stringify(merged, null, 2)}\n`, "utf8");
  return merged;
}

/** Write a standalone ingest result. Each screenshot gets its own file. */
export async function writeIngest(
  id: string,
  patch: MetricPatch,
): Promise<string> {
  await fs.mkdir(path.join(process.cwd(), "data", "ingest"), { recursive: true });
  const file = path.join(process.cwd(), "data", "ingest", `${id}.json`);
  await fs.writeFile(file, `${JSON.stringify(patch, null, 2)}\n`, "utf8");
  return file;
}

export async function writeUpload(
  filename: string,
  bytes: Buffer,
): Promise<string> {
  await fs.mkdir(path.join(process.cwd(), "data", "uploads"), { recursive: true });
  const file = path.join(process.cwd(), "data", "uploads", filename);
  await fs.writeFile(file, bytes);
  return file;
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}
