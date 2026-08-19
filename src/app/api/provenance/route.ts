import { serializeProvenance } from "@/lib/overlay";
import { loadKit } from "@/lib/store";

/**
 * Every displayed figure with the source that won and how old it is.
 * Drives the admin table and the demo-mode check.
 */
export async function GET() {
  const { provenance } = await loadKit();
  return Response.json(serializeProvenance(provenance));
}
