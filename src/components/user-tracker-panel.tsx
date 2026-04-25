"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { PolymarketMarket } from "@/lib/polymarket";

interface TrackerPanelProps {
  markets: PolymarketMarket[];
  defaultMarketId?: string;
}

interface PredictionEntry {
  id: string;
  marketId: string;
  marketLabel: string;
  stance: string;
  confidence: number;
  thesis: string;
  createdAt: string;
}

interface TradeEntry {
  id: string;
  marketId: string;
  marketLabel: string;
  side: string;
  price: string;
  size: string;
  note: string;
  createdAt: string;
}

const predictionKey = "polymarket-dashboard-predictions";
const tradeKey = "polymarket-dashboard-trades";
const EMPTY_LIST: never[] = [];
const storageSnapshotCache = new Map<string, { raw: string | null; value: unknown[] }>();

function createId() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readStored<T>(key: string): T[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(key);
    const cached = storageSnapshotCache.get(key);

    if (cached && cached.raw === raw) {
      return cached.value as T[];
    }

    const value = raw ? (JSON.parse(raw) as T[]) : [];
    storageSnapshotCache.set(key, { raw, value });
    return value;
  } catch {
    return [];
  }
}

function useStoredList<T>(key: string): T[] {
  return useSyncExternalStore(
    (callback) => {
      const storageCallback = (event: StorageEvent) => {
        if (event.key === key || event.key === null) {
          callback();
        }
      };

      const customCallback = () => callback();

      window.addEventListener("storage", storageCallback);
      window.addEventListener(`${key}:updated`, customCallback);

      return () => {
        window.removeEventListener("storage", storageCallback);
        window.removeEventListener(`${key}:updated`, customCallback);
      };
    },
    () => readStored<T>(key),
    () => EMPTY_LIST as T[],
  );
}

function writeStored<T>(key: string, values: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
    window.dispatchEvent(new Event(`${key}:updated`));
  } catch {
    // Ignore storage quota and private-mode failures.
  }
}

