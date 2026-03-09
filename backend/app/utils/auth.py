import secrets
from datetime import datetime, UTC, timedelta
from typing import Optional, Tuple

import bcrypt
from authlib.jose import jwt
from authlib.jose.errors import JoseError

from app.config import load_settings
from app.extensions.request_state_models import AuthContext


def hash_password(password: str) -> str:
    """Hash password using bcrypt."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    """Verify password against hash."""
    return bcrypt.checkpw(password.encode(), password_hash.encode())


def create_access_token(user_id: str, session_id: str) -> Tuple[str, int]:
    """Create JWT access token."""
    config = load_settings()
    now = datetime.now(UTC)
    expire_time = int((now + timedelta(seconds=config.auth.access_ttl_sec)).timestamp())
    payload = {
        "iss": config.auth.issuer,
        "sub": user_id,
        "sid": session_id,
        "iat": int(now.timestamp()),
        "exp": expire_time,
    }
    header = {"alg": "HS256"}
    return jwt.encode(header, payload, config.auth.jwt_secret).decode(), expire_time


def create_refresh_token() -> Tuple[str, int]:
    """Create random refresh token."""
    config = load_settings()
    now = datetime.now(UTC)
    expire_time = int((now + timedelta(seconds=config.auth.refresh_ttl_sec)).timestamp())
    return secrets.token_urlsafe(config.auth.refresh_token_bytes_len), expire_time


def verify_access_token(token: str) -> Optional[AuthContext]:
    """
    Verify access token and return auth context.
    Returns AuthContext if valid, None otherwise.
    """
    config = load_settings()
    try:
        claims = jwt.decode(token, config.auth.jwt_secret)
        claims.validate()
        return AuthContext(
            user_id=claims["sub"],
            session_id=claims["sid"],
        )
    except JoseError:
        return None
