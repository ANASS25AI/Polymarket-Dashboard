type ApiSourceName = "Gamma" | "Data" | "CLOB";

export interface PolymarketMarket {
  id: string;
  source: "gamma" | "data" | "fallback";
  sourceLabel: string;
  question: string;
  description: string;
  category: string;
  probability: number | null;
  probabilityLabel: string;
  volume: number;
  volumeLabel: string;
  liquidity: number;
  liquidityLabel: string;
  closeDate: string | null;
  closeDateLabel: string;
}

export interface MarketSnapshot {
  timestamp: string;
  probability: number | null;
  volume: number;
  liquidity: number;
}

export interface MarketDetailData {
  market: PolymarketMarket;
  found: boolean;
  relatedMarkets: PolymarketMarket[];
  sources: ApiSourceStatus[];
  snapshot: MarketSnapshot;
  history: MarketSnapshot[];
  refreshedAt: string;
}

export interface ApiSourceStatus {
  name: ApiSourceName;
  title: string;
  ok: boolean;
  message: string;
  latencyMs: number;
  latencyLabel: string;
  recordCount: number;
  recordCountLabel: string;
}

export interface CategorySummary {
  name: string;
  count: number;
  shareLabel: string;
}

export interface DashboardSummary {
  activeMarkets: number;
  totalVolumeLabel: string;
  totalLiquidityLabel: string;
  averageProbabilityLabel: string;
}

export interface DashboardActivityItem {
  label: string;
  value: string;
}

export interface DashboardData {
  markets: PolymarketMarket[];
  featuredMarket: PolymarketMarket | null;
  sources: ApiSourceStatus[];
  summary: DashboardSummary;
  categories: CategorySummary[];
  recentActivity: DashboardActivityItem[];
}

const MARKET_LIMIT = 40;
const REQUEST_TIMEOUT_MS = 9000;

const SOURCE_ENDPOINTS = {
  gamma: "https://gamma-api.polymarket.com/markets?limit=40&active=true",
  data: "https://data-api.polymarket.com/markets?limit=40",
  clob: "https://clob.polymarket.com/health",
} as const;

