import Link from "next/link";
import { Button } from "./Button";
import { MapPin } from "./MapPin";
import { FadeIn } from "./FadeIn";
import { OperationalSignalsRail } from "./OperationalSignalsRail";

function HeroTerritoryMap() {
  return (
    <svg
      className="absolute inset-0 h-full w-full text-white/[0.07]"
      viewBox="0 0 1000 620"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="terr-shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="#0a1018" />
      <path
        fill="url(#terr-shade)"
        stroke="currentColor"
        strokeWidth={0.85}
        d="M128 392 118 348 142 294 216 266 392 258 548 274 694 294 834 366 892 446 834 526 734 582 596 596 446 582 342 548 274 482 246 434 Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth={0.65}
        d="M264 446 L 412 466 M 596 382 L 712 466 M 456 346 L 512 478 M 162 392 L 212 478 M 722 394 L 748 478 M 482 394 L 428 478 M 596 478 L 748 582"
      />
      <path
        fill="#ffffff06"
        stroke="currentColor"
        strokeWidth={0.55}
        d="M696 596 734 582 764 596 734 614 Z"
      />
    </svg>
  );
}

/** Quiet telemetry layer beneath portfolio pins — keep opacity extremely low */
function HeroAmbientBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
    >
      <div className="ambient-hero-drift ambient-hero-drift-layer absolute inset-[-14%]" />
      <span className="ambient-hero-twinkle-a absolute left-[58%] top-[36%] size-2 rounded-full bg-sky-200/25" />
      <span className="ambient-hero-twinkle-b absolute left-[71%] top-[56%] size-2 rounded-full bg-red-300/20" />

      <div className="absolute left-[63%] top-[44%] size-52 -translate-x-1/2 -translate-y-1/2">
        <span className="ambient-hero-ripple block size-full rounded-full border border-white/[0.07]" />
      </div>

      <div className="absolute left-[74%] top-[62%] size-72 -translate-x-1/2 -translate-y-1/2">
        <span className="ambient-hero-ripple-delayed block size-full rounded-full border border-white/[0.05]" />
      </div>
    </div>
  );
}

export function CommandCenterHero() {
  return (
    <section
      id="demo"
      className="relative min-h-[100dvh] overflow-hidden bg-hero-void text-white"
      aria-labelledby="hero-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_40%,rgba(11,108,255,0.07),transparent_55%),radial-gradient(ellipse_at_18%_78%,rgba(239,68,68,0.05),transparent_50%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.85]"
        style={{
          backgroundImage: `
            linear-gradient(var(--hero-grid) 1px, transparent 1px),
            linear-gradient(90deg, var(--hero-grid) 1px, transparent 1px)`,
          backgroundSize: "52px 52px",
          maskImage:
            "radial-gradient(ellipse 75% 70% at 50% 42%, black 22%, transparent 72%)",
        }}
        aria-hidden
      />

      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <HeroTerritoryMap />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,transparent_42%,#05070c_88%)]" aria-hidden />

      <HeroAmbientBackdrop />

      <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden>
        <MapPin urgency="neutral" label="Node" style={{ left: "16%", top: "22%" }} />
        <MapPin urgency="warning" label="Node" style={{ left: "24%", top: "38%" }} />
        <MapPin urgency="neutral" label="Node" style={{ left: "52%", top: "28%" }} />
        <MapPin urgency="urgent" label="Node" style={{ left: "48%", top: "44%" }} />
        <MapPin urgency="neutral" label="Node" style={{ left: "34%", top: "52%" }} />
        <MapPin urgency="warning" label="Node" style={{ left: "66%", top: "36%" }} />
        <MapPin urgency="neutral" label="Node" style={{ left: "72%", top: "54%" }} />
        <MapPin urgency="neutral" label="Node" style={{ left: "78%", top: "42%" }} />
        <MapPin urgency="neutral" label="Node" style={{ left: "88%", top: "62%" }} />
      </div>

      <div className="relative z-10 flex min-h-[100dvh] flex-col lg:flex-row">
        <div className="flex flex-1 flex-col justify-center px-5 pb-12 pt-28 sm:px-10 sm:pt-32 lg:w-[42%] lg:max-w-xl lg:flex-none lg:px-12 lg:py-28 lg:pr-10">
          <FadeIn>
            <div className="rounded-xl border border-white/[0.09] bg-[linear-gradient(155deg,rgba(255,255,255,0.06),rgba(255,255,255,0)_42%)] px-6 py-8 shadow-[0_24px_80px_rgba(0,0,0,0.45)] ring-1 ring-black/40 backdrop-blur-xl sm:px-8 sm:py-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
                Pipeline command map
              </p>
              <p className="mt-6 text-xl font-semibold tracking-tight sm:text-2xl">Propulse</p>
              <h1
                id="hero-heading"
                className="mt-2 text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]"
              >
                Keep your deals alive
              </h1>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-300 sm:text-[16px]">
                See which deals need action before they go cold.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button variant="primary" className="w-full px-6 py-[11px] sm:w-auto">
                  Upload your deals
                </Button>
                <Link
                  href="#workflow"
                  className="inline-flex w-full items-center justify-center px-6 py-[11px] text-sm font-semibold text-white/92 ring-1 ring-white/[0.18] transition-[transform,color,background-color] duration-200 hover:bg-white/[0.06] hover:ring-white/[0.28] motion-reduce:hover:translate-y-0 sm:w-auto"
                >
                  Watch demo
                </Link>
              </div>

              <p className="mt-8 border-t border-white/[0.08] pt-6 text-[12px] font-medium uppercase tracking-[0.2em] text-slate-500">
                Operational layer · Signals · SLA risk
              </p>
            </div>
          </FadeIn>
        </div>

        <OperationalSignalsRail />
      </div>
    </section>
  );
}
