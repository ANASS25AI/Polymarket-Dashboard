export type TraderDomain = "crypto" | "forex" | "stocks" | "defi" | "commodities" | "options";
export type TraderTimeframe = "24h" | "7d" | "30d" | "90d" | "all";
export type TraderSortKey = "profit" | "roi" | "win_rate" | "consistency" | "score";
export type TraderCategoryKey =
  | "crypto_markets"
  | "forex_markets"
  | "stocks_markets"
  | "defi_markets"
  | "commodities_markets"
  | "options_markets"
  | "weather_markets"
  | "politics_markets"
  | "sports_markets"
  | "macro_markets";
export type TraderSearchMode = "category-leaderboard" | "user-search" | "default-search";

export interface TraderCategoryPerformance {
  category: TraderCategoryKey;
  win_rate: number;
  total_profit: number;
  number_of_trades: number;
  sharpe_ratio: number;
  max_drawdown: number;
  normalized_profit: number;
  roi: number;
}

export interface TraderRecord {
  username: string;
  domain: TraderDomain;
  domains: TraderDomain[];
  categories: TraderCategoryKey[];
  strategy: string;
  bio: string;
  total_profit: number;
  normalized_profit: number;
  roi: number;
  max_drawdown: number;
  win_rate: number;
  number_of_trades: number;
  score: number;
  timeframe: TraderTimeframe;
  last_active: string;
  rank: number;
  categoryPerformance: Partial<Record<TraderCategoryKey, TraderCategoryPerformance>>;
}

export interface TraderLeaderboardQuery {
  domain?: string | null;
  query?: string | null;
  timeframe?: string | null;
  sort?: string | null;
  page?: string | number | null;
  limit?: string | number | null;
}

export interface TraderLeaderboardResponse {
  items: TraderRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  sort: TraderSortKey;
  timeframe: TraderTimeframe;
  domain: TraderDomain | "all";
  category: TraderCategoryKey | null;
  categoryLabel: string | null;
  query: string;
  mode: TraderSearchMode;
  searchSource: "category" | "user" | "keyword" | "default";
  classification: TraderQueryClassification;
  updatedAt: string;
}

export interface TraderQueryClassification {
  mode: TraderSearchMode;
  category: TraderCategoryKey | null;
  categoryLabel: string | null;
  matchedCategory: boolean;
  matchedUser: boolean;
  searchText: string;
}

export interface TraderRankingWeights {
  profit: number;
  roi: number;
  win_rate: number;
  sharpe_ratio: number;
  number_of_trades: number;
  max_drawdown: number;
}

export interface TraderSearchOptions {
  domain?: string | null;
  query?: string | null;
  category?: string | null;
  timeframe?: string | null;
  sort?: string | null;
  page?: string | number | null;
  limit?: string | number | null;
  weights?: Partial<TraderRankingWeights>;
}

export const DEFAULT_RANKING_WEIGHTS: TraderRankingWeights = {
  profit: 0.4,
  roi: 0.25,
  win_rate: 0.2,
  sharpe_ratio: 0.1,
  number_of_trades: 0.05,
  max_drawdown: 0.1,
};

interface TraderSeed {
  username: string;
  domains: TraderDomain[];
  categories?: TraderCategoryKey[];
  strategy: string;
  bio: string;
  profit30d: number;
  roi: number;
  max_drawdown: number;
  win_rate: number;
  number_of_trades: number;
  last_active: string;
}

