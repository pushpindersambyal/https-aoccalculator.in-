"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Mode = "password" | "otp";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      if (mode === "password") {
        const { error } = await supabase.auth.signInWithPassword({ email: identifier, password });
        if (error) throw error;
        window.location.assign("/dashboard");
      } else if (!sent) {
        const { error } = await supabase.auth.signInWithOtp({ phone: identifier });
        if (error) throw error;
        setSent(true); setMessage("OTP sent. Check your phone.");
      } else {
        const { error } = await supabase.auth.verifyOtp({ phone: identifier, token: otp, type: "sms" });
        if (error) throw error;
        window.location.assign("/dashboard");
      }
    } catch (err) { setMessage(err instanceof Error ? err.message : "Sign-in failed."); }
    finally { setBusy(false); }
  }

  async function google() {
    setBusy(true); setMessage("");
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback?next=/dashboard" }
    });
    if (error) { setMessage(error.message); setBusy(false); }
  }

  return <main className="shell">
    <nav className="nav"><Link className="brand" href="/">AOC <span>CALCULATOR</span></Link><span className="muted">Secure account access</span></nav>
    <section className="panel">
      <h1>Welcome back</h1><p className="muted">Sign in to your AOC workspace.</p>
      <button className="btn secondary" onClick={google} disabled={busy}>Continue with Google</button>
      <div className="row" style={{margin:"22px 0"}}>
        <button className="btn secondary" onClick={()=>{setMode("password");setSent(false);setMessage("");}}>Email & password</button>
        <button className="btn secondary" onClick={()=>{setMode("otp");setSent(false);setMessage("");}}>Mobile OTP</button>
      </div>
      <form onSubmit={submit}>
        <label className="muted">{mode === "password" ? "Email address" : "Mobile number with country code"}</label>
        <input className="field" required type={mode === "password" ? "email" : "tel"} placeholder={mode === "password" ? "you@example.com" : "+234XXXXXXXXXX"} value={identifier} onChange={e=>setIdentifier(e.target.value)} />
        {mode === "password" ? <><label className="muted">Password</label><input className="field" required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} /><Link href="/forgot-password" className="muted">Forgot password?</Link></> :
          sent ? <><label className="muted">Verification code</label><input className="field" required inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value)} /></> : null}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "otp" && sent ? "Verify OTP" : mode === "otp" ? "Send OTP" : "Sign in"}</button>
      </form>
      <p className="notice">{message}</p>
      <p className="muted" style={{marginTop:22,fontSize:14}}>New to AOC? <Link href="/signup" style={{color:"#69adff"}}>Create an account</Link></p>
      <p className="muted" style={{fontSize:12}}>Email/password, Google OAuth and SMS OTP require the matching providers to be enabled in Supabase.</p>
    </section>
  </main>;
}