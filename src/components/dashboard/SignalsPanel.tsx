"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { DealSignal } from "@/types/dashboard";
import { pipelineHealthToneClass } from "@/lib/dashboard/mockPipeline";
import type { ManualDealDraft } from "@/lib/dashboard/manualDeal";
import { AddDealSheet } from "./AddDealSheet";
import { SignalCard } from "./SignalCard";
import { useDashboardData } from "./DashboardDataProvider";
import type { LedgerEvent } from "@/lib/dashboard/executionLedger";

function urgencyRank(u: DealSignal["urgency"]): number {
  if (u === "critical") return 0;
  if (u === "dueWindow") return 1;
  return 2;
}

function parseOverdueDays(label: string): number | null {
  const s = label.toLowerCase();
  const m = s.match(/overdue\s+by\s+(\d+)\s+day/);
  if (m?.[1]) return Number(m[1]);
  if (s.includes("overdue")) return 0;
  return null;
}

function parseDueMinutes(label: string): number | null {
  const s = label.toLowerCase();
  const hr = s.match(/due\s+in\s+(\d+)\s+hour/);
  if (hr?.[1]) return Number(hr[1]) * 60;
  const day = s.match(/due\s+in\s+(\d+)\s+day/);
  if (day?.[1]) return Number(day[1]) * 24 * 60;
  if (s.includes("due tomorrow")) return 24 * 60;
  if (s.includes("due soon")) return 48 * 60;
  return null;
}

function operationalPriorityCompare(a: DealSignal, b: DealSignal): number {
  const ur = urgencyRank(a.urgency) - urgencyRank(b.urgency);
  if (ur !== 0) return ur;

  if (a.urgency === "critical") {
    const ad = parseOverdueDays(a.due) ?? 0;
    const bd = parseOverdueDays(b.due) ?? 0;
    if (ad !== bd) return bd - ad;
  } else {
    const am = parseDueMinutes(a.due) ?? Number.POSITIVE_INFINITY;
    const bm = parseDueMinutes(b.due) ?? Number.POSITIVE_INFINITY;
    if (am !== bm) return am - bm;
  }

  return a.property.localeCompare(b.property);
}

function formatLedgerTs(ts: number) {
  return new Date(ts).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatDelta(n: number) {
  if (n > 0) return `+${n}`;
  return String(n);
}

function LedgerRows({ entries }: { entries: LedgerEvent[] }) {
  const rows = [...entries]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 8);

  return (
    <ul className="mt-2 space-y-2">
      {rows.map((e) => (
        <li
          key={e.id}
          className={[
            "rounded-md border px-2.5 py-2 text-[11px] leading-snug",
            e.polarity === "positive"
              ? "border-emerald-200 bg-emerald-50/85 text-emerald-950"
              : "border-red-200 bg-red-50/85 text-red-950",
          ].join(" ")}
        >
          <p className="font-semibold tabular-nums">
            <span>{formatDelta(e.scoreChange)}</span> score ·{" "}
            <span>{formatDelta(e.healthChange)}</span> health
          </p>
          <p className="mt-0.5 text-[11px] font-medium">{e.description}</p>
          <p className="mt-1 font-mono text-[9px] font-medium uppercase tracking-wider opacity-85">
            {e.brokerName} · {e.dealName} · {formatLedgerTs(e.timestamp)}
          </p>
        </li>
      ))}
      {rows.length === 0 ? (
        <li className="rounded-md border border-dashed border-slate-200 bg-slate-50/60 px-2.5 py-2 text-[11px] text-slate-500">
          No scoring events logged yet for this workspace.
        </li>
      ) : null}
    </ul>
  );
}

type SignalsPanelProps = {
  deals: readonly DealSignal[];
  selectedDealId: string | null;
  expandedDealId: string | null;
  completedById: Record<string, true>;
  onCardActivate: (id: string) => void;
  onMarkComplete: (id: string) => void;
  onLoadSamplePipeline: () => void;
  importAnimationKey?: number;
  onManualAddDeal: (draft: ManualDealDraft, useGeocoding: boolean) => Promise<void>;
  manualAddBanner?: string | null;
};