const TRADER_SEEDS: TraderSeed[] = [
  {
    username: "alpha_surge",
    domains: ["crypto", "defi"],
    strategy: "Momentum scalping across liquid altcoin pairs",
    bio: "Pairs breakout setups with short-horizon liquidity sweeps.",
    profit30d: 182400,
    roi: 42.8,
    max_drawdown: 6.4,
    win_rate: 68.2,
    number_of_trades: 314,
    last_active: "2026-04-25T11:30:00Z",
  },
  {
    username: "pips_and_charts",
    domains: ["forex"],
    strategy: "London session swing trading on majors",
    bio: "Combines macro catalysts with mean reversion entries.",
    profit30d: 154200,
    roi: 31.6,
    max_drawdown: 4.8,
    win_rate: 72.1,
    number_of_trades: 221,
    last_active: "2026-04-25T10:12:00Z",
  },
  {
    username: "delta_edge",
    domains: ["stocks", "options"],
    strategy: "Event-driven options spreads",
    bio: "Targets earnings volatility and post-event drift.",
    profit30d: 211600,
    roi: 36.9,
    max_drawdown: 7.9,
    win_rate: 64.4,
    number_of_trades: 187,
    last_active: "2026-04-24T19:40:00Z",
  },
  {
    username: "defi_hedger",
    domains: ["defi", "crypto"],
    strategy: "Liquidity mining overlays and hedged perp exposure",
    bio: "Balances volatile upside with structured downside protection.",
    profit30d: 133800,
    roi: 29.4,
    max_drawdown: 3.7,
    win_rate: 70.8,
    number_of_trades: 268,
    last_active: "2026-04-25T08:05:00Z",
  },
  {
    username: "macro_flux",
    domains: ["forex", "commodities"],
    strategy: "Macro swing trading on rates and commodity shocks",
    bio: "Leans on correlation shifts and central bank surprises.",
    profit30d: 194900,
    roi: 28.2,
    max_drawdown: 5.2,
    win_rate: 66.9,
    number_of_trades: 175,
    last_active: "2026-04-25T06:50:00Z",
  },
  {
    username: "quiet_gamma",
    domains: ["stocks"],
    strategy: "Low-turnover equity swing book",
    bio: "Captures multi-day trend continuation with tight risk.",
    profit30d: 98600,
    roi: 24.1,
    max_drawdown: 2.9,
    win_rate: 76.4,
    number_of_trades: 94,
    last_active: "2026-04-24T23:10:00Z",
  },
  {
    username: "range_reclaimer",
    domains: ["crypto"],
    strategy: "Range fade on majors and L2 rotation",
    bio: "Favors fading overextended moves in volatile markets.",
    profit30d: 76800,
    roi: 21.3,
    max_drawdown: 4.4,
    win_rate: 73.5,
    number_of_trades: 143,
    last_active: "2026-04-25T12:18:00Z",
  },
  {
    username: "fx_orbit",
    domains: ["forex"],
    strategy: "Multi-session momentum with news filters",
    bio: "Uses session overlaps and volatility clustering.",
    profit30d: 120400,
    roi: 26.8,
    max_drawdown: 5.9,
    win_rate: 61.8,
    number_of_trades: 198,
    last_active: "2026-04-25T09:44:00Z",
  },
  {
    username: "chartsmith",
    domains: ["stocks", "crypto"],
    strategy: "Breakout confirmation and trend continuation",
    bio: "Trades price structure with volume confirmation.",
    profit30d: 167500,
    roi: 33.2,
    max_drawdown: 6.1,
    win_rate: 67.3,
    number_of_trades: 254,
    last_active: "2026-04-24T21:18:00Z",
  },
  {
    username: "carry_curve",
    domains: ["commodities", "forex"],
    strategy: "Carry trade rotation across rates-sensitive assets",
    bio: "Pairs yield carry with event risk control.",
    profit30d: 142300,
    roi: 27.5,
    max_drawdown: 3.4,
    win_rate: 69.1,
    number_of_trades: 121,
    last_active: "2026-04-25T07:28:00Z",
  },
  {
    username: "ethereal_flow",
    domains: ["defi"],
    strategy: "DeFi rotations and liquidity rebalancing",
    bio: "Specializes in protocol beta and token unlock cycles.",
    profit30d: 112900,
    roi: 30.6,
    max_drawdown: 4.9,
    win_rate: 65.5,
    number_of_trades: 177,
    last_active: "2026-04-25T03:34:00Z",
  },
  {
    username: "stat_tiger",
    domains: ["stocks"],
    strategy: "Quantified earnings drift strategies",
    bio: "Blends fundamentals with post-earnings momentum.",
    profit30d: 173100,
    roi: 35.8,
    max_drawdown: 8.2,
    win_rate: 62.7,
    number_of_trades: 203,
    last_active: "2026-04-25T05:17:00Z",
  },
  {
    username: "noisy_neutral",
    domains: ["crypto", "stocks"],
    strategy: "Rapid mean reversion with microstructure filters",
    bio: "Targets short-lived dislocations in highly traded names.",
    profit30d: 88400,
    roi: 18.9,
    max_drawdown: 2.1,
    win_rate: 78.8,
    number_of_trades: 411,
    last_active: "2026-04-24T18:50:00Z",
  },
  {
    username: "vol_surface",
    domains: ["options"],
    strategy: "Volatility surface arbitrage and dispersion",
    bio: "Explores relative value across expiries and strikes.",
    profit30d: 243400,
    roi: 39.7,
    max_drawdown: 9.4,
    win_rate: 60.2,
    number_of_trades: 136,
    last_active: "2026-04-25T08:49:00Z",
  },
  {
    username: "macro_miner",
    domains: ["forex", "crypto"],
    strategy: "Macro first, execution second",
    bio: "Tracks CPI, payrolls, and rate differentials into crosses.",
    profit30d: 129600,
    roi: 24.8,
    max_drawdown: 4.7,
    win_rate: 67.6,
    number_of_trades: 149,
    last_active: "2026-04-25T09:02:00Z",
  },
  {
    username: "orderflow_owl",
    domains: ["crypto"],
    strategy: "Order-flow scalping and liquidity sweeps",
    bio: "Focuses on tape speed and imbalance absorption.",
    profit30d: 101200,
    roi: 22.4,
    max_drawdown: 5.5,
    win_rate: 71.3,
    number_of_trades: 347,
    last_active: "2026-04-25T12:05:00Z",
  },
  {
    username: "swing_lattice",
    domains: ["stocks", "commodities"],
    strategy: "Swing allocations around macro rotation",
    bio: "Uses staged entries across correlated sectors.",
    profit30d: 137800,
    roi: 26.1,
    max_drawdown: 3.9,
    win_rate: 68.8,
    number_of_trades: 116,
    last_active: "2026-04-24T22:24:00Z",
  },
  {
    username: "volatility_vixen",
    domains: ["options", "stocks"],
    strategy: "Event volatility and covered structures",
    bio: "Targets premium-rich setups while limiting tail risk.",
    profit30d: 186700,
    roi: 34.6,
    max_drawdown: 6.8,
    win_rate: 63.9,
    number_of_trades: 158,
    last_active: "2026-04-25T04:11:00Z",
  },
  {
    username: "defi_depth",
    domains: ["defi", "stocks"],
    strategy: "On-chain catalyst trading",
    bio: "Maps token unlocks and protocol incentives to entries.",
    profit30d: 92300,
    roi: 20.4,
    max_drawdown: 2.7,
    win_rate: 75.1,
    number_of_trades: 208,
    last_active: "2026-04-25T08:55:00Z",
  },
  {
    username: "carry_crane",
    domains: ["commodities"],
    strategy: "Seasonal commodity spreads",
    bio: "Trades inventory cycles and seasonal supply dislocations.",
    profit30d: 111500,
    roi: 23.7,
    max_drawdown: 4.1,
    win_rate: 66.2,
    number_of_trades: 88,
    last_active: "2026-04-24T20:30:00Z",
  },
  {
    username: "basis_runner",
    domains: ["crypto", "forex"],
    strategy: "Basis trades and funding-rate divergence",
    bio: "Looks for structural inefficiencies in perp markets.",
    profit30d: 214800,
    roi: 41.5,
    max_drawdown: 7.1,
    win_rate: 65.9,
    number_of_trades: 279,
    last_active: "2026-04-25T11:58:00Z",
  },
  {
    username: "stock_omega",
    domains: ["stocks"],
    strategy: "Large-cap trend continuation",
    bio: "Prefers liquid leaders and staged adds on strength.",
    profit30d: 158900,
    roi: 29.8,
    max_drawdown: 3.3,
    win_rate: 70.4,
    number_of_trades: 132,
    last_active: "2026-04-24T17:44:00Z",
  },
  {
    username: "fx_anchor",
    domains: ["forex", "commodities"],
    strategy: "Macro carry and cross-asset confirmation",
    bio: "Combines rate spreads with commodity-linked FX flows.",
    profit30d: 97800,
    roi: 19.6,
    max_drawdown: 2.4,
    win_rate: 74.5,
    number_of_trades: 109,
    last_active: "2026-04-25T02:12:00Z",
  },
  {
    username: "degen_diversified",
    domains: ["crypto", "defi"],
    strategy: "Aggressive rotation across high-beta narratives",
    bio: "High activity book with tight stop discipline.",
    profit30d: 165400,
    roi: 38.1,
    max_drawdown: 9.8,
    win_rate: 58.6,
    number_of_trades: 493,
    last_active: "2026-04-25T12:22:00Z",
  },
  {
    username: "storm_signal",
    domains: ["commodities"],
    categories: ["weather_markets"],
    strategy: "Weather-driven forecast positions and crop risk hedges",
    bio: "Ranks storm and temperature market risk using newsflow and model updates.",
    profit30d: 89400,
    roi: 19.8,
    max_drawdown: 2.6,
    win_rate: 71.2,
    number_of_trades: 164,
    last_active: "2026-04-25T08:13:00Z",
  },
  {
    username: "policy_pulse",
    domains: ["stocks"],
    categories: ["politics_markets"],
    strategy: "Politics and policy catalyst trading",
    bio: "Tracks elections, legislation, and polling shifts for momentum edges.",
    profit30d: 121700,
    roi: 24.3,
    max_drawdown: 3.2,
    win_rate: 69.4,
    number_of_trades: 138,
    last_active: "2026-04-25T09:38:00Z",
  },
  {
    username: "climate_vector",
    domains: ["commodities", "forex"],
    categories: ["weather_markets", "macro_markets"],
    strategy: "Climate shocks and rate-sensitive weather hedges",
    bio: "Combines macro tape with weather scenario pricing.",
    profit30d: 108300,
    roi: 22.7,
    max_drawdown: 4.1,
    win_rate: 67.1,
    number_of_trades: 152,
    last_active: "2026-04-25T10:46:00Z",
  },
  {
    username: "election_edge",
    domains: ["stocks", "options"],
    categories: ["politics_markets", "stocks_markets"],
    strategy: "Election volatility and policy repricing",
    bio: "Uses prediction-market signals and implied volatility spreads.",
    profit30d: 132500,
    roi: 27.9,
    max_drawdown: 5.6,
    win_rate: 64.8,
    number_of_trades: 117,
    last_active: "2026-04-25T12:08:00Z",
  },
];

