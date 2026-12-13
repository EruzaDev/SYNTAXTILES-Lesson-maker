"""SYNTAXTILES Lesson Maker — FastAPI + SQLite Server (Render-ready).

Serves both the static 2.5D web studio and the shared REST API with:
- Teacher account registration, login, logout, profile updates & password change
- PBKDF2-HMAC-SHA256 salted password hashing + bearer session tokens
- Account-scoped lessons (only the owning teacher can view/edit/delete in Teacher Dashboard)
- Public Lessons Corner & private lesson code + password unlock
- APK download delivery
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("SYNTAXTILES_DATA_DIR", str(ROOT_DIR / "data")))
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "lessons.db"

GITHUB_RELEASES_APK = os.environ.get(
    "APK_DOWNLOAD_URL",
    "https://github.com/EruzaDev/SYNTAXTILES/releases/latest/download/SYNTAXTILES.apk",
)

DEMO_TEACHER_ID = "teacher_demo_elena"
DEMO_TEACHER_EMAIL = "elena@syntaxtiles.edu"
DEMO_TEACHER_PASS = "teacher123"

app = FastAPI(title="SYNTAXTILES Lesson Maker API", version="1.1.3")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def no_cache_code_assets(request, call_next):
    response = await call_next(request)
    path = request.url.path
    if path == "/" or path.startswith("/js/") or path.startswith("/css/"):
        response.headers["Cache-Control"] = "no-cache, must-revalidate"
    return response


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _hash_password(password: str, salt: str | None = None) -> str:
    salt_hex = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), 120_000)
    return f"{salt_hex}${dk.hex()}"


def _verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, expected_hex = stored.split("$", 1)
    except ValueError:
        return False
    computed = _hash_password(password, salt_hex).split("$", 1)[1]
    return hmac.compare_digest(computed, expected_hex)


def _public_user(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "school": row["school"],
        "createdAt": row["created_at"],
    }


def _seed_lessons() -> list[dict[str, Any]]:
    return [
        {
            "id": "seed_emerald_clauses",
            "ownerId": DEMO_TEACHER_ID,
            "title": "Clauses & Sentence Structures Quest",
            "subject": "Grade 7 English — Grammar",
            "gradeLevel": "Grade 7",
            "teacherName": "Ms. Elena Reyes",
            "description": "Master independent clauses, dependent clauses, and S-V-O-C-A sentence roles across the classic Emerald Meadows trail.",
            "visibility": "public",
            "accessCode": "STX-EMER",
            "accessPassword": "",
            "mapId": "emerald-meadows",
            "levelCount": 8,
            "mediaType": "video",
            "mediaUrl": "https://www.youtube.com/watch?v=9e-4i3n2C-A",
            "mediaTitle": "Clauses & Sentence Structure Mini-Lesson",
            "downloads": 42,
            "updatedAt": "2026-12-12T09:30:00.000Z",
            "levels": [
                {
                    "id": "lvl_em_1",
                    "number": 1,
                    "title": "Village Gate: Spotting Clauses",
                    "subtitle": "Independent vs. Dependent Clauses",
                    "timeLimitSec": 120,
                    "questions": [
                        {
                            "id": "q_em_1",
                            "type": "multiple_choice",
                            "prompt": 'Which clause type describes: "Although the rain fell heavily"?',
                            "sentence": "Although the rain fell heavily, the students arrived on time.",
                            "points": 10,
                            "explanation": 'It begins with the subordinating conjunction "Although" and cannot stand alone as a complete sentence.',
                            "showcaseTile": {"id": "t_s1", "text": "Clause", "texture": "purple", "icon": "book"},
                            "options": [
                                {"id": "o1", "text": "Dependent Clause (DC)", "texture": "purple", "icon": "star_gold", "isCorrect": True},
                                {"id": "o2", "text": "Independent Clause (IC)", "texture": "blue", "icon": "shield", "isCorrect": False},
                                {"id": "o3", "text": "Prepositional Phrase", "texture": "teal", "icon": "none", "isCorrect": False},
                            ],
                        },
                        {
                            "id": "q_em_2",
                            "type": "drag_drop",
                            "prompt": "Drag the S-V-O tiles onto the matching parts of the sentence.",
                            "sentence": "The archer released the golden arrow.",
                            "points": 15,
                            "explanation": '"The archer" performs the action (Subject), "released" is the action (Verb), and "the golden arrow" receives it (Object).',
                            "showcaseTile": {"id": "t_s2", "text": "S-V-O", "texture": "gold", "icon": "puzzle"},
                            "slots": [
                                {"id": "sl1", "label": "The archer", "expectedTileText": "Subject"},
                                {"id": "sl2", "label": "released", "expectedTileText": "Verb"},
                                {"id": "sl3", "label": "the golden arrow", "expectedTileText": "Object"},
                            ],
                            "tiles": [
                                {"id": "td1", "text": "Subject", "texture": "blue", "icon": "shield"},
                                {"id": "td2", "text": "Verb", "texture": "gold", "icon": "lightning"},
                                {"id": "td3", "text": "Object", "texture": "purple", "icon": "puzzle"},
                            ],
                        },
                    ],
                },
                {
                    "id": "lvl_em_2",
                    "number": 2,
                    "title": "Wooden Bridge: Subject & Verb",
                    "subtitle": "Identify core sentence roles",
                    "timeLimitSec": 120,
                    "questions": [
                        {
                            "id": "q_em_3",
                            "type": "identification",
                            "prompt": "Type the exact main verb in the sentence below.",
                            "sentence": "Every morning, the baker prepares warm cinnamon rolls.",
                            "correctAnswers": ["prepares"],
                            "caseSensitive": False,
                            "hint": "Which word tells us what the baker does?",
                            "points": 10,
                            "explanation": '"prepares" is the transitive action verb performed by "the baker".',
                            "showcaseTile": {"id": "t_s3", "text": "Verb", "texture": "gold", "icon": "lightning"},
                        }
                    ],
                },
                {
                    "id": "lvl_em_3",
                    "number": 3,
                    "title": "Wishing Well: Build the Sentence",
                    "subtitle": "Arrange tiles into natural order",
                    "timeLimitSec": 120,
                    "questions": [
                        {
                            "id": "q_em_4",
                            "type": "tile_order",
                            "prompt": "Arrange the ceramic tiles in order to form a clear sentence.",
                            "points": 15,
                            "explanation": 'Subject ("The young scholar") + Verb ("discovered") + Object ("a glowing scroll") + Adverbial ("near the tower.").',
                            "showcaseTile": {"id": "t_s4", "text": "Order", "texture": "emerald", "icon": "crown"},
                            "tiles": [
                                {"id": "to1", "text": "The young scholar", "texture": "blue", "icon": "book"},
                                {"id": "to2", "text": "discovered", "texture": "gold", "icon": "lightning"},
                                {"id": "to3", "text": "a glowing scroll", "texture": "purple", "icon": "star_gold"},
                                {"id": "to4", "text": "near the tower.", "texture": "teal", "icon": "none"},
                            ],
                        }
                    ],
                },
                {
                    "id": "lvl_em_4",
                    "number": 4,
                    "title": "Cottage Bend: True or False",
                    "subtitle": "Check complex sentence rules",
                    "timeLimitSec": 90,
                    "questions": [
                        {
                            "id": "q_em_5",
                            "type": "true_false",
                            "prompt": "A Complex sentence contains one independent clause and at least one dependent clause.",
                            "correctBool": True,
                            "points": 10,
                            "explanation": "True! A complex sentence pairs one IC with one or more DCs.",
                            "showcaseTile": {"id": "t_s5", "text": "Complex", "texture": "pink", "icon": "trophy"},
                            "trueTile": {"id": "tf1", "text": "TRUE", "texture": "emerald", "icon": "star_gold"},
                            "falseTile": {"id": "tf2", "text": "FALSE", "texture": "pink", "icon": "none"},
                        }
                    ],
                },
            ]
            + [
                {
                    "id": f"lvl_em_{n}",
                    "number": n,
                    "title": f"Level {n}",
                    "subtitle": "Sentence structure practice",
                    "timeLimitSec": 120,
                    "questions": [
                        {
                            "id": f"q_em_extra_{n}",
                            "type": "multiple_choice",
                            "prompt": f"Level {n} quick check: Which tile marks the action in a clause?",
                            "sentence": "The traveler climbed the stone bridge.",
                            "points": 10,
                            "explanation": "A Verb expresses the action or state of being.",
                            "options": [
                                {"id": f"ox1_{n}", "text": "Verb", "texture": "gold", "icon": "lightning", "isCorrect": True},
                                {"id": f"ox2_{n}", "text": "Subject", "texture": "blue", "icon": "shield", "isCorrect": False},
                            ],
                        }
                    ],
                }
                for n in range(5, 9)
            ],
        },
        {
            "id": "seed_forest_vocab",
            "ownerId": DEMO_TEACHER_ID,
            "title": "Enchanted Forest: Parts of Speech",
            "subject": "Grade 6–7 English — Foundations",
            "gradeLevel": "Grade 7",
            "teacherName": "Ms. Elena Reyes",
            "description": "Journey from the Mushroom Hamlet to the Crystal Treehouse while practicing nouns, action verbs, adjectives, and adverbs.",
            "visibility": "public",
            "accessCode": "STX-WOOD",
            "accessPassword": "",
            "mapId": "enchanted-forest",
            "levelCount": 5,
            "mediaType": "ppt",
            "mediaUrl": "https://docs.google.com/presentation/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit",
            "mediaTitle": "Parts of Speech Slide Deck",
            "downloads": 29,
            "updatedAt": "2026-12-11T15:10:00.000Z",
            "levels": [
                {
                    "id": f"lvl_ef_{n}",
                    "number": n,
                    "title": f"Forest Stage {n}",
                    "subtitle": "Parts of speech mastery",
                    "timeLimitSec": 120,
                    "questions": [
                        {
                            "id": f"q_ef_{n}",
                            "type": "multiple_choice",
                            "prompt": 'Which word in "Glowing mushrooms lined the mossy trail" is an adjective?',
                            "sentence": "Glowing mushrooms lined the mossy trail.",
                            "points": 10,
                            "explanation": '"Glowing" describes the noun "mushrooms".',
                            "options": [
                                {"id": f"efo1_{n}", "text": "Glowing", "texture": "pink", "icon": "star_gold", "isCorrect": True},
                                {"id": f"efo2_{n}", "text": "mushrooms", "texture": "blue", "icon": "none", "isCorrect": False},
                                {"id": f"efo3_{n}", "text": "lined", "texture": "gold", "icon": "none", "isCorrect": False},
                            ],
                        }
                    ],
                }
                for n in range(1, 6)
            ],
        },
        {
            "id": "seed_private_quiz",
            "ownerId": DEMO_TEACHER_ID,
            "title": "Section 7-Emerald Quarterly Assessment",
            "subject": "Grade 7 English — Private Class Quiz",
            "gradeLevel": "Grade 7",
            "teacherName": "Ms. Elena Reyes",
            "description": "Locked class assessment for Section 7-Emerald. Ask your teacher for the secret code and password to unlock!",
            "visibility": "private",
            "accessCode": "STX-7EMR",
            "accessPassword": "meadow2026",
            "mapId": "frostpeak-kingdom",
            "levelCount": 6,
            "mediaType": "video",
            "mediaUrl": "https://drive.google.com/file/d/1exampleDemoVideoID/view?usp=sharing",
            "mediaTitle": "Pre-Quiz Briefing Video (Google Drive)",
            "downloads": 18,
            "updatedAt": "2026-12-13T08:00:00.000Z",
            "levels": [
                {
                    "id": f"lvl_pr_{n}",
                    "number": n,
                    "title": f"Frostpeak Stage {n}",
                    "subtitle": "Quarterly grammar check",
                    "timeLimitSec": 90,
                    "questions": [
                        {
                            "id": f"q_pr_{n}",
                            "type": "identification",
                            "prompt": "Type the simple subject of the sentence.",
                            "sentence": "The icy wind rattled the wooden shutters.",
                            "correctAnswers": ["wind", "the icy wind"],
                            "caseSensitive": False,
                            "hint": "What did the rattling?",
                            "points": 10,
                            "explanation": '"wind" is the simple subject performing the verb "rattled".',
                            "showcaseTile": {"id": f"t_pr_{n}", "text": "Subject", "texture": "blue", "icon": "crown"},
                        }
                    ],
                }
                for n in range(1, 7)
            ],
        },
    ]


def init_db() -> None:
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                school TEXT NOT NULL DEFAULT '',
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS lessons (
                id TEXT PRIMARY KEY,
                owner_id TEXT NOT NULL DEFAULT '',
                visibility TEXT NOT NULL DEFAULT 'public',
                access_code TEXT NOT NULL,
                access_password TEXT NOT NULL DEFAULT '',
                downloads INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )
        # Lightweight migration if upgrading an older lessons table without owner_id
        cols = [r["name"] for r in conn.execute("PRAGMA table_info(lessons)").fetchall()]
        if "owner_id" not in cols:
            conn.execute("ALTER TABLE lessons ADD COLUMN owner_id TEXT NOT NULL DEFAULT ''")
            conn.execute("UPDATE lessons SET owner_id = ? WHERE owner_id = ''", (DEMO_TEACHER_ID,))

        # Seed demo teacher account if absent
        demo = conn.execute("SELECT id FROM users WHERE id = ?", (DEMO_TEACHER_ID,)).fetchone()
        if not demo:
            conn.execute(
                """
                INSERT INTO users (id, email, name, school, password_hash, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    DEMO_TEACHER_ID,
                    DEMO_TEACHER_EMAIL,
                    "Ms. Elena Reyes",
                    "Emerald Meadows National High School",
                    _hash_password(DEMO_TEACHER_PASS),
                    "2026-12-10T08:00:00.000Z",
                ),
            )

        # Remove legacy demo sample lessons so Lessons Corner stays clean by default
        conn.execute(
            "DELETE FROM lessons WHERE id IN ('seed_emerald_clauses', 'seed_forest_vocab', 'seed_frostpeak_private')"
        )

        # Seed default bundled lessons from default_lessons/*.json (e.g. sentences.docx Business Letters)
        defaults_dir = ROOT_DIR / "default_lessons"
        if defaults_dir.is_dir():
            for json_path in sorted(defaults_dir.glob("*.json")):
                try:
                    lesson = json.loads(json_path.read_text(encoding="utf-8"))
                except Exception:
                    continue
                if not isinstance(lesson, dict):
                    continue
                lid = str(lesson.get("id") or lesson.get("lesson_id") or "").strip()
                if not lid:
                    continue
                existing = conn.execute("SELECT downloads FROM lessons WHERE id = ?", (lid,)).fetchone()
                downloads = int(existing["downloads"]) if existing else int(lesson.get("downloads") or 0)
                lesson["id"] = lid
                lesson["ownerId"] = str(lesson.get("ownerId") or DEMO_TEACHER_ID)
                lesson["downloads"] = downloads
                visibility = str(lesson.get("visibility") or "public")
                access_code = str(lesson.get("accessCode") or "STX-BIZ20")
                access_password = str(lesson.get("accessPassword") or "")
                updated_at = str(lesson.get("updatedAt") or datetime.now(timezone.utc).isoformat())
                conn.execute(
                    """
                    INSERT OR REPLACE INTO lessons
                        (id, owner_id, visibility, access_code, access_password, downloads, updated_at, payload_json)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        lid,
                        lesson["ownerId"],
                        visibility,
                        access_code,
                        access_password,
                        downloads,
                        updated_at,
                        json.dumps(lesson, ensure_ascii=False),
                    ),
                )
        conn.commit()


init_db()


def _extract_token(authorization: str | None) -> str | None:
    if not authorization:
        return None
    parts = authorization.split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1].strip()
    return None


def get_current_user(authorization: str | None = Header(default=None)) -> sqlite3.Row:
    token = _extract_token(authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Please sign in to access your teacher account.")
    with _connect() as conn:
        row = conn.execute(
            """
            SELECT u.* FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again.")
    return row


def _find_local_apk() -> Path | None:
    candidates = [
        ROOT_DIR / "downloads" / "SYNTAXTILES.apk",
        ROOT_DIR.parent / "SYNTAXTILES" / "syntaxtiles" / "build" / "android" / "SYNTAXTILES.apk",
    ]
    for path in candidates:
        if path.is_file():
            return path
    return None


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    school: str = ""


class LoginRequest(BaseModel):
    email: str
    password: str


class ProfileUpdateRequest(BaseModel):
    name: str
    school: str = ""


class PasswordChangeRequest(BaseModel):
    currentPassword: str
    newPassword: str


class UnlockRequest(BaseModel):
    code: str
    password: str = ""


# ==========================================================================
# Auth & Account Endpoints
# ==========================================================================

@app.post("/api/auth/register")
def register_account(req: RegisterRequest) -> dict[str, Any]:
    name = req.name.strip()
    email = req.email.strip().lower()
    school = req.school.strip()
    if not name or not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Enter a valid name and email address.")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    user_id = f"teacher_{secrets.token_hex(6)}"
    now = datetime.now(timezone.utc).isoformat()
    token = secrets.token_urlsafe(32)

    with _connect() as conn:
        exists = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if exists:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")
        conn.execute(
            """
            INSERT INTO users (id, email, name, school, password_hash, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (user_id, email, name, school, _hash_password(req.password), now),
        )
        conn.execute(
            "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
            (token, user_id, now),
        )
        conn.commit()
        user_row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()

    return {"token": token, "user": _public_user(user_row)}


@app.post("/api/auth/login")
def login_account(req: LoginRequest) -> dict[str, Any]:
    email = req.email.strip().lower()
    with _connect() as conn:
        user_row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not user_row or not _verify_password(req.password, user_row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        token = secrets.token_urlsafe(32)
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
            (token, user_row["id"], now),
        )
        conn.commit()
    return {"token": token, "user": _public_user(user_row)}


@app.post("/api/auth/logout")
def logout_account(authorization: str | None = Header(default=None)) -> dict[str, bool]:
    token = _extract_token(authorization)
    if token:
        with _connect() as conn:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
    return {"ok": True}


@app.get("/api/auth/me")
def get_me(user: sqlite3.Row = Depends(get_current_user)) -> dict[str, Any]:
    return {"user": _public_user(user)}


@app.put("/api/auth/profile")
def update_profile(req: ProfileUpdateRequest, user: sqlite3.Row = Depends(get_current_user)) -> dict[str, Any]:
    name = req.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Name cannot be empty.")
    school = req.school.strip()
    with _connect() as conn:
        conn.execute("UPDATE users SET name = ?, school = ? WHERE id = ?", (name, school, user["id"]))
        conn.commit()
        updated = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
    return {"user": _public_user(updated)}


@app.put("/api/auth/password")
def change_password(req: PasswordChangeRequest, user: sqlite3.Row = Depends(get_current_user)) -> dict[str, bool]:
    if not _verify_password(req.currentPassword, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if len(req.newPassword) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")
    with _connect() as conn:
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (_hash_password(req.newPassword), user["id"]),
        )
        conn.commit()
    return {"ok": True}


# ==========================================================================
# Health, APK & Lesson Endpoints
# ==========================================================================

@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "syntaxtiles-lesson-maker"}


@app.get("/api/apk-info")
def apk_info() -> dict[str, Any]:
    local = _find_local_apk()
    if local:
        return {"available": True, "url": "/api/download-apk", "source": "local", "filename": local.name}
    return {"available": True, "url": GITHUB_RELEASES_APK, "source": "github"}


@app.get("/api/download-apk")
def download_apk():
    local = _find_local_apk()
    if local:
        return FileResponse(path=str(local), filename="SYNTAXTILES.apk", media_type="application/vnd.android.package-archive")
    return RedirectResponse(url=GITHUB_RELEASES_APK)


@app.get("/api/lessons")
def list_lessons(
    scope: str = Query("public", pattern="^(public|mine)$"),
    authorization: str | None = Header(default=None),
) -> list[dict[str, Any]]:
    with _connect() as conn:
        if scope == "mine":
            user = get_current_user(authorization)
            rows = conn.execute(
                "SELECT payload_json, downloads FROM lessons WHERE owner_id = ? ORDER BY updated_at DESC",
                (user["id"],),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT payload_json, downloads FROM lessons WHERE visibility = 'public' ORDER BY updated_at DESC"
            ).fetchall()

    results = []
    for row in rows:
        lesson = json.loads(row["payload_json"])
        lesson["downloads"] = row["downloads"]
        if scope == "public":
            lesson["accessPassword"] = ""
        results.append(lesson)
    return results


@app.post("/api/lessons/unlock")
def unlock_lesson(req: UnlockRequest) -> dict[str, Any]:
    code = req.code.strip().upper()
    password = req.password.strip()
    if not code:
        raise HTTPException(status_code=400, detail="Please enter a lesson code.")

    with _connect() as conn:
        row = conn.execute(
            "SELECT payload_json, visibility, access_password, downloads FROM lessons WHERE UPPER(access_code) = ?",
            (code,),
        ).fetchone()

    if not row:
        raise HTTPException(status_code=404, detail=f'No lesson found with code "{code}".')

    if row["visibility"] == "private" and row["access_password"].strip() != password:
        raise HTTPException(status_code=403, detail="Incorrect password for this private lesson.")

    lesson = json.loads(row["payload_json"])
    lesson["downloads"] = row["downloads"]
    return lesson


@app.put("/api/lessons/{lesson_id}")
def upsert_lesson(
    lesson_id: str,
    payload: dict[str, Any],
    user: sqlite3.Row = Depends(get_current_user),
) -> dict[str, Any]:
    payload["id"] = lesson_id
    payload["ownerId"] = user["id"]
    visibility = "private" if payload.get("visibility") == "private" else "public"
    payload["visibility"] = visibility
    access_code = str(payload.get("accessCode") or "STX-0000").strip().upper()
    payload["accessCode"] = access_code
    access_password = str(payload.get("accessPassword") or "").strip()
    payload["accessPassword"] = access_password
    updated_at = datetime.now(timezone.utc).isoformat()
    payload["updatedAt"] = updated_at

    with _connect() as conn:
        existing = conn.execute("SELECT owner_id, downloads FROM lessons WHERE id = ?", (lesson_id,)).fetchone()
        if existing and existing["owner_id"] and existing["owner_id"] != user["id"]:
            raise HTTPException(status_code=403, detail="You can only edit lessons created by your account.")
        downloads = existing["downloads"] if existing else int(payload.get("downloads") or 0)
        payload["downloads"] = downloads
        conn.execute(
            """
            INSERT INTO lessons (id, owner_id, visibility, access_code, access_password, downloads, updated_at, payload_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                visibility = excluded.visibility,
                access_code = excluded.access_code,
                access_password = excluded.access_password,
                updated_at = excluded.updated_at,
                payload_json = excluded.payload_json
            """,
            (lesson_id, user["id"], visibility, access_code, access_password, downloads, updated_at, json.dumps(payload)),
        )
        conn.commit()
    return payload


@app.delete("/api/lessons/{lesson_id}")
def remove_lesson(lesson_id: str, user: sqlite3.Row = Depends(get_current_user)) -> dict[str, bool]:
    with _connect() as conn:
        existing = conn.execute("SELECT owner_id FROM lessons WHERE id = ?", (lesson_id,)).fetchone()
        if existing and existing["owner_id"] and existing["owner_id"] != user["id"]:
            raise HTTPException(status_code=403, detail="You can only delete lessons created by your account.")
        conn.execute("DELETE FROM lessons WHERE id = ? AND owner_id = ?", (lesson_id, user["id"]))
        conn.commit()
    return {"deleted": True}


@app.post("/api/lessons/{lesson_id}/download")
def track_download(lesson_id: str) -> dict[str, Any]:
    with _connect() as conn:
        conn.execute("UPDATE lessons SET downloads = downloads + 1 WHERE id = ?", (lesson_id,))
        conn.commit()
        row = conn.execute("SELECT downloads FROM lessons WHERE id = ?", (lesson_id,)).fetchone()
    return {"downloads": row["downloads"] if row else 0}


# Serve static frontend files (assets, css, js, index.html)
app.mount("/assets", StaticFiles(directory=str(ROOT_DIR / "assets")), name="assets")
app.mount("/css", StaticFiles(directory=str(ROOT_DIR / "css")), name="css")
app.mount("/js", StaticFiles(directory=str(ROOT_DIR / "js")), name="js")


@app.get("/")
def serve_index():
    return FileResponse(str(ROOT_DIR / "index.html"))


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=False)
