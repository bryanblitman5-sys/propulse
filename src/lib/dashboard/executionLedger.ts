/** Client-side scoring + execution ledger — professional ops language only. */

export type LedgerEventKind =
  | "follow_up_on_time"
  | "critical_resolved"
  | "loi_sent"
  | "deal_dd"
  | "deal_closed"
  | "follow_up_overdue"
  | "critical_aging"
  | "deal_cold";

export type LedgerPolarity = "positive" | "negative";

export type LedgerEvent = {
  id: string;
  timestamp: number;
  brokerName: string;
  /** Property / deal display name */
  dealName: string;
  /** Machine kind */
  eventKind: LedgerEventKind;
  /** Short label shown in ledger */
  eventTypeLabel: string;
  scoreChange: number;
  healthChange: number;
  polarity: LedgerPolarity;
  /** One-line narrative */
  description: string;
};

export const RULES = {
  follow_up_on_time: {
    score: 10,
    health: 3,
    label: "Follow-up completed on time",
    kind: "follow_up_on_time" as const,
    polarity: "positive" as const,
  },
  critical_resolved: {
    score: 20,
    health: 4,
    label: "Critical signal resolved",
    kind: "critical_resolved" as const,
    polarity: "positive" as const,
  },
  loi_sent: {
    score: 40,
    health: 5,
    label: "LOI sent",
    kind: "loi_sent" as const,
    polarity: "positive" as const,
  },
  deal_dd: {
    score: 75,
    health: 8,
    label: "Deal moved to due diligence",
    kind: "deal_dd" as const,
    polarity: "positive" as const,
  },
  deal_closed: {
    score: 250,
    health: 12,
    label: "Deal closed",
    kind: "deal_closed" as const,
    polarity: "positive" as const,
  },
  follow_up_overdue: {
    score: -10,
    health: -5,
    label: "Follow-up overdue",
    kind: "follow_up_overdue" as const,
    polarity: "negative" as const,
  },
  critical_aging: {
    score: -25,
    health: -8,
    label: "Critical signal aging over 7 days",
    kind: "critical_aging" as const,
    polarity: "negative" as const,
  },
  deal_cold: {
    score: -75,
    health: -15,
    label: "Deal went cold",
    kind: "deal_cold" as const,
    polarity: "negative" as const,
  },
} satisfies Record<
  LedgerEventKind,
  {
    score: number;
    health: number;
    label: string;
    kind: LedgerEventKind;
    polarity: LedgerPolarity;
  }
>;

/** Baselines before applying ledger deltas — keeps completions from instantly maxing recovery. */
export const EXECUTION_BASE = 850;
export const PIPELINE_HEALTH_BASE = 100;

export function ledgerEventId() {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function parseOverdueDaysFromDue(due: string): number | null {
  const s = due.toLowerCase();
  const m = s.match(/overdue\s+by\s+(\d+)\s+day/);
  if (m?.[1]) return Number(m[1]);
  if (s.includes("overdue")) return 0;
  return null;
}

/** Parses "Last activity: 5 days ago" or "... 12 days ago". */
export function parseDaysAgoFromLastActivity(lastActivity: string): number | null {
  const m = lastActivity.match(/(\d+)\s+days?\s+ago/i);
  if (m?.[1]) return Number(m[1]);
  const hm = lastActivity.match(/(\d+)\s+hours?\s+ago/i);
  if (hm?.[1]) return 0;
  return null;
}

export function buildLedgerEntry(
  key: keyof typeof RULES,
  dealName: string,
  brokerName: string,
): LedgerEvent {
  const r = RULES[key];
  return {
    id: ledgerEventId(),
    timestamp: Date.now(),
    brokerName,
    dealName,
    eventKind: r.kind,
    eventTypeLabel: r.label,
    scoreChange: r.score,
    healthChange: r.health,
    polarity: r.polarity,
    description: `${r.label} for ${dealName}`,
  };
}

export function isLedgerEventToday(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function tallyToday(events: readonly LedgerEvent[]) {
  let pos = 0;
  let neg = 0;
  for (const e of events) {
    if (!isLedgerEventToday(e.timestamp)) continue;
    if (e.polarity === "positive") pos += 1;
    else neg += 1;
  }
  return { positiveToday: pos, negativeToday: neg };
}
