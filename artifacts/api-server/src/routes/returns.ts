import { Router, type IRouter } from "express";
import YahooFinance from "yahoo-finance2";
import { GetAnnualReturnsResponse } from "@workspace/api-zod";
import { logger } from "../lib/logger";

type HistoricalRow = {
  date: Date;
  close?: number | null;
  adjClose?: number | null;
};

type YfClient = {
  historical: (
    symbol: string,
    opts: { period1: Date; period2: Date; interval: "1mo" | "1d" | "1wk" },
  ) => Promise<HistoricalRow[]>;
  suppressNotices?: (notices: string[]) => void;
};

const yahooFinance: YfClient = new (
  YahooFinance as unknown as new () => YfClient
)();
yahooFinance.suppressNotices?.(["yahooSurvey", "ripHistorical"]);

type AssetClass = {
  key: string;
  name: string;
  fullName: string;
  ticker: string;
  color: string;
};

const ASSET_CLASSES: AssetClass[] = [
  {
    key: "us-large",
    name: "US Large Cap",
    fullName: "US Large Cap (S&P 500)",
    ticker: "^GSPC",
    color: "#1f6feb",
  },
  {
    key: "ca-equity",
    name: "Canadian Equity",
    fullName: "Canadian Equity (S&P/TSX Composite)",
    ticker: "^GSPTSE",
    color: "#d62728",
  },
  {
    key: "intl-dev",
    name: "Intl Developed",
    fullName: "International Developed Markets (MSCI EAFE)",
    ticker: "EFA",
    color: "#2ca02c",
  },
  {
    key: "emerging",
    name: "Emerging Markets",
    fullName: "Emerging Markets (MSCI EM)",
    ticker: "EEM",
    color: "#9467bd",
  },
  {
    key: "us-bonds",
    name: "US Bonds",
    fullName: "US Aggregate Bonds (Bloomberg US Agg)",
    ticker: "AGG",
    color: "#8c564b",
  },
  {
    key: "ca-bonds",
    name: "Canadian Bonds",
    fullName: "Canadian Bonds (FTSE Canada Universe)",
    ticker: "XBB.TO",
    color: "#e377c2",
  },
  {
    key: "cash",
    name: "Cash",
    fullName: "Cash (1-3 Month US T-Bill)",
    ticker: "BIL",
    color: "#7f7f7f",
  },
];

const START_YEAR = 2011;
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

type CacheEntry = {
  expiresAt: number;
  payload: unknown;
};

let cache: CacheEntry | null = null;
let inflight: Promise<unknown> | null = null;

type Bar = { date: Date; close: number };

async function fetchHistory(ticker: string, from: Date): Promise<Bar[]> {
  const rows = await yahooFinance.historical(ticker, {
    period1: from,
    period2: new Date(),
    interval: "1mo",
  });
  return rows
    .map((r) => ({
      date: r.date,
      close: (r.adjClose ?? r.close) as number,
    }))
    .filter(
      (b) =>
        b.date instanceof Date &&
        typeof b.close === "number" &&
        Number.isFinite(b.close),
    );
}

function computeAnnualReturns(bars: Bar[]): Map<number, number> {
  // Group: pick the last bar in each year and the last bar in the prior year.
  const lastByYear = new Map<number, Bar>();
  for (const bar of bars) {
    const y = bar.date.getUTCFullYear();
    const prev = lastByYear.get(y);
    if (!prev || bar.date.getTime() > prev.date.getTime()) {
      lastByYear.set(y, bar);
    }
  }
  const years = Array.from(lastByYear.keys()).sort((a, b) => a - b);
  const result = new Map<number, number>();
  for (let i = 1; i < years.length; i++) {
    const prevYear = years[i - 1]!;
    const year = years[i]!;
    const prevBar = lastByYear.get(prevYear)!;
    const curBar = lastByYear.get(year)!;
    if (prevBar.close > 0) {
      const ret = (curBar.close / prevBar.close - 1) * 100;
      result.set(year, ret);
    }
  }
  return result;
}

async function buildPayload() {
  const from = new Date(Date.UTC(START_YEAR - 1, 10, 1)); // Nov of prior year
  const perAsset = await Promise.all(
    ASSET_CLASSES.map(async (asset) => {
      try {
        const bars = await fetchHistory(asset.ticker, from);
        const annual = computeAnnualReturns(bars);
        return { asset, annual };
      } catch (err) {
        logger.error(
          { err, ticker: asset.ticker },
          "Failed to fetch history",
        );
        return { asset, annual: new Map<number, number>() };
      }
    }),
  );

  const allYears = new Set<number>();
  for (const { annual } of perAsset) {
    for (const y of annual.keys()) allYears.add(y);
  }
  const sortedYears = Array.from(allYears).sort((a, b) => a - b);
  const currentYear = new Date().getUTCFullYear();

  const years = sortedYears.map((year) => {
    const ranked = perAsset
      .map(({ asset, annual }) => {
        const v = annual.get(year);
        return v === undefined
          ? null
          : { assetKey: asset.key, returnPct: Number(v.toFixed(2)) };
      })
      .filter((x): x is { assetKey: string; returnPct: number } => x !== null)
      .sort((a, b) => b.returnPct - a.returnPct);
    return {
      year,
      partial: year === currentYear,
      ranked,
    };
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    assetClasses: ASSET_CLASSES,
    years,
  };

  return GetAnnualReturnsResponse.parse(payload);
}

async function getPayload() {
  const now = Date.now();
  if (cache && cache.expiresAt > now) {
    return cache.payload;
  }
  if (inflight) {
    return inflight;
  }
  inflight = buildPayload()
    .then((payload) => {
      cache = { expiresAt: Date.now() + CACHE_TTL_MS, payload };
      return payload;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

const router: IRouter = Router();

router.get("/returns/annual", async (req, res, next) => {
  try {
    const payload = await getPayload();
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "Failed to build annual returns payload");
    next(err);
  }
});

export default router;
