# Polymarket Dashboard

A modern Next.js dashboard for exploring Polymarket market data from:

- `https://gamma-api.polymarket.com`
- `https://data-api.polymarket.com`
- `https://clob.polymarket.com`

The app fetches live data when available and falls back to built-in sample data if an API request fails. That keeps the UI usable while you iterate on API coverage or if one of the endpoints is temporarily unavailable.

## Features

- Search and filter markets by text, category, source, and sort order
- Open a dedicated market detail page with live refresh and inline charts
- Record local prediction notes and trade logs for any market
- See API health and fallback status for all three Polymarket endpoints

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## What it shows

- Overview metrics for active markets, volume, liquidity, and average probability
- API health cards for the three Polymarket services
- A ranked market table with categories and closing dates
- A detail panel for the featured market
- Category breakdown and recent activity feed
- Local prediction and trade tracking stored in the browser
- A searchable trader leaderboard at `/leaderboard`
- A validated trader API at `/api/traders`
- Category-aware search that maps queries like `weather prediction` or `crypto scalping` to leaderboard views
- Dedicated endpoints at `/api/leaderboard?category=...` and `/api/search?q=...`

## Notes

The dashboard is designed to be a starting point. If you want, I can extend it with search, filters, bookmarks, market detail routes, or authenticated user watchlists.


![alt text](image.png)