const DOMAIN_SET = new Set<TraderDomain>(["crypto", "forex", "stocks", "defi", "commodities", "options"]);
const SORT_SET = new Set<TraderSortKey>(["profit", "roi", "win_rate", "consistency", "score"]);
const TIMEFRAME_DAYS: Record<TraderTimeframe, number> = {
  "24h": 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
  all: 90,
};

const CATEGORY_CONFIG: Array<{ key: TraderCategoryKey; label: string; aliases: string[] }> = [
  { key: "crypto_markets", label: "Crypto markets", aliases: ["crypto", "crypto markets", "btc", "eth", "blockchain", "web3", "defi"] },
  { key: "forex_markets", label: "Forex markets", aliases: ["forex", "fx", "currency", "currencies", "major pairs"] },
  { key: "stocks_markets", label: "Stocks markets", aliases: ["stocks", "equities", "equity", "shares", "earnings"] },
  { key: "defi_markets", label: "DeFi markets", aliases: ["defi", "dex", "on-chain", "liquidity mining"] },
  { key: "commodities_markets", label: "Commodities markets", aliases: ["commodities", "gold", "oil", "copper", "energy"] },
  { key: "options_markets", label: "Options markets", aliases: ["options", "volatility", "calls", "puts", "options flow"] },
  { key: "weather_markets", label: "Weather markets", aliases: ["weather", "climate", "storm", "rain", "temperature", "prediction"] },
  { key: "politics_markets", label: "Politics markets", aliases: ["politics", "election", "policy", "government", "vote"] },
  { key: "sports_markets", label: "Sports markets", aliases: ["sports", "nba", "nfl", "soccer", "mlb", "match"] },
  { key: "macro_markets", label: "Macro markets", aliases: ["macro", "rates", "inflation", "cpi", "fed", "economics"] },
];

