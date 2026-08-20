import { Accounts } from "@/components/Accounts";
import { Audience } from "@/components/Audience";
import { Elsewhere } from "@/components/Elsewhere";
import { Footer } from "@/components/Footer";
import { Grain } from "@/components/Grain";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { Services } from "@/components/Services";
import { WorkList } from "@/components/WorkList";
import { placeholderCount } from "@/lib/overlay";
import { loadKit } from "@/lib/store";

// Overlays are read from disk per request, so a scrape or paste shows up on
// the next reload without a rebuild.
export const dynamic = "force-dynamic";

export default async function Page() {
  const { kit, provenance } = await loadKit();
  const unmeasured = placeholderCount(provenance);

  return (
    <>
      <Grain />

      <main style={{ paddingTop: "var(--rhythm-top)", overflowX: "clip" }}>
        {unmeasured > 0 && (
          <div className="gutter">
            <UnmeasuredBanner count={unmeasured} total={provenance.length} />
          </div>
        )}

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

        <Reveal from="left">
          <Elsewhere links={kit.elsewhere} />
        </Reveal>

        <Footer identity={kit.identity} accounts={kit.accounts} />
      </main>
    </>
  );
}

/**
 * Shown while any figure is still unmeasured. Deliberately impossible to miss —
 * this page should not be sent to a brand in this state.
 */
function UnmeasuredBanner({ count, total }: { count: number; total: number }) {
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
      {count} of {total} figures on this page are placeholders. Load real numbers at
      /admin before sharing this link.
    </div>
  );
}
