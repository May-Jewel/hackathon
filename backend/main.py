"""HER — FastAPI backend for the hackathon MVP."""
from __future__ import annotations

import json
import logging
import os
import re
import sqlite3
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Generator, Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from . import career
from .db import get_conn, init_db
from .security import hash_password, make_token, read_token, verify_password
from .translations_my import (
    ABUSE_REPLY_MY,
    ABUSE_TERMS_MY,
    COMPANION_SYSTEM_PROMPT_MY,
    CRISIS_REPLY_MY,
    CRISIS_TERMS_MY,
    ERRORS_MY,
    EVENTS_MY,
    HEALTH_ARTICLES_MY,
    fallback_reply_my,
)

logger = logging.getLogger("her.api")


_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
_SHELL_ENV_KEYS = frozenset(os.environ.keys())


def _read_env_file() -> dict[str, str]:
    """Read key=value pairs from the project .env file if present."""
    if not _ENV_PATH.is_file():
        return {}
    values: dict[str, str] = {}
    for raw_line in _ENV_PATH.read_text(encoding="utf-8-sig").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        if key.startswith("export "):
            key = key[7:].strip()
        value = value.strip().strip("\"'")
        if key:
            values[key] = value
    return values


def _load_env() -> None:
    """Populate os.environ from .env without overriding shell-provided variables."""
    for key, value in _read_env_file().items():
        if key not in _SHELL_ENV_KEYS:
            os.environ[key] = value


_load_env()

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"
COMPANION_SYSTEM_PROMPT = (
    "You are HER, a warm, non-judgmental reflective companion for women. "
    "You are not a therapist, doctor, or crisis service, and you must never diagnose, prescribe, "
    "or claim clinical authority. Listen attentively, validate feelings gently, keep responses "
    "concise (2 to 4 sentences), and ask at most one gentle reflective question when helpful."
)

app = FastAPI(title="HER API", version="1.0.0", description="A space of her own.")

# Render injects RENDER_EXTERNAL_URL on every deploy; localhost stays for dev.
_allow_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
if os.environ.get("RENDER_EXTERNAL_URL"):
    _allow_origins.append(os.environ["RENDER_EXTERNAL_URL"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    init_db()


def db() -> Generator[sqlite3.Connection, None, None]:
    conn = get_conn()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def req_lang(
    x_lang: Optional[str] = Header(default="en", alias="X-Lang"),
    lang: Optional[str] = None,
) -> str:
    candidate = (lang or x_lang or "en").strip().lower()
    return "my" if candidate == "my" else "en"


def _err(lang: str, msg: str) -> str:
    if lang == "my":
        return ERRORS_MY.get(msg, msg)
    return msg


def current_user(
    authorization: Optional[str] = Header(default=None),
    lang: str = Depends(req_lang),
    conn: sqlite3.Connection = Depends(db),
) -> sqlite3.Row:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail=_err(lang, "Please sign in to continue."))
    user_id = read_token(authorization.split(" ", 1)[1].strip())
    if not user_id:
        raise HTTPException(status_code=401, detail=_err(lang, "Your session has expired. Please sign in again."))
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=401, detail=_err(lang, "Account not found."))
    return row


def user_payload(conn: sqlite3.Connection, row: sqlite3.Row) -> dict:
    membership = conn.execute(
        "SELECT plan, status, started_at, expires_at FROM memberships WHERE user_id = ? ORDER BY id DESC LIMIT 1",
        (row["id"],),
    ).fetchone()
    return {
        "id": row["id"],
        "display_name": row["display_name"],
        "email": row["email"],
        "preferred_language": row["preferred_language"],
        "plan": row["plan"],
        "plan_status": row["plan_status"],
        "created_at": row["created_at"],
        "membership": dict(membership) if membership else None,
    }


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _email_ok(email: str) -> bool:
    return "@" in email and "." in email.split("@")[-1] and len(email) <= 254


# --------------------------------------------------------------------------
# Models
# --------------------------------------------------------------------------
class RegisterBody(BaseModel):
    display_name: str = Field(min_length=1, max_length=80)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=6, max_length=128)


class LoginBody(BaseModel):
    email: str
    password: str


