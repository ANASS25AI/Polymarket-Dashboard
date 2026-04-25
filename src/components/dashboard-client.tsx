"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DashboardData } from "@/lib/polymarket";
import { UserTrackerPanel } from "@/components/user-tracker-panel";

interface DashboardClientProps {
  initialData: DashboardData;
}

type SortKey = "liquidity" | "volume" | "probability" | "closing";

function formatBar(value: number, maximum: number) {
  if (maximum <= 0) {
    return "0%";
  }

  return `${Math.max(4, Math.round((value / maximum) * 100))}%`;
}

function uniqueValues(values: string[]): string[] {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}

export default function DashboardClient({ initialData }: DashboardClientProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [source, setSource] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("liquidity");

  const categories = useMemo(() => uniqueValues(initialData.markets.map((market) => market.category)), [initialData.markets]);
  const sourceOptions = useMemo(
    () => [
      { value: "all", label: "All sources" },
      ...uniqueValues(initialData.markets.map((market) => market.sourceLabel)).map((value) => ({ value, label: value })),
    ],
    [initialData.markets],
  );

  const filteredMarkets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matches = initialData.markets.filter((market) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [market.question, market.description, market.category, market.sourceLabel]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesCategory = category === "all" || market.category === category;
      const matchesSource = source === "all" || market.sourceLabel === source;

      return matchesQuery && matchesCategory && matchesSource;
    });

    const sorted = [...matches].sort((left, right) => {
      if (sortKey === "probability") {
        return (right.probability ?? -1) - (left.probability ?? -1) || right.liquidity - left.liquidity;
      }

      if (sortKey === "volume") {
        return right.volume - left.volume || right.liquidity - left.liquidity;
      }

      if (sortKey === "closing") {
        return (left.closeDate ?? "9999-12-31").localeCompare(right.closeDate ?? "9999-12-31");
      }

      return right.liquidity - left.liquidity || right.volume - left.volume;
    });

    return sorted;
  }, [category, initialData.markets, query, sortKey, source]);

  const featured = filteredMarkets[0] ?? initialData.featuredMarket ?? initialData.markets[0];
  const maxLiquidity = Math.max(...initialData.markets.map((market) => market.liquidity), 1);

  return (
    <main className="page-shell">
      <div className="page-grid dashboard-grid">
        <section className="hero panel">
          <div className="hero-copy">
            <p className="eyebrow">Polymarket intelligence</p>
            <h1>Search, filter, and track live market movement.</h1>
            <p className="hero-text">
              Explore Polymarket data from Gamma, Data, and CLOB sources, then record your own
              predictions and trades as you watch the market move.
            </p>
            <div className="hero-actions">
              <Link className="pill leaderboard-link" href="/leaderboard">
                Open trader leaderboard
              </Link>
            </div>
          </div>

          <div className="hero-stats">
            <div>
              <span>Visible markets</span>
              <strong>{filteredMarkets.length}</strong>
            </div>
            <div>
              <span>Total volume</span>
              <strong>{initialData.summary.totalVolumeLabel}</strong>
            </div>
            <div>
              <span>Liquidity</span>
              <strong>{initialData.summary.totalLiquidityLabel}</strong>
            </div>
            <div>
              <span>Average yes price</span>
              <strong>{initialData.summary.averageProbabilityLabel}</strong>
            </div>
          </div>
        </section>

        <section className="source-grid">
          {initialData.sources.map((status) => (
            <article className="panel source-card" key={status.name}>
              <div className="source-card-top">
                <p>{status.name}</p>
                <span className={status.ok ? "pill pill-good" : "pill pill-warn"}>
                  {status.ok ? "Live" : "Fallback"}
                </span>
              </div>
              <h2>{status.title}</h2>
              <p>{status.message}</p>
              <dl>
                <div>
                  <dt>Latency</dt>
                  <dd>{status.latencyLabel}</dd>
                </div>
                <div>
                  <dt>Records</dt>
                  <dd>{status.recordCountLabel}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>

        <section className="panel control-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Search and filters</p>
              <h2>Refine the market feed</h2>
            </div>
            <p className="section-note">Search by question, category, or source. Sort by liquidity, volume, price, or close date.</p>
          </div>

          <div className="control-grid">
            <label className="control-field control-field-wide">
              <span>Search markets</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions, categories, or sources"
              />
            </label>

            <label className="control-field">
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">All categories</option>
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-field">
              <span>Source</span>
              <select value={source} onChange={(event) => setSource(event.target.value)}>
                {sourceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="control-field">
              <span>Sort by</span>
              <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)}>
                <option value="liquidity">Liquidity</option>
                <option value="volume">Volume</option>
                <option value="probability">Yes price</option>
                <option value="closing">Closing soonest</option>
              </select>
            </label>
          </div>
        </section>

        <section className="panel table-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Market feed</p>
              <h2>Top markets by liquidity</h2>
            </div>
            <p className="section-note">Showing {filteredMarkets.length} matching markets.</p>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Market</th>
                  <th>Category</th>
                  <th>Yes</th>
                  <th>Volume</th>
                  <th>Liquidity bar</th>
                  <th>Closes</th>
                </tr>
              </thead>
              <tbody>
                {filteredMarkets.slice(0, 12).map((market) => (
                  <tr key={`${market.id}-${market.source}`}>
                    <td>
                      <div className="table-title">
                        <Link className="market-link" href={`/markets/${encodeURIComponent(market.id)}`}>
                          <strong>{market.question}</strong>
                        </Link>
                        <span>{market.sourceLabel}</span>
                      </div>
                    </td>
                    <td>{market.category}</td>
                    <td>{market.probabilityLabel}</td>
                    <td>{market.volumeLabel}</td>
                    <td>
                      <div className="liquidity-track" aria-hidden="true">
                        <span style={{ width: formatBar(market.liquidity, maxLiquidity) }} />
                      </div>
                    </td>
                    <td>{market.closeDateLabel}</td>
                  </tr>
                ))}
                {filteredMarkets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No markets matched your filters.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="aside-column">
          <UserTrackerPanel markets={initialData.markets} defaultMarketId={featured?.id} />

          <article className="panel feature-card">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">Featured market</p>
                <h2>{featured?.question ?? "No market available"}</h2>
              </div>
              {featured ? <span className="pill">{featured.category}</span> : null}
            </div>

            {featured ? (
              <>
                <div className="feature-metric-grid">
                  <div>
                    <span>Yes price</span>
                    <strong>{featured.probabilityLabel}</strong>
                  </div>
                  <div>
                    <span>Volume</span>
                    <strong>{featured.volumeLabel}</strong>
                  </div>
                  <div>
                    <span>Liquidity</span>
                    <strong>{featured.liquidityLabel}</strong>
                  </div>
                  <div>
                    <span>Closes</span>
                    <strong>{featured.closeDateLabel}</strong>
                  </div>
                </div>

                <p className="feature-description">{featured.description}</p>

                <div className="recent-list">
                  {initialData.recentActivity.map((item) => (
                    <div className="recent-item" key={`${item.label}-${item.value}`}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="feature-description">The dashboard is waiting for live market data.</p>
            )}
          </article>

          <article className="panel category-card">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">Categories</p>
                <h2>Market distribution</h2>
              </div>
            </div>

            <div className="category-list">
              {initialData.categories.map((item) => (
                <div className="category-row" key={item.name}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.count} markets</span>
                  </div>
                  <em>{item.shareLabel}</em>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}