import { Accounts } from "@/components/Accounts";
import { Audience } from "@/components/Audience";
import { Footer } from "@/components/Footer";
import { Grain } from "@/components/Grain";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { Services } from "@/components/Services";
import { WorkList } from "@/components/WorkList";
import { isDemoMode } from "@/lib/overlay";
import { loadKit } from "@/lib/store";

// Overlays are read from disk per request, so a scrape or paste shows up on
// the next reload without a rebuild.
export const dynamic = "force-dynamic";

export default async function Page() {
  const { kit, provenance } = await loadKit();
  const demo = isDemoMode(provenance);

  return (
    <>
      <Grain />

      <main
        className="gutter"
        style={{ paddingTop: "var(--rhythm-top)", paddingBottom: 0, overflow: "hidden" }}
      >
        {demo && <DemoBanner />}

        <Header identity={kit.identity} />

        <Reveal from="left">
          <WorkList work={kit.work} />
        </Reveal>

        <Reveal from="right">
          <Accounts accounts={kit.accounts} />
        </Reveal>

        <Reveal from="left">
          <Audience niches={kit.niches} audience={kit.audience} />
        </Reveal>

        <Reveal from="right">
          <Services services={kit.services} addOns={kit.addOns} email={kit.identity.email} />
        </Reveal>

        <Footer identity={kit.identity} accounts={kit.accounts} />
      </main>
    </>
  );
}

/**
 * Only shown when nothing real has landed yet. It is deliberately impossible to
 * miss — this page should never be sent to a brand in this state.
 */
function DemoBanner() {
  return (
    <div
      className="micro"
      style={{
        border: "2px solid var(--color-flag)",
        color: "var(--color-flag)",
        padding: "0.9rem 1.1rem",
        marginBottom: "var(--rhythm-bar)",
      }}
    >
      Demo mode — every figure on this page is a placeholder. Load real numbers at
      /admin before sharing this link.
    </div>
  );
}
