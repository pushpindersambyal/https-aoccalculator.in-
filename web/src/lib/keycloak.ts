"use client";

import Keycloak from "keycloak-js";

let instance: Keycloak | undefined;
let initPromise: Promise<Keycloak> | undefined;

export function keycloakClient(): Keycloak {
  if (typeof window === "undefined") throw new Error("Keycloak is browser-only");
  if (!instance) {
    instance = new Keycloak({
      url: process.env.NEXT_PUBLIC_KEYCLOAK_URL!,
      realm: process.env.NEXT_PUBLIC_KEYCLOAK_REALM!,
      clientId: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID!,
    });
  }
  return instance;
}

/** Initialize once. keycloak-js keeps tokens in memory, not localStorage. */
export function initializeKeycloak(): Promise<Keycloak> {
  if (!initPromise) {
    const kc = keycloakClient();
    initPromise = kc.init({ onLoad: "check-sso", pkceMethod: "S256", checkLoginIframe: false })
      .then(() => kc)
      .catch((error) => { initPromise = undefined; throw error; });
  }
  return initPromise;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const kc = await initializeKeycloak();
  if (!kc.authenticated) throw new Error("Sign in required");
  await kc.updateToken(30);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${kc.token}`);
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, { ...init, headers });
}