const CATEGORY_LOOKUP = new Map<TraderCategoryKey, { label: string; aliases: string[] }>(
  CATEGORY_CONFIG.map((entry) => [entry.key, { label: entry.label, aliases: entry.aliases }]),
);

function domainToCategoryKey(domain: TraderDomain): TraderCategoryKey {
  switch (domain) {
    case "crypto":
      return "crypto_markets";
    case "forex":
      return "forex_markets";
    case "stocks":
      return "stocks_markets";
    case "defi":
      return "defi_markets";
    case "commodities":
      return "commodities_markets";
    case "options":
      return "options_markets";
  }
}

function normalizeCategoryKey(value: string | null | undefined): TraderCategoryKey | null {
  if (!value) {
    return null;
  }

  const normalized = normalizeText(value).replace(/\s+/g, "_");
  if (CATEGORY_LOOKUP.has(normalized as TraderCategoryKey)) {
    return normalized as TraderCategoryKey;
  }

  const matched = CATEGORY_CONFIG.find((entry) =>
    entry.aliases.some((alias) => normalized === normalizeText(alias).replace(/\s+/g, "_")),
  );

  return matched?.key ?? null;
}

export function traderCategoryLabel(category: TraderCategoryKey | null | undefined): string {
  if (!category) {
    return "All categories";
  }

  return CATEGORY_LOOKUP.get(category)?.label ?? category.replace(/_/g, " ");
}

