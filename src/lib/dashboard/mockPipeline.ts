import type { DealSignal } from "@/types/dashboard";

/** Tune weights so baseline demo pipeline rounds to ~68%. */
const HEALTH_WEIGHT: Record<DealSignal["urgency"], number> = {
  critical: 0.34,
  dueWindow: 0.7,
  stable: 1,
};

export const MOMENTUM_RESTORED_LABEL = "Momentum restored";

/**
 * Override with NEXT_PUBLIC_MAP_STYLE_URL (Mapbox / MapTiler) when ready.
 * Official demo tiles (reliable fallback for development).
 */
export const DEFAULT_MAP_STYLE_URL = "https://demotiles.maplibre.org/style.json";

export const MOCK_DEALS: readonly DealSignal[] = [
  {
    id: "stonegate",
    property: "Stonegate Center",
    address: "1901 N Akard St",
    cityState: "Dallas, TX",
    lat: 32.7831,
    lng: -96.8067,
    contactName: "Jordan Ellis",
    importance: "critical",
    urgency: "critical",
    statusLabel: "Critical",
    task: "Follow-up overdue",
    due: "Overdue by 2 days",
    lastActivity: "Last activity: 5 days ago",
    nextAction: "Call owner to reset momentum",
    expandBullets: [
      "SLA clock frozen since last broker touch.",
      "Last event: Voicemail left · Mon 09:12 ET",
      "Queue: outbound call · log momentum reset in CRM.",
    ],
    isCriticalChrome: true,
  },
  {
    id: "hillcrest",
    property: "Hillcrest Plaza",
    address: "1550 Wynkoop St",
    cityState: "Denver, CO",
    lat: 39.752,
    lng: -105.001,
    contactName: "Morgan Reyes",
    importance: "high",
    urgency: "dueWindow",
    statusLabel: "Due soon",
    task: "LOI response due tomorrow",
    due: "Due in 18 hours",
    lastActivity: "Last activity: 3 days ago",
    nextAction: "Respond to LOI",
    expandBullets: [
      "Counterparty expects written response Thu 09:00 MT.",
      "Pack v2 · rent roll · estoppel draft.",
      "Channel: encrypted thread · CC coverage partner.",
    ],
    isCriticalChrome: false,
  },
  {
    id: "pine",
    property: "Pine Square",
    address: "191 Peachtree St NE",
    cityState: "Atlanta, GA",
    lat: 33.759,
    lng: -84.388,
    contactName: "Alex Okonkwo",
    importance: "normal",
    urgency: "stable",
    statusLabel: "Stable",
    task: "Buyer check-in today",
    due: "Due in 4 hours",
    lastActivity: "Last activity: 6 hours ago",
    nextAction: "Buyer check-in",
    expandBullets: [
      "Tour SMS thread live · push armed to buyer rep.",
      "If silence by 15:00 ET, route to standby coverage.",
    ],
    isCriticalChrome: false,
  },
] as const;

export function computePipelineHealthPercent(
  deals: readonly DealSignal[],
  completedIds: ReadonlySet<string>,
): number {
  const n = deals.length;
  if (n === 0) return 100;

  let sum = 0;
  for (const d of deals) {
    sum += completedIds.has(d.id) ? 1 : HEALTH_WEIGHT[d.urgency];
  }
  return Math.round((sum / n) * 100);
}

/** Accent text colors on light backgrounds */
export function pipelineHealthToneClass(percent: number): string {
  if (percent >= 80) return "text-emerald-700";
  if (percent >= 50) return "text-amber-700";
  return "text-red-700";
}
