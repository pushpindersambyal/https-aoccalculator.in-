"use client";
import { createClient } from "@/lib/supabase/client";
export default function SignOutButton() {
  return <button className="btn secondary" style={{width:"auto",margin:0}} onClick={async()=>{await createClient().auth.signOut();window.location.assign("/login");}}>Sign out</button>;
}