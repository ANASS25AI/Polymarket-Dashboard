"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  TraderDomain,
  TraderLeaderboardResponse,
  TraderSearchMode,
  TraderSortKey,
  TraderTimeframe,
} from "@/lib/traders";
import { classifyTraderQuery, traderCategoryLabel } from "@/lib/traders";

interface TraderLeaderboardClientProps {
  initialData: TraderLeaderboardResponse;
}

interface LeaderboardPreset {
  domain: TraderDomain | "all";
  query: string;
  sort: TraderSortKey;
  timeframe: TraderTimeframe;
  mode: TraderSearchMode;
}

const recentPresetKey = "trader-leaderboard-recent-presets";
const responseCache = new Map<string, TraderLeaderboardResponse>();

const domainOptions: Array<{ value: TraderDomain | "all"; label: string }> = [
  { value: "all", label: "All domains" },
  { value: "crypto", label: "Crypto" },
  { value: "forex", label: "Forex" },
  { value: "stocks", label: "Stocks" },
  { value: "defi", label: "DeFi" },
  { value: "commodities", label: "Commodities" },
  { value: "options", label: "Options" },
];

const timeframeOptions: Array<{ value: TraderTimeframe; label: string }> = [
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
  { value: "all", label: "All-time" },
];

const sortOptions: Array<{ value: TraderSortKey; label: string; description: string }> = [
  { value: "profit", label: "Profit", description: "Highest profit first" },
  { value: "roi", label: "ROI", description: "Risk-adjusted return" },
  { value: "win_rate", label: "Win rate", description: "Highest conversion rate" },
  { value: "consistency", label: "Consistency", description: "Lowest drawdown" },
  { value: "score", label: "Composite", description: "Balanced score" },
];

function buildKey(filters: {
  domain: TraderDomain | "all";
  query: string;
  category: string | null;
  mode: TraderSearchMode;
  sort: TraderSortKey;
  timeframe: TraderTimeframe;
  page: number;
  limit: number;
}) {
  return JSON.stringify(filters);
}

function readRecentPresets(): LeaderboardPreset[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(recentPresetKey);
    return raw ? (JSON.parse(raw) as LeaderboardPreset[]) : [];
  } catch {
    return [];
  }
}

function saveRecentPresets(presets: LeaderboardPreset[]) {
  try {
    window.localStorage.setItem(recentPresetKey, JSON.stringify(presets.slice(0, 5)));
  } catch {
    // Ignore storage failures.
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: Math.abs(value) >= 1000000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 1000 ? 1 : 0,
  }).format(value);
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function rankClass(rank: number) {
  if (rank === 1) {
    return "leaderboard-rank leaderboard-rank-gold";
  }

  if (rank === 2) {
    return "leaderboard-rank leaderboard-rank-silver";
  }

  if (rank === 3) {
    return "leaderboard-rank leaderboard-rank-bronze";
  }

  return "leaderboard-rank";
}

function domainLabel(domain: TraderDomain | "all") {
  const option = domainOptions.find((entry) => entry.value === domain);
  return option?.label ?? "All domains";
}

function timeframeLabel(timeframe: TraderTimeframe) {
  const option = timeframeOptions.find((entry) => entry.value === timeframe);
  return option?.label ?? "30d";
}

function sortLabel(sort: TraderSortKey) {
  const option = sortOptions.find((entry) => entry.value === sort);
  return option?.label ?? "Profit";
}

function RecentPresetChip({ preset, onApply }: { preset: LeaderboardPreset; onApply: (preset: LeaderboardPreset) => void }) {
  const label = [preset.query || "All traders", domainLabel(preset.domain), timeframeLabel(preset.timeframe), sortLabel(preset.sort)]
    .filter(Boolean)
    .join(" · ");

  return (
    <button className="preset-chip" type="button" onClick={() => onApply(preset)}>
      {label}
    </button>
  );
}

