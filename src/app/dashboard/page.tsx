import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <main className="shell"><nav className="nav"><div className="brand">AOC <span>CALCULATOR</span></div><SignOutButton /></nav>
    <section style={{padding:"48px 6vw"}}><h1>Dashboard</h1><p className="muted">Signed in as {user.email ?? user.phone ?? "AOC user"}</p></section>
    <section className="grid">{["Option Chain","Strategy Builder","Watchlist","Market Dashboard"].map(x=><article className="tile" key={x}><h2>{x}</h2><p className="muted">Module placeholder. Live market data integration is not yet configured.</p></article>)}</section>
  </main>;
}