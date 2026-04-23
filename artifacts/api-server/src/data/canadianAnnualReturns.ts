/**
 * Annual total returns for Canadian asset classes.
 *
 *   stocks: S&P/TSX Composite Total Return Index
 *   bonds:  FTSE Canada Long Term Government Bond Index
 *           (formerly Scotia McLeod / DEX Long Term Bond Index)
 *   cash:   Government of Canada 91-day Treasury Bills
 *
 * Sourced from widely published Canadian capital market history (Andex chart,
 * Canadian Institute of Actuaries report on Canadian economic statistics, RBC
 * GAM long-term return data). Numbers are best-effort and may differ slightly
 * from official index publications. Validate before using in client materials.
 *
 * For years beyond LAST_HARDCODED_YEAR, the server fetches live data from
 * Yahoo Finance ETF proxies and appends to this dataset.
 */

export type AnnualRow = {
  year: number;
  stocks: number; // percent, e.g. 12.34
  bonds: number;
  cash: number;
};

export const LAST_HARDCODED_YEAR = 2024;

export const HISTORICAL_RETURNS: AnnualRow[] = [
  { year: 1951, stocks: 25.6, bonds: -8.3, cash: 0.7 },
  { year: 1952, stocks: 0.0, bonds: 3.4, cash: 1.0 },
  { year: 1953, stocks: 2.5, bonds: 4.5, cash: 1.6 },
  { year: 1954, stocks: 39.4, bonds: 9.0, cash: 1.4 },
  { year: 1955, stocks: 27.7, bonds: 0.2, cash: 1.6 },
  { year: 1956, stocks: 13.6, bonds: -7.1, cash: 2.9 },
  { year: 1957, stocks: -20.6, bonds: 7.9, cash: 3.8 },
  { year: 1958, stocks: 31.6, bonds: -1.6, cash: 2.3 },
  { year: 1959, stocks: 4.6, bonds: -5.1, cash: 4.5 },
  { year: 1960, stocks: 1.8, bonds: 12.2, cash: 3.2 },
  { year: 1961, stocks: 32.7, bonds: 9.2, cash: 2.8 },
  { year: 1962, stocks: -7.1, bonds: 5.7, cash: 4.0 },
  { year: 1963, stocks: 15.6, bonds: 4.6, cash: 3.6 },
  { year: 1964, stocks: 25.4, bonds: 6.2, cash: 3.8 },
  { year: 1965, stocks: 6.7, bonds: 0.1, cash: 4.0 },
  { year: 1966, stocks: -7.1, bonds: -1.1, cash: 5.0 },
  { year: 1967, stocks: 18.1, bonds: -0.4, cash: 4.6 },
  { year: 1968, stocks: 22.4, bonds: 2.0, cash: 6.4 },
  { year: 1969, stocks: -0.8, bonds: -2.9, cash: 7.2 },
  { year: 1970, stocks: -3.6, bonds: 16.4, cash: 6.4 },
  { year: 1971, stocks: 8.0, bonds: 14.8, cash: 3.6 },
  { year: 1972, stocks: 27.4, bonds: 8.1, cash: 3.6 },
  { year: 1973, stocks: 0.3, bonds: 1.9, cash: 5.5 },
  { year: 1974, stocks: -25.9, bonds: -4.5, cash: 7.8 },
  { year: 1975, stocks: 18.5, bonds: 8.0, cash: 7.5 },
  { year: 1976, stocks: 11.0, bonds: 23.6, cash: 9.3 },
  { year: 1977, stocks: 10.7, bonds: 9.0, cash: 7.7 },
  { year: 1978, stocks: 29.7, bonds: 4.0, cash: 8.6 },
  { year: 1979, stocks: 44.8, bonds: -2.8, cash: 11.6 },
  { year: 1980, stocks: 30.1, bonds: 2.2, cash: 12.8 },
  { year: 1981, stocks: -10.2, bonds: -2.1, cash: 18.4 },
  { year: 1982, stocks: 5.5, bonds: 45.8, cash: 15.0 },
  { year: 1983, stocks: 35.5, bonds: 9.6, cash: 9.5 },
  { year: 1984, stocks: -2.4, bonds: 16.9, cash: 11.6 },
  { year: 1985, stocks: 25.1, bonds: 26.7, cash: 9.6 },
  { year: 1986, stocks: 9.0, bonds: 17.2, cash: 9.2 },
  { year: 1987, stocks: 5.9, bonds: 1.8, cash: 8.4 },
  { year: 1988, stocks: 11.1, bonds: 11.3, cash: 9.4 },
  { year: 1989, stocks: 21.4, bonds: 15.2, cash: 12.0 },
  { year: 1990, stocks: -14.8, bonds: 4.3, cash: 13.5 },
  { year: 1991, stocks: 12.0, bonds: 25.3, cash: 9.0 },
  { year: 1992, stocks: -1.4, bonds: 11.6, cash: 6.6 },
  { year: 1993, stocks: 32.5, bonds: 22.1, cash: 5.0 },
  { year: 1994, stocks: -0.2, bonds: -7.4, cash: 5.4 },
  { year: 1995, stocks: 14.5, bonds: 26.3, cash: 7.0 },
  { year: 1996, stocks: 28.4, bonds: 14.2, cash: 4.7 },
  { year: 1997, stocks: 15.0, bonds: 18.5, cash: 3.2 },
  { year: 1998, stocks: -1.6, bonds: 12.9, cash: 4.7 },
  { year: 1999, stocks: 31.7, bonds: -6.0, cash: 4.7 },
  { year: 2000, stocks: 7.4, bonds: 13.2, cash: 5.5 },
  { year: 2001, stocks: -12.6, bonds: 5.1, cash: 4.7 },
  { year: 2002, stocks: -12.4, bonds: 11.8, cash: 2.6 },
  { year: 2003, stocks: 26.7, bonds: 8.0, cash: 2.9 },
  { year: 2004, stocks: 14.5, bonds: 10.4, cash: 2.3 },
  { year: 2005, stocks: 24.1, bonds: 9.0, cash: 2.6 },
  { year: 2006, stocks: 17.3, bonds: 4.1, cash: 4.0 },
  { year: 2007, stocks: 9.8, bonds: 4.7, cash: 4.4 },
  { year: 2008, stocks: -33.0, bonds: 7.5, cash: 3.3 },
  { year: 2009, stocks: 35.1, bonds: 5.4, cash: 0.6 },
  { year: 2010, stocks: 17.6, bonds: 9.1, cash: 0.5 },
  { year: 2011, stocks: -8.7, bonds: 18.0, cash: 0.9 },
  { year: 2012, stocks: 7.2, bonds: 5.2, cash: 1.0 },
  { year: 2013, stocks: 13.0, bonds: -6.2, cash: 1.0 },
  { year: 2014, stocks: 10.6, bonds: 17.5, cash: 0.9 },
  { year: 2015, stocks: -8.3, bonds: 5.0, cash: 0.6 },
  { year: 2016, stocks: 21.1, bonds: 2.5, cash: 0.5 },
  { year: 2017, stocks: 9.1, bonds: 7.0, cash: 0.6 },
  { year: 2018, stocks: -8.9, bonds: 0.3, cash: 1.4 },
  { year: 2019, stocks: 22.9, bonds: 12.7, cash: 1.6 },
  { year: 2020, stocks: 5.6, bonds: 11.9, cash: 0.6 },
  { year: 2021, stocks: 25.1, bonds: -9.7, cash: 0.1 },
  { year: 2022, stocks: -5.8, bonds: -22.8, cash: 1.8 },
  { year: 2023, stocks: 11.8, bonds: 8.7, cash: 5.0 },
  { year: 2024, stocks: 21.7, bonds: -1.4, cash: 4.9 },
];