class JournalBody(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    content: str = Field(min_length=1, max_length=8000)
    mood: Optional[str] = None


class MoodBody(BaseModel):
    mood_value: int = Field(ge=1, le=5)
    optional_note: Optional[str] = Field(default=None, max_length=500)


class HealthCheckBody(BaseModel):
    sleep: int = Field(ge=1, le=5)
    energy: int = Field(ge=1, le=5)
    stress: int = Field(ge=1, le=5)
    cycle: int = Field(ge=1, le=5)
    support: int = Field(ge=1, le=5)


class CareerBody(BaseModel):
    education: str = ""
    previous_experience: str = ""
    skills: list[str] = Field(default_factory=list)
    career_interests: list[str] = Field(default_factory=list)
    preferred_work_type: str = ""
    career_break: bool = False
    break_reason: Optional[str] = None


class ChatBody(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[dict] = Field(default_factory=list)
    lang: Optional[str] = None


# --------------------------------------------------------------------------
# Auth
# --------------------------------------------------------------------------
@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "service": "HER API"}


@app.post("/api/auth/register")
def register(
    body: RegisterBody,
    lang: str = Depends(req_lang),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    email = body.email.strip().lower()
    name = body.display_name.strip()
    if not name:
        raise HTTPException(status_code=400, detail=_err(lang, "Please tell us your name."))
    if not _email_ok(email):
        raise HTTPException(status_code=400, detail=_err(lang, "Please enter a valid email address."))
    existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        raise HTTPException(status_code=409, detail=_err(lang, "An account with this email already exists."))

    now = _now()
    cursor = conn.execute(
        "INSERT INTO users (display_name, email, password_hash, preferred_language, plan, plan_status, created_at) "
        "VALUES (?, ?, ?, ?, 'free', 'active', ?)",
        (name, email, hash_password(body.password), lang, now),
    )
    user_id = int(cursor.lastrowid)
    conn.execute(
        "INSERT INTO memberships (user_id, plan, status, started_at, expires_at) VALUES (?, 'free', 'active', ?, NULL)",
        (user_id, now),
    )
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return {"token": make_token(user_id), "user": user_payload(conn, row)}


@app.post("/api/auth/login")
def login(
    body: LoginBody,
    lang: str = Depends(req_lang),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    email = body.email.strip().lower()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not row or not verify_password(body.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail=_err(lang, "Email or password is incorrect."))
    return {"token": make_token(row["id"]), "user": user_payload(conn, row)}


@app.get("/api/me")
def me(user: sqlite3.Row = Depends(current_user), conn: sqlite3.Connection = Depends(db)) -> dict:
    return user_payload(conn, user)


@app.patch("/api/me")
def update_me(
    body: dict,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    language = body.get("preferred_language")
    if language not in {"en", "my"}:
        raise HTTPException(status_code=400, detail=_err(lang, "Unsupported language."))
    conn.execute("UPDATE users SET preferred_language = ? WHERE id = ?", (language, user["id"]))
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
    return user_payload(conn, row)


# --------------------------------------------------------------------------
# HER WORLD — curated news
# --------------------------------------------------------------------------
@app.get("/api/news")
def news(category: Optional[str] = None, conn: sqlite3.Connection = Depends(db)) -> list[dict]:
    if category and category.lower() != "all":
        rows = conn.execute(
            "SELECT * FROM news_articles WHERE lower(category) = lower(?) ORDER BY featured DESC, published_at DESC",
            (category,),
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM news_articles ORDER BY featured DESC, published_at DESC"
        ).fetchall()
    return [dict(row) for row in rows]


# --------------------------------------------------------------------------
# HER SPACE — journal, moods
# --------------------------------------------------------------------------
@app.get("/api/journal")
def list_journal(
    user: sqlite3.Row = Depends(current_user), conn: sqlite3.Connection = Depends(db)
) -> list[dict]:
    rows = conn.execute(
        "SELECT * FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC", (user["id"],)
    ).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/journal")
def create_journal(
    body: JournalBody,
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    now = _now()
    cursor = conn.execute(
        "INSERT INTO journal_entries (user_id, title, content, mood, created_at, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (user["id"], body.title.strip(), body.content.strip(), body.mood, now, now),
    )
    row = conn.execute("SELECT * FROM journal_entries WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return dict(row)


@app.delete("/api/journal/{entry_id}")
def delete_journal(
    entry_id: int,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    cursor = conn.execute(
        "DELETE FROM journal_entries WHERE id = ? AND user_id = ?", (entry_id, user["id"])
    )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail=_err(lang, "Entry not found."))
    return {"deleted": True}


@app.get("/api/moods")
def list_moods(
    limit: int = 60,
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> list[dict]:
    rows = conn.execute(
        "SELECT * FROM mood_checkins WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
        (user["id"], max(1, min(limit, 180))),
    ).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/moods")
def create_mood(
    body: MoodBody,
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    cursor = conn.execute(
        "INSERT INTO mood_checkins (user_id, mood_value, optional_note, created_at) VALUES (?, ?, ?, ?)",
        (user["id"], body.mood_value, body.optional_note, _now()),
    )
    row = conn.execute("SELECT * FROM mood_checkins WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return dict(row)


@app.delete("/api/moods/{checkin_id}")
def delete_mood(
    checkin_id: int,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    cursor = conn.execute(
        "DELETE FROM mood_checkins WHERE id = ? AND user_id = ?", (checkin_id, user["id"])
    )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail=_err(lang, "Check-in not found."))
    return {"deleted": True}


# --------------------------------------------------------------------------
# HER HEALTH — articles and wellness check-ins
# --------------------------------------------------------------------------
@app.get("/api/health/articles")
def health_articles(
    lang: str = Depends(req_lang),
    conn: sqlite3.Connection = Depends(db),
) -> list[dict]:
    rows = conn.execute("SELECT * FROM health_articles ORDER BY last_reviewed_at DESC").fetchall()
    articles = []
    for row in rows:
        item = dict(row)
        item["content"] = json.loads(item["content"])
        if lang == "my":
            translated = HEALTH_ARTICLES_MY.get(item["title"])
            if translated:
                item["title"] = translated["title"]
                item["summary"] = translated["summary"]
                item["category"] = translated["category"]
                item["reviewer"] = translated["reviewer"]
                item["content"] = translated["content"]
        articles.append(item)
    return articles


@app.get("/api/health/checkins")
def list_health_checkins(
    user: sqlite3.Row = Depends(current_user), conn: sqlite3.Connection = Depends(db)
) -> list[dict]:
    rows = conn.execute(
        "SELECT * FROM health_checkins WHERE user_id = ? ORDER BY created_at DESC LIMIT 30",
        (user["id"],),
    ).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/health/checkins")
def create_health_checkin(
    body: HealthCheckBody,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    score = round(
        ((body.sleep - 1) + (body.energy - 1) + (5 - body.stress) + (body.cycle - 1) + (body.support - 1))
        / 20
        * 100
    )
    is_my = lang == "my"
    if score >= 85:
        band = "ကောင်းမွန်စွာ ပံ့ပိုးမှုရရှိနေ" if is_my else "Well supported"
    elif score >= 65:
        band = "တည်ငြိမ်နေ" if is_my else "Steady"
    elif score >= 40:
        band = "ဟန်ချက်ညီအောင် ကြိုးစားနေ" if is_my else "Finding balance"
    else:
        band = "အားအင်နည်းပါးနေ" if is_my else "Running low"

    suggestions = []
    if body.sleep <= 2:
        suggestions.append(
            "ဒီညအတွက် အနားယူရန် အချိန်အနည်းငယ်ကို ကာကွယ်ထားပါ — တိတ်ဆိတ်သော မိနစ် ၂၀ မျှပင် အကျိုးရှိပါသည်။"
            if is_my
            else "Protect one small window for rest tonight — even 20 quiet minutes counts."
        )
    if body.energy <= 2:
        suggestions.append(
            "ဤအပတ်တွင် လက်တွေ့ကျသော အကူအညီတစ်ခု တောင်းခံပြီး အရာရာတိုင်းကို ပြီးပြည့်စုံအောင် လုပ်ရန်မလိုကြောင်း လက်ခံပါ။"
            if is_my
            else "Ask for one practical lift this week, and let something be good enough."
        )
    if body.stress >= 4:
        suggestions.append(
            "နောက်အလုပ်တစ်ခု မစတင်မီ နှစ်မိနစ်ခန့် အသက်ရှူလေ့ကျင့်ခန်း ပြုလုပ်ကြည့်ပါ။ သင်ထိန်းချုပ်နိုင်သော အရာများကို အမည်တပ်ပါ။"
            if is_my
            else "Try a two-minute breathing pause before your next task. Name what is within your control."
        )
    if body.cycle <= 2:
        suggestions.append(
            "သင့်ရာသီစက်ဝန်းက သင့်အပေါ် မည်သို့သက်ရောက်သည်ကို မှတ်သားထားပါ။ မပျောက်သော နာကျင်မှု သို့မဟုတ် သွေးဆင်းလွန်ခြင်းအတွက် ကျန်းမာရေးပညာရှင်နှင့် စစ်ဆေးသင့်ပါသည်။"
            if is_my
            else "Note how your cycle is affecting you. Persistent pain or very heavy bleeding is worth checking with a health professional."
        )
    if body.support <= 2:
        suggestions.append(
            "သင်ယုံကြည်ရသူတစ်ဦးထံ ဆက်သွယ်ပါ။ အရာအားလုံးကို သင်တစ်ဦးတည်း ထမ်းပိုးထားစရာ မလိုပါ။"
            if is_my
            else "Reach out to one person you trust. You do not have to carry everything alone."
        )
    if not suggestions:
        suggestions.append(
            "အလုပ်ဖြစ်နေသည့် အရာများကို ဆက်လက်လုပ်ဆောင်ပါ။ ဤကဲ့သို့သော စစ်ဆေးမှုအတိုလေးသည် ပြောင်းလဲမှုများကို စောစီးစွာ သတိပြုမိစေရန် ကူညီပေးပါသည်။"
            if is_my
            else "Keep doing what is working. A short check-in like this helps you notice changes early."
        )
    suggestions.append(
        "ဤသည်မှာ မိမိကိုယ်ကို ပြန်လည်သုံးသပ်သည့် ကိရိယာတစ်ခုသာဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ စစ်ဆေးမှု သို့မဟုတ် ရောဂါရှာဖွေမှု မဟုတ်ပါ။"
        if is_my
        else "This is a self-reflection tool, not a medical assessment or diagnosis."
    )

    cursor = conn.execute(
        "INSERT INTO health_checkins (user_id, sleep, energy, stress, cycle, support, score, created_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (user["id"], body.sleep, body.energy, body.stress, body.cycle, body.support, score, _now()),
    )
    row = conn.execute("SELECT * FROM health_checkins WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return {**dict(row), "band": band, "suggestions": suggestions}


# --------------------------------------------------------------------------
# HER CAREER — assessment, profile, roadmap
# --------------------------------------------------------------------------
def _profile_payload(row: sqlite3.Row) -> dict:
    return {
        "education": row["education"],
        "previous_experience": row["previous_experience"],
        "skills": json.loads(row["skills"] or "[]"),
        "career_interests": json.loads(row["career_interests"] or "[]"),
        "preferred_work_type": row["preferred_work_type"],
        "career_break": bool(row["career_break"]),
        "break_reason": row["break_reason"],
        "updated_at": row["updated_at"],
    }


CAREER_SUGGESTION_SYSTEM_PROMPT = (
    "You are a practical career guidance assistant in a women's wellbeing app. Give warm, "
    "realistic, non-judgmental next steps. Never invent employers, salaries, qualifications, "
    "links or job openings, and never promise outcomes. Treat caregiving, community and study "
    "experience as real experience. Return ONLY a JSON array of objects with exactly two string "
    'fields: "title" and "detail". No markdown or commentary.'
)
CAREER_SUGGESTION_SYSTEM_PROMPT_MY = (
    "You are a practical career guidance assistant in a women's wellbeing app. Write every title "
    "and detail in natural Burmese. Give warm, realistic, non-judgmental next steps. Never invent "
    "employers, salaries, qualifications, links or job openings, and never promise outcomes. Treat "
    "caregiving, community and study experience as real experience. Return ONLY a JSON array of "
    'objects with exactly two string fields: "title" and "detail". No markdown or commentary.'
)

_SUGGESTION_CACHE: dict[tuple[int, str, str], dict] = {}


def _parse_suggestions(raw: str) -> list[dict]:
    text = raw.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*```$", "", text)
    start, end = text.find("["), text.rfind("]")
    if start < 0 or end <= start:
        return []
    try:
        data = json.loads(text[start : end + 1])
    except (ValueError, TypeError):
        return []
    if not isinstance(data, list):
        return []

    parsed: list[dict] = []
    seen: set[str] = set()
    for item in data:
        if not isinstance(item, dict):
            continue
        title = str(item.get("title") or "").strip()
        detail = str(item.get("detail") or item.get("description") or "").strip()
        key = title.casefold()
        if title and detail and key not in seen:
            parsed.append({"title": title[:120], "detail": detail[:400]})
            seen.add(key)
        if len(parsed) == 6:
            break
    return parsed


def _local_career_suggestions(result: dict, profile: dict, lang: str) -> list[dict]:
    """Offline ideas when the model is unavailable, still tied to the answers."""
    resource = (result["primary"]["resources"] or [{}])[0].get("title", "")
    focus = next((gap["skill"] for gap in result.get("gaps", [])), "")
    if lang == "my":
        items = [
            ("သင့်ရွေးချယ်ထားသော လမ်းကြောင်း သုံးခုကို တစ်နေ့စီ ပြန်ဖတ်ပါ", "ဘယ်အရာက စိတ်ဝင်စားစရာ အရင်းဆုံးလဲဆိုတာ မှတ်ထားပါ။ အဖြေပြောင်းရင် လမ်းညွှန်လည်း ပြောင်းနိုင်ပါတယ်။"),
        ]
        if resource:
            items.append((f"{resource} ထဲက နမူနာတစ်ခုကို လေ့ကျင့်ပါ", "အပြီးလုပ်ဖို့ မလိုပါ။ နားလည်မှုတစ်ခု ရပြီးဆိုရင် လုံလောက်ပါပြီ။"))
        if focus:
            items.append((f"{focus} ကို မိနစ် ၃၀ လေ့ကျင့်ပါ", "အိမ်မှုကိစ္စ သို့မဟုတ် ရပ်ရွာအလုပ်ထဲမှာပင် လေ့ကျင့်နိုင်ပါသည်။"))
        items.append(("ယုံကြည်ရသူတစ်ဦးနှင့် သင့်အစီအစဉ်ကို ဆွေးနွေးပါ", "တခြားသူရဲ့ မြင်ကွင်းက သင်မမြင်ထားသော တံခါးကို ဖွင့်ပေးနိုင်ပါသည်။"))
        return [{"title": title, "detail": detail} for title, detail in items[:5]]

    items = [
        ("Re-read your three paths", "Notice which one still feels interesting. If your answers change, this roadmap changes with them."),
    ]
    if resource:
        items.append((f"Try one exercise from {resource}", "You do not have to finish it. Understanding one idea is enough for today."))
    if focus:
        items.append((f"Practise {focus} for 30 minutes", "It can be at home, in community work or in a paid role — all experience counts."))
    items.append(("Talk through your plan with someone you trust", "A different view can open a door you had not noticed yet."))
    return [{"title": title, "detail": detail} for title, detail in items[:5]]


def _career_suggestions(result: dict, profile: dict, lang: str, exclude: list[str] | None = None) -> list[dict]:
    """Use the chat's Groq model to add tailored next steps to the roadmap."""
    avoid = list(exclude or []) + [idea["title"] for idea in result.get("suggestions", [])]
    summary = {
        "interests": [career._label_interest(key, lang) for key in profile["career_interests"]],
        "strengths": [career._label_skill(key, lang) for key in profile["skills"]],
        "work_rhythm": (
            career._label_work_type(profile["preferred_work_type"], lang)
            if profile["preferred_work_type"]
            else ""
        ),
        "education": (profile["education"] or "")[:200],
        "experience": (profile["previous_experience"] or "")[:400],
        "career_break": bool(profile["career_break"]),
        "break_reason": (profile["break_reason"] or "")[:200],
        "best_fit": result["primary"]["title"],
        "other_paths": [match["title"] for match in result["matches"]],
        "roadmap_tasks": [task for phase in result["roadmap"] for task in phase["tasks"]],
        "already_suggested": avoid[:20],
    }
    instruction = (
        "Suggest 4 to 6 NEW concrete next steps that complement the roadmap. Do not repeat the "
        "roadmap tasks or anything in 'already_suggested'. Tailor them to this person's interests, "
        "strengths, work rhythm and experience. Keep each detail to at most two sentences."
        if lang == "en"
        else "လမ်းညွှန်ထဲမှာ ရှိပြီးသား အဆင့်များနှင့် 'already_suggested' စာရင်းထဲက အကြံပြုချက်များကို မထပ်ဘဲ နောက်ထပ် လက်တွေ့လုပ်နိုင်သော အကြံပြုချက် ၄ မှ ၆ ခု ပေးပါ။ သူမ၏ စိတ်ဝင်စားမှု၊ အားသာချက်၊ အလုပ်ပုံစံနှင့် အတွေ့အကြုံတို့နှင့် ကိုက်ညီအောင် ပြုလုပ်ပါ။ အကြောင်းအရာတစ်ခုလျှင် စာကြောင်း ၂ ကြောင်းထက် မပိုပါစေ။"
    )
    messages = [
        {
            "role": "system",
            "content": (
                CAREER_SUGGESTION_SYSTEM_PROMPT_MY if lang == "my" else CAREER_SUGGESTION_SYSTEM_PROMPT
            ),
        },
        {
            "role": "user",
            "content": f"{instruction}\n\nProfile and current roadmap:\n{json.dumps(summary, ensure_ascii=False)[:5000]}",
        },
    ]
    raw = _groq_request(messages, lang, max_tokens=900, temperature=0.5, strict=False)
    return _parse_suggestions(raw) if raw else []


def _career_suggestions_for(
    user_id: int, profile: dict, result: dict, lang: str, fresh: bool = False
) -> dict:
    """Cache ideas per assessment so a retake automatically starts a new set."""
    cache_key = (user_id, profile["updated_at"], lang)
    if len(_SUGGESTION_CACHE) > 100:
        _SUGGESTION_CACHE.clear()
    entry = _SUGGESTION_CACHE.setdefault(
        cache_key, {"items": [], "source": "local", "used_ai": False}
    )

    if fresh or not entry["items"]:
        known = {item["title"].casefold() for item in entry["items"]}
        batch = _career_suggestions(result, profile, lang, list(known))
        if batch:
            entry["used_ai"] = True
        else:
            batch = _local_career_suggestions(result, profile, lang)
        for item in batch:
            title_key = item["title"].casefold()
            if title_key not in known:
                entry["items"].append(item)
                known.add(title_key)
        entry["source"] = "ai" if entry["used_ai"] else "local"

    return {"suggestions": entry["items"][:12], "source": entry["source"]}


@app.get("/api/career/suggestions")
def career_suggestions(
    fresh: bool = False,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    row = conn.execute("SELECT * FROM career_profiles WHERE user_id = ?", (user["id"],)).fetchone()
    if not row:
        return {"suggestions": [], "source": "local"}
    profile = _profile_payload(row)
    result = career.evaluate(
        profile["career_interests"],
        profile["skills"],
        profile["preferred_work_type"],
        profile["career_break"],
        lang=lang,
    )
    return _career_suggestions_for(user["id"], profile, result, lang, fresh=fresh)


@app.get("/api/career/profile")
def get_career_profile(
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    row = conn.execute("SELECT * FROM career_profiles WHERE user_id = ?", (user["id"],)).fetchone()
    if not row:
        return {"profile": None, "result": None}
    profile = _profile_payload(row)
    result = career.evaluate(
        profile["career_interests"],
        profile["skills"],
        profile["preferred_work_type"],
        profile["career_break"],
        lang=lang,
    )
    return {"profile": profile, "result": result}


@app.post("/api/career/assessment")
def career_assessment(
    body: CareerBody,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    now = _now()
    conn.execute(
        """
        INSERT INTO career_profiles
            (user_id, education, previous_experience, skills, career_interests, preferred_work_type, career_break, break_reason, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            education = excluded.education,
            previous_experience = excluded.previous_experience,
            skills = excluded.skills,
            career_interests = excluded.career_interests,
            preferred_work_type = excluded.preferred_work_type,
            career_break = excluded.career_break,
            break_reason = excluded.break_reason,
            updated_at = excluded.updated_at
        """,
        (
            user["id"],
            body.education,
            body.previous_experience,
            json.dumps(body.skills),
            json.dumps(body.career_interests),
            body.preferred_work_type,
            1 if body.career_break else 0,
            body.break_reason,
            now,
            now,
        ),
    )
    result = career.evaluate(
        body.career_interests, body.skills, body.preferred_work_type, body.career_break, lang=lang
    )
    row = conn.execute("SELECT * FROM career_profiles WHERE user_id = ?", (user["id"],)).fetchone()
    return {"profile": _profile_payload(row), "result": result}


# --------------------------------------------------------------------------
# HER COMMUNITY — events and registration
# --------------------------------------------------------------------------
@app.get("/api/community/events")
def events(
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> list[dict]:
    rows = conn.execute("SELECT * FROM community_events ORDER BY event_date ASC").fetchall()
    registrations = {
        row["event_id"]
        for row in conn.execute(
            "SELECT event_id FROM event_registrations WHERE user_id = ? AND registration_status = 'registered'",
            (user["id"],),
        ).fetchall()
    }
    items = []
    for row in rows:
        item = {**dict(row), "registered": row["id"] in registrations}
        if lang == "my":
            translated = EVENTS_MY.get(item["title"])
            if translated:
                item["title"] = translated["title"]
                item["description"] = translated["description"]
                item["event_type"] = translated["event_type"]
                item["location_or_online_link"] = translated["location_or_online_link"]
        items.append(item)
    return items


@app.post("/api/community/events/{event_id}/register")
def register_event(
    event_id: int,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    event = conn.execute("SELECT * FROM community_events WHERE id = ?", (event_id,)).fetchone()
    if not event:
        raise HTTPException(status_code=404, detail=_err(lang, "Event not found."))
    if event["registration_status"] != "open":
        raise HTTPException(status_code=400, detail=_err(lang, "Registration is not open for this event."))
    conn.execute(
        "INSERT OR IGNORE INTO event_registrations (event_id, user_id, registration_status, created_at) "
        "VALUES (?, ?, 'registered', ?)",
        (event_id, user["id"], _now()),
    )
    return {"registered": True, "event_id": event_id}


@app.delete("/api/community/events/{event_id}/register")
def cancel_event(
    event_id: int,
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(db),
) -> dict:
    conn.execute(
        "DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?", (event_id, user["id"])
    )
    return {"registered": False, "event_id": event_id}


# --------------------------------------------------------------------------
# AI companion — supportive reflection only, with safety boundaries
# --------------------------------------------------------------------------
CRISIS_TERMS = [
    "suicide",
    "suicidal",
    "kill myself",
    "killing myself",
    "kill me",
    "end my life",
    "ending my life",
    "end it all",
    "take my life",
    "want to die",
    "wish i was dead",
    "wish i were dead",
    "better off dead",
    "better off without me",
    "no reason to live",
    "don't want to live",
    "dont want to live",
    "do not want to live",
    "not want to live",
    "don't want to be here",
    "do not want to be here",
    "self harm",
    "self-harm",
    "hurt myself",
    "cut myself",
    "harm myself",
]

ABUSE_TERMS = [
    "hits me",
    "hit me",
    "beats me",
    "beat me",
    "hurts me",
    "abuses me",
    "abusive",
    "rape",
    "raped",
    "threatens me",
    "harasses me",
    "blackmails me",
]

CRISIS_REPLY = (
    "I'm really glad you told me. I'm an AI companion, not a crisis service, and I can't keep you safe on my own. "
    "If you are in immediate danger, please contact your local emergency services or go to the nearest hospital. "
    "If you can, reach out to someone you trust and tell them what you are going through. "
    "Befrienders Worldwide lists local support centres: https://www.befrienders.org. "
    "You deserve support from a real person right now."
)

ABUSE_REPLY = (
    "What you are describing sounds serious, and it is not your fault. I'm an AI companion, so I can't assess your safety. "
    "If you are in immediate danger, contact local emergency services. Consider telling someone you trust and reaching out to a "
    "local women's support organisation. You deserve to be safe, and you do not have to face this alone."
)


def _normalise(text: str) -> str:
    """Lowercase, straighten curly quotes and collapse whitespace for safety matching."""
    cleaned = text.lower().replace("\u2019", "'").replace("\u2018", "'").replace("\u02bc", "'")
    return " ".join(cleaned.split())


def _fallback_reply(lower: str) -> str:
    if any(word in lower for word in ["tired", "exhausted", "no energy", "burnout", "drained"]):
        return (
            "It sounds like you have been carrying a lot, and tiredness can be its own kind of message. "
            "You do not have to earn rest. What is one small thing you could put down, even just for tonight?"
        )
    if any(word in lower for word in ["sad", "cry", "lonely", "alone", "empty", "low"]):
        return (
            "I hear you. Feeling low or lonely can make everything feel heavier, and it makes sense that you would want somewhere to put it. "
            "If you could say one sentence to someone who truly understood, what would you want them to know?"
        )
    if any(word in lower for word in ["anxious", "anxiety", "panic", "worried", "worry", "scared", "overwhelmed"]):
        return (
            "That sounds like a lot to hold at once. Let's slow this moment down: breathe out a little longer than you breathe in, and notice one thing you can see and one thing you can feel. "
            "What is the worry that feels loudest right now?"
        )
    if any(word in lower for word in ["angry", "frustrated", "unfair", "resent", "furious"]):
        return (
            "Your anger sounds like it is pointing at something that matters to you. You are allowed to feel it. "
            "If it could speak for a moment, what would it say needs to change?"
        )
    if any(word in lower for word in ["work", "job", "career", "interview", "cv", "resume"]):
        return (
            "Work pressure can take up a lot of room. It might help to separate what is urgent from what is simply loud. "
            "What would make the next seven days feel a little more manageable?"
        )
    if any(word in lower for word in ["thank", "better", "helped", "calm"]):
        return (
            "I'm glad there is a little more space for you. You did that — I'm just here to help you notice it. "
            "What would you like to carry with you from this moment?"
        )
    if any(word in lower for word in ["hi", "hello", "hey", "good morning", "good evening"]):
        return (
            "Hello. I'm HER, a supportive companion — not a therapist or a crisis service. "
            "There is no right way to use this space. How are you arriving today?"
        )
    return (
        "Thank you for trusting me with that. It sounds like something worth giving a little room to. "
        "What part of it feels most present for you right now — the feeling, the situation, or what you wish could happen next?"
    )


def _extract_groq_error(raw_body: str) -> str:
    try:
        parsed = json.loads(raw_body)
        message = parsed.get("error", {}).get("message")
        if isinstance(message, str) and message.strip():
            return message.strip()
    except (ValueError, AttributeError):
        pass
    return raw_body.strip()[:200] or "Unknown Groq API error"


def _groq_request(
    messages: list[dict[str, str]],
    lang: str = "en",
    max_tokens: int = 600,
    temperature: float = 0.7,
    strict: bool = True,
) -> Optional[str]:
    """Call the same Groq model/API used by the chat companion.

    `strict=False` lets non-chat callers fall back to local content when the
    model is unavailable instead of failing the request.
    """
    _load_env()
    api_key = os.environ.get("GROQ_API_KEY", "").strip()
    if not api_key or api_key == "gsk_your_key_here":
        return None

    model = os.environ.get("GROQ_MODEL", DEFAULT_GROQ_MODEL).strip() or DEFAULT_GROQ_MODEL
    payload = json.dumps(
        {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        GROQ_API_URL,
        data=payload,
        method="POST",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "HER-Companion/1.0",
        },
    )

    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            data = json.loads(res.read().decode("utf-8"))
        reply = data["choices"][0]["message"]["content"].strip()
        return reply or None
    except urllib.error.HTTPError as err:
        raw_body = err.read().decode("utf-8", errors="replace")
        detail = _extract_groq_error(raw_body)
        logger.error("Groq API returned HTTP %s: %s", err.code, detail)
        if strict:
            raise HTTPException(status_code=502, detail=f"Groq API error ({err.code}): {detail}") from err
        return None
    except (urllib.error.URLError, TimeoutError) as err:
        logger.error("Could not reach Groq API (%s)", type(err).__name__)
        if strict:
            raise HTTPException(
                status_code=502,
                detail=_err(lang, "Could not reach Groq API. Check your network connection and try again."),
            ) from err
        return None
    except (KeyError, IndexError, ValueError, TypeError) as err:
        logger.warning("Unexpected Groq response (%s); falling back to local content.", type(err).__name__)
        return None


def _groq_reply(message: str, history: list[dict], lang: str = "en") -> Optional[str]:
    system_prompt = COMPANION_SYSTEM_PROMPT_MY if lang == "my" else COMPANION_SYSTEM_PROMPT
    messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]

    for item in history[-8:]:
        role = item.get("role") if isinstance(item, dict) else None
        content = item.get("content") if isinstance(item, dict) else None
        if role in {"user", "assistant"} and isinstance(content, str) and content.strip():
            messages.append({"role": role, "content": content.strip()[:2000]})

    # Emotions.tsx appends the new user message to history; only append if missing.
    if not messages or messages[-1] != {"role": "user", "content": message}:
        messages.append({"role": "user", "content": message})

    return _groq_request(messages, lang)


def companion_reply(message: str, history: Optional[list[dict]] = None, lang: str = "en") -> dict:
    lower = _normalise(message)
    is_my = lang == "my"
    if any(term in lower for term in CRISIS_TERMS) or any(term in lower for term in CRISIS_TERMS_MY):
        return {"reply": CRISIS_REPLY_MY if is_my else CRISIS_REPLY, "crisis": True}
    if any(term in lower for term in ABUSE_TERMS) or any(term in lower for term in ABUSE_TERMS_MY):
        return {"reply": ABUSE_REPLY_MY if is_my else ABUSE_REPLY, "crisis": True}

    reply = _groq_reply(message, history or [], lang=lang) or (
        fallback_reply_my(lower) if is_my else _fallback_reply(lower)
    )
    return {"reply": reply, "crisis": False}


@app.post("/api/ai/chat")
def ai_chat(
    body: ChatBody,
    lang: str = Depends(req_lang),
    user: sqlite3.Row = Depends(current_user),
) -> dict:
    # The companion is stateless: nothing from this exchange is written to the database.
    effective_lang = "my" if (body.lang or lang) == "my" else "en"
    return companion_reply(body.message.strip(), body.history, lang=effective_lang)


# ---------------------------------------------------------------------------
# Serve the built React app so one Render service hosts both API and frontend.
# Registered last: FastAPI matches the specific routes above first, so this
# catch-all never shadows /api/*, /docs or /openapi.json.
# ---------------------------------------------------------------------------
_DIST = Path(__file__).resolve().parent.parent / "dist"


@app.get("/{full_path:path}")
def spa(full_path: str) -> FileResponse:
    """Serve built frontend files, falling back to index.html for SPA routes."""
    if full_path.split("/", 1)[0] in {"api", "docs", "openapi"}:
        raise HTTPException(status_code=404)
    if not _DIST.is_dir():
        # Frontend not built yet (local dev uses Vite on :5173 instead).
        raise HTTPException(status_code=404)
    candidate = _DIST / full_path
    if full_path and candidate.is_file():
        return FileResponse(candidate)
    return FileResponse(_DIST / "index.html")