export function classifyTraderQuery(query: string): TraderQueryClassification {
  const searchText = normalizeText(query);

  if (!searchText) {
    return {
      mode: "default-search",
      category: null,
      categoryLabel: null,
      matchedCategory: false,
      matchedUser: false,
      searchText,
    };
  }

  const categoryMatch = CATEGORY_CONFIG.find((entry) =>
    entry.aliases.some((alias) => searchText.includes(normalizeText(alias))),
  );

  if (categoryMatch) {
    return {
      mode: "category-leaderboard",
      category: categoryMatch.key,
      categoryLabel: categoryMatch.label,
      matchedCategory: true,
      matchedUser: false,
      searchText,
    };
  }

  const matchedUser = TRADER_SEEDS.some((seed) => normalizeText(seed.username).includes(searchText));

  return {
    mode: matchedUser ? "user-search" : "default-search",
    category: null,
    categoryLabel: null,
    matchedCategory: false,
    matchedUser,
    searchText,
  };
}

export function listTraderCategories(): TraderCategoryKey[] {
  return CATEGORY_CONFIG.map((entry) => entry.key);
}

function clampNumber(value: number, minimum = 0, maximum = Number.POSITIVE_INFINITY): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeText(value: string): string {
  return value.toLowerCase().trim();
}

function normalizeDomain(value: string | null | undefined): TraderDomain | "all" {
  if (!value) {
    return "all";
  }

  const normalized = normalizeText(value);
  return DOMAIN_SET.has(normalized as TraderDomain) ? (normalized as TraderDomain) : "all";
}

function normalizeTimeframe(value: string | null | undefined): TraderTimeframe {
  if (!value) {
    return "30d";
  }

  const normalized = normalizeText(value) as TraderTimeframe;
  return normalized in TIMEFRAME_DAYS ? normalized : "30d";
}

