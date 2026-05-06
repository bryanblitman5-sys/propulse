import type { DealSignal } from "@/types/dashboard";
import {
  RULES,
  ledgerEventId,
  parseDaysAgoFromLastActivity,
  parseOverdueDaysFromDue,
  type LedgerEvent,
} from "./executionLedger";

const DEFAULT_BROKER = "Desk lead";

export type SeededPair = { seedKey: string; event: LedgerEvent };

/** One-time negative ledger rows for an open risky deal at load time. */
export function buildNegativeSeedRowsForDeal(deal: DealSignal): SeededPair[] {
  const out: SeededPair[] = [];

  if (deal.urgency !== "critical") return out;

  const overdueDays = parseOverdueDaysFromDue(deal.due);
  const inactiveDays = parseDaysAgoFromLastActivity(deal.lastActivity);

  if (overdueDays !== null) {
    const r = RULES.follow_up_overdue;
    out.push({
      seedKey: `${deal.id}:follow_up_overdue`,
      event: {
        id: ledgerEventId(),
        timestamp: Date.now() - Math.min(86_400_000 * Math.max(1, overdueDays), 86_400_000 * 5),
        brokerName: DEFAULT_BROKER,
        dealName: deal.property,
        eventKind: r.kind,
        eventTypeLabel: r.label,
        scoreChange: r.score,
        healthChange: r.health,
        polarity: r.polarity,
        description: `${r.label} for ${deal.property}`,
      },
    });
  }

  const staleSignal =
    (overdueDays !== null && overdueDays >= 7) ||
    (inactiveDays !== null && inactiveDays >= 7);

  if (staleSignal) {
    const r = RULES.critical_aging;
    out.push({
      seedKey: `${deal.id}:critical_aging`,
      event: {
        id: ledgerEventId(),
        timestamp: Date.now() - 86_400_000 * 6,
        brokerName: DEFAULT_BROKER,
        dealName: deal.property,
        eventKind: r.kind,
        eventTypeLabel: r.label,
        scoreChange: r.score,
        healthChange: r.health,
        polarity: r.polarity,
        description: `${r.label} — ${deal.property}`,
      },
    });
  }

  return out;
}