export function UserTrackerPanel({ markets, defaultMarketId }: TrackerPanelProps) {
  const [selectedMarketId, setSelectedMarketId] = useState(() => defaultMarketId ?? markets[0]?.id ?? "");
  const predictions = useStoredList<PredictionEntry>(predictionKey);
  const trades = useStoredList<TradeEntry>(tradeKey);
  const [predictionConfidence, setPredictionConfidence] = useState(65);
  const [predictionStance, setPredictionStance] = useState("Bullish");
  const [predictionThesis, setPredictionThesis] = useState("");
  const [tradeSide, setTradeSide] = useState("Buy");
  const [tradePrice, setTradePrice] = useState("");
  const [tradeSize, setTradeSize] = useState("");
  const [tradeNote, setTradeNote] = useState("");

  const selectedMarket = useMemo(
    () => markets.find((market) => market.id === selectedMarketId) ?? markets[0],
    [markets, selectedMarketId],
  );

  function addPrediction() {
    if (!selectedMarket) {
      return;
    }

    const entry: PredictionEntry = {
      id: createId(),
      marketId: selectedMarket.id,
      marketLabel: selectedMarket.question,
      stance: predictionStance,
      confidence: predictionConfidence,
      thesis: predictionThesis.trim() || "No thesis added.",
      createdAt: new Date().toISOString(),
    };

    writeStored(predictionKey, [entry, ...predictions].slice(0, 6));
    setPredictionThesis("");
    setPredictionConfidence(65);
  }

  function addTrade() {
    if (!selectedMarket) {
      return;
    }

    const entry: TradeEntry = {
      id: createId(),
      marketId: selectedMarket.id,
      marketLabel: selectedMarket.question,
      side: tradeSide,
      price: tradePrice.trim() || "Market",
      size: tradeSize.trim() || "1",
      note: tradeNote.trim() || "No note added.",
      createdAt: new Date().toISOString(),
    };

    writeStored(tradeKey, [entry, ...trades].slice(0, 6));
    setTradePrice("");
    setTradeSize("");
    setTradeNote("");
  }

  return (
    <article className="panel tracker-panel">
      <div className="section-heading compact">
        <div>
          <p className="eyebrow">User tracking</p>
          <h2>Predictions and trades</h2>
        </div>
        <span className="pill">Local only</span>
      </div>

      <p className="section-note">Track what you expect to happen and record the trades you want to follow or revisit later.</p>

      <label className="control-field">
        <span>Track market</span>
        <select value={selectedMarketId} onChange={(event) => setSelectedMarketId(event.target.value)}>
          {markets.map((market) => (
            <option key={market.id} value={market.id}>
              {market.question}
            </option>
          ))}
        </select>
      </label>

      <div className="tracker-current">
        <strong>{selectedMarket?.question ?? "No market selected"}</strong>
        <span>{selectedMarket?.category ?? "Unknown category"}</span>
      </div>

      <div className="tracker-form-grid">
        <label className="control-field">
          <span>Prediction stance</span>
          <select value={predictionStance} onChange={(event) => setPredictionStance(event.target.value)}>
            <option value="Bullish">Bullish</option>
            <option value="Bearish">Bearish</option>
            <option value="Neutral">Neutral</option>
          </select>
        </label>

        <label className="control-field">
          <span>Confidence</span>
          <input
            type="range"
            min={1}
            max={100}
            value={predictionConfidence}
            onChange={(event) => setPredictionConfidence(Number(event.target.value))}
          />
          <small>{predictionConfidence}% confidence</small>
        </label>

        <label className="control-field control-field-wide">
          <span>Prediction note</span>
          <textarea
            rows={3}
            value={predictionThesis}
            onChange={(event) => setPredictionThesis(event.target.value)}
            placeholder="Why do you think this market will move?"
          />
        </label>

        <button className="action-button" type="button" onClick={addPrediction}>
          Save prediction
        </button>
      </div>

      <div className="tracker-divider" />

      <div className="tracker-form-grid">
        <label className="control-field">
          <span>Trade side</span>
          <select value={tradeSide} onChange={(event) => setTradeSide(event.target.value)}>
            <option value="Buy">Buy</option>
            <option value="Sell">Sell</option>
          </select>
        </label>

        <label className="control-field">
          <span>Price</span>
          <input value={tradePrice} onChange={(event) => setTradePrice(event.target.value)} placeholder="0.52 or Market" />
        </label>

        <label className="control-field">
          <span>Size</span>
          <input value={tradeSize} onChange={(event) => setTradeSize(event.target.value)} placeholder="100 shares" />
        </label>

        <label className="control-field control-field-wide">
          <span>Trade note</span>
          <textarea
            rows={3}
            value={tradeNote}
            onChange={(event) => setTradeNote(event.target.value)}
            placeholder="Add execution notes or a target exit."
          />
        </label>

        <button className="action-button action-button-secondary" type="button" onClick={addTrade}>
          Save trade
        </button>
      </div>

      <div className="tracker-lists">
        <div>
          <h3>Recent predictions</h3>
          <div className="tracker-list">
            {predictions.length > 0 ? (
              predictions.map((entry) => (
                <div className="tracker-entry" key={entry.id}>
                  <strong>{entry.marketLabel}</strong>
                  <span>
                    {entry.stance} · {entry.confidence}%
                  </span>
                  <p>{entry.thesis}</p>
                </div>
              ))
            ) : (
              <p className="tracker-empty">No predictions saved yet.</p>
            )}
          </div>
        </div>

        <div>
          <h3>Recent trades</h3>
          <div className="tracker-list">
            {trades.length > 0 ? (
              trades.map((entry) => (
                <div className="tracker-entry" key={entry.id}>
                  <strong>{entry.marketLabel}</strong>
                  <span>
                    {entry.side} · {entry.price} · {entry.size}
                  </span>
                  <p>{entry.note}</p>
                </div>
              ))
            ) : (
              <p className="tracker-empty">No trades saved yet.</p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}