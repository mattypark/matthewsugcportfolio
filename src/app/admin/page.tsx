import type { Metadata } from "next";

import { AdminPanel } from "@/components/AdminPanel";
import { serializeProvenance } from "@/lib/overlay";
import { loadKit } from "@/lib/store";

export const metadata: Metadata = {
  title: "Kit admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { provenance } = await loadKit();
  return <AdminPanel initial={serializeProvenance(provenance)} />;
}
