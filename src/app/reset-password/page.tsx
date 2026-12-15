"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function ResetPasswordPage() {
 const [password,setPassword]=useState(""); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);const{error}=await createClient().auth.updateUser({password});setMessage(error?error.message:"Password updated. You can now sign in.");if(!error)setPassword("");setBusy(false);}
 return <main className="shell"><nav className="nav"><Link className="brand" href="/">AOC <span>CALCULATOR</span></Link></nav><section className="panel"><h1>Choose a new password</h1><form onSubmit={submit}><input className="field" type="password" minLength={8} required autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/><button className="btn" disabled={busy}>{busy?"Updating…":"Update password"}</button></form><p className="notice">{message}</p><Link href="/login" className="muted">Return to login</Link></section></main>;
}