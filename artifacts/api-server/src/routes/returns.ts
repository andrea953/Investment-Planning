import { Router, type IRouter } from "express";
import YahooFinance from "yahoo-finance2";
import {
  GetAnnualHistoryResponse,
  GetHoldingPeriodReturnsResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";
import {
  HISTORICAL_RETURNS,
  LAST_HARDCODED_YEAR,
  type AnnualRow,
} from "../data/canadianAnnualReturns.js";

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

const PORTFOLIOS = [
  {
    key: "conservative",
    name: "Conservative",
    cashWeight: 0.8,
    bondsWeight: 0.2,
    stocksWeight: 0.0,
  },
  {
    key: "moderate",
    name: "Moderate",
    cashWeight: 0.25,
    bondsWeight: 0.45,
    stocksWeight: 0.3,
  },
  {
    key: "balanced",
    name: "Balanced",
    cashWeight: 0.15,
    bondsWeight: 0.35,
    stocksWeight: 0.5,
  },
  {
    key: "growth",
    name: "Growth",
    cashWeight: 0.1,
    bondsWeight: 0.2,
    stocksWeight: 0.7,
  },
  {
    key: "aggressive",
    name: "Aggressive",
    cashWeight: 0.05,
    bondsWeight: 0.05,
    stocksWeight: 0.9,
  },
] as const;

const HOLDING_PERIODS = [1, 3, 5, 10, 15, 20, 25, 30] as const;

const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
let cache: { expiresAt: number; payload: unknown } | null = null;
let inflight: Promise<unknown> | null = null;

type Bar = { date: Date; close: number };

async function fetchMonthly(ticker: string, fromYear: number): Promise<Bar[]> {
  const rows = await yahooFinance.historical(ticker, {
    period1: new Date(Date.UTC(fromYear - 1, 10, 1)),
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

function annualReturnsFromMonthly(bars: Bar[]): Map<number, number> {
  const lastByYear = new Map<number, Bar>();
  const monthsByYear = new Map<number, Set<number>>();
  for (const bar of bars) {
    const y = bar.date.getUTCFullYear();
    const m = bar.date.getUTCMonth();
    let months = monthsByYear.get(y);
    if (!months) {
      months = new Set();
      monthsByYear.set(y, months);
    }
    months.add(m);
    const prev = lastByYear.get(y);
    if (!prev || bar.date.getTime() > prev.date.getTime()) {
      lastByYear.set(y, bar);
    }
  }
  const years = [...lastByYear.keys()].sort((a, b) => a - b);
  const out = new Map<number, number>();
  for (let i = 1; i < years.length; i++) {
    const prevYear = years[i - 1]!;
    const curYear = years[i]!;
    // Require a year-end (Dec) observation for the current year to ensure full-year return
    const monthsCur = monthsByYear.get(curYear);
    if (!monthsCur || !monthsCur.has(11)) continue;
    const a = lastByYear.get(prevYear)!;
    const b = lastByYear.get(curYear)!;
    if (a.close > 0) {
      out.set(curYear, (b.close / a.close - 1) * 100);
    }
  }
  return out;
}

async function fetchExtendedYears(): Promise<AnnualRow[]> {
  // Proxies for years beyond the hardcoded dataset.
  // Stocks: XIC.TO (S&P/TSX Capped Composite Index ETF, total return via adj close)
  // Bonds:  XLB.TO (iShares Long Term Canadian Bond ETF, total return via adj close)
  // Cash:   CBIL.TO (Global X 0-3 Month T-Bill ETF, total return via adj close)
  const fromYear = LAST_HARDCODED_YEAR + 1;

  const tryFetch = async (
    ticker: string,
    label: string,
  ): Promise<Map<number, number>> => {
    try {
      const bars = await fetchMonthly(ticker, fromYear);
      return annualReturnsFromMonthly(bars);
    } catch (err) {
      logger.error({ err, ticker, label }, "Failed to fetch extension data");
      return new Map();
    }
  };

  const [stocks, bonds, cash] = await Promise.all([
    tryFetch("XIC.TO", "stocks"),
    tryFetch("XLB.TO", "bonds"),
    tryFetch("CBIL.TO", "cash"),
  ]);

  const currentYear = new Date().getUTCFullYear();
  const out: AnnualRow[] = [];
  // Only accept a contiguous run starting at fromYear so rolling-window math
  // never treats non-adjacent years as adjacent.
  for (let y = fromYear; y < currentYear; y++) {
    if (!stocks.has(y) || !bonds.has(y) || !cash.has(y)) break;
    out.push({
      year: y,
      stocks: Number(stocks.get(y)!.toFixed(2)),
      bonds: Number(bonds.get(y)!.toFixed(2)),
      cash: Number(cash.get(y)!.toFixed(2)),
    });
  }
  return out;
}

function portfolioAnnualReturn(
  row: AnnualRow,
  cashW: number,
  bondsW: number,
  stocksW: number,
): number {
  return cashW * row.cash + bondsW * row.bonds + stocksW * row.stocks;
}

function rollingAnnualized(
  rows: AnnualRow[],
  n: number,
  cashW: number,
  bondsW: number,
  stocksW: number,
): number[] {
  const out: number[] = [];
  for (let start = 0; start + n <= rows.length; start++) {
    let growth = 1;
    for (let i = start; i < start + n; i++) {
      const r = portfolioAnnualReturn(rows[i]!, cashW, bondsW, stocksW);
      growth *= 1 + r / 100;
    }
    if (growth > 0) {
      const annualized = (Math.pow(growth, 1 / n) - 1) * 100;
      out.push(annualized);
    }
  }
  return out;
}

async function buildPayload() {
  const extended = await fetchExtendedYears();
  const allRows: AnnualRow[] = [...HISTORICAL_RETURNS, ...extended].sort(
    (a, b) => a.year - b.year,
  );

  const startYear = allRows[0]!.year;
  const endYear = allRows[allRows.length - 1]!.year;

  const rows = HOLDING_PERIODS.map((years) => {
    const cells = PORTFOLIOS.map((p) => {
      const series = rollingAnnualized(
        allRows,
        years,
        p.cashWeight,
        p.bondsWeight,
        p.stocksWeight,
      );
      if (series.length === 0) {
        return {
          portfolioKey: p.key,
          best: 0,
          average: 0,
          worst: 0,
          sampleCount: 0,
        };
      }
      const best = Math.max(...series);
      const worst = Math.min(...series);
      const average = series.reduce((s, x) => s + x, 0) / series.length;
      return {
        portfolioKey: p.key,
        best: Number(best.toFixed(1)),
        average: Number(average.toFixed(1)),
        worst: Number(worst.toFixed(1)),
        sampleCount: series.length,
      };
    });
    return { years, cells };
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    startYear,
    endYear,
    portfolios: PORTFOLIOS.map((p) => ({ ...p })),
    rows,
  };
  return GetHoldingPeriodReturnsResponse.parse(payload);
}

async function getPayload() {
  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.payload;
  if (inflight) return inflight;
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

router.get("/returns/holding-periods", async (req, res, next) => {
  try {
    const payload = await getPayload();
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "Failed to build holding period payload");
    next(err);
  }
});

router.get("/returns/annual-history", async (req, res, next) => {
  try {
    const extended = await fetchExtendedYears();
    const allRows: AnnualRow[] = [...HISTORICAL_RETURNS, ...extended].sort(
      (a, b) => a.year - b.year,
    );
    const payload = GetAnnualHistoryResponse.parse({
      generatedAt: new Date().toISOString(),
      startYear: allRows[0]!.year,
      endYear: allRows[allRows.length - 1]!.year,
      rows: allRows,
    });
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "Failed to build annual history payload");
    next(err);
  }
});

export default router;
