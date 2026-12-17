export type MarketSymbol = "NIFTY" | "BANKNIFTY" | "FINNIFTY";

export type OptionStrike = {
  strike: number;
  ceOi: number;
  ceChange: number;
  ceLtp: number;
  peLtp: number;
  peChange: number;
  peOi: number;
};

export type OptionChainResponse = {
  symbol: MarketSymbol;
  mode: "demo";
  isLive: false;
  disclaimer: string;
  generatedAt: string;
  spot: number;
  pcr: number;
  maxPain: number;
  rows: OptionStrike[];
};
