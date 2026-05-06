"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";

export type OperationalSignalTone = "red" | "amber" | "blue";

export type OperationalSignal = {
  id: string;
  property: string;
  signal: string;
  timeContext: string;
  lastActivity: string;
  nextActionLabel: string;
  nextActionValue: string;
  tone: OperationalSignalTone;
  status: string;
  blinkMs: string;
  expand: readonly string[];
  isCriticalUi: boolean;
  accentPulseStrength: "base" | "strong";
};

const SAMPLE_SIGNALS: OperationalSignal[] = [
  {
    id: "stonegate",
    property: "Stonegate Center",
    signal: "Follow-up overdue",
    timeContext: "Overdue by 2 days",
    lastActivity: "Last activity: 5 days ago",
    nextActionLabel: "Next action:",
    nextActionValue: "Call owner to reset momentum",
    tone: "red",
    status: "CRITICAL",
    blinkMs: "0.86s",
    isCriticalUi: true,
    accentPulseStrength: "strong",
    expand: [
      "SLA clock frozen since last broker touch.",
      "Last event: Voicemail left · Mon 09:12 ET",
      "Open queue: Call + log touchpoint to reset momentum.",
    ],
  },
  {
    id: "hillcrest",
    property: "Hillcrest Plaza",
    signal: "LOI response due tomorrow",
    timeContext: "Due in 18 hours",
    lastActivity: "Last activity: 3 days ago",
    nextActionLabel: "Next action:",
    nextActionValue: "Respond to LOI",
    tone: "amber",
    status: "DUE WINDOW",
    blinkMs: "1.35s",
    isCriticalUi: false,
    accentPulseStrength: "base",
    expand: [
      "Counterparty expects written response Thu 09:00.",
      "Pack: LOI draft v2, rent roll, estoppels.",
      "Channel: Email thread + secure link room.",
    ],
  },
  {
    id: "pine",
    property: "Pine Square",
    signal: "Buyer check-in today",
    timeContext: "Due in 4 hours",
    lastActivity: "Last activity: 6 hours ago",
    nextActionLabel: "Next action:",
    nextActionValue: "Buyer check-in",
    tone: "blue",
    status: "LIVE",
    blinkMs: "1.82s",
    isCriticalUi: false,
    accentPulseStrength: "base",
    expand: [
      "Tour confirmation outstanding from buyer rep.",
      "Mobile push armed · SMS cadence thread #8821",
      "If no reply by 15:00, escalate to coverage partner.",
    ],
  },
];

function dotShadowClass(item: OperationalSignal) {
  const strong = item.accentPulseStrength === "strong";
  if (item.tone === "red") {
    return strong
      ? "shadow-[0_0_22px_rgba(239,68,68,0.65)]"
      : "shadow-[0_0_14px_rgba(248,113,113,0.55)]";
  }
  if (item.tone === "amber") {
    return strong
      ? "shadow-[0_0_22px_rgba(245,158,11,0.45)]"
      : "shadow-[0_0_10px_rgba(251,191,36,0.35)]";
  }
  return strong
    ? "shadow-[0_0_22px_rgba(56,189,248,0.45)]"
    : "shadow-[0_0_10px_rgba(56,189,248,0.35)]";
}

function dotFillClass(item: OperationalSignal) {
  if (item.tone === "red") return "bg-red-400";
  if (item.tone === "amber") return "bg-amber-400";
  return "bg-sky-400";
}

function statusToneClass(item: OperationalSignal["tone"]) {
  if (item === "red") return "text-red-400";
  if (item === "amber") return "text-amber-300";
  return "text-sky-300";
}

const accentBorder = {
  red: "border-l-[#ef4444]",
  amber: "border-l-[#f59e0b]",
  blue: "border-l-[#38bdf8]",
} as const;

const toneGlow = {
  red: "shadow-[inset_0_0_0_1px_rgba(239,68,68,0.12)]",
  amber: "shadow-[inset_0_0_0_1px_rgba(245,158,11,0.14)]",
  blue: "shadow-[inset_0_0_0_1px_rgba(56,189,248,0.16)]",
} as const;

const RESOLVED_LABEL = "Momentum restored";

/** Calm green-accent chassis when marked complete — lower perimeter glow than live tones */
const resolvedBorder = "border-l-[3px] border-l-emerald-500/[0.42]";
const resolvedGlow =
  "shadow-[inset_0_0_0_1px_rgba(52,211,153,0.068)] shadow-[0_8px_28px_-8px_rgba(0,0,0,0.52)]";

const resolvedStatusDotClasses =
  "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.32)]";

type DemoDecayStage = 0 | 1 | 2;

