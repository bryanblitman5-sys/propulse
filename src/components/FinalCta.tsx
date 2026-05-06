import { Button } from "./Button";
import { FadeIn } from "./FadeIn";

export function FinalCta() {
  return (
    <section id="get-started" className="border-t border-border bg-background py-14 sm:py-[4.25rem]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <div className="rounded-lg border border-border bg-card px-6 py-10 ring-1 ring-black/[0.03] sm:px-10 sm:py-12">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
                  Deploy
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-[1.85rem]">
                  Upload your pipeline. Keep the map honest.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
                  Kick off with a CSV ingest, then route daily attention through territory signals your team
                  already understands.
                </p>
              </div>
              <div className="flex flex-col gap-3 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                <Button variant="primary" className="w-full justify-center py-3 text-[14px] sm:w-auto">
                  Get started
                </Button>
                <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted">
                  Encrypted ingest · Broker roles · Audit trail
                </p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
