"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { initializeKeycloak, keycloakClient } from "../lib/keycloak";

type AuthValue = {
  ready: boolean;
  authenticated: boolean;
  email: string | null;
  roles: string[];
  login: () => void;
  register: () => void;
  resetPassword: () => void;
  logout: () => void;
};
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    const kc = keycloakClient();
    const sync = () => {
      if (!active) return;
      setAuthenticated(!!kc.authenticated);
      setEmail(kc.tokenParsed?.email ?? null);
      setRoles((kc.realmAccess?.roles ?? []).filter((r) => ["free", "premium", "admin"].includes(r)));
      setReady(true);
    };
    kc.onAuthSuccess = sync;
    kc.onAuthRefreshSuccess = sync;
    kc.onAuthLogout = sync;
    kc.onTokenExpired = () => { kc.updateToken(30).then(sync).catch(() => kc.clearToken()); };
    initializeKeycloak().then(sync).catch(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  const value: AuthValue = {
    ready, authenticated, email, roles,
    login: () => keycloakClient().login({}),
    register: () => keycloakClient().register({}),
    resetPassword: () => keycloakClient().login({ action: "UPDATE_PASSWORD" }),
    logout: () => keycloakClient().logout({ redirectUri: window.location.origin }),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
