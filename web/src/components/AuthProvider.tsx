"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type Keycloak from "keycloak-js";
import { initializeKeycloak, keycloakClient } from "../lib/keycloak";

type AuthValue = { ready: boolean; authenticated: boolean; roles: string[]; login: () => void; logout: () => void };
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    initializeKeycloak().then((kc: Keycloak) => {
      if (!active) return;
      setAuthenticated(!!kc.authenticated);
      setRoles((kc.realmAccess?.roles ?? []).filter((r) => ["free", "premium", "admin"].includes(r)));
      setReady(true);
    }).catch(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  const value: AuthValue = {
    ready, authenticated, roles,
    login: () => keycloakClient().login({}),
    logout: () => keycloakClient().logout({ redirectUri: window.location.origin }),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
