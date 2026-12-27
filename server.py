#!/usr/bin/env python3
"""Concept Clash backend — accounts, cloud sync, leaderboard, daily streaks and
real-time 1v1 rooms. Uses only the Python standard library and SQLite.

Environment:
  PORT          HTTP port (default 3000)
  CC_DATA_DIR   directory for the SQLite database (default ./data)
  CC_DB_PATH    explicit database path (optional)
"""

from __future__ import annotations

import hashlib
import hmac
import json
import mimetypes
import os
import queue
import re
import secrets
import sqlite3
import threading
import time
import traceback
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("CC_DATA_DIR") or (ROOT / "data"))
DB_PATH = Path(os.environ.get("CC_DB_PATH") or (DATA_DIR / "concept-clash.db"))
PORT = int(os.environ.get("PORT", "3000"))

SESSION_TTL = 30 * 24 * 3600
SESSION_COOKIE = "cc_session"
ROOM_DURATION_MS = 180 * 1000
MAX_BODY_BYTES = 2_000_000
MAX_QUESTIONS = 20
USERNAME_RE = re.compile(r"^[A-Za-z0-9_]{3,20}$")
RESERVED_USERNAMES = {"admin", "system", "conceptclash", "support", "moderator"}
ALLOWED_DIFFICULTY = {"easy", "medium", "hard"}
MAX_ACTIVE_SSE_SUBS_PER_ROOM = 12

CSP = (
    "default-src 'self'; img-src 'self' data: blob:; "
    "style-src 'self' 'unsafe-inline'; script-src 'self'; "
    "connect-src 'self'; worker-src 'self'; manifest-src 'self'; "
    "base-uri 'self'; object-src 'none'; frame-ancestors 'none'"
)
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
}
STATIC_CACHE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".woff2"}
MIME_OVERRIDES = {
    ".webmanifest": "application/manifest+json",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
}
BLOCKED_STATIC_PREFIXES = ("/data/", "/.git/", "/.")


class ApiError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def now_ms() -> int:
    return int(time.time() * 1000)