function normalizeSort(value: string | null | undefined): TraderSortKey {
  if (!value) {
    return "profit";
  }

  const normalized = normalizeText(value) as TraderSortKey;
  return SORT_SET.has(normalized) ? normalized : "profit";
}

function normalizePage(value: string | number | null | undefined): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(value ?? "1", 10);
  return clampNumber(Number.isFinite(parsed) ? Math.floor(parsed) : 1, 1);
}

function normalizeLimit(value: string | number | null | undefined): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(value ?? "10", 10);
  return clampNumber(Number.isFinite(parsed) ? Math.floor(parsed) : 10, 1, 50);
}

function normalizeTrader(seed: TraderSeed, timeframe: TraderTimeframe): TraderRecord {
  const days = TIMEFRAME_DAYS[timeframe];
  const scale = days / 30;
  const totalProfit = Math.round(seed.profit30d * scale);
  const normalizedProfit = totalProfit / days;
  const categories = seed.categories ?? seed.domains.map(domainToCategoryKey);
  const categoryPerformance = buildCategoryPerformance(seed, {
    totalProfit,
    normalizedProfit,
    days,
    scale,
  });

  return {
    username: seed.username,
    domain: seed.domains[0],
    domains: seed.domains,
    categories,
    strategy: seed.strategy,
    bio: seed.bio,
    total_profit: totalProfit,
    normalized_profit: normalizedProfit,
    roi: seed.roi,
    max_drawdown: seed.max_drawdown,
    win_rate: seed.win_rate,
    number_of_trades: Math.max(1, Math.round(seed.number_of_trades * scale)),
    score: 0,
    timeframe,
    last_active: seed.last_active,
    rank: 0,
    categoryPerformance,
  };
}

function buildCategoryPerformance(
  seed: TraderSeed,
  context: {
    totalProfit: number;
    normalizedProfit: number;
    days: number;
    scale: number;
  },
): Partial<Record<TraderCategoryKey, TraderCategoryPerformance>> {
  const categories = seed.categories ?? seed.domains.map(domainToCategoryKey);
  const result: Partial<Record<TraderCategoryKey, TraderCategoryPerformance>> = {};

  for (const category of categories) {
    const affinity = seed.categories?.includes(category) ? 1 : 0.88;
    const profit = Math.round(context.totalProfit * affinity);
    const profitPerDay = profit / Math.max(1, context.days);
    const roi = Number((seed.roi * (0.95 + affinity * 0.08)).toFixed(1));
    const winRate = Number(clampNumber(seed.win_rate * (0.97 + affinity * 0.04), 35, 99).toFixed(1));
    const trades = Math.max(1, Math.round(seed.number_of_trades * context.scale * (0.92 + affinity * 0.1)));
    const drawdown = Number(clampNumber(seed.max_drawdown * (1.04 - affinity * 0.1), 0.3, 25).toFixed(1));
    const sharpeRatio = Number(((winRate / 20) - drawdown / 12 + affinity * 0.65).toFixed(2));

    result[category] = {
      category,
      win_rate: winRate,
      total_profit: profit,
      number_of_trades: trades,
      sharpe_ratio: sharpeRatio,
      max_drawdown: drawdown,
      normalized_profit: profitPerDay,
      roi,
    };
  }

  return result;
}

function normalizeRange(values: number[]): (value: number) => number {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  return (value: number) => (value - min) / span;
}

function extractPerformance(trader: TraderRecord, category: TraderCategoryKey | null): TraderCategoryPerformance {
  if (category && trader.categoryPerformance[category]) {
    return trader.categoryPerformance[category] as TraderCategoryPerformance;
  }

  return {
    category: category ?? domainToCategoryKey(trader.domain),
    win_rate: trader.win_rate,
    total_profit: trader.total_profit,
    number_of_trades: trader.number_of_trades,
    sharpe_ratio: Number(((trader.win_rate / 18) - trader.max_drawdown / 14 + trader.roi / 40).toFixed(2)),
    max_drawdown: trader.max_drawdown,
    normalized_profit: trader.normalized_profit,
    roi: trader.roi,
  };
}