function displaySignalsForStage(stage: DemoDecayStage): OperationalSignal[] {
  return SAMPLE_SIGNALS.map((s) => {
    if (s.id !== "hillcrest") return s;
    if (stage >= 2) {
      return {
        ...s,
        signal: "LOI response overdue",
        timeContext: "Overdue by 1 day",
        tone: "red",
        status: "CRITICAL",
        blinkMs: "0.58s",
        isCriticalUi: true,
        accentPulseStrength: "strong",
        expand: [
          "Reply window slipped — counterparty trajectory cooling.",
          "Pack: LOI draft refresh, comps v3, underwriting notes.",
          "Route: exec coverage · reopen secure thread immediately.",
        ] as const,
      };
    }
    if (stage === 1) {
      return { ...s, accentPulseStrength: "strong" };
    }
    return s;
  });
}

/** Per-deal score 0–1 for pipeline percent; completed deals count as healthy. */
const HEALTH_SCORE = { red: 0.28, amber: 0.62, blue: 1 } as const;

function computePipelineHealthMetrics(
  signals: OperationalSignal[],
  completedById: Record<string, true>,
) {
  const n = signals.length;
  if (n === 0) {
    return { percent: 100, atRisk: 0, critical: 0 };
  }

  let sum = 0;
  let atRisk = 0;
  let critical = 0;

  for (const s of signals) {
    if (completedById[s.id]) {
      sum += 1;
      continue;
    }
    if (s.tone === "red") {
      critical += 1;
      sum += HEALTH_SCORE.red;
    } else if (s.tone === "amber") {
      atRisk += 1;
      sum += HEALTH_SCORE.amber;
    } else {
      sum += HEALTH_SCORE.blue;
    }
  }

  const percent = Math.round((sum / n) * 100);
  return { percent, atRisk, critical };
}

function pipelineHealthPercentClass(percent: number) {
  if (percent >= 80) return "text-emerald-400/95";
  if (percent >= 50) return "text-amber-400/95";
  return "text-red-400/95";
}

