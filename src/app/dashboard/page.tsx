import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Command map — Propulse",
  description: "Pipeline command map, deals, and live signals.",
};

export default function DashboardPage() {
  return <DashboardShell />;
}
