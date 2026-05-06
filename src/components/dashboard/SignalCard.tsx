"use client";

import type { CSSProperties } from "react";
import type { DealSignal } from "@/types/dashboard";
import { MOMENTUM_RESTORED_LABEL } from "@/lib/dashboard/mockPipeline";

type SignalCardProps = {
  deal: DealSignal;
  isSelected: boolean;
  isExpanded: boolean;
  isCompleted: boolean;
  onActivate: () => void;
  onMarkComplete: () => void;
  importAnimationKey?: number;
  importEnterIndex?: number;
};

function importanceLabel(importance: DealSignal["importance"]) {
  if (importance === "critical") return "Critical";
  if (importance === "high") return "High";
  return "Normal";
}

const borderAccent = (deal: DealSignal) => {
  if (deal.urgency === "critical") return "border-l-red-600";
  if (deal.urgency === "dueWindow") return "border-l-amber-500";
  return "border-l-[#0b6cff]";
};

const chassisSurface = (deal: DealSignal) => {
  if (deal.isCriticalChrome) return "bg-red-50/80";
  return "bg-white";
};

const statusTextClass = (deal: DealSignal, completed: boolean) => {
  if (completed) return "text-emerald-800";
  if (deal.urgency === "critical") return "text-red-700";
  if (deal.urgency === "dueWindow") return "text-amber-800";
  return "text-[#0b53c6]";
};

function statusDotClass(deal: DealSignal, completed: boolean): string {
  const core = "size-[6px] rounded-full";
  if (completed) {
    return `${core} bg-emerald-600 motion-reduce:shadow-none`;
  }
  if (deal.urgency === "critical") {
    return `${core} animate-status-dot bg-red-600 shadow-[0_0_10px_rgba(239,68,68,0.45)]`;
  }
  if (deal.urgency === "dueWindow") {
    return `${core} animate-status-dot bg-amber-500 shadow-[0_0_8px_rgba(251,191,36,0.42)]`;
  }
  return `${core} bg-[#0b6cff] shadow-[0_0_6px_rgba(11,108,255,0.35)]`;
}

