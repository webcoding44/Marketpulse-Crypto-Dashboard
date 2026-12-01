import type { Metadata } from "next";
import { getOverviewDashboardData } from "@/features/dashboard/overview-aggregation";
import { OverviewDashboard } from "@/features/dashboard/overview-dashboard";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getOverviewDashboardData();
  return <OverviewDashboard data={data} />;
}
