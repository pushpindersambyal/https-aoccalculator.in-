"""JWT verification for Keycloak-issued access tokens."""
from functools import lru_cache
from typing import Any

import httpx
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    oidc_issuer: str
    oidc_audience: str = "marketpulse-api"
    oidc_jwks_url: str
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
bearer = HTTPBearer(auto_error=False)


@lru_cache(maxsize=1)
def get_jwks_client() -> jwt.PyJWKClient:
    return jwt.PyJWKClient(settings.oidc_jwks_url, cache_jwk_set=True, lifespan=300)


async def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> dict[str, Any]:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bearer token required",
                            headers={"WWW-Authenticate": "Bearer"})
    try:
        signing_key = get_jwks_client().get_signing_key_from_jwt(credentials.credentials)
        claims = jwt.decode(
            credentials.credentials,
            signing_key.key,
            algorithms=["RS256"],
            issuer=settings.oidc_issuer,
            audience=settings.oidc_audience,
            options={"require": ["exp", "iat", "iss", "sub", "aud"]},
            leeway=30,
        )
    except (jwt.PyJWTError, httpx.HTTPError, ValueError) as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired access token",
                            headers={"WWW-Authenticate": "Bearer"}) from exc

    roles = set(claims.get("realm_access", {}).get("roles", []))
    return {"sub": claims["sub"], "email": claims.get("email"), "roles": roles, "claims": claims}


def require_role(*allowed: str):
    async def dependency(user: dict[str, Any] = Depends(current_user)):
        if not user["roles"].intersection(allowed):
            raise HTTPException(status_code=403, detail="Insufficient role")
        return user
    return dependency
