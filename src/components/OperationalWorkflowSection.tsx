import { FadeIn } from "./FadeIn";

const steps = [
  {
    code: "01",
    title: "Import CSV",
    body: "Bulk contacts, properties, and task rows with field mapping.",
  },
  {
    code: "02",
    title: "Create signals",
    body: "Timelines, importance, and deal motion become live map nodes.",
  },
  {
    code: "03",
    title: "Act before deals go cold",
    body: "Route the next touch from the pin—no hunting in tabs.",
  },
] as const;

export function OperationalWorkflowSection() {
  return (
    <section
      id="workflow"
      className="border-b border-border bg-surface/60 py-12 sm:py-16"
      aria-labelledby="workflow-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
            Execution path
          </p>
          <h2
            id="workflow-heading"
            className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            How it works
          </h2>
        </FadeIn>

        <FadeIn delayMs={90} className="mt-8">
          <div className="overflow-hidden rounded-lg border border-border bg-card ring-1 ring-black/[0.03]">
            <div className="grid divide-border md:grid-cols-3 md:divide-x md:divide-y-0 divide-y">
              {steps.map((step) => (
                <div key={step.code} className="flex flex-col gap-2 px-5 py-6 sm:px-7 sm:py-8">
                  <span className="font-mono text-[11px] font-semibold text-muted">
                    {step.code}
                  </span>
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground sm:text-[16px]">
                    {step.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-muted">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