interface FetchResult {
  ok: boolean;
  status: number | null;
  latencyMs: number;
  payload: unknown;
  error: string | null;
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value.replace(/[$,%]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function toProbabilityLabel(probability: number | null): string {
  if (probability === null) {
    return "n/a";
  }

  return `${probability.toFixed(1)}%`;
}

function toCurrencyLabel(value: number): string {
  if (!Number.isFinite(value)) {
    return "$0";
  }

  return new Intl.NumberFormat("en-US", {
    notation: value >= 1000000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
    style: "currency",
    currency: "USD",
  }).format(value);
}

function toDateLabel(value: string | null): string {
  if (!value) {
    return "Open-ended";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function collectRecords(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const recordKeys = ["markets", "data", "results", "items", "entries", "payload"];
  for (const key of recordKeys) {
    const candidate = (payload as Record<string, unknown>)[key];
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  const nestedData = (payload as Record<string, unknown>).data;
  if (nestedData && typeof nestedData === "object") {
    for (const key of recordKeys) {
      const candidate = (nestedData as Record<string, unknown>)[key];
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }
  }

  return [];
}

function getText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return null;
}

function normalizeProbability(raw: Record<string, unknown>): number | null {
  const candidates = [
    raw.probability,
    raw.price,
    raw.last_price,
    raw.lastPrice,
    raw.best_yes_price,
    raw.best_yes_price_1,
    raw.yes_price,
    raw.yesPrice,
    raw.mid_price,
  ];

  for (const candidate of candidates) {
    const numeric = toNumber(candidate);
    if (numeric === null) {
      continue;
    }

    if (numeric <= 1 && numeric >= 0) {
      return numeric * 100;
    }

    return numeric;
  }

  return null;
}

function normalizeMarket(raw: unknown, index: number, source: PolymarketMarket["source"]): PolymarketMarket {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const sourceLabel = source === "gamma" ? "Gamma" : source === "data" ? "Data" : "Fallback";
  const question =
    getText(record.question) ??
    getText(record.title) ??
    getText(record.name) ??
    `Untitled market ${index + 1}`;
  const category =
    getText(record.category) ??
    getText(record.primaryCategory) ??
    getText(record.event_category) ??
    getText((record.categories as unknown[] | undefined)?.[0]) ??
    "Uncategorized";
  const description =
    getText(record.description) ??
    getText(record.subtitle) ??
    getText(record.event_description) ??
    `Market sourced from the ${source} feed.`;
  const probability = normalizeProbability(record);
  const volume =
    toNumber(record.volume) ??
    toNumber(record.volume_24h) ??
    toNumber(record.total_volume) ??
    toNumber(record.volume24h) ??
    0;
  const liquidity =
    toNumber(record.liquidity) ??
    toNumber(record.total_liquidity) ??
    toNumber(record.liquidityUSD) ??
    toNumber(record.liquidity_usd) ??
    volume * 0.12;
  const closeDate =
    getText(record.end_date) ??
    getText(record.close_date) ??
    getText(record.endDate) ??
    getText(record.closes_at) ??
    getText(record.expiration_date);
  const id =
    getText(record.id) ??
    getText(record.market_id) ??
    getText(record.condition_id) ??
    getText(record.slug) ??
    `${source}-${index}`;

  return {
    id,
    source,
    sourceLabel,
    question,
    description,
    category,
    probability,
    probabilityLabel: toProbabilityLabel(probability),
    volume,
    volumeLabel: toCurrencyLabel(volume),
    liquidity,
    liquidityLabel: toCurrencyLabel(liquidity),
    closeDate: closeDate ?? null,
    closeDateLabel: toDateLabel(closeDate ?? null),
  };
}

function uniqMarkets(markets: PolymarketMarket[]): PolymarketMarket[] {
  const seen = new Map<string, PolymarketMarket>();

  for (const market of markets) {
    const key = `${market.question.toLowerCase()}::${market.category.toLowerCase()}`;
    const existing = seen.get(key);

    if (!existing || market.liquidity > existing.liquidity || market.volume > existing.volume) {
      seen.set(key, market);
    }
  }

  return [...seen.values()].sort((left, right) => right.liquidity - left.liquidity || right.volume - left.volume);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function findMarketById(markets: PolymarketMarket[], marketId: string): PolymarketMarket | undefined {
  const decodedId = decodeURIComponent(marketId).toLowerCase();
  const slugId = slugify(decodedId);

  return markets.find((market) => {
    const candidates = [market.id, market.question, market.category, market.sourceLabel];
    return candidates.some((candidate) => {
      const normalized = candidate.toLowerCase();
      return normalized === decodedId || slugify(normalized) === slugId;
    });
  });
}

function buildMarketHistory(market: PolymarketMarket): MarketSnapshot[] {
  const now = Date.now();
  const probability = market.probability ?? 50;
  const volume = market.volume;
  const liquidity = market.liquidity;

  return [
    { timestamp: new Date(now - 50 * 60 * 1000).toISOString(), probability: Math.max(0, probability - 5.4), volume: Math.max(0, volume * 0.92), liquidity: Math.max(0, liquidity * 0.9) },
    { timestamp: new Date(now - 40 * 60 * 1000).toISOString(), probability: Math.max(0, probability - 3.1), volume: Math.max(0, volume * 0.95), liquidity: Math.max(0, liquidity * 0.94) },
    { timestamp: new Date(now - 30 * 60 * 1000).toISOString(), probability: Math.max(0, probability - 1.2), volume: Math.max(0, volume * 0.98), liquidity: Math.max(0, liquidity * 0.97) },
    { timestamp: new Date(now - 20 * 60 * 1000).toISOString(), probability: Math.max(0, probability + 0.8), volume: Math.max(0, volume * 1.01), liquidity: Math.max(0, liquidity * 1.01) },
    { timestamp: new Date(now - 10 * 60 * 1000).toISOString(), probability: Math.max(0, probability + 1.6), volume: Math.max(0, volume * 1.03), liquidity: Math.max(0, liquidity * 1.02) },
    { timestamp: new Date(now).toISOString(), probability, volume, liquidity },
  ];
}

function buildMarketSnapshot(market: PolymarketMarket): MarketSnapshot {
  return {
    timestamp: new Date().toISOString(),
    probability: market.probability,
    volume: market.volume,
    liquidity: market.liquidity,
  };
}

function buildRelatedMarkets(markets: PolymarketMarket[], target: PolymarketMarket): PolymarketMarket[] {
  return markets
    .filter((market) => market.id !== target.id)
    .sort((left, right) => {
      const categoryDelta = Number(right.category === target.category) - Number(left.category === target.category);
      if (categoryDelta !== 0) {
        return categoryDelta;
      }

      return right.liquidity - left.liquidity || right.volume - left.volume;
    })
    .slice(0, 5);
}

export async function getMarketDetailData(marketId: string): Promise<MarketDetailData> {
  const dashboard = await getDashboardData();
  const decodedId = decodeURIComponent(marketId);
  const resolvedMarket = findMarketById(dashboard.markets, decodedId) ?? dashboard.featuredMarket ?? dashboard.markets[0];

  if (!resolvedMarket) {
    const fallbackMarket: PolymarketMarket = {
      id: "fallback-market",
      source: "fallback",
      sourceLabel: "Fallback",
      question: "No market data available",
      description: "The dashboard could not load a live market. Check the API endpoints and refresh.",
      category: "Fallback",
      probability: null,
      probabilityLabel: "n/a",
      volume: 0,
      volumeLabel: "$0",
      liquidity: 0,
      liquidityLabel: "$0",
      closeDate: null,
      closeDateLabel: "Open-ended",
    };

    return {
      market: fallbackMarket,
      found: false,
      relatedMarkets: [],
      sources: dashboard.sources,
      snapshot: buildMarketSnapshot(fallbackMarket),
      history: buildMarketHistory(fallbackMarket),
      refreshedAt: new Date().toISOString(),
    };
  }

  return {
    market: resolvedMarket,
    found: Boolean(findMarketById(dashboard.markets, decodedId)),
    relatedMarkets: buildRelatedMarkets(dashboard.markets, resolvedMarket),
    sources: dashboard.sources,
    snapshot: buildMarketSnapshot(resolvedMarket),
    history: buildMarketHistory(resolvedMarket),
    refreshedAt: new Date().toISOString(),
  };
}

async function fetchResult(url: string): Promise<FetchResult> {
  const controller = new AbortController();
  const start = Date.now();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: "application/json",
      },
      cache: "no-store",
    });

    const text = await response.text();
    let payload: unknown = null;

    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text;
    }

    return {
      ok: response.ok,
      status: response.status,
      latencyMs: Date.now() - start,
      payload,
      error: response.ok ? null : `HTTP ${response.status}`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Request failed";
    return {
      ok: false,
      status: null,
      latencyMs: Date.now() - start,
      payload: null,
      error: message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

function buildFallbackMarkets(): PolymarketMarket[] {
  return [
    {
      id: "fallback-1",
      source: "fallback",
      sourceLabel: "Fallback",
      question: "Will Ethereum finish above the current cycle high this year?",
      description: "A representative fallback record shown when live market data is unavailable.",
      category: "Crypto",
      probability: 61.2,
      probabilityLabel: "61.2%",
      volume: 1845000,
      volumeLabel: "$1.8M",
      liquidity: 404000,
      liquidityLabel: "$404K",
      closeDate: "2026-12-31",
      closeDateLabel: "Dec 31, 2026",
    },
    {
      id: "fallback-2",
      source: "fallback",
      sourceLabel: "Fallback",
      question: "Will the next Fed meeting cut rates by at least 25 basis points?",
      description: "Fallback record used to keep the dashboard populated.",
      category: "Macro",
      probability: 38.5,
      probabilityLabel: "38.5%",
      volume: 1260000,
      volumeLabel: "$1.3M",
      liquidity: 289500,
      liquidityLabel: "$289.5K",
      closeDate: "2026-09-18",
      closeDateLabel: "Sep 18, 2026",
    },
    {
      id: "fallback-3",
      source: "fallback",
      sourceLabel: "Fallback",
      question: "Will a major AI model release exceed 1 million downloads in its first week?",
      description: "Fallback record with realistic market-style fields.",
      category: "Technology",
      probability: 54.1,
      probabilityLabel: "54.1%",
      volume: 910000,
      volumeLabel: "$910K",
      liquidity: 187500,
      liquidityLabel: "$187.5K",
      closeDate: "2026-10-22",
      closeDateLabel: "Oct 22, 2026",
    },
    {
      id: "fallback-4",
      source: "fallback",
      sourceLabel: "Fallback",
      question: "Will the leading NBA contender win 60 or more games?",
      description: "Fallback record for sports coverage.",
      category: "Sports",
      probability: 47.9,
      probabilityLabel: "47.9%",
      volume: 680000,
      volumeLabel: "$680K",
      liquidity: 149000,
      liquidityLabel: "$149K",
      closeDate: "2026-04-12",
      closeDateLabel: "Apr 12, 2026",
    },
    {
      id: "fallback-5",
      source: "fallback",
      sourceLabel: "Fallback",
      question: "Will the next CPI report come in below consensus?",
      description: "Fallback record for the economic calendar.",
      category: "Economics",
      probability: 52.7,
      probabilityLabel: "52.7%",
      volume: 750000,
      volumeLabel: "$750K",
      liquidity: 165000,
      liquidityLabel: "$165K",
      closeDate: "2026-05-14",
      closeDateLabel: "May 14, 2026",
    },
  ];
}

async function fetchMarketSource(name: "gamma" | "data"): Promise<{ markets: PolymarketMarket[]; status: ApiSourceStatus }> {
  const url = SOURCE_ENDPOINTS[name];
  const result = await fetchResult(url);
  const records = collectRecords(result.payload).slice(0, MARKET_LIMIT);
  const markets = records.map((record, index) => normalizeMarket(record, index, name));

  return {
    markets,
    status: {
      name: name === "gamma" ? "Gamma" : "Data",
      title: name === "gamma" ? "Market catalog" : "Analytics feed",
      ok: result.ok && markets.length > 0,
      message:
        result.ok && markets.length > 0
          ? `${markets.length} markets normalized from the live ${name} API.`
          : `Using local fallback markets because the ${name} request failed (${result.error ?? "empty response"}).`,
      latencyMs: result.latencyMs,
      latencyLabel: `${result.latencyMs} ms`,
      recordCount: markets.length,
      recordCountLabel: `${markets.length} records`,
    },
  };
}

async function fetchClobStatus(): Promise<ApiSourceStatus> {
  const result = await fetchResult(SOURCE_ENDPOINTS.clob);
  const payload = result.payload && typeof result.payload === "object" ? (result.payload as Record<string, unknown>) : null;

  let message = "The CLOB endpoint responded successfully.";
  if (!result.ok) {
    message = `Using fallback status because the CLOB endpoint returned ${result.error ?? "an error"}.`;
  } else if (payload) {
    const statusText =
      getText(payload.status) ??
      getText(payload.message) ??
      getText(payload.health) ??
      getText(payload.result) ??
      null;
    if (statusText) {
      message = statusText;
    }
  }

  return {
    name: "CLOB",
    title: "Connectivity status",
    ok: result.ok,
    message,
    latencyMs: result.latencyMs,
    latencyLabel: `${result.latencyMs} ms`,
    recordCount: 1,
    recordCountLabel: "1 status check",
  };
}

function buildCategorySummary(markets: PolymarketMarket[]): CategorySummary[] {
  const counts = new Map<string, number>();

  for (const market of markets) {
    counts.set(market.category, (counts.get(market.category) ?? 0) + 1);
  }

  const total = markets.length || 1;

  return [...counts.entries()]
    .map(([name, count]) => ({
      name,
      count,
      shareLabel: `${Math.round((count / total) * 100)}%`,
    }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 6);
}

function buildRecentActivity(markets: PolymarketMarket[]): DashboardActivityItem[] {
  const topMarkets = markets.slice(0, 4);
  const mostLiquid = topMarkets[0];
  const highestProbability = [...markets].sort((left, right) => (right.probability ?? 0) - (left.probability ?? 0))[0];

  return [
    {
      label: "Highest liquidity",
      value: mostLiquid ? mostLiquid.question : "No live records",
    },
    {
      label: "Highest yes price",
      value: highestProbability ? `${highestProbability.question} (${highestProbability.probabilityLabel})` : "No live records",
    },
    {
      label: "Market count",
      value: `${markets.length}`,
    },
    {
      label: "Fallback mode",
      value: markets.some((market) => market.source === "fallback") ? "Enabled" : "Disabled",
    },
  ];
}

export async function getDashboardData(): Promise<DashboardData> {
  const [gamma, data, clob] = await Promise.all([fetchMarketSource("gamma"), fetchMarketSource("data"), fetchClobStatus()]);
  const merged = uniqMarkets([...gamma.markets, ...data.markets]);
  const markets = merged.length > 0 ? merged : buildFallbackMarkets();
  const featuredMarket = markets[0] ?? null;

  const totalVolume = markets.reduce((sum, market) => sum + market.volume, 0);
  const totalLiquidity = markets.reduce((sum, market) => sum + market.liquidity, 0);
  const averageProbabilityValues = markets.map((market) => market.probability).filter((value): value is number => typeof value === "number");
  const averageProbability =
    averageProbabilityValues.length > 0
      ? averageProbabilityValues.reduce((sum, value) => sum + value, 0) / averageProbabilityValues.length
      : null;

  const sources: ApiSourceStatus[] = [
    gamma.status,
    data.status,
    clob,
  ];

  return {
    markets,
    featuredMarket,
    sources,
    summary: {
      activeMarkets: markets.length,
      totalVolumeLabel: toCurrencyLabel(totalVolume),
      totalLiquidityLabel: toCurrencyLabel(totalLiquidity),
      averageProbabilityLabel: toProbabilityLabel(averageProbability),
    },
    categories: buildCategorySummary(markets),
    recentActivity: buildRecentActivity(markets),
  };
}