import type { DealImportance, DealSignal, DealUrgency } from "@/types/dashboard";
import { fallbackLatLng, geocodeWithMapTiler, hashToUnit } from "./geo";

export type ManualDealDraft = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  notes: string;
  propertyName: string;
  address: string;
  city: string;
  state: string;
  noi: string;
  price: string;
  capRate: string;
  propertyType: string;
  taskDescription: string;
  dueDate: string;
  followUpProcedure: string;
  importanceScore: number;
  urgency: DealUrgency;
};

export function importanceFromScore(score: number): DealImportance {
  if (score >= 5) return "critical";
  if (score === 4) return "high";
  return "normal";
}

export function statusLabelForUrgency(u: DealUrgency) {
  if (u === "critical") return "Critical";
  if (u === "dueWindow") return "Due soon";
  return "Stable";
}

/** Produces strings compatible with SignalsPanel operational sort parsers. */
export function formatDueFromDate(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (!trimmed) return "—";
  const end = new Date(`${trimmed}T23:59:59`);
  if (Number.isNaN(end.getTime())) return "—";
  const now = Date.now();
  const ms = end.getTime() - now;
  if (ms < 0) {
    const days = Math.ceil(-ms / 86_400_000);
    return days <= 0 ? "Overdue" : `Overdue by ${days} day${days === 1 ? "" : "s"}`;
  }
  const hrs = ms / 3_600_000;
  if (hrs < 24) {
    const h = Math.max(1, Math.round(hrs));
    return `Due in ${h} hour${h === 1 ? "" : "s"}`;
  }
  const days = Math.ceil(ms / 86_400_000);
  return `Due in ${days} day${days === 1 ? "" : "s"}`;
}

function buildExpandBullets(d: ManualDealDraft): string[] {
  const lines: string[] = [];
  if (d.notes.trim()) lines.push(`Notes: ${d.notes.trim()}`);
  if (d.noi.trim()) lines.push(`NOI: ${d.noi.trim()}`);
  if (d.price.trim()) lines.push(`Price: ${d.price.trim()}`);
  if (d.capRate.trim()) lines.push(`Cap rate: ${d.capRate.trim()}`);
  if (d.propertyType.trim()) lines.push(`Property type: ${d.propertyType.trim()}`);
  if (d.followUpProcedure.trim()) lines.push(`Follow-up procedure: ${d.followUpProcedure.trim()}`);
  if (d.phone.trim()) lines.push(`Phone: ${d.phone.trim()}`);
  if (d.email.trim()) lines.push(`Email: ${d.email.trim()}`);
  return lines;
}

export async function buildManualDealSignal(
  d: ManualDealDraft,
  opts: { maptilerKey: string; useGeocoding: boolean },
): Promise<{ deal: DealSignal; hint?: string }> {
  const cityState = [d.city.trim(), d.state.trim()].filter(Boolean).join(", ");
  const contactName = [d.firstName.trim(), d.lastName.trim()].filter(Boolean).join(" ");

  let latLng: { lat: number; lng: number } | null = null;
  let hint: string | undefined;
  const fullQuery = `${d.address.trim()}, ${cityState}`;

  if (!opts.useGeocoding) {
    hint = "Geocoding skipped — pin placed using market-area coordinates.";
  } else if (opts.maptilerKey.trim().length === 0) {
    hint = "No MapTiler key — pin placed using market-area coordinates.";
  } else if (fullQuery.replace(/,/g, "").trim().length > 0) {
    try {
      const g = await geocodeWithMapTiler(fullQuery, opts.maptilerKey.trim());
      latLng = g ? { lat: g.lat, lng: g.lng } : null;
    } catch {
      latLng = null;
    }
    if (!latLng) {
      hint = "Could not verify the street address. Pin placed using market-area coordinates.";
    }
  }

  if (!latLng) {
    latLng = fallbackLatLng(`${cityState}|${d.address}|${d.propertyName}`);
  }

  const urgency = d.urgency;
  const importance = importanceFromScore(d.importanceScore);
  const due = formatDueFromDate(d.dueDate);
  const id = `manual-${Date.now()}-${Math.floor(hashToUnit(`${d.propertyName}|${contactName}|${d.dueDate}`) * 1e9)}`;

  const deal: DealSignal = {
    id,
    property: d.propertyName.trim(),
    address: d.address.trim(),
    cityState,
    lat: latLng.lat,
    lng: latLng.lng,
    contactName,
    importance,
    urgency,
    statusLabel: statusLabelForUrgency(urgency),
    task: d.taskDescription.trim(),
    due,
    lastActivity: "Last activity: Added manually",
    nextAction:
      d.followUpProcedure.trim() || d.taskDescription.trim() || "Review next action",
    expandBullets: buildExpandBullets(d),
    isCriticalChrome: urgency === "critical",
    phone: d.phone.trim() || undefined,
    email: d.email.trim() || undefined,
  };

  return { deal, hint };
}
