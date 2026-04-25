import TraderLeaderboardClient from "@/components/trader-leaderboard-client";
import { getTraderSearchResponse } from "@/lib/traders";

export default async function LeaderboardPage() {
  const initialData = getTraderSearchResponse();

  return <TraderLeaderboardClient initialData={initialData} />;
}