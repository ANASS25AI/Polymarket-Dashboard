"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { MarketDetailData } from "@/lib/polymarket";
import { UserTrackerPanel } from "@/components/user-tracker-panel";

interface MarketDetailClientProps {
  apiPath: string;
  initialData: MarketDetailData;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: value >= 1000000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  }).format(value);
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function linePoints(values: number[], width = 100, height = 40) {
  if (values.length === 0) {
    return "";
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  return values
    .map((value, index) => {
      const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
      const y = height - ((value - min) / span) * height;
      return `${x},${y}`;
    })
    .join(" ");
}

export default function MarketDetailClient({ apiPath, initialData }: MarketDetailClientProps) {
  const [market, setMarket] = useState(initialData.market);
  const [relatedMarkets, setRelatedMarkets] = useState(initialData.relatedMarkets);
  const [history, setHistory] = useState(initialData.history);
  const [lastRefreshed, setLastRefreshed] = useState(initialData.refreshedAt);
  const [status, setStatus] = useState(initialData.found ? "Live" : "Fallback");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function refresh() {
      try {
        const response = await fetch(apiPath, { cache: "no-store" });
        const payload = (await response.json()) as MarketDetailData & { error?: string };

        if (!response.ok) {
          throw new Error(payload.error ?? "Unable to refresh market data");
        }

        if (!active) {
          return;
        }

        setMarket(payload.market);
        setRelatedMarkets(payload.relatedMarkets);
        setHistory((current) => [...current.slice(-7), payload.snapshot].slice(-8));
        setLastRefreshed(payload.refreshedAt);
        setStatus(payload.found ? "Live" : "Fallback");
        setError(null);
      } catch (refreshError) {
        if (!active) {
          return;
        }

        setStatus("Fallback");
        setError(refreshError instanceof Error ? refreshError.message : "Refresh failed");
      }
    }

    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, 15000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [apiPath]);

  const probabilityValues = useMemo(() => history.map((entry) => entry.probability ?? 0), [history]);
  const liquidityValues = useMemo(() => history.map((entry) => entry.liquidity), [history]);
  const chartPoints = linePoints(probabilityValues);
  const liquidityPoints = linePoints(liquidityValues);
  const averageProbability =
    probabilityValues.length > 0
      ? probabilityValues.reduce((sum, value) => sum + value, 0) / probabilityValues.length
      : 0;

  return (
    <main className="page-shell">
      <div className="page-grid detail-grid">
        <section className="panel hero detail-hero">
          <div className="hero-copy">
            <p className="eyebrow">Market detail</p>
            <h1>{market.question}</h1>
            <p className="hero-text">{market.description}</p>
            <div className="detail-meta-row">
              <span className="pill">{market.category}</span>
              <span className={status === "Live" ? "pill pill-good" : "pill pill-warn"}>{status}</span>
              <span className="pill">Updated {formatTimestamp(lastRefreshed)}</span>
            </div>
            {error ? <p className="detail-error">{error}</p> : null}
          </div>

          <div className="hero-stats detail-stats">
            <div>
              <span>Yes price</span>
              <strong>{market.probabilityLabel}</strong>
            </div>
            <div>
              <span>Volume</span>
              <strong>{market.volumeLabel}</strong>
            </div>
            <div>
              <span>Liquidity</span>
              <strong>{market.liquidityLabel}</strong>
            </div>
            <div>
              <span>Closes</span>
              <strong>{market.closeDateLabel}</strong>
            </div>
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Probability trend</p>
              <h2>Live refresh</h2>
            </div>
            <p className="section-note">The detail page refreshes every 15 seconds and keeps a rolling history of updates.</p>
          </div>

          <div className="chart-grid">
            <article className="chart-card">
              <div className="chart-title-row">
                <strong>Yes probability</strong>
                <span>{averageProbability.toFixed(1)}% average</span>
              </div>
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="trend-chart" aria-label="Probability trend chart">
                <polyline points={chartPoints} />
              </svg>
              <div className="chart-axis">
                {history.map((point) => (
                  <span key={point.timestamp}>{formatTimestamp(point.timestamp)}</span>
                ))}
              </div>
            </article>

            <article className="chart-card">
              <div className="chart-title-row">
                <strong>Liquidity trend</strong>
                <span>{market.liquidityLabel}</span>
              </div>
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="trend-chart trend-chart-secondary" aria-label="Liquidity trend chart">
                <polyline points={liquidityPoints} />
              </svg>
              <div className="chart-axis chart-axis-compact">
                <span>Start</span>
                <span>Latest</span>
              </div>
            </article>
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Market activity</p>
              <h2>Volume and liquidity history</h2>
            </div>
          </div>

          <div className="activity-grid">
            {history.map((point) => (
              <div className="activity-row" key={point.timestamp}>
                <span>{formatTimestamp(point.timestamp)}</span>
                <div className="activity-bars">
                  <div>
                    <em>Volume</em>
                    <strong>{formatCurrency(point.volume)}</strong>
                  </div>
                  <div>
                    <em>Liquidity</em>
                    <strong>{formatCurrency(point.liquidity)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="aside-column detail-aside">
          <UserTrackerPanel markets={[market, ...relatedMarkets]} defaultMarketId={market.id} />

          <article className="panel related-panel">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">Related markets</p>
                <h2>Similar opportunities</h2>
              </div>
            </div>

            <div className="related-list">
              {relatedMarkets.map((relatedMarket) => (
                <Link className="related-card" key={relatedMarket.id} href={`/markets/${encodeURIComponent(relatedMarket.id)}`}>
                  <strong>{relatedMarket.question}</strong>
                  <span>{relatedMarket.category}</span>
                  <em>{relatedMarket.probabilityLabel}</em>
                </Link>
              ))}
              {relatedMarkets.length === 0 ? <p className="tracker-empty">No related markets available.</p> : null}
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}