export function SignalCard({
  deal,
  isSelected,
  isExpanded,
  isCompleted,
  onActivate,
  onMarkComplete,
  importAnimationKey,
  importEnterIndex,
}: SignalCardProps) {
  const toneAttr =
    deal.urgency === "critical"
      ? "red"
      : deal.urgency === "dueWindow"
        ? "amber"
        : deal.urgency === "stable"
          ? "blue"
          : "blue";

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-pressed={isSelected}
      aria-controls={`dash-signal-expand-${deal.id}`}
      aria-label={`${deal.property} · ${isCompleted ? MOMENTUM_RESTORED_LABEL : deal.statusLabel}${isExpanded ? " · expanded" : ""}`}
      data-signal-tone={isCompleted ? "resolved" : toneAttr}
      data-completed={isCompleted ? "true" : undefined}
      onClick={onActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate();
        }
      }}
      style={
        importAnimationKey
          ? ({
              animationDelay: `${Math.min((importEnterIndex ?? 0) * 28, 320)}ms`,
            } as CSSProperties)
          : undefined
      }
      className={[
        "signal-card group relative isolate cursor-pointer rounded-lg border px-4 py-3.5 pb-4 shadow-[0_1px_3px_rgba(15,31,51,0.06)] ring-1 ring-slate-200/85 transition-[box-shadow,border-color,background-color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:px-5 sm:pb-5",
        importAnimationKey ? "dash-import-card-enter" : "",
        "border-l-[3px]",
        isCompleted
          ? "signal-card-completed border-slate-200 border-l-emerald-500 bg-emerald-50/98 ring-emerald-100/80"
          : `border-slate-200 ${borderAccent(deal)} ${chassisSurface(deal)}`,
        isSelected
          ? "dash-signal-selected-pulse z-[1] border-slate-300 ring-2 ring-[#2563eb]/40 shadow-[0_6px_20px_-4px_rgba(15,31,51,0.15)]"
          : "hover:border-slate-300 hover:shadow-[0_8px_24px_-6px_rgba(15,31,51,0.12)]",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {!isCompleted && deal.isCriticalChrome ? (
        <span
          className="signal-critical-edge pointer-events-none absolute inset-y-2 left-0 w-[3px] rounded-sm bg-red-500"
          aria-hidden
        />
      ) : null}

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <span className="block text-[15px] font-semibold tracking-tight text-slate-900">{deal.property}</span>
          <span
            className={`inline-flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-wider ${statusTextClass(deal, isCompleted)}`}
          >
            <span
              className={`signal-status-dot ${statusDotClass(deal, isCompleted)}`}
              style={
                isCompleted
                  ? undefined
                  : deal.urgency === "critical" || deal.urgency === "dueWindow"
                    ? ({
                        "--blink-dur":
                          deal.urgency === "critical" ? "0.82s" : "1.28s",
                      } as CSSProperties)
                    : undefined
              }
              aria-hidden
            />
            {isCompleted ? MOMENTUM_RESTORED_LABEL : deal.statusLabel}
          </span>
        </div>

        <p className="mt-1 text-[12px] leading-snug text-slate-600">
          {deal.address}, {deal.cityState}
        </p>
        <p className="mt-1 text-[13px] leading-snug text-slate-800">{deal.task}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-dashed border-slate-200/90 pb-2">
          <p className="font-mono text-[11px] font-semibold tabular-nums text-slate-800">{deal.due}</p>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-600">
            Importance ·{" "}
            <span className="font-semibold text-slate-800">{importanceLabel(deal.importance)}</span>
          </span>
        </div>
        <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-slate-500">
          {deal.lastActivity}
        </p>

        <div
          id={`dash-signal-expand-${deal.id}`}
          className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          aria-hidden={!isExpanded}
        >
          <div
            className={`min-h-0 ${isExpanded ? "overflow-visible pb-1" : "overflow-hidden"}`}
          >
            <div className="mt-3 border-t border-slate-200 pt-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">Contact</p>
              <p className="mt-1 text-[13px] font-medium text-slate-800">{deal.contactName}</p>

              <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">Due</p>
              <p className="mt-1 text-[13px] text-slate-700">{deal.due}</p>

              <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Last activity
              </p>
              <p className="mt-1 text-[13px] text-slate-700">{deal.lastActivity}</p>

              <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Next action
              </p>
              <p className="mt-1 text-[13px] font-medium leading-snug text-slate-900">{deal.nextAction}</p>

              <ul className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-[11px] leading-snug text-slate-600">
                {deal.expandBullets.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-[5px] size-1 shrink-0 rounded-full bg-slate-400" aria-hidden />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <span className="mt-4 mb-0.5 block w-fit text-[11px] font-medium leading-relaxed text-slate-600">
                <span
                  className="mr-1.5 inline-block size-1.5 translate-y-[1px] rounded-[1px] bg-emerald-600 align-middle"
                  aria-hidden
                />
                Routed · on-shift coverage
              </span>

              {!isCompleted ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkComplete();
                  }}
                  className="motion-safe:active:translate-y-px mt-4 w-full rounded-md border border-emerald-300/80 bg-emerald-600/10 px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-900 transition-[border-color,background-color,transform] duration-200 ease-out hover:border-emerald-400 hover:bg-emerald-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none"
                >
                  Mark complete
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="pointer-events-none mt-3 flex shrink-0 justify-end pr-0.5 sm:mt-3.5">
          <span className="text-right text-[10px] font-medium leading-tight tracking-tight text-slate-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:opacity-100">
            {isExpanded ? "click to collapse" : "click to expand"}
          </span>
        </div>
      </div>
    </div>
  );
}
