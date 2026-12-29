"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Bell, CandlestickChart, Check, ChevronDown, CircleHelp, Clock3, Crown, LayoutDashboard, LogOut, Menu, Plus, RefreshCw, Search, Settings, ShieldCheck, Sparkles, TrendingUp, UserRound, X } from "lucide-react";
import { apiFetch } from "../lib/keycloak";
import { useAuth } from "../components/AuthProvider";

type Candle = { o:number; h:number; l:number; c:number };
const DEMO_CANDLES: Candle[] = [
  {o:24120,h:24175,l:24090,c:24152},{o:24152,h:24188,l:24110,c:24128},
  {o:24128,h:24145,l:24062,c:24082},{o:24082,h:24110,l:24040,c:24098},
  {o:24098,h:24170,l:24088,c:24158},{o:24158,h:24210,l:24140,c:24192},
  {o:24192,h:24220,l:24155,c:24172},{o:24172,h:24245,l:24160,c:24228},
  {o:24228,h:24270,l:24195,c:24208},{o:24208,h:24235,l:24145,c:24168},
  {o:24168,h:24192,l:24110,c:24125},{o:24125,h:24188,l:24105,c:24178},
  {o:24178,h:24230,l:24160,c:24212},{o:24212,h:24248,l:24185,c:24196},
  {o:24196,h:24255,l:24180,c:24242},{o:24242,h:24285,l:24210,c:24268},
  {o:24268,h:24302,l:24235,c:24250},{o:24250,h:24292,l:24220,c:24282},
  {o:24282,h:24330,l:24265,c:24312},{o:24312,h:24345,l:24275,c:24300}
];

function Chart({symbol, interval}:{symbol:string;interval:string}) {
  const candles = useMemo(() => DEMO_CANDLES, []);
  const min = Math.min(...candles.map(c=>c.l))-25;
  const max = Math.max(...candles.map(c=>c.h))+25;
  const y = (v:number) => 270 - ((v-min)/(max-min))*235;
  return <div className="chart-wrap">
    <div className="chart-watermark">{symbol} · {interval} <span>DEMO DATA</span></div>
    <svg className="candle-chart" viewBox="0 0 760 300" role="img" aria-label="Illustrative candlestick chart with simulated order block and fair value gap zones">
      <defs><pattern id="grid" width="76" height="47" patternUnits="userSpaceOnUse"><path d="M 76 0 L 0 0 0 47" fill="none" stroke="#243142" strokeWidth="1"/></pattern></defs>
      <rect width="760" height="300" fill="url(#grid)"/>
      <rect x="0" y="105" width="760" height="38" fill="#16a34a" opacity=".09"/>
      <line x1="0" y1="105" x2="760" y2="105" stroke="#22c55e" strokeDasharray="5 5" opacity=".7"/>
      <text x="8" y="98" fill="#4ade80" fontSize="10">BULLISH ORDER BLOCK · DEMO</text>
      <rect x="370" y="160" width="180" height="28" fill="#eab308" opacity=".10"/>
      <line x1="370" y1="160" x2="550" y2="160" stroke="#eab308" strokeDasharray="4 4"/>
      <text x="376" y="153" fill="#facc15" fontSize="10">FVG · DEMO</text>
      {candles.map((c,i)=>{
        const x=20+i*36; const up=c.c>=c.o; const color=up?"#22c55e":"#ef6461";
        return <g key={i}><line x1={x+7} y1={y(c.h)} x2={x+7} y2={y(c.l)} stroke={color} strokeWidth="1.5"/><rect x={x} y={Math.min(y(c.o),y(c.c))} width="14" height={Math.max(3,Math.abs(y(c.o)-y(c.c)))} fill={color} rx="1"/></g>;
      })}
      <line x1="0" y1={y(candles[candles.length-1].c)} x2="760" y2={y(candles[candles.length-1].c)} stroke="#60a5fa" strokeDasharray="3 4" opacity=".8"/>
    </svg>
    <div className="chart-footer"><span>09:15</span><span>10:30</span><span>12:00</span><span>13:30</span><span>15:30</span></div>
  </div>;
}

