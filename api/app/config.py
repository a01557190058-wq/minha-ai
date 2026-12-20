"""Single configuration point (env-driven, no hardcoded secrets).

Brand mirror of web/lib/brand.ts — change name via env BRAND_NAME_EN/AR.
"""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # minha-ai/
ENV = os.environ.get

BRAND_NAME_EN = ENV("BRAND_NAME_EN", "Minha AI")
BRAND_NAME_AR = ENV("BRAND_NAME_AR", "منحة AI")
ANTHROPIC_API_KEY = ENV("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = ENV("ANTHROPIC_MODEL", "claude-sonnet-4-5")  # <-- swap LLM here (env only)
EMBEDDING_MODEL = ENV("EMBEDDING_MODEL", "BAAI/bge-m3")        # documented target; offline fallback = hashing n-gram vectors
EMBEDDING_API_URL = ENV("EMBEDDING_API_URL", "")               # OpenAI-compatible /embeddings endpoint (optional)
QDRANT_URL = ENV("QDRANT_URL", "")                             # e.g. http://qdrant:6333 in docker-compose
QDRANT_COLLECTION = ENV("QDRANT_COLLECTION", "minha_docs")
DATABASE_URL = ENV("DATABASE_URL", "")                         # postgres://... in prod; default local SQLite
DB_PATH = Path(ENV("MINHA_DB", str(ROOT / "api" / "data_local" / "minha.db")))
SEED_PATH = ROOT / "data" / "seed" / "scholarships.json"
UPLOAD_STORE = ROOT / "api" / "data_local" / "uploaded.json"
HOST, PORT = ENV("API_HOST", "0.0.0.0"), int(ENV("API_PORT", "8000"))
CORS_ORIGINS = [o for o in ENV("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",") if o]
STALE_DAYS = int(ENV("STALE_DAYS", "90"))