export default function TraderLeaderboardClient({ initialData }: TraderLeaderboardClientProps) {
  const [query, setQuery] = useState(initialData.query);
  const [debouncedQuery, setDebouncedQuery] = useState(initialData.query);
  const [domain, setDomain] = useState<TraderDomain | "all">(initialData.domain);
  const [timeframe, setTimeframe] = useState<TraderTimeframe>(initialData.timeframe);
  const [sort, setSort] = useState<TraderSortKey>(initialData.sort);
  const [page, setPage] = useState(initialData.page);
  const [pageSize, setPageSize] = useState(initialData.pageSize);
  const [response, setResponse] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentPresets, setRecentPresets] = useState<LeaderboardPreset[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const queryClassification = useMemo(() => classifyTraderQuery(debouncedQuery), [debouncedQuery]);

  const cacheKey = useMemo(
    () =>
      buildKey({
        domain,
        query: debouncedQuery.trim(),
        category: queryClassification.category,
        mode: queryClassification.mode,
        sort,
        timeframe,
        page,
        limit: pageSize,
      }),
    [debouncedQuery, domain, page, pageSize, queryClassification.category, queryClassification.mode, sort, timeframe],
  );

  useEffect(() => {
    responseCache.set(
      buildKey({
        domain: initialData.domain,
        query: initialData.query,
        category: initialData.category ?? null,
        mode: initialData.mode,
        sort: initialData.sort,
        timeframe: initialData.timeframe,
        page: initialData.page,
        limit: initialData.pageSize,
      }),
      initialData,
    );
  }, [initialData]);

  useEffect(() => {
    setIsHydrated(true);
    setRecentPresets(readRecentPresets());
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query), 300);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    const cached = responseCache.get(cacheKey);
    const endpoint =
      queryClassification.mode === "category-leaderboard"
        ? `/api/leaderboard?${new URLSearchParams({
            category: queryClassification.category ?? "",
            domain,
            timeframe,
            sort,
            page: String(page),
            limit: String(pageSize),
          }).toString()}`
        : `/api/search?${new URLSearchParams({
            q: debouncedQuery.trim(),
            domain,
            timeframe,
            sort,
            page: String(page),
            limit: String(pageSize),
          }).toString()}`;

    if (cached) {
      setResponse(cached);
      setError(null);
      setIsLoading(false);
      return () => controller.abort();
    }

    setIsLoading(true);

    fetch(
      endpoint,
      {
        cache: "no-store",
        signal: controller.signal,
      },
    )
      .then(async (result) => {
        const payload = (await result.json()) as TraderLeaderboardResponse & { error?: string };

        if (!result.ok) {
          throw new Error(payload.error ?? "Unable to load trader leaderboard");
        }

        responseCache.set(cacheKey, payload);
        setResponse(payload);
        setError(null);
        setRecentPresets((current) => {
          const preset = { domain, query: debouncedQuery.trim(), sort, timeframe, mode: queryClassification.mode };
          const next = [preset, ...current.filter((entry) => JSON.stringify(entry) !== JSON.stringify(preset))].slice(0, 5);
          saveRecentPresets(next);
          return next;
        });
      })
      .catch((fetchError) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(fetchError instanceof Error ? fetchError.message : "Unable to load trader leaderboard");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [cacheKey, debouncedQuery, domain, page, pageSize, queryClassification.category, queryClassification.mode, sort, timeframe]);

  const spotlight = response.items.slice(0, 3);
  const hasResults = response.items.length > 0;
  const totalProfit = response.items.reduce((sum, trader) => sum + trader.total_profit, 0);
  const averageRoi = response.items.length > 0 ? response.items.reduce((sum, trader) => sum + trader.roi, 0) / response.items.length : 0;
  const activeModeLabel =
    response.mode === "category-leaderboard"
      ? `${response.categoryLabel ?? traderCategoryLabel(response.category)} leaderboard`
      : response.mode === "user-search"
        ? "User search results"
        : "Keyword search results";

  function applyPreset(preset: LeaderboardPreset) {
    setDomain(preset.domain);
    setQuery(preset.query);
    setDebouncedQuery(preset.query);
    setSort(preset.sort);
    setTimeframe(preset.timeframe);
    setPage(1);
  }

  function handleDomainChange(value: TraderDomain | "all") {
    setDomain(value);
    setPage(1);
  }

  function handleTimeframeChange(value: TraderTimeframe) {
    setTimeframe(value);
    setPage(1);
  }

  function handleSortChange(value: TraderSortKey) {
    setSort(value);
    setPage(1);
  }

  return (
    <main className="page-shell">
      <div className="page-grid leaderboard-grid">
        <section className="panel hero leaderboard-hero">
          <div className="hero-copy">
            <p className="eyebrow">Trader leaderboard</p>
            <h1>Search traders by domain, strategy, and risk-adjusted performance.</h1>
            <p className="hero-text">
              Ranked results are backed by <code>/api/traders</code> and scored with profit, ROI,
              win rate, and drawdown so the list does not overvalue raw profit alone.
            </p>
            <div className="leaderboard-hero-actions">
              <Link className="pill leaderboard-link" href="/">
                Back to dashboard
              </Link>
              <span className="pill">Top 3 highlighted</span>
              <span className="pill">Cached recent queries</span>
            </div>
          </div>

          <div className="hero-stats">
            <div>
              <span>Results found</span>
              <strong>{formatNumber(response.total)}</strong>
            </div>
            <div>
              <span>Average ROI</span>
              <strong>{formatPercent(averageRoi)}</strong>
            </div>
            <div>
              <span>Total profit</span>
              <strong>{formatCurrency(totalProfit)}</strong>
            </div>
            <div>
              <span>Active mode</span>
              <strong>{activeModeLabel}</strong>
            </div>
          </div>
        </section>

        <section className="panel leaderboard-controls">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Search and filters</p>
              <h2>Find traders worth following</h2>
            </div>
            <p className="section-note">Search by text like “crypto scalping” or “forex swing”, then refine the leaderboard with domain and timeframe filters.</p>
          </div>

          <div className="leaderboard-search-grid">
            <label className="control-field control-field-wide">
              <span>Search traders</span>
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="crypto scalping, forex swing, DeFi momentum..."
              />
            </label>

            <div className="leaderboard-search-hint control-field-wide">
              <span>Detected intent</span>
              <strong>
                {queryClassification.mode === "category-leaderboard"
                  ? `Category leaderboard: ${traderCategoryLabel(queryClassification.category)}`
                  : queryClassification.mode === "user-search"
                    ? "User search"
                    : "Default keyword search"}
              </strong>
            </div>

            <label className="control-field">
              <span>Domain</span>
              <select value={domain} onChange={(event) => handleDomainChange(event.target.value as TraderDomain | "all")}> 
                {domainOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-field">
              <span>Timeframe</span>
              <select value={timeframe} onChange={(event) => handleTimeframeChange(event.target.value as TraderTimeframe)}>
                {timeframeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-field">
              <span>Sort by</span>
              <select value={sort} onChange={(event) => handleSortChange(event.target.value as TraderSortKey)}>
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-field">
              <span>Rows per page</span>
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                {[6, 10, 12, 20].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="spotlight-grid">
          {spotlight.map((trader) => (
            <article className={`panel spotlight-card spotlight-card-rank-${trader.rank}`} key={trader.username}>
              <div className="spotlight-card-top">
                <span className={rankClass(trader.rank)}>{trader.rank}</span>
                <span className="pill">{sortLabel(sort)}</span>
              </div>
              <h2>{trader.username}</h2>
              <p>{trader.strategy}</p>
              <div className="spotlight-metrics">
                <div>
                  <span>Profit</span>
                  <strong>{formatCurrency(trader.total_profit)}</strong>
                </div>
                <div>
                  <span>ROI</span>
                  <strong>{formatPercent(trader.roi)}</strong>
                </div>
                <div>
                  <span>Win rate</span>
                  <strong>{formatPercent(trader.win_rate)}</strong>
                </div>
                <div>
                  <span>Drawdown</span>
                  <strong>{formatPercent(trader.max_drawdown)}</strong>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="panel leaderboard-table-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Ranked results</p>
              <h2>{activeModeLabel} sorted by {sortLabel(sort).toLowerCase()}</h2>
            </div>
            <p className="section-note">
              Showing {response.items.length} of {response.total} traders across {domainLabel(domain).toLowerCase()} for {timeframeLabel(timeframe)}.
            </p>
          </div>

          {isLoading ? <div className="leaderboard-loading">Loading trader leaderboard...</div> : null}
          {error ? <div className="leaderboard-error">{error}</div> : null}

          <div className="table-wrap">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Trader</th>
                  <th>Domain</th>
                  <th>Profit</th>
                  <th>ROI</th>
                  <th>Win rate</th>
                  <th>Drawdown</th>
                  <th>Trades</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {hasResults ? (
                  response.items.map((trader) => (
                    <tr className={`leaderboard-row leaderboard-row-${trader.rank <= 3 ? trader.rank : 0}`} key={`${trader.username}-${trader.timeframe}`}>
                      <td>
                        <span className={rankClass(trader.rank)}>{trader.rank}</span>
                      </td>
                      <td>
                        <div className="leaderboard-trader-cell">
                          <strong>{trader.username}</strong>
                          <span>{trader.strategy}</span>
                          <div className="domain-chip-row">
                            {trader.domains.map((item) => (
                              <span className="domain-chip" key={`${trader.username}-${item}`}>
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>
                      <td>{domainLabel(trader.domain)}</td>
                      <td>{formatCurrency(trader.total_profit)}</td>
                      <td>{formatPercent(trader.roi)}</td>
                      <td>{formatPercent(trader.win_rate)}</td>
                      <td>{formatPercent(trader.max_drawdown)}</td>
                      <td>{formatNumber(trader.number_of_trades)}</td>
                      <td>{trader.score.toFixed(3)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="empty-state" colSpan={9}>
                      No traders found for this domain or search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="leaderboard-pagination">
            <button className="action-button action-button-secondary" type="button" disabled={response.page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
              Previous
            </button>
            <span>
              Page {response.page} of {response.totalPages}
            </span>
            <button className="action-button action-button-secondary" type="button" disabled={response.page >= response.totalPages} onClick={() => setPage((current) => Math.min(response.totalPages, current + 1))}>
              Next
            </button>
          </div>
        </section>

        <aside className="aside-column leaderboard-aside">
          <article className="panel leaderboard-notes-panel">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">Ranking logic</p>
                <h2>Risk-adjusted first</h2>
              </div>
            </div>

            <div className="leaderboard-notes-list">
              <div>
                <strong>Category detection</strong>
                <span>Query classification maps terms like weather, politics, and crypto to leaderboards</span>
              </div>
              <div>
                <strong>Composite score</strong>
                <span>Balances profit, ROI, win rate, sharpe ratio, trade count, and drawdown</span>
              </div>
              <div>
                <strong>Normalization</strong>
                <span>Profit is scaled by timeframe before scoring to reduce bias</span>
              </div>
              <div>
                <strong>Fallback search</strong>
                <span>Non-category queries still return keyword-matched user results</span>
              </div>
            </div>
          </article>

          <article className="panel leaderboard-notes-panel">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">Recent queries</p>
                <h2>Quick recall</h2>
              </div>
            </div>

            <div className="recent-query-row">
              {isHydrated && recentPresets.length > 0 ? (
                recentPresets.map((preset) => <RecentPresetChip key={JSON.stringify(preset)} preset={preset} onApply={applyPreset} />)
              ) : (
                <p className="tracker-empty">Your recent searches will appear here.</p>
              )}
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}