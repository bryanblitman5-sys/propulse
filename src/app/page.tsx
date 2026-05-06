import { SiteNav } from "@/components/SiteNav";
import { CommandCenterHero } from "@/components/CommandCenterHero";
import { CrmUnderMapSection } from "@/components/CrmUnderMapSection";
import { DealPulseStatesSection } from "@/components/DealPulseStatesSection";
import { OperationalWorkflowSection } from "@/components/OperationalWorkflowSection";
import { FinalCta } from "@/components/FinalCta";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <CommandCenterHero />
        <CrmUnderMapSection />
        <DealPulseStatesSection />
        <OperationalWorkflowSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
