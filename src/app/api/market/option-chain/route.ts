import { NextRequest, NextResponse } from "next/server";
import { getDemoOptionChain } from "@/lib/market/demo-provider";
import type { MarketSymbol, OptionChainResponse } from "@/lib/market/types";

const allowed = new Set<MarketSymbol>(["NIFTY", "BANKNIFTY", "FINNIFTY"]);

export async function GET(request: NextRequest) {
  const rawSymbol = (request.nextUrl.searchParams.get("symbol") ?? "NIFTY").toUpperCase();
  if (!allowed.has(rawSymbol as MarketSymbol)) {
    return NextResponse.json({ error: "Unsupported symbol. Use NIFTY, BANKNIFTY or FINNIFTY." }, { status: 400 });
  }

  const symbol = rawSymbol as MarketSymbol;
  const data = getDemoOptionChain(symbol);
  const response: OptionChainResponse = {
    symbol,
    mode: "demo",
    isLive: false,
    disclaimer: "DEMO DATA ONLY. These illustrative values are not live NSE quotes and must not be used for trading decisions.",
    generatedAt: new Date().toISOString(),
    ...data,
  };

  return NextResponse.json(response, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