export function OperationalSignalsRail() {
  const [pipelineLoaded, setPipelineLoaded] = useState(false);
  const [enterEpoch, setEnterEpoch] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [demoDecayStage, setDemoDecayStage] = useState<DemoDecayStage>(0);
  const [hillcrestRedSurge, setHillcrestRedSurge] = useState(false);
  const [completedById, setCompletedById] = useState<Record<string, true>>({});

  const displaySignals = useMemo(
    () => displaySignalsForStage(demoDecayStage),
    [demoDecayStage],
  );

  const orderedSignals = useMemo(() => {
    const open: OperationalSignal[] = [];
    const done: OperationalSignal[] = [];
    for (const s of displaySignals) {
      if (completedById[s.id]) done.push(s);
      else open.push(s);
    }
    return [...open, ...done];
  }, [displaySignals, completedById]);

  const pipelineHealth = useMemo(
    () => computePipelineHealthMetrics(displaySignals, completedById),
    [displaySignals, completedById],
  );

  useEffect(() => {
    if (!pipelineLoaded) return;
    const tAmber = window.setTimeout(() => setDemoDecayStage(1), 3000);
    const tCritical = window.setTimeout(() => setDemoDecayStage(2), 6000);
    return () => {
      window.clearTimeout(tAmber);
      window.clearTimeout(tCritical);
    };
  }, [pipelineLoaded, enterEpoch]);

  useEffect(() => {
    if (demoDecayStage !== 2) return;
    const surgeOn = window.setTimeout(() => setHillcrestRedSurge(true), 0);
    const surgeOff = window.setTimeout(() => setHillcrestRedSurge(false), 1100);
    return () => {
      window.clearTimeout(surgeOn);
      window.clearTimeout(surgeOff);
    };
  }, [demoDecayStage]);

  const handleLoadSample = () => {
    setPipelineLoaded(true);
    setExpandedId(null);
    setDemoDecayStage(0);
    setCompletedById({});
    setEnterEpoch((n) => n + 1);
  };

  const toggleExpanded = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const markSignalComplete = (id: string) => {
    setCompletedById((prev) => ({ ...prev, [id]: true }));
    setExpandedId((prev) => (prev === id ? null : prev));
  };

  const delayFor = (idx: number) => `${80 + idx * 110}ms`;

  return (
    <div className="animate-signals-rail flex min-h-0 flex-1 flex-col border-t border-white/[0.07] bg-[linear-gradient(180deg,rgba(6,10,16,0.25),rgba(4,8,13,0.65))] pt-6 backdrop-blur-[2px] sm:pt-8 lg:border-l lg:border-t-0 lg:pt-28">
      <div className="signal-header-enter shrink-0 border-b border-white/[0.08] px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
            Today&apos;s Signals
          </p>
          <div className="min-w-0 text-right font-mono">
            {pipelineLoaded ? (
              <div
                aria-live="polite"
                aria-label={`Pipeline health ${pipelineHealth.percent} percent. 
                  ${pipelineHealth.atRisk === 1 ? "1 deal at risk" : `${pipelineHealth.atRisk} deals at risk`}.
                  ${pipelineHealth.critical} critical.`}
                className="space-y-px"
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Pipeline Health:{" "}
                  <span
                    className={`tabular-nums transition-colors duration-500 ease-out motion-reduce:transition-none ${pipelineHealthPercentClass(pipelineHealth.percent)}`}
                  >
                    {pipelineHealth.percent}%
                  </span>
                </p>
                <p className="text-[9px] font-medium tabular-nums tracking-tight text-slate-500">
                  {pipelineHealth.atRisk}{" "}
                  {pipelineHealth.atRisk === 1 ? "deal at risk" : "deals at risk"}
                </p>
                <p
                  className={`text-[9px] font-medium tabular-nums tracking-tight ${
                    pipelineHealth.critical > 0
                      ? "text-red-400/75"
                      : "text-slate-500"
                  }`}
                >
                  {pipelineHealth.critical} critical
                </p>
              </div>
            ) : null}
            <span
              className={`block font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-slate-600 ${pipelineLoaded ? "mt-1.5" : ""}`}
            >
              LIVE / 06:42 UTC
            </span>
          </div>
        </div>
      </div>

      {!pipelineLoaded ? (
        <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-8 sm:py-14">
          <h3 className="text-[15px] font-semibold tracking-tight text-white">
            No pipeline loaded
          </h3>
          <p className="mt-2 max-w-[280px] text-[13px] leading-relaxed text-slate-400">
            Load sample data to see which deals need action.
          </p>
          <button
            type="button"
            onClick={handleLoadSample}
            className="mt-6 w-full max-w-[240px] rounded border border-white/[0.14] bg-[#090f18]/90 px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-100 transition-[border-color,background-color] hover:border-white/[0.26] hover:bg-[#0c141f]/95 motion-reduce:transition-none"
          >
            Load sample pipeline
          </button>
        </div>
      ) : (
        <div
          key={enterEpoch}
          className="signals-stack flex flex-col gap-2.5 px-3 py-4 sm:gap-3 sm:px-4 lg:flex-1 lg:justify-center lg:py-10"
        >
          {orderedSignals.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const isCompleted = Boolean(completedById[item.id]);
            const isHillcrest = item.id === "hillcrest";
            const showRedSurge =
              !isCompleted &&
              hillcrestRedSurge &&
              isHillcrest &&
              demoDecayStage >= 2;
            return (
              <div
                key={item.id}
                tabIndex={0}
                role="button"
                aria-expanded={isExpanded}
                aria-controls={`signal-details-${item.id}`}
                aria-label={`${item.property} signal · ${isCompleted ? RESOLVED_LABEL : item.status}${isExpanded ? " · expanded" : " · collapsed"} · Activate to ${isExpanded ? "collapse" : "expand"}`}
                data-signal-tone={isCompleted ? "resolved" : item.tone}
                data-accent-pulse={item.accentPulseStrength}
                data-demo-decay={isHillcrest ? String(demoDecayStage) : undefined}
                data-completed={isCompleted ? "true" : undefined}
                style={{ "--signal-enter-delay": delayFor(idx) } as CSSProperties}
                onClick={() => toggleExpanded(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleExpanded(item.id);
                  }
                }}
                className={[
                  "signal-card animate-signal-enter group relative isolate cursor-pointer overflow-hidden rounded-md border px-4 py-3.5 ring-1 ring-inset transition-[transform,opacity,box-shadow,border-color,background-color,padding,color] ease-out will-change-transform motion-safe:hover:z-10 motion-safe:hover:scale-[1.018] motion-safe:hover:py-4 motion-reduce:hover:scale-100 motion-reduce:hover:py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070c] sm:px-5",
                  !isCompleted
                    ? "motion-safe:hover:border-white/[0.22] motion-safe:hover:shadow-[0_26px_64px_rgba(0,0,0,0.48)]"
                    : "motion-safe:hover:border-white/[0.14] motion-safe:hover:shadow-[0_12px_40px_rgba(0,0,0,0.36)] motion-safe:hover:scale-[1.005]",
                  isCompleted
                    ? "signal-card-completed duration-[420ms]"
                    : "duration-300",
                  !isCompleted && isHillcrest ? "demo-hillcrest-decay" : "",
                  isCompleted
                    ? `${resolvedBorder} ${resolvedGlow} ring-white/[0.028]`
                    : `border-l-[3px] ${accentBorder[item.tone]} ${toneGlow[item.tone]} ring-white/[0.04]`,
                  "border-white/[0.08]",
                  !isCompleted && item.isCriticalUi
                    ? "signal-critical-shell bg-[#121b2a]/94"
                    : isCompleted
                      ? "bg-[#071016]/93"
                      : "bg-[#060a11]/92",
                  "motion-safe:hover:bg-[#0e1624]/94",
                  "motion-reduce:hover:shadow-none",
                  !isCompleted &&
                  isHillcrest &&
                  demoDecayStage === 1
                    ? "demo-hillcrest-amber-uptick"
                    : "",
                ].join(" ")}
              >
                {showRedSurge && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-[-2px] z-[7] animate-demo-hillcrest-red-surge rounded-[inherit] mix-blend-screen"
                  />
                )}

                <span
                  className="signal-tone-halo pointer-events-none absolute inset-0 rounded-[inherit]"
                  aria-hidden
                />

                {!isCompleted && item.isCriticalUi && (
                  <span
                    className="signal-critical-edge absolute inset-y-2 left-0 w-[5px]"
                    aria-hidden
                  />
                )}

                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      id={`signal-heading-${item.id}`}
                      className="block text-[15px] font-semibold tracking-tight text-white"
                    >
                      {item.property}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors duration-500 motion-safe:duration-700 ${isCompleted ? "text-emerald-400/95" : statusToneClass(item.tone)}`}
                    >
                      <span
                        className={[
                          "signal-status-dot size-[5px] rounded-full will-change-transform transition-[background-color,box-shadow] duration-500 motion-safe:duration-700",
                          isCompleted
                            ? resolvedStatusDotClasses
                            : [
                                "animate-status-dot",
                                dotFillClass(item),
                                dotShadowClass(item),
                              ].join(" "),
                        ].join(" ")}
                        style={
                          isCompleted
                            ? undefined
                            : ({ "--blink-dur": item.blinkMs } as CSSProperties)
                        }
                        aria-hidden
                      />
                      {isCompleted ? RESOLVED_LABEL : item.status}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[13px] leading-snug text-slate-400 transition-colors duration-500 motion-safe:duration-700">
                    {item.signal}
                  </p>

                  <p className="mt-2 font-mono text-[12px] font-semibold tabular-nums tracking-tight text-slate-200 transition-colors duration-500 motion-safe:duration-700">
                    {item.timeContext}
                  </p>
                  <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 transition-colors duration-500 motion-safe:duration-700">
                    {item.lastActivity}
                  </p>

                  <div
                    id={`signal-details-${item.id}`}
                    className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    aria-hidden={!isExpanded}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="mt-3 border-t border-white/[0.07] pt-3">
                        <ul className="space-y-2 text-[11px] leading-snug text-slate-500">
                          {item.expand.map((line) => (
                            <li key={line} className="flex gap-2">
                              <span
                                className="mt-[5px] size-1 shrink-0 rounded-full bg-white/25"
                                aria-hidden
                              />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-slate-600">
                          Escalation path · broker pool active
                        </p>
                        {!isCompleted ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markSignalComplete(item.id);
                            }}
                            aria-label={`Mark ${item.property} signal complete`}
                            className="motion-safe:active:translate-y-[0.5px] mt-4 w-full rounded border border-emerald-500/22 bg-emerald-500/[0.07] px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-200/95 transition-[border-color,background-color,color,transform] duration-300 ease-out hover:border-emerald-400/38 hover:bg-emerald-500/[0.11] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070c] motion-reduce:transition-none"
                          >
                            Mark complete
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/[0.06] pt-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      {item.nextActionLabel}
                    </p>
                    <p className="mt-1 text-[13px] font-medium leading-snug text-slate-200">
                      {item.nextActionValue}
                    </p>
                  </div>

                  <span className="mt-3 inline-flex w-fit items-center text-[11px] font-medium text-slate-500 transition-opacity duration-300 group-hover:opacity-80">
                    <span
                      className="mr-1.5 inline-block size-1.5 rounded-[1px] bg-emerald-400/80 shadow-[0_0_8px_rgba(52,211,153,0.45)]"
                      aria-hidden
                    />
                    Routed · on-shift coverage
                  </span>

                  <span className="pointer-events-none absolute bottom-2 right-0 text-[10px] font-medium tracking-tight text-slate-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:opacity-100">
                    {isExpanded ? "click to collapse" : "click to expand"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