function calculateTraderScore(
  profile: TraderCategoryPerformance,
  sort: TraderSortKey,
  weights: TraderRankingWeights,
  normalization: {
    profit: (value: number) => number;
    roi: (value: number) => number;
    winRate: (value: number) => number;
    sharpe: (value: number) => number;
    trades: (value: number) => number;
    drawdown: (value: number) => number;
  },
): number {
  const normalizedProfit = normalization.profit(profile.normalized_profit);
  const normalizedRoi = normalization.roi(profile.roi);
  const normalizedWinRate = normalization.winRate(profile.win_rate);
  const normalizedSharpe = normalization.sharpe(profile.sharpe_ratio);
  const normalizedTrades = normalization.trades(profile.number_of_trades);
  const normalizedDrawdown = normalization.drawdown(profile.max_drawdown);
  const tradeConfidence = clampNumber(Math.log10(profile.number_of_trades + 1) / 2, 0.35, 1);
  const lowTradePenalty = profile.number_of_trades < 25 ? 0.14 : 0;

  if (sort === "roi") {
    return Number((normalizedRoi * 0.55 + normalizedWinRate * 0.2 + normalizedSharpe * 0.15 + normalizedTrades * 0.1 - normalizedDrawdown * 0.1).toFixed(6));
  }

  if (sort === "win_rate") {
    return Number((normalizedWinRate * 0.55 + normalizedSharpe * 0.2 + normalizedProfit * 0.15 + normalizedTrades * 0.1 - normalizedDrawdown * 0.1).toFixed(6));
  }

  if (sort === "consistency") {
    return Number(((1 - normalizedDrawdown) * 0.5 + normalizedSharpe * 0.25 + normalizedWinRate * 0.2 + normalizedTrades * 0.05).toFixed(6));
  }

  if (sort === "score") {
    return Number(
      ((
        weights.profit * normalizedProfit +
        weights.roi * normalizedRoi +
        weights.win_rate * normalizedWinRate +
        weights.sharpe_ratio * normalizedSharpe +
        weights.number_of_trades * normalizedTrades -
        weights.max_drawdown * normalizedDrawdown -
        lowTradePenalty
      ) * tradeConfidence).toFixed(6),
    );
  }

  return Number(
    ((
      weights.profit * normalizedProfit +
      weights.roi * normalizedRoi +
      weights.win_rate * normalizedWinRate +
      weights.sharpe_ratio * normalizedSharpe +
      weights.number_of_trades * normalizedTrades -
      weights.max_drawdown * normalizedDrawdown -
      lowTradePenalty
    ) * tradeConfidence).toFixed(6),
  );
}

