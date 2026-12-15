import Link from "next/link";

export default function Home() {
  return <main className="shell">
    <nav className="nav"><div className="brand">AOC <span>CALCULATOR</span></div><Link className="btn" href="/login" style={{width:"auto",margin:0}}>Sign in</Link></nav>
    <section style={{padding:"12vh 8vw",maxWidth:900}}>
      <p style={{color:"#69adff",fontWeight:700,letterSpacing:".16em"}}>OPTIONS ANALYTICS PLATFORM</p>
      <h1 style={{fontSize:"clamp(38px,7vw,68px)",lineHeight:1.05}}>Make market data easier to understand.</h1>
      <p className="muted" style={{fontSize:18,maxWidth:650}}>AOC brings option-chain analysis, strategy planning and market research into one workspace.</p>
      <Link className="btn" href="/login" style={{display:"inline-block",width:"auto",padding:"14px 24px"}}>Get started</Link>
    </section>
    <section className="grid">
      {["Live Option Chain","Strategy Builder","Market Dashboard","Watchlist & Alerts"].map(x=><article className="tile" key={x}><h2>{x}</h2><p className="muted">Product module foundation — connect verified market-data services before displaying live values.</p></article>)}
    </section>
  </main>;
}