import DashboardClient from "@/components/dashboard-client";
import { getDashboardData } from "@/lib/polymarket";

export default async function Page() {
  const dashboard = await getDashboardData();

  return <DashboardClient initialData={dashboard} />;
}