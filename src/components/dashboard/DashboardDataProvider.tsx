"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { DealSignal } from "@/types/dashboard";
import {
  EXECUTION_BASE,
  PIPELINE_HEALTH_BASE,
  buildLedgerEntry,
  tallyToday,
  type LedgerEvent,
} from "@/lib/dashboard/executionLedger";
import { buildNegativeSeedRowsForDeal } from "@/lib/dashboard/seedDealNegatives";

const DEFAULT_BROKER = "Desk lead";

function aggregatesFrom(events: readonly LedgerEvent[]) {
  let h = 0;
  let s = 0;
  for (const e of events) {
    h += e.healthChange;
    s += e.scoreChange;
  }
  return {
    pipelineHealthPercent: Math.round(
      Math.min(100, Math.max(0, PIPELINE_HEALTH_BASE + h)),
    ),
    executionScore: EXECUTION_BASE + s,
  };
}

type DashboardDataContextValue = {
  deals: readonly DealSignal[];
  setDeals: (deals: readonly DealSignal[]) => void;
  replaceDeals: (deals: readonly DealSignal[]) => void;
  appendPipelineDeal: (deal: DealSignal) => void;
  clearDeals: () => void;
  importAnimationKey: number;
  bumpImportAnimation: () => void;
  ledgerEvents: readonly LedgerEvent[];
  executionScore: number;
  pipelineHealthPercent: number;
  positiveToday: number;
  negativeToday: number;
  recordDealCompletionLedger: (deal: DealSignal) => void;
};

const DashboardDataContext = createContext<DashboardDataContextValue | null>(null);

export function DashboardDataProvider({
  initialDeals,
  children,
}: {
  initialDeals: readonly DealSignal[];
  children: React.ReactNode;
}) {
  const [deals, setDealsState] = useState<readonly DealSignal[]>(initialDeals);
  const [ledgerEvents, setLedgerEvents] = useState<LedgerEvent[]>([]);
  const [importAnimationKey, setImportAnimationKey] = useState(0);

  const seededNegativeKeysRef = useRef(new Set<string>());

  const reseedNegativeOnly = useCallback((list: readonly DealSignal[]) => {
    const nextEvents: LedgerEvent[] = [];
    const keys = seededNegativeKeysRef.current;
    for (const deal of list) {
      for (const { seedKey, event } of buildNegativeSeedRowsForDeal(deal)) {
        if (keys.has(seedKey)) continue;
        keys.add(seedKey);
        nextEvents.push(event);
      }
    }
    if (nextEvents.length === 0) return;
    setLedgerEvents((prev) => [...prev, ...nextEvents].slice(-240));
  }, []);

  const replaceDealsAndLedger = useCallback((next: readonly DealSignal[]) => {
    setDealsState(next);
    seededNegativeKeysRef.current = new Set();
    const seeded: LedgerEvent[] = [];
    const keys = seededNegativeKeysRef.current;
    for (const deal of next) {
      for (const { seedKey, event } of buildNegativeSeedRowsForDeal(deal)) {
        keys.add(seedKey);
        seeded.push(event);
      }
    }
    seeded.sort((a, b) => a.timestamp - b.timestamp);
    setLedgerEvents(seeded);
  }, []);

  const appendPipelineDeal = useCallback(
    (deal: DealSignal) => {
      setDealsState((prev) => [...prev, deal]);
      reseedNegativeOnly([deal]);
    },
    [reseedNegativeOnly],
  );

  const recordDealCompletionLedger = useCallback((deal: DealSignal) => {
    let evt: LedgerEvent | null = null;
    if (deal.urgency === "critical") {
      evt = buildLedgerEntry("critical_resolved", deal.property, DEFAULT_BROKER);
    } else if (deal.urgency === "dueWindow") {
      evt = buildLedgerEntry("follow_up_on_time", deal.property, DEFAULT_BROKER);
    }
    if (!evt) return;
    setLedgerEvents((prev) => [...prev, evt].slice(-240));
  }, []);

  const { pipelineHealthPercent, executionScore } = useMemo(
    () => aggregatesFrom(ledgerEvents),
    [ledgerEvents],
  );

  const { positiveToday, negativeToday } = useMemo(
    () => tallyToday(ledgerEvents),
    [ledgerEvents],
  );

  const value = useMemo<DashboardDataContextValue>(() => {
    return {
      deals,
      setDeals: (next) => setDealsState(next),
      replaceDeals: replaceDealsAndLedger,
      appendPipelineDeal,
      clearDeals: () => {
        setDealsState([]);
        seededNegativeKeysRef.current = new Set();
        setLedgerEvents([]);
      },
      importAnimationKey,
      bumpImportAnimation: () => setImportAnimationKey(Date.now()),
      ledgerEvents,
      executionScore,
      pipelineHealthPercent,
      positiveToday,
      negativeToday,
      recordDealCompletionLedger,
    };
  }, [
    deals,
    replaceDealsAndLedger,
    appendPipelineDeal,
    ledgerEvents,
    executionScore,
    pipelineHealthPercent,
    positiveToday,
    negativeToday,
    importAnimationKey,
    recordDealCompletionLedger,
  ]);

  return (
    <DashboardDataContext.Provider value={value}>{children}</DashboardDataContext.Provider>
  );
}

export function useDashboardData() {
  const ctx = useContext(DashboardDataContext);
  if (!ctx) {
    throw new Error("useDashboardData must be used within DashboardDataProvider");
  }
  return ctx;
}