def utc_today() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def utc_yesterday() -> str:
    return (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%d")


# ---------------------------------------------------------------------------
# Database helpers
# ---------------------------------------------------------------------------

def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA busy_timeout = 8000")
    return conn


@contextmanager
def db_conn():
    conn = _connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    username_lower TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    exam TEXT NOT NULL DEFAULT 'NEET',
    matches INTEGER NOT NULL DEFAULT 0,
    wins INTEGER NOT NULL DEFAULT 0,
    xp INTEGER NOT NULL DEFAULT 0,
    best_score INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_daily TEXT,
    bookmarks TEXT NOT NULL DEFAULT '[]',
    mistakes TEXT NOT NULL DEFAULT '[]',
    custom_questions TEXT NOT NULL DEFAULT '{}',
    custom_syllabus TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opponent TEXT,
    mode TEXT NOT NULL,
    chapter_id TEXT,
    score INTEGER NOT NULL,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL,
    won INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_matches_user ON matches(user_id);
CREATE TABLE IF NOT EXISTS rooms (
    code TEXT PRIMARY KEY,
    mode TEXT NOT NULL,
    host_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    guest_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    host_chapter_id TEXT,
    host_chapter_title TEXT,
    guest_chapter_id TEXT,
    guest_chapter_title TEXT,
    host_questions TEXT NOT NULL,
    guest_questions TEXT NOT NULL,
    host_answers TEXT NOT NULL DEFAULT '[]',
    guest_answers TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'waiting',
    created_at INTEGER NOT NULL,
    started_at INTEGER,
    ends_at INTEGER,
    host_score INTEGER NOT NULL DEFAULT 0,
    guest_score INTEGER NOT NULL DEFAULT 0,
    final TEXT
);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
"""


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = _connect()
    try:
        conn.execute("PRAGMA journal_mode = WAL")
        conn.executescript(SCHEMA)
        # Basic cleanup of stale ephemeral rooms and expired sessions.
        cutoff_finished = now_ms() - 24 * 3600 * 1000
        cutoff_waiting = now_ms() - 6 * 3600 * 1000
        conn.execute(
            "DELETE FROM rooms WHERE (status IN ('finished','cancelled') AND created_at < ?) "
            "OR (status = 'waiting' AND created_at < ?)",
            (cutoff_finished, cutoff_waiting),
        )
        conn.execute("DELETE FROM sessions WHERE expires_at <= ?", (int(time.time()),))
        conn.commit()
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# Security helpers
# ---------------------------------------------------------------------------

def hash_password(password: str, salt: bytes | None = None) -> str:
    if salt is None:
        salt = secrets.token_bytes(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"), salt=salt, n=2 ** 14, r=8, p=1, dklen=32
    )
    return f"scrypt$16384$8$1${salt.hex()}${derived.hex()}"


def verify_password(password: str, encoded: str) -> bool:
    try:
        scheme, n, r, p, salt_hex, hash_hex = encoded.split("$")
        if scheme != "scrypt":
            return False
        expected = bytes.fromhex(hash_hex)
        salt = bytes.fromhex(salt_hex)
        actual = hashlib.scrypt(
            password.encode("utf-8"), salt=salt,
            n=int(n), r=int(r), p=int(p), dklen=len(expected)
        )
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


_DUMMY_HASH = hash_password("not-a-real-password-placeholder")


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


_rate_lock = threading.Lock()
_rate_buckets: dict[str, list[float]] = {}


def rate_limited(key: str, limit: int, window_sec: int) -> bool:
    """Return True when the caller exceeded the sliding-window limit."""
    now = time.time()
    with _rate_lock:
        bucket = _rate_buckets.setdefault(key, [])
        cutoff = now - window_sec
        bucket[:] = [t for t in bucket if t > cutoff]
        if len(bucket) >= limit:
            return True
        bucket.append(now)
        if len(_rate_buckets) > 5000:
            for k in list(_rate_buckets.keys())[:1000]:
                if not _rate_buckets[k]:
                    _rate_buckets.pop(k, None)
        return False


def clean_text(value, max_len: int, field: str, required: bool = True) -> str:
    if value is None:
        value = ""
    if not isinstance(value, str):
        raise ApiError(400, f"Invalid {field}.")
    value = value.strip()
    if required and not value:
        raise ApiError(400, f"{field} is required.")
    if len(value) > max_len:
        raise ApiError(400, f"{field} is too long (max {max_len} characters).")
    return value


def parse_json_list(raw: str, default):
    try:
        val = json.loads(raw)
        return val if isinstance(val, type(default)) else default
    except Exception:
        return default


def effective_streak(row) -> int:
    last = row["last_daily"]
    if last in (utc_today(), utc_yesterday()):
        return int(row["streak"] or 0)
    return 0


def public_user(row) -> dict:
    return {
        "id": row["id"],
        "username": row["username"],
        "exam": row["exam"],
        "isGuest": False,
        "joinedAt": row["created_at"],
        "stats": {
            "matches": int(row["matches"] or 0),
            "wins": int(row["wins"] or 0),
            "xp": int(row["xp"] or 0),
            "bestScore": int(row["best_score"] or 0),
        },
        "streak": effective_streak(row),
        "longestStreak": int(row["longest_streak"] or 0),
        "lastDaily": row["last_daily"],
        "dailyDoneToday": row["last_daily"] == utc_today(),
        "today": utc_today(),
        "bookmarks": parse_json_list(row["bookmarks"], []),
        "mistakes": parse_json_list(row["mistakes"], []),
    }


def create_session(conn, user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    now = int(time.time())
    conn.execute(
        "INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES(?,?,?,?)",
        (token_hash(token), user_id, now + SESSION_TTL, now),
    )
    # Keep at most 8 active sessions per user.
    conn.execute(
        "DELETE FROM sessions WHERE user_id = ? AND token_hash NOT IN ("
        "SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 8)",
        (user_id, user_id),
    )
    return token


def session_user_from_cookie(header_value: str | None):
    if not header_value:
        return None
    jar = cookies.SimpleCookie()
    try:
        jar.load(header_value)
    except Exception:
        return None
    morsel = jar.get(SESSION_COOKIE)
    if not morsel:
        return None
    tok = morsel.value
    if not tok or len(tok) > 200:
        return None
    with db_conn() as conn:
        row = conn.execute(
            "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
            "WHERE s.token_hash = ? AND s.expires_at > ?",
            (token_hash(tok), int(time.time())),
        ).fetchone()
    return row


# ---------------------------------------------------------------------------
# Room hub (Server-Sent Events)
# ---------------------------------------------------------------------------

class RoomHub:
    def __init__(self):
        self._lock = threading.Lock()
        self._subs: dict[str, dict[str, tuple[int, queue.Queue]]] = {}

    def subscribe(self, code: str, user_id: int):
        client_id = secrets.token_hex(8)
        q: queue.Queue = queue.Queue(maxsize=20)
        with self._lock:
            room_subs = self._subs.setdefault(code, {})
            if len(room_subs) >= MAX_ACTIVE_SSE_SUBS_PER_ROOM:
                raise ApiError(429, "Too many live connections for this room.")
            room_subs[client_id] = (user_id, q)
        return client_id, q

    def unsubscribe(self, code: str, client_id: str):
        with self._lock:
            room_subs = self._subs.get(code)
            if room_subs:
                room_subs.pop(client_id, None)
                if not room_subs:
                    self._subs.pop(code, None)

    def publish(self, code: str, event_type: str = "state"):
        with self._lock:
            room_subs = list(self._subs.get(code, {}).items())
        for _client_id, (_uid, q) in room_subs:
            try:
                q.put_nowait({"type": event_type})
            except queue.Full:
                # Drop oldest signal; clients always fetch the latest full state.
                try:
                    q.get_nowait()
                    q.put_nowait({"type": event_type})
                except Exception:
                    pass


HUB = RoomHub()
ROOM_LOCK = threading.RLock()


# ---------------------------------------------------------------------------
# Room logic
# ---------------------------------------------------------------------------

def clean_questions(raw) -> list[dict]:
    if not isinstance(raw, list) or not (1 <= len(raw) <= MAX_QUESTIONS):
        raise ApiError(400, f"Each player needs between 1 and {MAX_QUESTIONS} questions.")
    cleaned = []
    for item in raw:
        if not isinstance(item, dict):
            raise ApiError(400, "Invalid question format.")
        qid = clean_text(item.get("id"), 100, "question id", required=False)
        text = clean_text(item.get("q"), 600, "question text")
        opts_raw = item.get("opts")
        if not isinstance(opts_raw, list) or len(opts_raw) != 4:
            raise ApiError(400, "Each question must have exactly 4 options.")
        opts = []
        for opt in opts_raw:
            if not isinstance(opt, str):
                raise ApiError(400, "Invalid option.")
            opt = opt.strip()
            if not opt or len(opt) > 250:
                raise ApiError(400, "Invalid option text.")
            opts.append(opt)
        ans = item.get("ans")
        if isinstance(ans, bool) or not isinstance(ans, int) or ans < 0 or ans > 3:
            raise ApiError(400, "Invalid answer key in question payload.")
        diff = item.get("diff") if item.get("diff") in ALLOWED_DIFFICULTY else "medium"
        exp = clean_text(item.get("exp"), 800, "explanation", required=False)
        out = {
            "id": qid or secrets.token_hex(6),
            "q": text, "opts": opts, "ans": ans, "exp": exp, "diff": diff,
        }
        topic = item.get("topic")
        if isinstance(topic, str) and topic.strip():
            out["topic"] = topic.strip()[:100]
        cleaned.append(out)
    return cleaned


def battle_questions(questions: list[dict]) -> list[dict]:
    return [
        {"id": q["id"], "q": q["q"], "opts": q["opts"], "diff": q["diff"]}
        for q in questions
    ]


def normalize_code(raw: str) -> str:
    code = clean_text(raw, 16, "room code").upper()
    if not code.startswith("CC-"):
        code = "CC-" + code
    if not re.fullmatch(r"CC-[A-Z0-9]{3,8}", code):
        raise ApiError(400, "That room code doesn't look right.")
    return code


def new_room_code(conn) -> str:
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    for _ in range(20):
        code = "CC-" + "".join(secrets.choice(alphabet) for _ in range(4))
        if not conn.execute("SELECT 1 FROM rooms WHERE code = ?", (code,)).fetchone():
            return code
    raise ApiError(500, "Could not create a room right now. Please try again.")


def room_points(ok: bool, sec: float) -> int:
    if not ok:
        return 0
    bounded = max(0.3, min(float(sec), 18.0))
    return 100 + round(50 * ((18 - bounded) / 18))


def summarize_answers(answers: list[dict], questions: list[dict]) -> dict:
    total = len(questions)
    score = sum(int(a.get("pts", 0)) for a in answers)
    correct = sum(1 for a in answers if a.get("ok"))
    secs = sum(float(a.get("sec", 0)) for a in answers)
    return {
        "score": score,
        "correct": correct,
        "acc": round((correct / total) * 100) if total else 0,
        "avgSec": round(secs / len(answers), 1) if answers else 0,
        "totalSec": round(secs, 1),
        "answered": len(answers),
    }


def decide_winner(p1: dict, p2: dict) -> str:
    if p1["score"] != p2["score"]:
        return "host" if p1["score"] > p2["score"] else "guest"
    if p1["acc"] != p2["acc"]:
        return "host" if p1["acc"] > p2["acc"] else "guest"
    if p1["totalSec"] != p2["totalSec"]:
        return "host" if p1["totalSec"] < p2["totalSec"] else "guest"
    return "draw"


def _record_live_result(conn, user_id: int, opponent: str, chapter_id: str | None,
                        score: int, correct: int, total: int, won: bool) -> None:
    xp_gain = round(score / 10) + (50 if won else 15)
    conn.execute(
        "UPDATE users SET matches = matches + 1, wins = wins + ?, xp = xp + ?, "
        "best_score = MAX(best_score, ?), updated_at = ? WHERE id = ?",
        (1 if won else 0, xp_gain, score, datetime.now(timezone.utc).isoformat(), user_id),
    )
    conn.execute(
        "INSERT INTO matches(user_id, opponent, mode, chapter_id, score, correct, total, won, created_at) "
        "VALUES(?,?,?,?,?,?,?,?,?)",
        (user_id, opponent, "live", chapter_id, score, correct, total, 1 if won else 0,
         datetime.now(timezone.utc).isoformat()),
    )


def _finalize_room(conn, row) -> dict:
    """Finalize an active room using the given connection (caller holds ROOM_LOCK)."""
    if row["status"] == "finished" and row["final"]:
        return json.loads(row["final"])
    if row["status"] not in ("active", "finished"):
        raise ApiError(409, "This room is not active.")

    host_questions = json.loads(row["host_questions"])
    guest_questions = json.loads(row["guest_questions"])
    host_answers = json.loads(row["host_answers"] or "[]")
    guest_answers = json.loads(row["guest_answers"] or "[]")
    p1 = summarize_answers(host_answers, host_questions)
    p2 = summarize_answers(guest_answers, guest_questions)
    winner = decide_winner(p1, p2)

    host_row = conn.execute("SELECT username FROM users WHERE id = ?", (row["host_id"],)).fetchone()
    guest_row = conn.execute("SELECT username FROM users WHERE id = ?", (row["guest_id"],)).fetchone() if row["guest_id"] else None
    host_name = host_row["username"] if host_row else "Host"
    guest_name = guest_row["username"] if guest_row else "Guest"

    final = {
        "p1": p1,
        "p2": p2,
        "winner": winner,
        "host": {"id": row["host_id"], "username": host_name,
                 "chapterId": row["host_chapter_id"], "chapterTitle": row["host_chapter_title"]},
        "guest": {"id": row["guest_id"], "username": guest_name,
                  "chapterId": row["guest_chapter_id"], "chapterTitle": row["guest_chapter_title"]},
        "hostQuestions": host_questions,
        "guestQuestions": guest_questions,
        "hostAnswers": host_answers,
        "guestAnswers": guest_answers,
        "finishedAt": now_ms(),
    }

    if row["status"] != "finished":
        now_iso = datetime.now(timezone.utc).isoformat()
        conn.execute(
            "UPDATE rooms SET status = 'finished', host_score = ?, guest_score = ?, final = ? WHERE code = ?",
            (p1["score"], p2["score"], json.dumps(final), row["code"]),
        )
        if row["guest_id"]:
            _record_live_result(
                conn, row["host_id"], guest_name, row["host_chapter_id"],
                p1["score"], p1["correct"], len(host_questions), winner == "host",
            )
            _record_live_result(
                conn, row["guest_id"], host_name, row["guest_chapter_id"],
                p2["score"], p2["correct"], len(guest_questions), winner == "guest",
            )
    return final


def room_view(room_row, user_id: int) -> dict | None:
    if room_row is None:
        return None
    if user_id not in (room_row["host_id"], room_row["guest_id"]):
        return None
    role = "host" if user_id == room_row["host_id"] else "guest"
    host_row = room_row["host_username"] if "host_username" in room_row.keys() else None
    guest_row = room_row["guest_username"] if "guest_username" in room_row.keys() else None

    host_questions = json.loads(room_row["host_questions"])
    guest_questions = json.loads(room_row["guest_questions"])
    host_answers = json.loads(room_row["host_answers"] or "[]")
    guest_answers = json.loads(room_row["guest_answers"] or "[]")
    own_questions = host_questions if role == "host" else guest_questions
    own_answers = host_answers if role == "host" else guest_answers

    view = {
        "code": room_row["code"],
        "status": room_row["status"],
        "mode": room_row["mode"],
        "role": role,
        "host": {
            "id": room_row["host_id"],
            "username": host_row or "Host",
            "chapterId": room_row["host_chapter_id"],
            "chapterTitle": room_row["host_chapter_title"],
        },
        "guest": ({
            "id": room_row["guest_id"],
            "username": guest_row or "Guest",
            "chapterId": room_row["guest_chapter_id"],
            "chapterTitle": room_row["guest_chapter_title"],
        } if room_row["guest_id"] else None),
        "durationSec": int(ROOM_DURATION_MS / 1000),
        "startedAt": room_row["started_at"],
        "endsAt": room_row["ends_at"],
        "hostScore": int(room_row["host_score"] or 0),
        "guestScore": int(room_row["guest_score"] or 0),
        "hostCount": len(host_answers),
        "guestCount": len(guest_answers),
        "hostTotal": len(host_questions),
        "guestTotal": len(guest_questions),
        "questions": battle_questions(own_questions),
        "answers": own_answers,
        "final": None,
    }
    if room_row["status"] == "finished" and room_row["final"]:
        final = json.loads(room_row["final"])
        final["myRole"] = role
        view["final"] = final
    return view


def load_room_view(conn, code: str, user_id: int) -> dict | None:
    row = conn.execute(
        "SELECT r.*, hu.username AS host_username, gu.username AS guest_username "
        "FROM rooms r JOIN users hu ON hu.id = r.host_id "
        "LEFT JOIN users gu ON gu.id = r.guest_id WHERE r.code = ?",
        (code,),
    ).fetchone()
    if row is None:
        return None
    return room_view(row, user_id)


def require_room(conn, code: str):
    row = conn.execute(
        "SELECT r.*, hu.username AS host_username, gu.username AS guest_username "
        "FROM rooms r JOIN users hu ON hu.id = r.host_id "
        "LEFT JOIN users gu ON gu.id = r.guest_id WHERE r.code = ?",
        (code,),
    ).fetchone()
    if row is None:
        raise ApiError(404, "Room not found. Check the code and try again.")
    return row


def room_payload_question_total(qs: list[dict]) -> int:
    return len(qs)


# ---------------------------------------------------------------------------
# HTTP handler
# ---------------------------------------------------------------------------

class ConceptClashHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "ConceptClash/2.0"
    sys_version = ""

    # ----- plumbing -----
    def log_message(self, fmt, *args):
        # Keep runtime logs useful without leaking query strings/tokens.
        if os.environ.get("CC_DEBUG"):
            print("[%s] %s" % (self.log_date_time_string(), fmt % args), flush=True)

    def _base_headers(self, content_type: str, length: int | None, cache_control: str):
        self.send_header("Content-Type", content_type)
        if length is not None:
            self.send_header("Content-Length", str(length))
        self.send_header("Cache-Control", cache_control)
        for k, v in SECURITY_HEADERS.items():
            self.send_header(k, v)

    def send_json(self, status: int, payload: dict, extra_headers: list[tuple[str, str]] | None = None):
        body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self._base_headers("application/json; charset=utf-8", len(body), "no-store")
        self.send_header("Content-Security-Policy", CSP)
        for k, v in (extra_headers or []):
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass

    def send_error_json(self, status: int, message: str):
        self.send_json(status, {"error": message})

    def parse_json_body(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            raise ApiError(400, "Invalid content length.")
        if length < 0:
            raise ApiError(400, "Invalid content length.")
        if length > MAX_BODY_BYTES:
            self.close_connection = True
            raise ApiError(413, "Request body is too large.")
        if length == 0:
            return {}
        raw = self.rfile.read(length)
        if len(raw) != length:
            raise ApiError(400, "Incomplete request body.")
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            raise ApiError(400, "Invalid JSON body.")
        if not isinstance(data, dict):
            raise ApiError(400, "JSON body must be an object.")
        return data

    def require_client_header(self):
        value = self.headers.get("X-Requested-With", "")
        if value != "ConceptClash":
            raise ApiError(403, "Request blocked: missing application header.")

    def client_ip(self) -> str:
        forwarded = self.headers.get("X-Forwarded-For", "")
        if forwarded:
            return forwarded.split(",")[0].strip()[:80]
        return self.client_address[0] if self.client_address else "unknown"

    def is_https(self) -> bool:
        proto = self.headers.get("X-Forwarded-Proto", "")
        return proto.split(",")[0].strip().lower() == "https"

    def session_cookie_header(self, token: str, clear: bool = False) -> tuple[str, str]:
        if clear:
            value = f"{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
        else:
            value = f"{SESSION_COOKIE}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={SESSION_TTL}"
        if self.is_https():
            value += "; Secure"
        return ("Set-Cookie", value)

    def current_user(self):
        return session_user_from_cookie(self.headers.get("Cookie"))

    def require_user(self):
        row = self.current_user()
        if row is None:
            raise ApiError(401, "Please sign in to continue.")
        return row

    # ----- routing -----
    def do_GET(self):
        self._handle("GET")

    def do_HEAD(self):
        self._handle("HEAD")

    def do_POST(self):
        self._handle("POST")

    def do_PUT(self):
        self._handle("PUT")

    def do_DELETE(self):
        self._handle("DELETE")

    def do_PATCH(self):
        self._handle("PATCH")

    def do_OPTIONS(self):
        # No cross-origin API access is permitted.
        self.send_response(405)
        self.send_header("Allow", "GET, POST, PUT, HEAD")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _handle(self, method: str):
        parsed = urlparse(self.path)
        path = parsed.path
        try:
            if path.startswith("/api/"):
                if method not in ("GET", "HEAD"):
                    self.require_client_header()
                self._route_api(method, path)
            else:
                if method in ("GET", "HEAD"):
                    self._serve_static(path)
                else:
                    self.send_error_json(405, "Method not allowed.")
        except ApiError as exc:
            self.send_error_json(exc.status, exc.message)
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True
        except Exception:
            traceback.print_exc()
            try:
                self.send_error_json(500, "Something went wrong. Please try again.")
            except Exception:
                self.close_connection = True

    # ----- static files / PWA -----
    def _serve_static(self, path: str):
        if path == "/":
            path = "/index.html"
        if any(path.startswith(p) for p in BLOCKED_STATIC_PREFIXES):
            self.send_error_json(404, "Not found.")
            return
        rel = path.lstrip("/")
        if ".." in rel.split("/") or "\\" in rel:
            self.send_error_json(404, "Not found.")
            return
        target = (ROOT / rel).resolve()
        try:
            target.relative_to(ROOT)
        except ValueError:
            self.send_error_json(404, "Not found.")
            return
        if not target.is_file():
            self.send_error_json(404, "Not found.")
            return
        suffix = target.suffix.lower()
        if suffix not in {
            ".html", ".js", ".css", ".json", ".webmanifest", ".png", ".jpg",
            ".jpeg", ".webp", ".svg", ".ico", ".xml", ".txt",
        }:
            self.send_error_json(404, "Not found.")
            return
        data = target.read_bytes()
        content_type = MIME_OVERRIDES.get(suffix) or mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        cache = "public, max-age=86400" if suffix in STATIC_CACHE_EXT else "no-cache"
        self.send_response(200)
        self._base_headers(content_type, len(data), cache)
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Service-Worker-Allowed", "/")
        self.end_headers()
        if self.command != "HEAD":
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                pass

    # ----- API router -----
    def _route_api(self, method: str, path: str):
        if path == "/api/health" and method in ("GET", "HEAD"):
            self.send_json(200, {"ok": True, "service": "Concept Clash", "storage": "sqlite", "time": now_ms()})
            return

        if path == "/api/auth/register" and method == "POST":
            self._auth_register()
            return
        if path == "/api/auth/login" and method == "POST":
            self._auth_login()
            return
        if path == "/api/auth/logout" and method == "POST":
            self._auth_logout()
            return
        if path == "/api/me" and method == "GET":
            user = self.require_user()
            self.send_json(200, {"user": public_user(user), "serverTime": now_ms()})
            return
        if path == "/api/content":
            if method == "GET":
                self._content_get()
                return
            if method == "PUT":
                self._content_put()
                return
        if path == "/api/study" and method == "PUT":
            self._study_put()
            return
        if path == "/api/matches" and method == "POST":
            self._matches_post()
            return
        if path == "/api/daily/complete" and method == "POST":
            self._daily_complete()
            return
        if path == "/api/leaderboard" and method == "GET":
            self._leaderboard_get()
            return
        if path == "/api/rooms" and method == "POST":
            self._room_create()
            return

        m = re.fullmatch(r"/api/rooms/([^/]+)(?:/(events|join|start|answer|finish))?", path)
        if m:
            code = normalize_code(m.group(1))
            action = m.group(2)
            if action is None and method == "GET":
                self._room_get(code)
                return
            if action == "events" and method == "GET":
                self._room_events(code)
                return
            if action == "join" and method == "POST":
                self._room_join(code)
                return
            if action == "start" and method == "POST":
                self._room_start(code)
                return
            if action == "answer" and method == "POST":
                self._room_answer(code)
                return
            if action == "finish" and method == "POST":
                self._room_finish(code)
                return

        raise ApiError(404, "Endpoint not found.")

    # ----- auth -----
    def _auth_register(self):
        if rate_limited(f"auth:{self.client_ip()}", 25, 600):
            raise ApiError(429, "Too many attempts. Please wait a few minutes and try again.")
        data = self.parse_json_body()
        username = clean_text(data.get("username"), 20, "Username")
        if not USERNAME_RE.match(username):
            raise ApiError(400, "Username must be 3–20 characters using letters, numbers or underscore.")
        if username.lower() in RESERVED_USERNAMES:
            raise ApiError(400, "That username is reserved. Please choose another.")
        password = data.get("password")
        if not isinstance(password, str) or len(password) < 6 or len(password) > 72:
            raise ApiError(400, "Password must be 6–72 characters long.")
        exam = data.get("exam") if data.get("exam") in ("NEET", "JEE") else "NEET"
        pw_hash = hash_password(password)
        now_iso = datetime.now(timezone.utc).isoformat()
        with db_conn() as conn:
            existing = conn.execute(
                "SELECT id FROM users WHERE username_lower = ?", (username.lower(),)
            ).fetchone()
            if existing:
                raise ApiError(409, "That username is already taken. Try another or sign in.")
            cur = conn.execute(
                "INSERT INTO users(username, username_lower, password_hash, exam, created_at, updated_at) "
                "VALUES(?,?,?,?,?,?)",
                (username, username.lower(), pw_hash, exam, now_iso, now_iso),
            )
            user_id = cur.lastrowid
            token = create_session(conn, user_id)
            row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        self.send_json(
            201,
            {"user": public_user(row), "serverTime": now_ms()},
            [self.session_cookie_header(token)],
        )

    def _auth_login(self):
        if rate_limited(f"auth:{self.client_ip()}", 25, 600):
            raise ApiError(429, "Too many attempts. Please wait a few minutes and try again.")
        data = self.parse_json_body()
        username = clean_text(data.get("username"), 40, "Username")
        password = data.get("password")
        if not isinstance(password, str) or not password:
            raise ApiError(400, "Password is required.")
        with db_conn() as conn:
            row = conn.execute(
                "SELECT * FROM users WHERE username_lower = ?", (username.lower(),)
            ).fetchone()
            encoded = row["password_hash"] if row else _DUMMY_HASH
            ok = verify_password(password[:200], encoded)
            if row is None or not ok:
                raise ApiError(401, "Incorrect username or password.")
            token = create_session(conn, row["id"])
            fresh = conn.execute("SELECT * FROM users WHERE id = ?", (row["id"],)).fetchone()
        self.send_json(
            200,
            {"user": public_user(fresh), "serverTime": now_ms()},
            [self.session_cookie_header(token)],
        )

    def _auth_logout(self):
        header = self.headers.get("Cookie")
        if header:
            jar = cookies.SimpleCookie()
            try:
                jar.load(header)
                morsel = jar.get(SESSION_COOKIE)
                if morsel and morsel.value:
                    with db_conn() as conn:
                        conn.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash(morsel.value),))
            except Exception:
                pass
        self.send_json(200, {"ok": True}, [self.session_cookie_header("", clear=True)])

    # ----- cloud content / study sync -----
    def _content_get(self):
        user = self.require_user()
        self.send_json(200, {
            "questionBank": parse_json_list(user["custom_questions"], {}),
            "syllabus": parse_json_list(user["custom_syllabus"], {}),
        })

    def _content_put(self):
        user = self.require_user()
        data = self.parse_json_body()
        updates = {}
        for key, column in (("questionBank", "custom_questions"), ("syllabus", "custom_syllabus")):
            if key not in data:
                continue
            value = data[key]
            if not isinstance(value, dict):
                raise ApiError(400, f"{key} must be a JSON object.")
            encoded = json.dumps(value, separators=(",", ":"))
            if len(encoded.encode("utf-8")) > 600_000:
                raise ApiError(413, f"{key} is too large to sync (limit 600 KB).")
            if len(value) > 500:
                raise ApiError(400, f"{key} has too many entries.")
            for k, v in value.items():
                if not isinstance(k, str) or len(k) > 100:
                    raise ApiError(400, f"Invalid key in {key}.")
                if key == "questionBank":
                    if not isinstance(v, list) or len(v) > 500:
                        raise ApiError(400, "Invalid question bank format.")
                else:
                    if not isinstance(v, list) or len(v) > 200:
                        raise ApiError(400, "Invalid syllabus format.")
            updates[column] = encoded
        if not updates:
            raise ApiError(400, "Nothing to sync.")
        sets = ", ".join(f"{col} = ?" for col in updates)
        params = list(updates.values()) + [datetime.now(timezone.utc).isoformat(), user["id"]]
        with db_conn() as conn:
            conn.execute(f"UPDATE users SET {sets}, updated_at = ? WHERE id = ?", params)
        self.send_json(200, {"ok": True, "synced": list(updates.keys())})

    def _study_put(self):
        user = self.require_user()
        data = self.parse_json_body()

        def clean_items(raw, kind: str):
            if not isinstance(raw, list):
                raise ApiError(400, f"{kind} must be a list.")
            if len(raw) > 300:
                raise ApiError(400, f"Too many {kind} items (limit 300).")
            out = []
            for item in raw:
                if not isinstance(item, dict):
                    raise ApiError(400, f"Invalid {kind} item.")
                chapter_id = clean_text(item.get("chapterId"), 100, "chapter id")
                question_id = clean_text(item.get("questionId"), 120, "question id")
                entry = {
                    "chapterId": chapter_id,
                    "questionId": question_id,
                    "at": clean_text(item.get("at"), 40, "timestamp", required=False) or utc_today(),
                }
                if kind == "mistakes":
                    picked = item.get("picked")
                    if isinstance(picked, int) and 0 <= picked <= 3:
                        entry["picked"] = picked
                out.append(entry)
            return out

        updates = {}
        if "bookmarks" in data:
            updates["bookmarks"] = json.dumps(clean_items(data["bookmarks"], "bookmarks"), separators=(",", ":"))
        if "mistakes" in data:
            updates["mistakes"] = json.dumps(clean_items(data["mistakes"], "mistakes"), separators=(",", ":"))
        if not updates:
            raise ApiError(400, "Nothing to save.")
        sets = ", ".join(f"{col} = ?" for col in updates)
        params = list(updates.values()) + [datetime.now(timezone.utc).isoformat(), user["id"]]
        with db_conn() as conn:
            conn.execute(f"UPDATE users SET {sets}, updated_at = ? WHERE id = ?", params)
            fresh = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
        self.send_json(200, {"user": public_user(fresh)})

    # ----- stats / leaderboard / daily -----
    def _matches_post(self):
        user = self.require_user()
        data = self.parse_json_body()
        mode = data.get("mode") if data.get("mode") in (
            "solo", "demo", "same", "different", "daily", "revision", "live"
        ) else "solo"
        chapter_id = clean_text(data.get("chapterId"), 100, "chapter id", required=False) or None
        opponent = clean_text(data.get("opponent"), 30, "opponent", required=False) or None
        correct = data.get("correct")
        total = data.get("total")
        score = data.get("score")
        if not all(isinstance(x, int) and not isinstance(x, bool) for x in (correct, total, score)):
            raise ApiError(400, "Invalid score values.")
        if total < 1 or total > 20 or correct < 0 or correct > total:
            raise ApiError(400, "Invalid score values.")
        if score < 0 or score > total * 150:
            raise ApiError(400, "Invalid score values.")
        won = bool(data.get("won", False))
        if mode in ("solo", "demo", "daily", "revision"):
            won = bool(data.get("won", mode != "revision"))
        xp_gain = round(score / 10) + (50 if won else 15)
        now_iso = datetime.now(timezone.utc).isoformat()
        with db_conn() as conn:
            conn.execute(
                "UPDATE users SET matches = matches + 1, wins = wins + ?, xp = xp + ?, "
                "best_score = MAX(best_score, ?), updated_at = ? WHERE id = ?",
                (1 if won else 0, xp_gain, score, now_iso, user["id"]),
            )
            conn.execute(
                "INSERT INTO matches(user_id, opponent, mode, chapter_id, score, correct, total, won, created_at) "
                "VALUES(?,?,?,?,?,?,?,?,?)",
                (user["id"], opponent, mode, chapter_id, score, correct, total, 1 if won else 0, now_iso),
            )
            fresh = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
        self.send_json(200, {"user": public_user(fresh), "xpGain": xp_gain})

    def _daily_complete(self):
        user = self.require_user()
        data = self.parse_json_body()
        score = data.get("score", 0)
        correct = data.get("correct", 0)
        total = data.get("total", 10)
        if not all(isinstance(x, int) and not isinstance(x, bool) for x in (score, correct, total)):
            raise ApiError(400, "Invalid daily score values.")
        if total < 1 or total > 20 or correct < 0 or correct > total or score < 0 or score > total * 150:
            raise ApiError(400, "Invalid daily score values.")
        today = utc_today()
        yesterday = utc_yesterday()
        with db_conn() as conn:
            row = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
            if row["last_daily"] == today:
                awarded = False
                bonus = 0
            else:
                awarded = True
                bonus = 100
                streak = int(row["streak"] or 0) + 1 if row["last_daily"] == yesterday else 1
                longest = max(int(row["longest_streak"] or 0), streak)
                conn.execute(
                    "UPDATE users SET streak = ?, longest_streak = ?, last_daily = ?, xp = xp + ?, "
                    "updated_at = ? WHERE id = ?",
                    (streak, longest, today, bonus, datetime.now(timezone.utc).isoformat(), user["id"]),
                )
            fresh = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
        self.send_json(200, {
            "awarded": awarded,
            "bonus": bonus,
            "today": today,
            "user": public_user(fresh),
        })

    def _leaderboard_get(self):
        with db_conn() as conn:
            rows = conn.execute("SELECT * FROM users ORDER BY xp DESC, wins DESC, best_score DESC LIMIT 50").fetchall()
            total_users = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
        entries = []
        for idx, row in enumerate(rows, start=1):
            entries.append({
                "rank": idx,
                "id": row["id"],
                "username": row["username"],
                "exam": row["exam"],
                "xp": int(row["xp"] or 0),
                "wins": int(row["wins"] or 0),
                "matches": int(row["matches"] or 0),
                "bestScore": int(row["best_score"] or 0),
                "streak": effective_streak(row),
            })
        self.send_json(200, {"leaderboard": entries, "totalUsers": total_users})

    # ----- rooms -----
    def _room_create(self):
        user = self.require_user()
        if rate_limited(f"room:{user['id']}", 15, 60):
            raise ApiError(429, "You're creating rooms too quickly. Please wait a moment.")
        data = self.parse_json_body()
        mode = data.get("mode")
        if mode not in ("same", "different"):
            raise ApiError(400, "Choose same-chapter or different-chapter mode.")
        q1 = clean_questions(data.get("questions"))
        q2 = clean_questions(data.get("opponentQuestions", data.get("questions")))
        if len(q1) != len(q2):
            raise ApiError(400, "Both players must receive the same number of questions.")
        host_chapter_id = clean_text(data.get("chapterId"), 100, "chapter id")
        host_chapter_title = clean_text(data.get("chapterTitle"), 160, "chapter title")
        guest_chapter_id = clean_text(
            data.get("opponentChapterId", host_chapter_id), 100, "opponent chapter id"
        )
        guest_chapter_title = clean_text(
            data.get("opponentChapterTitle", host_chapter_title), 160, "opponent chapter title"
        )
        with ROOM_LOCK:
            with db_conn() as conn:
                # Cancel stale waiting rooms hosted by this user.
                conn.execute(
                    "UPDATE rooms SET status = 'cancelled' WHERE host_id = ? AND status = 'waiting'",
                    (user["id"],),
                )
                code = new_room_code(conn)
                conn.execute(
                    "INSERT INTO rooms(code, mode, host_id, host_chapter_id, host_chapter_title, "
                    "guest_chapter_id, guest_chapter_title, host_questions, guest_questions, status, created_at) "
                    "VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                    (code, mode, user["id"], host_chapter_id, host_chapter_title,
                     guest_chapter_id, guest_chapter_title, json.dumps(q1), json.dumps(q2),
                     "waiting", now_ms()),
                )
                view = load_room_view(conn, code, user["id"])
        self.send_json(201, {"room": view})

    def _room_get(self, code: str):
        user = self.require_user()
        with db_conn() as conn:
            view = load_room_view(conn, code, user["id"])
            if view is None:
                row = conn.execute("SELECT 1 FROM rooms WHERE code = ?", (code,)).fetchone()
                if row:
                    raise ApiError(403, "You are not a member of this room.")
                raise ApiError(404, "Room not found. Check the code and try again.")
        self.send_json(200, {"room": view})

    def _room_join(self, code: str):
        user = self.require_user()
        with ROOM_LOCK:
            with db_conn() as conn:
                row = require_room(conn, code)
                if row["status"] == "cancelled":
                    raise ApiError(409, "This room was cancelled by the host.")
                if row["host_id"] == user["id"]:
                    raise ApiError(409, "You created this room. Share the code with a friend instead.")
                if row["guest_id"] == user["id"]:
                    # Rejoining their own seat (e.g. after refresh) is allowed.
                    view = load_room_view(conn, code, user["id"])
                    self.send_json(200, {"room": view})
                    return
                if row["guest_id"] is not None:
                    raise ApiError(409, "This room is already full.")
                if row["status"] != "waiting":
                    raise ApiError(409, "This match has already started.")
                conn.execute("UPDATE rooms SET guest_id = ? WHERE code = ?", (user["id"], code))
                view = load_room_view(conn, code, user["id"])
        HUB.publish(code, "state")
        self.send_json(200, {"room": view})

    def _room_start(self, code: str):
        user = self.require_user()
        with ROOM_LOCK:
            with db_conn() as conn:
                row = require_room(conn, code)
                if row["host_id"] != user["id"]:
                    raise ApiError(403, "Only the host can start the match.")
                if row["guest_id"] is None:
                    raise ApiError(409, "Waiting for a friend to join before starting.")
                if row["status"] == "active":
                    view = load_room_view(conn, code, user["id"])
                elif row["status"] == "waiting":
                    started = now_ms()
                    conn.execute(
                        "UPDATE rooms SET status = 'active', started_at = ?, ends_at = ? WHERE code = ?",
                        (started, started + ROOM_DURATION_MS, code),
                    )
                    view = load_room_view(conn, code, user["id"])
                elif row["status"] == "finished":
                    raise ApiError(409, "This match has already finished.")
                else:
                    raise ApiError(409, "This room can no longer be started.")
        HUB.publish(code, "state")
        self.send_json(200, {"room": view})

    def _room_answer(self, code: str):
        user = self.require_user()
        data = self.parse_json_body()
        q_index = data.get("qIndex")
        picked = data.get("picked")
        sec = data.get("sec", 0)
        if isinstance(q_index, bool) or not isinstance(q_index, int) or q_index < 0 or q_index >= MAX_QUESTIONS:
            raise ApiError(400, "Invalid question index.")
        if isinstance(picked, bool) or not isinstance(picked, int) or picked < 0 or picked > 3:
            raise ApiError(400, "Choose one of the four options.")
        if isinstance(sec, bool) or not isinstance(sec, (int, float)):
            sec = 0.0
        sec = max(0.2, min(float(sec), 180.0))
        finalized = False
        final_view = None
        with ROOM_LOCK:
            with db_conn() as conn:
                row = require_room(conn, code)
                if user["id"] not in (row["host_id"], row["guest_id"]):
                    raise ApiError(403, "You are not a member of this room.")
                if row["status"] == "finished":
                    raise ApiError(409, "This match has already finished.")
                if row["status"] != "active":
                    raise ApiError(409, "The host has not started the match yet.")
                if row["ends_at"] and now_ms() > row["ends_at"] + 1500:
                    # Time is up: finalize and reject stale late answers.
                    _finalize_room(conn, row)
                    finalized = True
                else:
                    role = "host" if user["id"] == row["host_id"] else "guest"
                    questions = json.loads(row[f"{role}_questions"])
                    answers = json.loads(row[f"{role}_answers"] or "[]")
                    if q_index >= len(questions):
                        raise ApiError(400, "Invalid question index.")
                    if any(int(a.get("qIndex", -1)) == q_index for a in answers):
                        raise ApiError(409, "This question has already been answered.")
                    q = questions[q_index]
                    ok = picked == q["ans"]
                    pts = room_points(ok, sec)
                    answer = {
                        "qIndex": q_index, "picked": picked, "ok": ok,
                        "sec": round(sec, 2), "pts": pts, "at": now_ms(),
                    }
                    answers.append(answer)
                    answers_json = json.dumps(answers)
                    score = sum(int(a.get("pts", 0)) for a in answers)
                    conn.execute(
                        f"UPDATE rooms SET {role}_answers = ?, {role}_score = ? WHERE code = ?",
                        (answers_json, score, code),
                    )
                    refreshed = require_room(conn, code)
                    host_total = len(json.loads(refreshed["host_questions"]))
                    guest_total = len(json.loads(refreshed["guest_questions"]))
                    host_done = len(json.loads(refreshed["host_answers"] or "[]")) >= host_total
                    guest_done = (refreshed["guest_id"] is not None and
                                  len(json.loads(refreshed["guest_answers"] or "[]")) >= guest_total)
                    if host_done and guest_done:
                        _finalize_room(conn, refreshed)
                        finalized = True
                    else:
                        answer = dict(answer)
                        answer["correctIndex"] = q["ans"]
                        answer["explanation"] = q.get("exp", "")
                    own_feedback = answer
            if finalized:
                with db_conn() as conn:
                    final_view = load_room_view(conn, code, user["id"])
        if finalized:
            HUB.publish(code, "finished")
            # If the HTTP response gets this, include final state too.
            self.send_json(200, {"answer": own_feedback if not finalized else None, "final": final_view, "finished": True})
            return
        HUB.publish(code, "state")
        self.send_json(200, {"answer": own_feedback, "finished": False})

    def _room_finish(self, code: str):
        user = self.require_user()
        finalized = False
        with ROOM_LOCK:
            with db_conn() as conn:
                row = require_room(conn, code)
                if user["id"] not in (row["host_id"], row["guest_id"]):
                    raise ApiError(403, "You are not a member of this room.")
                if row["status"] == "finished":
                    view = load_room_view(conn, code, user["id"])
                    self.send_json(200, {"room": view, "finished": True})
                    return
                if row["status"] != "active":
                    raise ApiError(409, "This match has not started.")
                role = "host" if user["id"] == row["host_id"] else "guest"
                questions = json.loads(row[f"{role}_questions"])
                answers = json.loads(row[f"{role}_answers"] or "[]")
                deadline_passed = bool(row["ends_at"] and now_ms() >= row["ends_at"])
                if len(answers) < len(questions) and not deadline_passed:
                    raise ApiError(409, "Finish your remaining questions before ending the match.")
                _finalize_room(conn, row)
                finalized = True
                view = load_room_view(conn, code, user["id"])
        if finalized:
            HUB.publish(code, "finished")
        self.send_json(200, {"room": view, "finished": True})

    # ----- SSE -----
    def _room_events(self, code: str):
        user = self.current_user()
        if user is None:
            self.send_error_json(401, "Please sign in to continue.")
            return
        with db_conn() as conn:
            view = load_room_view(conn, code, user["id"])
            if view is None:
                row = conn.execute("SELECT 1 FROM rooms WHERE code = ?", (code,)).fetchone()
                if row:
                    self.send_error_json(403, "You are not a member of this room.")
                else:
                    self.send_error_json(404, "Room not found.")
                return

        client_id, q = HUB.subscribe(code, user["id"])
        try:
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache, no-transform")
            self.send_header("Connection", "keep-alive")
            self.send_header("X-Accel-Buffering", "no")
            for k, v in SECURITY_HEADERS.items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(("retry: 2000\n\n").encode("utf-8"))
            self._sse_send({"type": "state", "room": view})
            # Flush headers immediately so EventSource opens.
            while True:
                try:
                    signal = q.get(timeout=15)
                except queue.Empty:
                    try:
                        self.wfile.write(b": ping\n\n")
                        self.wfile.flush()
                    except (BrokenPipeError, ConnectionResetError, OSError):
                        break
                    continue
                with db_conn() as conn:
                    fresh = load_room_view(conn, code, user["id"])
                if fresh is None:
                    break
                self._sse_send({"type": signal.get("type", "state"), "room": fresh})
                if fresh["status"] in ("finished", "cancelled"):
                    # Final event delivered; close cleanly.
                    break
        except (BrokenPipeError, ConnectionResetError, OSError):
            pass
        finally:
            HUB.unsubscribe(code, client_id)
            self.close_connection = True

    def _sse_send(self, payload: dict):
        data = json.dumps(payload, separators=(",", ":"))
        self.wfile.write(("data: " + data + "\n\n").encode("utf-8"))
        self.wfile.flush()


# ---------------------------------------------------------------------------
# Background sweeper for timed-out live rooms
# ---------------------------------------------------------------------------

def room_sweeper(stop_event: threading.Event):
    while not stop_event.wait(0.8):
        try:
            finalized_codes = []
            with ROOM_LOCK:
                with db_conn() as conn:
                    rows = conn.execute(
                        "SELECT * FROM rooms WHERE status = 'active' AND ends_at IS NOT NULL AND ends_at <= ?",
                        (now_ms(),),
                    ).fetchall()
                    for row in rows:
                        try:
                            _finalize_room(conn, row)
                            finalized_codes.append(row["code"])
                        except Exception:
                            traceback.print_exc()
            for code in finalized_codes:
                HUB.publish(code, "finished")
        except Exception:
            traceback.print_exc()


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 64


def main():
    init_db()
    stop_event = threading.Event()
    sweeper = threading.Thread(target=room_sweeper, args=(stop_event,), daemon=True, name="room-sweeper")
    sweeper.start()
    httpd = ReusableThreadingHTTPServer(("0.0.0.0", PORT), ConceptClashHandler)
    print(f"Concept Clash server listening on http://0.0.0.0:{PORT} (db: {DB_PATH})", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        stop_event.set()
        httpd.server_close()


if __name__ == "__main__":
    main()
