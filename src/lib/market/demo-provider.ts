import type { MarketSymbol, OptionStrike } from "./types";

const base: OptionStrike[] = [
  { strike: 23200, ceOi: 182400, ceChange: 12400, ceLtp: 418.5, peLtp: 92.2, peChange: 18400, peOi: 268800 },
  { strike: 23250, ceOi: 224000, ceChange: 8600, ceLtp: 382.1, peLtp: 111.8, peChange: 22800, peOi: 302400 },
  { strike: 23300, ceOi: 316800, ceChange: 21200, ceLtp: 341.7, peLtp: 139.4, peChange: 31600, peOi: 364800 },
  { strike: 23350, ceOi: 288000, ceChange: -8400, ceLtp: 304.2, peLtp: 171.6, peChange: 14200, peOi: 246400 },
  { strike: 23400, ceOi: 412800, ceChange: 28600, ceLtp: 267.8, peLtp: 211.3, peChange: 9800, peOi: 198400 },
  { strike: 23450, ceOi: 356800, ceChange: 16400, ceLtp: 231.4, peLtp: 254.8, peChange: -6200, peOi: 142400 },
  { strike: 23500, ceOi: 488000, ceChange: 32400, ceLtp: 198.6, peLtp: 302.5, peChange: 8200, peOi: 116800 },
];

const settings: Record<MarketSymbol, { spot: number; shift: number }> = {
  NIFTY: { spot: 23372.4, shift: 0 },
  BANKNIFTY: { spot: 51240.8, shift: 28000 },
  FINNIFTY: { spot: 24118.6, shift: 900 },
};

export function getDemoOptionChain(symbol: MarketSymbol) {
  const config = settings[symbol];
  const rows = base.map((row, index) => ({
    ...row,
    strike: row.strike + config.shift,
    ceLtp: Number((row.ceLtp * (symbol === "NIFTY" ? 1 : 1.18)).toFixed(2)),
    peLtp: Number((row.peLtp * (symbol === "NIFTY" ? 1 : 1.12)).toFixed(2)),
    ceOi: row.ceOi + index * 1200,
    peOi: row.peOi + (6 - index) * 900,
  }));
  const totalCallOi = rows.reduce((sum, row) => sum + row.ceOi, 0);
  const totalPutOi = rows.reduce((sum, row) => sum + row.peOi, 0);
  const maxPain = rows.reduce((best, candidate) => {
    const pain = rows.reduce((sum, option) =>
      sum +
      option.ceOi * Math.max(0, candidate.strike - option.strike) +
      option.peOi * Math.max(0, option.strike - candidate.strike), 0);
    return pain < best.pain ? { strike: candidate.strike, pain } : best;
  }, { strike: rows[0].strike, pain: Number.POSITIVE_INFINITY }).strike;

  return { spot: config.spot, rows, pcr: totalPutOi / totalCallOi, maxPain };
}