function matchUserSearch(trader: TraderRecord, query: string): boolean {
  if (!query) {
    return true;
  }

  const queryTokens = query.split(/\s+/).filter(Boolean);
  const haystack = [
    trader.username,
    trader.domain,
    trader.domains.join(" "),
    trader.categories.join(" "),
    trader.strategy,
    trader.bio,
    trader.categoryPerformance[trader.categories[0]]?.category ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return queryTokens.every((token) => haystack.includes(token));
}

function rankTraders(traders: TraderRecord[], options: {
  sort: TraderSortKey;
  category: TraderCategoryKey | null;
  weights: TraderRankingWeights;
}): TraderRecord[] {
  if (traders.length === 0) {
    return [];
  }

  const profiles = traders.map((trader) => extractPerformance(trader, options.category));
  const normalization = {
    profit: normalizeRange(profiles.map((profile) => profile.normalized_profit)),
    roi: normalizeRange(profiles.map((profile) => profile.roi)),
    winRate: normalizeRange(profiles.map((profile) => profile.win_rate)),
    sharpe: normalizeRange(profiles.map((profile) => profile.sharpe_ratio)),
    trades: normalizeRange(profiles.map((profile) => profile.number_of_trades)),
    drawdown: normalizeRange(profiles.map((profile) => profile.max_drawdown)),
  };

  const scored = traders.map((trader, index) => {
    const profile = profiles[index];
    const score = calculateTraderScore(profile, options.sort, options.weights, normalization);

    return {
      ...trader,
      score,
    };
  });

  return scored.sort((left, right) => {
    const leftProfile = extractPerformance(left, options.category);
    const rightProfile = extractPerformance(right, options.category);

    if (options.sort === "profit") {
      return rightProfile.total_profit - leftProfile.total_profit || right.score - left.score;
    }

    if (options.sort === "roi") {
      return rightProfile.roi - leftProfile.roi || right.score - left.score;
    }

    if (options.sort === "win_rate") {
      return rightProfile.win_rate - leftProfile.win_rate || right.score - left.score;
    }

    if (options.sort === "consistency") {
      return leftProfile.max_drawdown - rightProfile.max_drawdown || right.score - left.score;
    }

    return right.score - left.score || right.total_profit - left.total_profit;
  });
}

function resolveSearchMode(classification: TraderQueryClassification, explicitCategory: TraderCategoryKey | null): TraderSearchMode {
  if (explicitCategory || classification.mode === "category-leaderboard") {
    return "category-leaderboard";
  }

  if (classification.mode === "user-search") {
    return "user-search";
  }

  return "default-search";
}

function buildSearchResponse(options: TraderSearchOptions = {}): TraderLeaderboardResponse {
  const domain = normalizeDomain(options.domain);
  const timeframe = normalizeTimeframe(options.timeframe);
  const requestedSort = normalizeSort(options.sort);
  const page = normalizePage(options.page);
  const pageSize = normalizeLimit(options.limit);
  const searchQuery = normalizeText(options.query ?? "");
  const classification = classifyTraderQuery(searchQuery);
  const explicitCategory = normalizeCategoryKey(options.category);
  const category = explicitCategory ?? classification.category;
  const mode = resolveSearchMode(classification, explicitCategory);
  const sort = mode === "category-leaderboard" && !options.sort ? "score" : requestedSort;
  const weights = { ...DEFAULT_RANKING_WEIGHTS, ...(options.weights ?? {}) };

  const traders = TRADER_SEEDS.map((seed) => normalizeTrader(seed, timeframe)).filter((trader) => {
    const matchesDomain = domain === "all" || trader.domains.includes(domain);

    if (!matchesDomain) {
      return false;
    }

    if (mode === "category-leaderboard" && category) {
      return trader.categories.includes(category) || Boolean(trader.categoryPerformance[category]);
    }

    if (mode === "user-search") {
      return matchUserSearch(trader, searchQuery);
    }

    return matchUserSearch(trader, searchQuery);
  });

  const ranked = rankTraders(traders, {
    sort,
    category,
    weights,
  }).map((trader, index) => ({
    ...trader,
    rank: index + 1,
  }));

  const total = ranked.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const items = ranked.slice(startIndex, startIndex + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    sort,
    timeframe,
    domain,
    category,
    categoryLabel: traderCategoryLabel(category),
    query: searchQuery,
    mode,
    searchSource: mode === "category-leaderboard" ? "category" : mode === "user-search" ? "user" : searchQuery ? "keyword" : "default",
    classification,
    updatedAt: new Date().toISOString(),
  };
}

export function getTraderSearchResponse(options: TraderSearchOptions = {}): TraderLeaderboardResponse {
  return buildSearchResponse(options);
}

export function getTraderLeaderboard(query: TraderSearchOptions = {}): TraderLeaderboardResponse {
  return buildSearchResponse(query);
}

export function listTraderDomains(): TraderDomain[] {
  return ["crypto", "forex", "stocks", "defi", "commodities", "options"];
}

export function listTraderTimeframes(): TraderTimeframe[] {
  return ["24h", "7d", "30d", "90d", "all"];
}

export function listTraderSortOptions(): TraderSortKey[] {
  return ["profit", "roi", "win_rate", "consistency", "score"];
}
