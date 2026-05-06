export type DealUrgency = "critical" | "dueWindow" | "stable";

/** CRM importance tier (aligns with urgency in mock data) */
export type DealImportance = "critical" | "high" | "normal";

/** Property + task row for map and signals panel */
export type DealSignal = {
  id: string;
  property: string;
  address: string;
  cityState: string;
  lat: number;
  lng: number;
  contactName: string;
  phone?: string;
  email?: string;
  importance: DealImportance;
  urgency: DealUrgency;
  /** Status badge label before completion */
  statusLabel: string;
  task: string;
  due: string;
  lastActivity: string;
  nextAction: string;
  expandBullets: readonly string[];
  /** Strong alert styling when critical and not completed */
  isCriticalChrome: boolean;
};
