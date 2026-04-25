import { NextResponse } from "next/server";
import { getMarketDetailData } from "@/lib/polymarket";

interface RouteContext {
  params: Promise<{ marketId: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { marketId } = await params;
  const detail = await getMarketDetailData(marketId);

  return NextResponse.json(detail);
}