import MarketDetailClient from "@/components/market-detail-client";
import { getMarketDetailData } from "@/lib/polymarket";

interface MarketPageProps {
  params: Promise<{ marketId: string }>;
}

export default async function MarketPage({ params }: MarketPageProps) {
  const { marketId } = await params;
  const detail = await getMarketDetailData(marketId);

  return <MarketDetailClient apiPath={`/api/markets/${encodeURIComponent(marketId)}`} initialData={detail} />;
}