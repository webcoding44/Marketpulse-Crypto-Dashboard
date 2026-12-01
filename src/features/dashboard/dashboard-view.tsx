import { OverviewDashboard } from "./overview-dashboard";
import { getOverviewDashboardData } from "./overview-aggregation";

export async function DashboardView() {
  const data = await getOverviewDashboardData();
  return <OverviewDashboard data={data} />;
}
