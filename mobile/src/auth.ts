import { authorize, refresh, revoke } from "react-native-app-auth";
import * as Keychain from "react-native-keychain";

const config = {
  issuer: "https://YOUR_KEYCLOAK_HOST/realms/marketpulse",
  clientId: "marketpulse-android",
  redirectUrl: "com.marketpulsepro.app:/oauth2redirect",
  scopes: ["openid", "profile", "email"],
  usePKCE: true,
  serviceConfiguration: {
    authorizationEndpoint: "https://YOUR_KEYCLOAK_HOST/realms/marketpulse/protocol/openid-connect/auth",
    tokenEndpoint: "https://YOUR_KEYCLOAK_HOST/realms/marketpulse/protocol/openid-connect/token",
    revocationEndpoint: "https://YOUR_KEYCLOAK_HOST/realms/marketpulse/protocol/openid-connect/revoke",
  },
};

export async function signIn() {
  const tokens = await authorize(config);
  await Keychain.setGenericPassword("marketpulse-session", JSON.stringify({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    accessTokenExpirationDate: tokens.accessTokenExpirationDate,
  }), { service: "marketpulse.auth", accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  return tokens;
}

export async function getAccessToken() {
  const saved = await Keychain.getGenericPassword({ service: "marketpulse.auth" });
  if (!saved) return null;
  const session = JSON.parse(saved.password);
  if (Date.parse(session.accessTokenExpirationDate) > Date.now() + 60_000) return session.accessToken;
  const next = await refresh(config, { refreshToken: session.refreshToken });
  await Keychain.setGenericPassword("marketpulse-session", JSON.stringify({
    accessToken: next.accessToken,
    refreshToken: next.refreshToken ?? session.refreshToken,
    accessTokenExpirationDate: next.accessTokenExpirationDate,
  }), { service: "marketpulse.auth", accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  return next.accessToken;
}

export async function signOut() {
  const saved = await Keychain.getGenericPassword({ service: "marketpulse.auth" });
  if (saved) {
    const session = JSON.parse(saved.password);
    try { await revoke(config, { tokenToRevoke: session.refreshToken, sendClientId: true }); } finally {
      await Keychain.resetGenericPassword({ service: "marketpulse.auth" });
    }
  }
}
