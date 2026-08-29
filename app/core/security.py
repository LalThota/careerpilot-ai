import hmac

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings


bearer_scheme = HTTPBearer(
    auto_error=True,
)


def verify_api_key(
    credentials: HTTPAuthorizationCredentials = Depends(
        bearer_scheme
    ),
):
    provided_key = credentials.credentials
    configured_key = settings.app_api_key

    if not configured_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Application authentication is not configured.",
        )

    if not hmac.compare_digest(
        provided_key,
        configured_key,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials.",
            headers={
                "WWW-Authenticate": "Bearer",
            },
        )

    return True
