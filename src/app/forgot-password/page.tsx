"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function ForgotPasswordPage() {
 const [email,setEmail]=useState(""); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);const{error}=await createClient().auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+"/auth/callback?next=/reset-password"});setMessage(error?error.message:"If this email is registered, a reset link has been sent.");setBusy(false);}
 return <main className="shell"><nav className="nav"><Link className="brand" href="/">AOC <span>CALCULATOR</span></Link></nav><section className="panel"><h1>Reset password</h1><p className="muted">Enter your account email to receive a secure reset link.</p><form onSubmit={submit}><input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button className="btn" disabled={busy}>{busy?"Sending…":"Send reset link"}</button></form><p className="notice">{message}</p><Link href="/login" className="muted">Back to sign in</Link></section></main>;
}