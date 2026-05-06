import { FadeIn } from "./FadeIn";

const states = [
  {
    key: "healthy",
    label: "Healthy",
    caption: "Recent activity logged. Keep the cadence.",
    chip: "Green",
    pillClass: "text-emerald-300/90",
    barClass: "bg-emerald-400",
    nodeClass: "bg-emerald-400 animate-strip-green",
  },
  {
    key: "risk",
    label: "At Risk",
    caption: "No recent touch. Reprioritize before interest drifts.",
    chip: "Amber",
    pillClass: "text-amber-300/95",
    barClass: "bg-amber-400",
    nodeClass: "bg-amber-400 animate-strip-amber",
  },
  {
    key: "cold",
    label: "Going Cold",
    caption: "Missed follow-up. Deal energy is dissipating.",
    chip: "Red",
    pillClass: "text-red-300/95",
    barClass: "bg-red-500",
    nodeClass: "bg-red-500 animate-strip-red",
  },
] as const;

export function DealPulseStatesSection() {
  return (
    <section className="border-y border-black/40 bg-[#06090f] py-14 text-white sm:py-[4.75rem]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                Momentum taxonomy
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                Deal pulse states
              </h2>
            </div>
            <p className="max-w-md text-[13px] leading-relaxed text-slate-400">
              Pins inherit urgency from timing, SLA pressure, and last touch—not vanity scoring.
            </p>
          </div>
        </FadeIn>

        <FadeIn delayMs={110} className="mt-9">
          <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#080c14] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="grid divide-y divide-white/[0.06] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {states.map((s, i) => (
                <div
                  key={s.key}
                  className="flex flex-col gap-5 px-6 py-7 sm:min-h-[200px] sm:py-8"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.2em] ${s.pillClass}`}
                    >
                      {s.chip}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${s.nodeClass} ring-2 ring-white/15`}
                        aria-hidden
                      />
                      <span className={`h-px w-10 ${s.barClass} opacity-60`} aria-hidden />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{s.label}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                      {s.caption}
                    </p>
                  </div>
                  <p className="mt-auto text-[10px] font-medium uppercase tracking-wider text-slate-600">
                    Live recalc · {String(i + 1).padStart(2, "0")} / 03
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
