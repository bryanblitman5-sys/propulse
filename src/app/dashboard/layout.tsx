import { DashboardDataProvider } from "@/components/dashboard/DashboardDataProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardDataProvider initialDeals={[]}>{children}</DashboardDataProvider>;
}

