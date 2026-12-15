"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false); const [message,setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const { error } = await createClient().auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth/callback?next=/dashboard" } });
      if (error) throw error;
      setMessage("Registration started. Check your email to confirm your account.");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Registration failed."); }
    finally { setBusy(false); }
  }
  return <main className="shell"><nav className="nav"><Link className="brand" href="/">AOC <span>CALCULATOR</span></Link></nav>
    <section className="panel"><h1>Create your account</h1><p className="muted">Start with a verified email address.</p>
      <form onSubmit={submit}><label className="muted">Email</label><input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
      <label className="muted">Password (minimum 8 characters)</label><input className="field" type="password" minLength={8} required autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="btn" disabled={busy}>{busy ? "Creating…" : "Create account"}</button></form>
      <p className="notice">{message}</p><p className="muted">Already registered? <Link href="/login" style={{color:"#69adff"}}>Sign in</Link></p>
    </section></main>;
}