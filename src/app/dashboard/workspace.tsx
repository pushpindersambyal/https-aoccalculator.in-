"use client";
import SignOutButton from "./sign-out-button";

import { useEffect, useMemo, useState } from "react";

type Tab = "Overview" | "Option Chain" | "Strategy Lab" | "Watchlist";
const sampleRows = [
  { strike: 23200, ceOi: 182400, ceChange: 12400, ceLtp: 418.5, peLtp: 92.2, peChange: 18400, peOi: 268800 },
  { strike: 23250, ceOi: 224000, ceChange: 8600, ceLtp: 382.1, peLtp: 111.8, peChange: 22800, peOi: 302400 },
  { strike: 23300, ceOi: 316800, ceChange: 21200, ceLtp: 341.7, peLtp: 139.4, peChange: 31600, peOi: 364800 },
  { strike: 23350, ceOi: 288000, ceChange: -8400, ceLtp: 304.2, peLtp: 171.6, peChange: 14200, peOi: 246400 },
  { strike: 23400, ceOi: 412800, ceChange: 28600, ceLtp: 267.8, peLtp: 211.3, peChange: 9800, peOi: 198400 },
  { strike: 23450, ceOi: 356800, ceChange: 16400, ceLtp: 231.4, peLtp: 254.8, peChange: -6200, peOi: 142400 },
  { strike: 23500, ceOi: 488000, ceChange: 32400, ceLtp: 198.6, peLtp: 302.5, peChange: 8200, peOi: 116800 },
];
const fmt = (n: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(n);
export default function Workspace() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [symbol, setSymbol] = useState("NIFTY");
  const [spot, setSpot] = useState(23372.4);
  const [rows, setRows] = useState(sampleRows);
  const [dataMessage, setDataMessage] = useState("Loading demonstration data...");
  const [capital, setCapital] = useState(100000);
  const [lots, setLots] = useState(1);
  const [lotSize, setLotSize] = useState(50);
  const [entry, setEntry] = useState(150);
  const [stop, setStop] = useState(120);
  const [watch, setWatch] = useState(["NIFTY", "BANKNIFTY", "FINNIFTY"]);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/market/option-chain?symbol=${symbol}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => { if (!response.ok) throw new Error("Market data request failed"); return response.json(); })
      .then(data => { setRows(data.rows); setSpot(data.spot); setDataMessage(data.disclaimer); })
      .catch(error => { if (!(error instanceof Error) || error.name !== "AbortError") setDataMessage("Demo API unavailable. Displaying built-in sample values."); });
    return () => controller.abort();
  }, [symbol]);
  const pcr = useMemo(() => rows.reduce((a, r) => a + r.peOi, 0) / rows.reduce((a, r) => a + r.ceOi, 0), [rows]);
  const maxPain = useMemo(() => rows.reduce((best, row) => {
    const pain = rows.reduce((sum, other) => sum + other.ceOi * Math.max(0, row.strike - other.strike) + other.peOi * Math.max(0, other.strike - row.strike), 0);
    return pain < best.pain ? { strike: row.strike, pain } : best;
  }, { strike: 0, pain: Infinity }).strike, [rows]);
  const risk = Math.max(0, (entry - stop) * lotSize * lots);
  const riskPct = capital > 0 ? risk / capital * 100 : 0;
  const toggleWatch = (name: string) => setWatch(v => v.includes(name) ? v.filter(x => x !== name) : [...v, name]);
  return <main className="workspace">
    <header className="workTop">
      <div><div className="workBrand">AOC <span>MARKET INTELLIGENCE</span></div><div className="workSub">Options analytics workspace</div></div>
      <div className="topRight"><span className="demoPill">DEMO DATA · NOT LIVE</span><span className="marketPill"><i/> Market session template</span><SignOutButton /></div>
    </header>
    <div className="workBody">
      <aside className="sideNav"><div className="sideLabel">WORKSPACE</div>{(["Overview","Option Chain","Strategy Lab","Watchlist"] as Tab[]).map(x=><button key={x} className={tab===x?"sideItem active":"sideItem"} onClick={()=>setTab(x)}>{x==="Overview"?"◫":x==="Option Chain"?"▤":x==="Strategy Lab"?"⌁":"☆"} <span>{x}</span></button>)}<div className="sideFoot">Data connection<br/><b>Not configured</b><p>Connect a licensed NSE data provider to enable live quotes.</p></div></aside>
      <section className="mainArea">
        <div className="pageHead"><div><div className="eyebrow">INDIA · DERIVATIVES</div><h1>{tab}</h1><p>Understand positioning, volatility and risk before taking a trade.</p></div><div className="symbolSelect"><label>INSTRUMENT</label><select value={symbol} onChange={e=>setSymbol(e.target.value)}><option>NIFTY</option><option>BANKNIFTY</option><option>FINNIFTY</option></select></div></div>
        <div className="dataNotice"><b>Illustration mode.</b> {dataMessage} These are not current NSE market quotes and must not be used to place trades.</div>
        {tab==="Overview" && <>
          <div className="metricGrid">
            <Metric label={symbol+" · SAMPLE SPOT"} value={fmt(spot)} change="Illustrative only" />
            <Metric label="PUT / CALL OI" value={pcr.toFixed(2)} change={pcr>1?"Put OI higher":"Call OI higher"} />
            <Metric label="MODEL MAX PAIN" value={fmt(maxPain)} change="Calculated from sample OI" />
            <Metric label="WATCHLIST" value={String(watch.length)} change="Saved in this session" />
          </div>
          <div className="contentGrid"><article className="workCard wide"><div className="cardHead"><div><h2>Option positioning snapshot</h2><p>Open interest by strike · sample snapshot</p></div><span className="tag">OI DISTRIBUTION</span></div><div className="barChart">{rows.map(r=><div className="barGroup" key={r.strike}><div className="bars"><div className="bar ce" style={{height:(r.ceOi/488000*100)+"%"}}/><div className="bar pe" style={{height:(r.peOi/364800*100)+"%"}}/></div><small>{(r.strike/1000).toFixed(2)}k</small></div>)}</div><div className="legend"><span><i className="ceDot"/> Call OI</span><span><i className="peDot"/> Put OI</span></div></article>
          <article className="workCard"><div className="cardHead"><div><h2>Market checklist</h2><p>Confirm before a trade</p></div></div>{["Spot trend and key levels","OI change agrees with price","Volume and volatility confirm","Defined entry, stop and size"].map((x,i)=><div className="checkRow" key={x}><span>{i+1}</span>{x}</div>)}</article></div>
          <div className="workCard"><div className="cardHead"><div><h2>Key strikes</h2><p>Sample open-interest concentration</p></div><button className="textBtn" onClick={()=>setTab("Option Chain")}>Open option chain →</button></div><OptionTable compact rows={rows}/></div>
        </>}
        {tab==="Option Chain" && <div className="workCard"><div className="cardHead"><div><h2>{symbol} option chain</h2><p>Calls on left · puts on right · sample values</p></div><label className="spotEdit">Spot <input type="number" value={spot} onChange={e=>setSpot(Number(e.target.value))}/></label></div><OptionTable rows={rows}/></div>}
        {tab==="Strategy Lab" && <div className="contentGrid"><article className="workCard"><div className="cardHead"><div><h2>Single-leg risk calculator</h2><p>Illustrative long option position</p></div></div><label className="calcLabel">Capital (₹)<input type="number" value={capital} onChange={e=>setCapital(Number(e.target.value))}/></label><label className="calcLabel">Entry premium (₹)<input type="number" value={entry} onChange={e=>setEntry(Number(e.target.value))}/></label><label className="calcLabel">Stop premium (₹)<input type="number" value={stop} onChange={e=>setStop(Number(e.target.value))}/></label><label className="calcLabel">Contract lot size<input type="number" min="1" value={lotSize} onChange={e=>setLotSize(Math.max(1,Number(e.target.value)))}/></label><label className="calcLabel">Lots<input type="number" min="1" value={lots} onChange={e=>setLots(Math.max(1,Number(e.target.value)))}/></label><div className="riskResult"><span>Estimated risk</span><b>₹{fmt(risk)}</b><small>{riskPct.toFixed(2)}% of entered capital · based on the contract lot size entered above. Verify the exchange lot size before use.</small></div></article><article className="workCard"><h2>Strategy builder roadmap</h2><p className="mutedWork">Next modules will add multi-leg strategies, expiry selection, payoff at expiry, breakeven, margin estimates and scenario Greeks.</p><div className="roadmapLine">1. Choose underlying and expiry</div><div className="roadmapLine">2. Add call / put legs and quantities</div><div className="roadmapLine">3. Calculate payoff and breakeven</div><div className="roadmapLine">4. Stress-test spot, IV and time decay</div></article></div>}
        {tab==="Watchlist" && <div className="workCard"><div className="cardHead"><div><h2>My watchlist</h2><p>Session-only sample watchlist</p></div></div><div className="watchGrid">{["NIFTY","BANKNIFTY","FINNIFTY","SENSEX","MIDCPNIFTY"].map(x=><button className={watch.includes(x)?"watchChip selected":"watchChip"} onClick={()=>toggleWatch(x)} key={x}>{watch.includes(x)?"★":"☆"} {x}</button>)}</div><p className="mutedWork">Watchlist persistence will be connected to your authenticated Supabase profile in the next backend phase.</p></div>}
        <footer className="workFooter">AOC Calculator · Development preview · No live data connection · Not investment advice</footer>
      </section>
    </div>
  </main>;
}
function Metric({label,value,change}:{label:string;value:string;change:string}) { return <article className="metricCard"><span>{label}</span><strong>{value}</strong><small>{change}</small></article>; }
function OptionTable({compact=false,rows}:{compact?:boolean;rows:typeof sampleRows}) { return <div className="tableScroll"><table className="optionTable"><thead><tr><th colSpan={3}>CALLS</th><th>STRIKE</th><th colSpan={3}>PUTS</th></tr><tr><th>OI</th><th>CHG OI</th><th>LTP</th><th>PRICE</th><th>LTP</th><th>CHG OI</th><th>OI</th></tr></thead><tbody>{rows.slice(compact?1:0,compact?6:7).map(r=><tr key={r.strike}><td>{fmt(r.ceOi)}</td><td className={r.ceChange>=0?"positive":"negative"}>{r.ceChange>0?"+":""}{fmt(r.ceChange)}</td><td>{r.ceLtp.toFixed(2)}</td><th>{fmt(r.strike)}</th><td>{r.peLtp.toFixed(2)}</td><td className={r.peChange>=0?"positive":"negative"}>{r.peChange>0?"+":""}{fmt(r.peChange)}</td><td>{fmt(r.peOi)}</td></tr>)}</tbody></table></div>; }
