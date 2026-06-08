import os
from pathlib import Path

try:
    from dotenv import load_dotenv

    _ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
    if _ENV_FILE.is_file():
        load_dotenv(_ENV_FILE, override=False)
except ImportError:
    pass

SECRET_KEY: str = os.getenv(
    "JOURNAL_SECRET_KEY",
    "dev-only-change-me-please-use-a-long-random-string-in-production",
)
ALGORITHM: str = os.getenv("JOURNAL_JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("JOURNAL_TOKEN_EXPIRE_MIN", "60"))

RATE_LIMIT_LOGIN: str = os.getenv("JOURNAL_RATE_LIMIT_LOGIN", "5/minute")
RATE_LIMIT_CREATE_ENTRY: str = os.getenv("JOURNAL_RATE_LIMIT_CREATE_ENTRY", "30/minute")
RATE_LIMIT_INSIGHTS: str = os.getenv("JOURNAL_RATE_LIMIT_INSIGHTS", "10/minute")

GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
GEMINI_TIMEOUT_SECONDS: float = float(os.getenv("GEMINI_TIMEOUT_SECONDS", "30"))
