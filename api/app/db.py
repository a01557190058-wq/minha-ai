"""SQLite (stdlib) persistence for local/dev: users, sessions, saved, chats, unanswered, contacts.
Production path: set DATABASE_URL to Postgres and swap this module (schema is intentionally tiny)."""
import hashlib, json, secrets, sqlite3, threading
from pathlib import Path
from .config import DB_PATH

_lock = threading.Lock()
def _conn():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    c.row_factory = sqlite3.Row
    return c

def init():
    with _lock, _conn() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY, name TEXT, pw_hash TEXT, salt TEXT, profile_json TEXT DEFAULT '{}', created TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, email TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS saved(email TEXT, opp_id TEXT, PRIMARY KEY(email, opp_id));
        CREATE TABLE IF NOT EXISTS chats(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, title TEXT, messages_json TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS unanswered(id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS contacts(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, org TEXT, message TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS questions_log(id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT, lang TEXT, hits INTEGER, created TEXT DEFAULT CURRENT_TIMESTAMP);
        """)

def _hash(pw, salt): return hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 120_000).hex()

def signup(name, email, pw):
    email = email.lower().strip(); salt = secrets.token_hex(8)
    with _lock, _conn() as c:
        if c.execute("SELECT 1 FROM users WHERE email=?", (email,)).fetchone():
            raise ValueError("email_exists")
        c.execute("INSERT INTO users(name,email,pw_hash,salt) VALUES(?,?,?,?)", (name, email, _hash(pw, salt), salt))
    return issue_token(email)

def login(email, pw):
    email = email.lower().strip()
    with _lock, _conn() as c:
        r = c.execute("SELECT pw_hash,salt FROM users WHERE email=?", (email,)).fetchone()
        if not r or r["pw_hash"] != _hash(pw, r["salt"]): raise ValueError("bad_credentials")
    return issue_token(email)

def issue_token(email):
    tok = secrets.token_urlsafe(32)
    with _lock, _conn() as c: c.execute("INSERT INTO sessions(token,email) VALUES(?,?)", (tok, email))
    return {"token": tok, "email": email}

def user_from_token(tok):
    if not tok: return None
    with _lock, _conn() as c:
        r = c.execute("SELECT u.email,u.name,u.profile_json FROM sessions s JOIN users u ON u.email=s.email WHERE s.token=?", (tok,)).fetchone()
        return dict(r) if r else None

def save_profile(email, profile: dict):
    with _lock, _conn() as c: c.execute("UPDATE users SET profile_json=? WHERE email=?", (json.dumps(profile, ensure_ascii=False), email))

def toggle_saved(email, opp_id) -> bool:
    with _lock, _conn() as c:
        ex = c.execute("SELECT 1 FROM saved WHERE email=? AND opp_id=?", (email, opp_id)).fetchone()
        if ex: c.execute("DELETE FROM saved WHERE email=? AND opp_id=?", (email, opp_id)); return False
        c.execute("INSERT INTO saved(email,opp_id) VALUES(?,?)", (email, opp_id)); return True

def saved_ids(email):
    if not email: return []
    with _lock, _conn() as c: return [r[0] for r in c.execute("SELECT opp_id FROM saved WHERE email=?", (email,))]

def log_question(q, lang, hits):
    with _lock, _conn() as c:
        c.execute("INSERT INTO questions_log(question,lang,hits) VALUES(?,?,?)", (q, lang, hits))
        if hits == 0: c.execute("INSERT INTO unanswered(question) VALUES(?)", (q,))

def unanswered(limit=100):
    with _lock, _conn() as c: return [dict(r) for r in c.execute("SELECT * FROM unanswered ORDER BY id DESC LIMIT ?", (limit,))]

def analytics():
    with _lock, _conn() as c:
        n = c.execute("SELECT COUNT(*) FROM questions_log").fetchone()[0]
        un = c.execute("SELECT COUNT(*) FROM unanswered").fetchone()[0]
        users = c.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        saved = c.execute("SELECT COUNT(*) FROM saved").fetchone()[0]
        top = [dict(r) for r in c.execute("SELECT question, COUNT(*) c FROM questions_log GROUP BY question ORDER BY c DESC LIMIT 8")]
    return {"questions": n, "unanswered": un, "users": users, "saved": saved, "top_questions": top,
            "hit_rate_pct": round(100*(n-un)/n, 1) if n else None}

def add_contact(name, email, org, message):
    with _lock, _conn() as c: c.execute("INSERT INTO contacts(name,email,org,message) VALUES(?,?,?,?)", (name, email, org, message))