export default function Home() {
  const auth = useAuth();
  const [symbol,setSymbol] = useState("NIFTY");
  const [interval,setInterval] = useState("15m");
  const [refreshing,setRefreshing] = useState(false);
  const [mobileMenu,setMobileMenu] = useState(false);
  const [apiStatus,setApiStatus] = useState("Demo workspace");
  const [activeTab,setActiveTab] = useState("Overview");
  const roles = auth.roles;
  const tier = roles.includes("admin") ? "ADMIN" : roles.includes("premium") ? "PREMIUM" : "FREE";

  useEffect(()=>{
    if(auth.authenticated) {
      apiFetch("/api/v1/auth/me").then(r=>r.ok ? r.json() : Promise.reject()).then(()=>setApiStatus("API connected")).catch(()=>setApiStatus("API not connected"));
    }
  },[auth.authenticated]);

  const refresh = () => { setRefreshing(true); window.setTimeout(()=>setRefreshing(false),650); };
  const signIn = () => auth.login();
  const register = () => auth.register();
  const forgot = () => auth.resetPassword();

  return <main className="app-shell">
    <aside className={mobileMenu?"sidebar sidebar-open":"sidebar"}>
      <div className="brand"><div className="brand-mark"><Activity size={21}/></div><div><strong>MarketPulse</strong><small>PRO TERMINAL</small></div><button className="icon-button mobile-close" onClick={()=>setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        {["Overview","Order Blocks","Market Structure","FVG Scanner","Options Chain","Watchlist"].map((item,i)=><button key={item} onClick={()=>setActiveTab(item)} className={activeTab===item?"nav-item active":"nav-item"}><span>{[<LayoutDashboard size={17}/>,<CandlestickChart size={17}/>,<Activity size={17}/>,<Sparkles size={17}/>,<TrendingUp size={17}/>,<Search size={17}/>][i]}</span>{item}{item==="Options Chain"&&<span className="nav-tag">PRO</span>}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="plan-card"><div className="plan-icon"><Crown size={16}/></div><div><b>{tier} PLAN</b><small>{tier==="PREMIUM"?"Advanced analysis enabled":tier==="ADMIN"?"Administrator access":"Explore Premium features"}</small></div></div>
        <button className="nav-item"><Settings size={17}/> Settings</button>
        <button className="nav-item"><CircleHelp size={17}/> Help & support</button>
        {auth.authenticated ? <button className="nav-item logout" onClick={auth.logout}><LogOut size={17}/> Sign out</button> : <button className="nav-item" onClick={signIn}><UserRound size={17}/> Sign in</button>}
      </div>
    </aside>

    <section className="main-area">
      <header className="topbar">
        <button className="icon-button menu-trigger" onClick={()=>setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
        <div className="crumb">Workspace <span>/</span> <b>{activeTab}</b></div>
        <div className="top-actions"><span className="connection"><i/> {apiStatus}</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button>{auth.authenticated?<button className="profile-button" onClick={auth.logout}><span className="avatar">{(auth.email||"M").slice(0,1).toUpperCase()}</span><span>{auth.email||"My account"}</span><ChevronDown size={14}/></button>:<button className="primary-button compact" onClick={signIn}>Sign in</button>}</div>
      </header>

      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow">MARKET INTELLIGENCE · SMART MONEY CONCEPTS</div><h1>{auth.authenticated?"Welcome to your workspace":"See the market with more clarity."}</h1><p>Order flow, market structure and options intelligence in one workspace.</p></div><div className="welcome-actions"><button className="secondary-button" onClick={refresh}><RefreshCw size={15} className={refreshing?"spin":""}/> Refresh</button>{!auth.authenticated&&<button className="primary-button" onClick={signIn}>Get started <ArrowUpRight size={16}/></button>}</div></div>

        {!auth.authenticated&&<section className="auth-banner"><div className="auth-banner-icon"><ShieldCheck size={23}/></div><div className="auth-banner-copy"><b>Sign in to save your trading workspace</b><span>Access your watchlists and account features. New users can create an account securely through Keycloak.</span></div><div className="auth-banner-actions"><button className="text-button" onClick={forgot}>Forgot password?</button><button className="secondary-button" onClick={register}>Create account</button></div></section>}

        <div className="section-heading"><div><h2>Market overview</h2><span>Illustrative market snapshot · not live prices</span></div><div className="market-open"><i/> Demo session</div></div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-top"><span>NIFTY 50</span><TrendingUp size={17}/></div><strong>24,312.50</strong><div className="stat-change positive"><ArrowUpRight size={14}/> +0.42% <span>SIMULATED</span></div></div>
          <div className="stat-card"><div className="stat-top"><span>BANK NIFTY</span><Activity size={17}/></div><strong>58,420.30</strong><div className="stat-change positive"><ArrowUpRight size={14}/> +0.28% <span>SIMULATED</span></div></div>
          <div className="stat-card"><div className="stat-top"><span>INDIA VIX</span><Activity size={17}/></div><strong>13.85</strong><div className="stat-change negative"><ArrowDownRight size={14}/> -1.12% <span>SIMULATED</span></div></div>
          <div className="stat-card"><div className="stat-top"><span>ACTIVE SETUPS</span><Sparkles size={17}/></div><strong>03</strong><div className="stat-change neutral">DEMO SIGNALS ONLY</div></div>
        </div>

        <div className="dashboard-grid">
          <section className="panel chart-panel"><div className="panel-header"><div><h3>Price action</h3><p>Illustrative candlesticks with SMC overlays</p></div><div className="chart-controls"><select value={symbol} onChange={e=>setSymbol(e.target.value)} aria-label="Symbol"><option>NIFTY</option><option>BANKNIFTY</option><option>RELIANCE</option><option>HDFCLIFE</option></select><select value={interval} onChange={e=>setInterval(e.target.value)} aria-label="Timeframe"><option>5m</option><option>15m</option><option>30m</option><option>1h</option><option>1D</option></select></div></div><Chart symbol={symbol} interval={interval}/><div className="legend"><span><i className="bull"/> Bullish candle</span><span><i className="bear"/> Bearish candle</span><span><i className="ob"/> Order block</span><span><i className="fvg"/> Fair value gap</span></div></section>
          <section className="panel events-panel"><div className="panel-header"><div><h3>SMC event feed</h3><p>Example structure observations</p></div><span className="live-pill">DEMO</span></div><div className="event-list"><div className="event"><span className="event-dot green"/><div><b>Bullish BOS</b><small>NIFTY · 15m · Illustrative</small></div><time>10:45</time></div><div className="event"><span className="event-dot blue"/><div><b>Fair Value Gap</b><small>BANKNIFTY · 5m · Illustrative</small></div><time>11:10</time></div><div className="event"><span className="event-dot amber"/><div><b>Order block retest</b><small>HDFCLIFE · 15m · Illustrative</small></div><time>12:20</time></div><div className="event"><span className="event-dot red"/><div><b>Bearish CHoCH</b><small>RELIANCE · 30m · Illustrative</small></div><time>13:05</time></div></div><div className="event-note"><ShieldCheck size={15}/> Signals shown here are simulated examples, not trade recommendations.</div></section>
        </div>

        <section className="panel watchlist-panel"><div className="panel-header"><div><h3>Market watchlist</h3><p>Example instruments · simulated values</p></div><button className="secondary-button small" onClick={()=>auth.authenticated?setActiveTab("Watchlist"):signIn()}><Plus size={14}/> Add symbol</button></div><div className="table-scroll"><table><thead><tr><th>INSTRUMENT</th><th>LAST PRICE</th><th>CHANGE</th><th>BIAS (DEMO)</th><th>STATUS</th></tr></thead><tbody><tr><td><b>NIFTY 50</b><small>NSE · INDEX</small></td><td>24,312.50</td><td className="positive">+0.42%</td><td><span className="bias bullish">Bullish</span></td><td>Illustrative</td></tr><tr><td><b>BANK NIFTY</b><small>NSE · INDEX</small></td><td>58,420.30</td><td className="positive">+0.28%</td><td><span className="bias bullish">Bullish</span></td><td>Illustrative</td></tr><tr><td><b>HDFCLIFE</b><small>NSE · EQUITY</small></td><td>672.40</td><td className="negative">-0.36%</td><td><span className="bias bearish">Bearish</span></td><td>Illustrative</td></tr><tr><td><b>RELIANCE</b><small>NSE · EQUITY</small></td><td>1,284.75</td><td className="positive">+0.18%</td><td><span className="bias neutral">Neutral</span></td><td>Illustrative</td></tr></tbody></table></div></section>
        <footer><span>© 2026 MarketPulse Pro</span><span><ShieldCheck size={13}/> Secure identity by Keycloak</span><span>Market data is simulated. Not for trading.</span></footer>
      </div>
    </section>
  </main>;
}