export function SignalsPanel({
  deals,
  selectedDealId,
  expandedDealId,
  completedById,
  onCardActivate,
  onMarkComplete,
  onLoadSamplePipeline,
  importAnimationKey,
  onManualAddDeal,
  manualAddBanner,
}: SignalsPanelProps) {
  const [addDealOpen, setAddDealOpen] = useState(false);

  const {
    executionScore,
    pipelineHealthPercent,
    positiveToday,
    negativeToday,
    ledgerEvents,
  } = useDashboardData();

  const orderedDeals = useMemo(() => {
    const open: DealSignal[] = [];
    const done: DealSignal[] = [];
    for (const d of deals) {
      if (completedById[d.id]) done.push(d);
      else open.push(d);
    }
    open.sort(operationalPriorityCompare);
    return [...open, ...done];
  }, [deals, completedById]);

  return (
    <aside
      className="flex w-full min-w-0 flex-col rounded-lg border border-slate-200 bg-white shadow-sm lg:w-[428px] lg:shrink-0 xl:w-[440px]"
      aria-label="Signals"
    >
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
          Execution outlook
        </p>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-slate-800">
          <span>
            Execution Score:{" "}
            <span className="font-mono tabular-nums font-semibold text-slate-900">{executionScore}</span>
          </span>
          <span className="text-slate-600">
            Pipeline Health:{" "}
            <span
              className={`font-mono font-semibold tabular-nums motion-reduce:transition-none ${pipelineHealthToneClass(pipelineHealthPercent)}`}
            >
              {pipelineHealthPercent}%
            </span>
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600">
          <span className="text-emerald-700">
            Positive events today · {positiveToday}
          </span>
          <span className="text-red-700">Negative events today · {negativeToday}</span>
        </div>
      </div>

      <div className="shrink-0 border-b border-slate-200 bg-[linear-gradient(180deg,#fafbfc,transparent)] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
            Today&apos;s Signals
          </p>
          <button
            type="button"
            onClick={() => setAddDealOpen(true)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm transition-[border-color,background-color] hover:border-slate-300 hover:bg-slate-50"
          >
            Add deal
          </button>
        </div>

        <details className="group mt-3">
          <summary className="cursor-pointer list-none text-[11px] font-semibold text-slate-700 outline-none marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600 shadow-sm hover:bg-slate-50">
              Execution Ledger
              <span className="tabular-nums text-slate-400 group-open:inline hidden">▾</span>
              <span className="inline tabular-nums text-slate-400 group-open:hidden">▸</span>
            </span>
          </summary>
          <LedgerRows entries={[...ledgerEvents]} />
        </details>

        {manualAddBanner ? (
          <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] leading-snug text-amber-900">
            {manualAddBanner}
          </p>
        ) : null}
      </div>

      {deals.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center px-5 py-10 sm:px-6">
          <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
            No active pipeline
          </h3>
          <p className="mt-2 max-w-[320px] text-[13px] leading-relaxed text-slate-600">
            Import your first deal list to generate map signals, follow-up tracking, and urgency monitoring.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link
              href="/dashboard/import"
              className="inline-flex w-full items-center justify-center rounded-md border border-[#0b6cff]/25 bg-[#0b6cff] px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm transition-[filter] hover:brightness-110"
            >
              Import CSV
            </Link>
            <button
              type="button"
              onClick={onLoadSamplePipeline}
              className="inline-flex w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2.5 text-[12px] font-semibold text-slate-700 shadow-sm transition-[border-color,background-color] hover:border-slate-300 hover:bg-slate-50"
            >
              Load sample pipeline
            </button>
          </div>
        </div>
      ) : (
        <div className="dash-signals-stack flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-4 sm:gap-3 sm:px-4">
          {orderedDeals.map((deal, idx) => (
            <SignalCard
              key={deal.id}
              deal={deal}
              isSelected={selectedDealId === deal.id}
              isExpanded={expandedDealId === deal.id}
              isCompleted={Boolean(completedById[deal.id])}
              onActivate={() => onCardActivate(deal.id)}
              onMarkComplete={() => onMarkComplete(deal.id)}
              importAnimationKey={importAnimationKey}
              importEnterIndex={idx}
            />
          ))}
        </div>
      )}

      <AddDealSheet
        open={addDealOpen}
        onClose={() => setAddDealOpen(false)}
        onSubmitDeal={async (draft, useGeocode) => {
          await onManualAddDeal(draft, useGeocode);
        }}
      />
    </aside>
  );
}
