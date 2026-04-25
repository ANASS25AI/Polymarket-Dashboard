import { NextResponse } from "next/server";
import { getTraderSearchResponse } from "@/lib/traders";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const response = getTraderSearchResponse({
    domain: url.searchParams.get("domain"),
    query: url.searchParams.get("query"),
    category: url.searchParams.get("category"),
    timeframe: url.searchParams.get("timeframe"),
    sort: url.searchParams.get("sort"),
    page: url.searchParams.get("page"),
    limit: url.searchParams.get("limit"),
  });

  return NextResponse.json(response, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}