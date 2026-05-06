import { Button } from "./Button";
import { FadeIn } from "./FadeIn";

const pipelineRows = [
  {
    contact: "Michael Reeves",
    property: "Stonegate Center",
    type: "Office",
    last: "2d overdue",
    flag: true,
  },
  {
    contact: "Laura Chen",
    property: "Hillcrest Plaza",
    type: "Retail",
    last: "LOI drafted",
    flag: false,
  },
  {
    contact: "Devon Ellis",
    property: "Pine Square",
    type: "Mixed-use",
    last: "Call today",
    flag: false,
  },
];

export function CrmUnderMapSection() {
  return (
    <section className="border-y border-border bg-background py-16 sm:py-20 lg:py-[5.25rem]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
            Command layer · CRM substrate
          </p>
          <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            A real CRM underneath the map.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
            Contacts, properties, notes, and tasks stay organized. The map turns them into action.
          </p>
        </FadeIn>

        <FadeIn delayMs={100} className="mt-10">
          <div className="overflow-hidden rounded-lg border border-border bg-card shadow-[0_8px_32px_rgba(15,31,51,0.05)] ring-1 ring-black/[0.03]">
            <div className="flex flex-col items-start justify-between gap-3 border-b border-border px-5 py-3 sm:flex-row sm:items-center sm:py-4">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Propulse Ops
                </span>
                <span className="hidden h-3 w-px bg-border sm:block" aria-hidden />
                <span className="rounded border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted">
                  Brokers · Acquisition
                </span>
              </div>
              <div className="flex gap-2 text-[11px] font-medium text-muted">
                <span className="rounded px-2 py-0.5 ring-1 ring-border">Live ingest</span>
                <span className="rounded px-2 py-0.5 ring-1 ring-border">Momentum view</span>
              </div>
            </div>

            <div className="grid gap-px bg-border lg:grid-cols-[1.05fr_minmax(0,0.95fr)] lg:divide-x lg:divide-border">
              <div className="bg-card lg:min-h-[320px]">
                <div className="border-b border-border px-4 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Entities
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-[420px] w-full text-left text-[13px]">
                    <thead>
                      <tr className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                        <th className="px-4 py-2.5 font-semibold">Contact</th>
                        <th className="px-4 py-2.5 font-semibold">Property</th>
                        <th className="px-4 py-2.5 font-semibold hidden sm:table-cell">Type</th>
                        <th className="px-4 py-2.5 font-semibold">Last motion</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pipelineRows.map((row) => (
                        <tr key={`${row.contact}-${row.property}`} className="border-t border-border/90">
                          <td className="px-4 py-3 font-semibold text-foreground">
                            {row.contact}
                          </td>
                          <td className="px-4 py-3 text-muted">{row.property}</td>
                          <td className="hidden px-4 py-3 text-muted sm:table-cell">{row.type}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${
                                row.flag
                                  ? "border-red-300/70 bg-red-50 text-red-700"
                                  : "border-transparent bg-surface text-muted"
                              }`}
                            >
                              {row.last}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <aside className="bg-surface/[0.45] lg:min-h-[320px]">
                <div className="border-b border-border px-5 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Detail · pinned deal
                  </p>
                </div>
                <div className="space-y-5 px-5 py-6">
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">
                      Stonegate Center
                    </p>
                    <p className="mt-1 text-[12px] text-muted">
                      Acquisition · Institutional buyer
                    </p>
                  </div>
                  <dl className="grid gap-3 text-[13px]">
                    <div className="flex justify-between gap-4 border-b border-border pb-3">
                      <dt className="text-muted">Task</dt>
                      <dd className="max-w-[60%] text-right font-semibold leading-snug text-foreground">
                        Follow up on selling interest
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-border pb-3">
                      <dt className="text-muted">Importance</dt>
                      <dd className="font-semibold text-foreground">5 / 5</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-border pb-3">
                      <dt className="text-muted">Due</dt>
                      <dd className="font-semibold text-urgent">Overdue by 2 days</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Momentum</dt>
                      <dd className="font-semibold text-warning">Losing traction</dd>
                    </div>
                  </dl>
                  <Button variant="secondary" className="w-full py-2 text-xs sm:text-sm">
                    Mark complete
                  </Button>
                </div>
              </aside>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
