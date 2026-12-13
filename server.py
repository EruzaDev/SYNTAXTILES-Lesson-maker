"""SYNTAXTILES Lesson Maker — FastAPI + SQLite Server (Render-ready).

Serves both the static 2.5D web studio and the shared REST API for public/private
curated lessons, secret code + password unlocking, download tracking, and APK delivery.
"""

from __future__ import annotations

import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query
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
    "https://github.com/EruzaDev/SYNTAXTILES/releases/latest",
)

app = FastAPI(title="SYNTAXTILES Lesson Maker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _seed_lessons() -> list[dict[str, Any]]:
    return [
        {
            "id": "seed_emerald_clauses",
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
            "title": "Enchanted Forest: Parts of Speech",
            "subject": "Grade 6–7 English — Foundations",
            "gradeLevel": "Grade 7",
            "teacherName": "Mr. Marco Villanueva",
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
            CREATE TABLE IF NOT EXISTS lessons (
                id TEXT PRIMARY KEY,
                visibility TEXT NOT NULL DEFAULT 'public',
                access_code TEXT NOT NULL,
                access_password TEXT NOT NULL DEFAULT '',
                downloads INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM lessons").fetchone()[0]
        if count == 0:
            for item in _seed_lessons():
                conn.execute(
                    """
                    INSERT INTO lessons (id, visibility, access_code, access_password, downloads, updated_at, payload_json)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item["id"],
                        item["visibility"],
                        item["accessCode"].upper(),
                        item.get("accessPassword", ""),
                        item.get("downloads", 0),
                        item["updatedAt"],
                        json.dumps(item),
                    ),
                )
        conn.commit()


init_db()


def _find_local_apk() -> Path | None:
    candidates = [
        ROOT_DIR / "downloads" / "SYNTAXTILES.apk",
        ROOT_DIR.parent / "SYNTAXTILES" / "syntaxtiles" / "build" / "android" / "SYNTAXTILES.apk",
    ]
    for path in candidates:
        if path.is_file():
            return path
    return None


class UnlockRequest(BaseModel):
    code: str
    password: str = ""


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
def list_lessons(scope: str = Query("public", pattern="^(public|teacher)$")) -> list[dict[str, Any]]:
    with _connect() as conn:
        if scope == "public":
            rows = conn.execute(
                "SELECT payload_json, downloads FROM lessons WHERE visibility = 'public' ORDER BY updated_at DESC"
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT payload_json, downloads FROM lessons ORDER BY updated_at DESC"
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
def upsert_lesson(lesson_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    payload["id"] = lesson_id
    visibility = "private" if payload.get("visibility") == "private" else "public"
    payload["visibility"] = visibility
    access_code = str(payload.get("accessCode") or "STX-0000").strip().upper()
    payload["accessCode"] = access_code
    access_password = str(payload.get("accessPassword") or "").strip()
    payload["accessPassword"] = access_password
    updated_at = datetime.now(timezone.utc).isoformat()
    payload["updatedAt"] = updated_at

    with _connect() as conn:
        existing = conn.execute("SELECT downloads FROM lessons WHERE id = ?", (lesson_id,)).fetchone()
        downloads = existing["downloads"] if existing else int(payload.get("downloads") or 0)
        payload["downloads"] = downloads
        conn.execute(
            """
            INSERT INTO lessons (id, visibility, access_code, access_password, downloads, updated_at, payload_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                visibility = excluded.visibility,
                access_code = excluded.access_code,
                access_password = excluded.access_password,
                updated_at = excluded.updated_at,
                payload_json = excluded.payload_json
            """,
            (lesson_id, visibility, access_code, access_password, downloads, updated_at, json.dumps(payload)),
        )
        conn.commit()
    return payload


@app.delete("/api/lessons/{lesson_id}")
def remove_lesson(lesson_id: str) -> dict[str, bool]:
    with _connect() as conn:
        conn.execute("DELETE FROM lessons WHERE id = ?", (lesson_id,))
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
