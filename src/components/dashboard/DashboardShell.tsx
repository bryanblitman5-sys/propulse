"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { MOCK_DEALS } from "@/lib/dashboard/mockPipeline";
import { buildManualDealSignal } from "@/lib/dashboard/manualDeal";
import type { ManualDealDraft } from "@/lib/dashboard/manualDeal";
import { DashboardSidebar } from "./DashboardSidebar";
import { SignalsPanel } from "./SignalsPanel";
import { useDashboardData } from "./DashboardDataProvider";

const MapViewport = dynamic(
  () => import("./MapViewport").then((m) => ({ default: m.MapViewport })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[600px] flex-1 items-center justify-center bg-[#121b28]">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">
          Loading map…
        </p>
      </div>
    ),
  },
);

function formatClock(d: Date) {
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/New_York",
    timeZoneName: "short",
  });
}

function DashboardTopBar({ timeLabel }: { timeLabel: string }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-2.5 shadow-[0_1px_0_rgba(15,31,51,0.04)] sm:px-5">
      <h1 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-slate-700">
        Pipeline Command Map
      </h1>
      <div className="flex items-center gap-3">
        <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 sm:inline">
          {timeLabel || "—"}
        </span>
        <span
          className="size-9 shrink-0 rounded-full border border-slate-200 bg-gradient-to-br from-slate-700 to-slate-900 shadow-inner"
          aria-label="Signed in broker"
        />
      </div>
    </header>
  );
}

function StatusStrip({
  activeCount,
  criticalCount,
  dueSoonCount,
}: {
  activeCount: number;
  criticalCount: number;
  dueSoonCount: number;
}) {
  return (
    <footer className="shrink-0 border-t border-slate-200 bg-slate-100/95 px-4 py-1.5 sm:px-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600">
        {activeCount} active signals · {criticalCount} critical · {dueSoonCount} due soon
      </p>
    </footer>
  );
}

export function DashboardShell() {
  const {
    deals,
    replaceDeals,
    appendPipelineDeal,
    importAnimationKey,
    bumpImportAnimation,
    recordDealCompletionLedger,
  } = useDashboardData();
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);
  const [completedById, setCompletedById] = useState<Record<string, true>>({});
  const [timeLabel, setTimeLabel] = useState("");
  const [enterKey, setEnterKey] = useState(0);
  const [manualDealBanner, setManualDealBanner] = useState<string | null>(null);

  const maptilerKey = (process.env.NEXT_PUBLIC_MAPTILER_API_KEY ?? "").trim();

  const completedSet = useMemo(
    () => new Set(Object.keys(completedById)),
    [completedById],
  );

  useEffect(() => {
    const tick = () => setTimeLabel(formatClock(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!importAnimationKey || deals.length === 0) return;
    setEnterKey(importAnimationKey);
    const id = window.setTimeout(() => setEnterKey(0), 900);
    return () => window.clearTimeout(id);
  }, [deals.length, importAnimationKey]);

  useEffect(() => {
    if (!manualDealBanner) return;
    const id = window.setTimeout(() => setManualDealBanner(null), 9000);
    return () => window.clearTimeout(id);
  }, [manualDealBanner]);

  const { activeCount, criticalCount, dueSoonCount } = useMemo(() => {
    let active = 0;
    let critical = 0;
    let dueSoon = 0;
    for (const d of deals) {
      if (completedById[d.id]) continue;
      active += 1;
      if (d.urgency === "critical") critical += 1;
      if (d.urgency === "dueWindow") dueSoon += 1;
    }
    return { activeCount: active, criticalCount: critical, dueSoonCount: dueSoon };
  }, [completedById, deals]);

  const handleCardActivate = (id: string) => {
    setSelectedDealId(id);
    setExpandedDealId((prev) => (prev === id ? null : id));
  };

  const handlePinSelect = (id: string) => {
    setSelectedDealId(id);
    setExpandedDealId(id);
  };

  const handleMarkComplete = (id: string) => {
    if (completedById[id]) return;
    const deal = deals.find((d) => d.id === id);
    if (deal) recordDealCompletionLedger(deal);
    setCompletedById((prev) => ({ ...prev, [id]: true }));
  };

  const handleReturnToNationalView = () => {
    setSelectedDealId(null);
    setExpandedDealId(null);
  };

  const handleLoadSamplePipeline = () => {
    replaceDeals(MOCK_DEALS);
    setCompletedById({});
    setSelectedDealId(null);
    setExpandedDealId(null);
  };

  const handleManualAddDeal = async (
    draft: ManualDealDraft,
    useGeocoding: boolean,
  ) => {
    const { deal, hint } = await buildManualDealSignal(draft, {
      maptilerKey,
      useGeocoding,
    });
    appendPipelineDeal(deal);
    bumpImportAnimation();
    setManualDealBanner(hint ?? null);
    setSelectedDealId(deal.id);
    setExpandedDealId(deal.id);
  };

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#eef2f6] font-sans text-slate-900">
      <DashboardSidebar />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <DashboardTopBar timeLabel={timeLabel} />

        <div className="flex min-h-0 flex-1 flex-col gap-0 bg-[#dde4ed]/60 p-3 sm:p-4 lg:flex-row lg:gap-4">
          <div className="flex h-full min-h-[600px] min-w-0 flex-1 overflow-hidden rounded-lg border border-slate-200 shadow-sm">
            <MapViewport
              deals={deals}
              selectedDealId={selectedDealId}
              completedIds={completedSet}
              onSelectDeal={handlePinSelect}
              onReturnToNationalView={handleReturnToNationalView}
              importAnimationKey={enterKey}
            />
          </div>

          <SignalsPanel
            deals={deals}
            selectedDealId={selectedDealId}
            expandedDealId={expandedDealId}
            completedById={completedById}
            onCardActivate={handleCardActivate}
            onMarkComplete={handleMarkComplete}
            onLoadSamplePipeline={handleLoadSamplePipeline}
            importAnimationKey={enterKey}
            onManualAddDeal={handleManualAddDeal}
            manualAddBanner={manualDealBanner}
          />
        </div>

        <StatusStrip
          activeCount={activeCount}
          criticalCount={criticalCount}
          dueSoonCount={dueSoonCount}
        />
      </div>
    </div>
  );
}
