"""SQLite storage and seed content for the HER MVP."""
from __future__ import annotations

import json
import os
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .security import hash_password

# Vercel function filesystems are read-only outside /tmp, so on that platform
# (VERCEL=1) the database must live in /tmp — ephemeral and per instance.
# HER_DB_PATH overrides the location on any platform.
_DEFAULT_DB = (
    Path("/tmp/her.db")
    if os.environ.get("VERCEL")
    else Path(__file__).resolve().parent / "her.db"
)
DB_PATH = Path(os.environ["HER_DB_PATH"]) if os.environ.get("HER_DB_PATH") else _DEFAULT_DB

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    display_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    preferred_language TEXT NOT NULL DEFAULT 'en',
    plan TEXT NOT NULL DEFAULT 'free',
    plan_status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    mood TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mood_checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mood_value INTEGER NOT NULL,
    optional_note TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS career_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    education TEXT,
    previous_experience TEXT,
    skills TEXT NOT NULL DEFAULT '[]',
    career_interests TEXT NOT NULL DEFAULT '[]',
    preferred_work_type TEXT,
    career_break INTEGER NOT NULL DEFAULT 0,
    break_reason TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS health_checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sleep INTEGER NOT NULL,
    energy INTEGER NOT NULL,
    stress INTEGER NOT NULL,
    cycle INTEGER NOT NULL,
    support INTEGER NOT NULL,
    score INTEGER NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS news_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    publisher TEXT NOT NULL,
    source_url TEXT NOT NULL,
    published_at TEXT NOT NULL,
    category TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    image_url TEXT
);

CREATE TABLE IF NOT EXISTS health_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    source_url TEXT NOT NULL,
    reviewer TEXT NOT NULL,
    last_reviewed_at TEXT NOT NULL,
    read_minutes INTEGER NOT NULL DEFAULT 4
);

CREATE TABLE IF NOT EXISTS community_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_date TEXT NOT NULL,
    location_or_online_link TEXT NOT NULL,
    registration_status TEXT NOT NULL DEFAULT 'open'
);

CREATE TABLE IF NOT EXISTS event_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL REFERENCES community_events(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    registration_status TEXT NOT NULL DEFAULT 'registered',
    created_at TEXT NOT NULL,
    UNIQUE(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS memberships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan TEXT NOT NULL,
    status TEXT NOT NULL,
    started_at TEXT NOT NULL,
    expires_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_journal_user ON journal_entries(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_mood_user ON mood_checkins(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_health_user ON health_checkins(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_registration_user ON event_registrations(user_id);
"""

NEWS = [
    {
        "title": "Where progress for women stands: the 2024 Gender Snapshot",
        "summary": "The Gender Snapshot tracks how far the world has come on gender equality across poverty, education, health and work — and where progress has stalled.",
        "publisher": "UN Women",
        "source_url": "https://www.unwomen.org/en/digital-library/publications/2024/09/progress-on-the-sustainable-development-goals-the-gender-snapshot-2024",
        "published_at": "2024-09-16",
        "category": "Rights",
        "featured": 1,
        "image_url": "/news/gender-snapshot.jpg",
    },
    {
        "title": "Women, Business and the Law 2024: the legal gaps that still hold women back",
        "summary": "A global review of laws affecting women's economic participation — from workplace protections to parenthood and pay.",
        "publisher": "World Bank",
        "source_url": "https://wbl.worldbank.org/en/wbl",
        "published_at": "2024-03-04",
        "category": "Careers",
        "featured": 0,
        "image_url": "/news/women-business-law.jpg",
    },
    {
        "title": "What the 2025 employment outlook says about women's work",
        "summary": "The ILO's flagship report examines labour market trends, informal work and the gaps that remain in women's economic participation.",
        "publisher": "International Labour Organization",
        "source_url": "https://www.ilo.org/publications/flagship-reports/world-employment-and-social-outlook-trends-2025",
        "published_at": "2025-01-20",
        "category": "Careers",
        "featured": 0,
        "image_url": "/news/employment-outlook.jpg",
    },
    {
        "title": "Leadership in education: the 2024/5 Global Education Monitoring Report",
        "summary": "Why school leadership matters for girls' learning, and what it takes to build education systems that include everyone.",
        "publisher": "UNESCO",
        "source_url": "https://www.unesco.org/gem-report/en",
        "published_at": "2024-10-31",
        "category": "Education",
        "featured": 0,
        "image_url": "/news/education-leadership.jpg",
    },
    {
        "title": "State of World Population 2024: bodily autonomy and the power to choose",
        "summary": "UNFPA's annual report looks at reproductive rights, health and the barriers that still limit women's choices.",
        "publisher": "UNFPA",
        "source_url": "https://www.unfpa.org/swp2024",
        "published_at": "2024-04-17",
        "category": "Health",
        "featured": 0,
        "image_url": "/news/bodily-autonomy.jpg",
    },
    {
        "title": "16 Days of Activism: how communities can help end gender-based violence",
        "summary": "An annual global campaign that connects local action, survivor support and prevention work across communities.",
        "publisher": "UN Women",
        "source_url": "https://www.unwomen.org/en/what-we-do/ending-violence-against-women/16-days-of-activism",
        "published_at": "2024-11-25",
        "category": "Community",
        "featured": 0,
        "image_url": "/news/activism-community.jpg",
    },
    {
        "title": "UN Women Asia-Pacific: regional news and programmes",
        "summary": "A regional hub for updates on women's rights, economic empowerment and community programmes across Asia and the Pacific.",
        "publisher": "UN Women Asia-Pacific",
        "source_url": "https://asiapacific.unwomen.org/en/news-and-events",
        "published_at": "2025-06-01",
        "category": "Global",
        "featured": 0,
        "image_url": "/news/asia-pacific.jpg",
    },
]

HEALTH_ARTICLES = [
    {
        "title": "Your menstrual cycle, explained",
        "summary": "What a typical cycle looks like, what can change, and when it is worth talking to a health professional.",
        "category": "Menstrual health",
        "source_url": "https://www.who.int/news-room/fact-sheets/detail/women-s-health",
        "reviewer": "HER Health editorial team · clinical review pending",
        "last_reviewed_at": "2026-11-18",
        "read_minutes": 5,
        "content": [
            "A menstrual cycle is counted from the first day of one period to the first day of the next. Many cycles last between 21 and 35 days, and bleeding usually lasts around 2 to 7 days. Cycles can vary from person to person — and from month to month.",
            "Hormone levels rise and fall across the cycle. Around the middle of the cycle, an ovary usually releases an egg (ovulation). If pregnancy does not occur, the lining of the uterus is shed as a period. Symptoms such as tender breasts, bloating, cramps, headaches or changes in mood can be part of a normal cycle for many people.",
            "Tracking your cycle can help you notice patterns. A simple note of the first day of bleeding, how heavy it is, and any symptoms is enough. There is no single 'normal' cycle, and cycles can change after illness, travel, stress, significant weight change or changes in contraception.",
            "Some signs are worth discussing with a qualified health professional: soaking through a pad or tampon every hour for several hours, pain that is severe or does not settle with usual pain relief, bleeding between periods or after sex, periods that stop unexpectedly, or a sudden fever with a tampon in place (which needs urgent care).",
            "This article is general education, not a diagnosis. If something feels wrong for your body, you deserve to be taken seriously. A doctor, midwife or trusted health worker can help you decide what to do next.",
        ],
    },
    {
        "title": "Sleep and your emotional wellbeing",
        "summary": "Why rest matters for mood, and small changes that can make sleep more likely.",
        "category": "Mental wellbeing",
        "source_url": "https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
        "reviewer": "HER Health editorial team · clinical review pending",
        "last_reviewed_at": "2026-11-10",
        "read_minutes": 4,
        "content": [
            "Sleep and mood affect each other. A short night can make everyday worries feel heavier, and a difficult day can make it harder to fall asleep. Most adults need roughly 7 to 9 hours, but the right amount varies.",
            "Small, repeatable habits often help more than one big change. Try keeping wake-up times fairly steady, dimming screens in the last hour before bed, and writing down tomorrow's tasks so your mind has somewhere to put them.",
            "Caffeine and alcohol can both interfere with sleep quality. If you use them, notice how they affect you and experiment gently — for example, moving the last coffee earlier in the day.",
            "If sleep problems last for weeks, come with low mood, worry that will not settle, or affect your daily life, it is worth speaking to a health professional. Sleep difficulties can have many causes, and you do not have to work it out alone.",
            "This is general information, not medical advice. HER does not diagnose or treat sleep or mental health conditions.",
        ],
    },
    {
        "title": "Iron, energy and food: a gentle guide",
        "summary": "What iron does, where it comes from, and why persistent tiredness deserves a conversation.",
        "category": "Nutrition",
        "source_url": "https://www.who.int/news-room/fact-sheets/detail/anaemia",
        "reviewer": "HER Health editorial team · clinical review pending",
        "last_reviewed_at": "2026-11-02",
        "read_minutes": 4,
        "content": [
            "Iron helps carry oxygen around the body. Women and girls can have higher iron needs because of menstrual blood loss, pregnancy and breastfeeding. Low iron can contribute to tiredness, breathlessness, headaches or difficulty concentrating — but these symptoms have many possible causes.",
            "Iron-rich foods include lean meat, fish, eggs, beans, lentils, dark leafy greens and fortified cereals. Vitamin C — found in fruit and vegetables — can help the body absorb iron from plant foods. Tea and coffee can reduce absorption when taken with a meal, so leaving a gap can help.",
            "If you feel persistently exhausted, do not assume it is simply low iron. Ask a qualified health professional about testing before taking high-dose supplements, because too much iron can also be harmful.",
            "Food is one part of energy. Sleep, stress, activity, medication and health conditions all play a role. A balanced, varied diet is a supportive foundation, not a treatment.",
            "This article is educational and does not replace personalised advice from a qualified professional.",
        ],
    },
    {
        "title": "The fourth trimester: postpartum wellbeing",
        "summary": "The weeks after birth are a time of change. Here is what support can look like.",
        "category": "Pregnancy & postpartum",
        "source_url": "https://www.who.int/health-topics/maternal-health",
        "reviewer": "HER Health editorial team · clinical review pending",
        "last_reviewed_at": "2026-10-28",
        "read_minutes": 6,
        "content": [
            "The first weeks and months after birth are sometimes called the fourth trimester. Recovery, feeding, sleep and identity can all be shifting at once. It is normal to feel a wide range of emotions — and it is also important to know when to ask for more support.",
            "Many new mothers experience tearfulness or mood dips in the first days after birth. If low mood, anxiety or hopelessness lasts longer than about two weeks, or interferes with daily life, it is worth speaking to a health professional. Postpartum depression and anxiety are common and treatable, and seeking help is not a failure.",
            "Seek urgent support if you have thoughts of harming yourself or your baby, feel unable to keep yourself or your baby safe, or notice signs of severe infection or heavy bleeding. In an emergency, contact local emergency services or go to the nearest hospital.",
            "Practical support matters too: rest when you can, accept help with meals or household tasks, and keep in touch with people who make you feel safe. You do not have to do this alone.",
            "This is general education, not a diagnosis or treatment plan. Your maternity team, doctor or a trusted health worker can support you with your own situation.",
        ],
    },
    {
        "title": "Cervical screening: what it is and why it matters",
        "summary": "A plain-language look at screening, HPV and what happens next.",
        "category": "Preventive care",
        "source_url": "https://www.who.int/health-topics/cervical-cancer",
        "reviewer": "HER Health editorial team · clinical review pending",
        "last_reviewed_at": "2026-10-20",
        "read_minutes": 5,
        "content": [
            "Cervical screening looks for early changes in the cells of the cervix, or for the virus most commonly linked to cervical cancer (HPV). Screening can find changes before they become cancer, which is why regular checks matter.",
            "Screening recommendations differ by country and age. Some programmes use an HPV test, some use a Pap smear, and some use both. Ask your local health service what is recommended for you and how often.",
            "The test is usually quick. Some people find it uncomfortable or embarrassing; you can ask questions, request a female clinician where possible, and take things at your own pace. HPV vaccination is also an important part of prevention and is offered in many national programmes.",
            "Contact a health professional if you notice bleeding between periods or after sex, unusual discharge, pain during sex, or bleeding after menopause. These symptoms are not automatically a sign of cancer, but they should be checked.",
            "This article is general education. It does not replace a screening invitation, a clinical examination or personalised advice.",
        ],
    },
    {
        "title": "Stress and the body: noticing before burnout",
        "summary": "How stress shows up, and small ways to create space before you are running on empty.",
        "category": "Mental wellbeing",
        "source_url": "https://www.who.int/news-room/fact-sheets/detail/mental-health-at-work",
        "reviewer": "HER Health editorial team · clinical review pending",
        "last_reviewed_at": "2026-11-06",
        "read_minutes": 4,
        "content": [
            "Stress is a normal response to pressure. In short bursts it can help you focus. When pressure stays high for a long time, it can affect sleep, digestion, concentration, mood and relationships.",
            "Common signs include tense shoulders, headaches, a racing mind, irritability, changes in appetite and feeling unable to switch off. Everyone is different, and noticing your own early signs is useful.",
            "Small actions can help: a few slow breaths, a short walk, naming what is within your control, and protecting one boundary this week. Connection matters too — talking to someone you trust can reduce the sense of carrying everything alone.",
            "If stress is affecting your daily life for more than a couple of weeks, or you feel hopeless or unable to cope, please reach out to a qualified mental health professional or a trusted support service. You deserve support before things reach breaking point.",
            "This is general information, not a diagnosis. HER is not a crisis service.",
        ],
    },
]

EVENTS = [
    {
        "title": "Your Voices: a storytelling circle",
        "description": "A gentle, facilitated online circle for sharing everyday stories — or simply listening. Cameras optional, participation always voluntary.",
        "event_type": "Storytelling",
        "event_date": "2026-12-20T18:00:00+06:30",
        "location_or_online_link": "Online · Zoom (link shared after registration)",
        "registration_status": "open",
    },
    {
        "title": "Money confidence: budgeting for your next chapter",
        "description": "A practical, beginner-friendly workshop on budgeting, saving and talking about money without shame. Workbook included.",
        "event_type": "Workshop",
        "event_date": "2027-01-09T10:00:00+06:30",
        "location_or_online_link": "Online · Zoom",
        "registration_status": "open",
    },
    {
        "title": "Return-to-work CV clinic",
        "description": "Bring your experience — including caregiving and community work — and leave with a clearer CV and a next step. Small group, 90 minutes.",
        "event_type": "Career clinic",
        "event_date": "2027-01-17T14:00:00+06:30",
        "location_or_online_link": "Yangon · venue confirmed by email",
        "registration_status": "open",
    },
    {
        "title": "Health talk: understanding your cycle",
        "description": "A qualified health educator answers common questions about menstrual health in plain language. Anonymous questions welcome.",
        "event_type": "Health talk",
        "event_date": "2027-01-31T19:00:00+06:30",
        "location_or_online_link": "Online · livestream",
        "registration_status": "open",
    },
    {
        "title": "Your Together: community meet-up",
        "description": "An informal afternoon to meet other HER members, share what you are working on, and find people to learn with.",
        "event_type": "Meet-up",
        "event_date": "2027-02-14T15:00:00+06:30",
        "location_or_online_link": "Yangon · venue confirmed by email",
        "registration_status": "open",
    },
]

DEMO_JOURNAL = [
    {
        "title": "A quieter morning",
        "content": "I woke up before everyone else today. The house was still, and I made tea without rushing. I want to remember that small feeling of having space to myself.",
        "mood": "calm",
        "days_ago": 2,
    },
    {
        "title": "What I'm carrying",
        "content": "Work has been a lot this week. I keep telling myself I should be able to handle it, but maybe I just need to say it out loud: I'm tired. Tomorrow I will ask for help with one thing.",
        "mood": "tender",
        "days_ago": 5,
    },
    {
        "title": "Small win",
        "content": "I spoke up in the meeting. My voice shook a little, but I said the thing I had been thinking about for days. Nobody dismissed it. I want to do that again.",
        "mood": "proud",
        "days_ago": 9,
    },
]


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(SCHEMA)
        # Migration: add image_url to databases created before the column existed.
        columns = {row[1] for row in conn.execute("PRAGMA table_info(news_articles)")}
        if "image_url" not in columns:
            conn.execute("ALTER TABLE news_articles ADD COLUMN image_url TEXT")
    seed()


def seed() -> None:
    now = datetime.now(timezone.utc)
    with get_conn() as conn:
        user = conn.execute("SELECT * FROM users WHERE email = ?", ("demo@her.app",)).fetchone()
        if not user:
            cursor = conn.execute(
                "INSERT INTO users (display_name, email, password_hash, preferred_language, plan, plan_status, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    "Thiri Aung",
                    "demo@her.app",
                    hash_password("herdemo"),
                    "en",
                    "plus",
                    "trial",
                    (now - timedelta(days=24)).isoformat(),
                ),
            )
            user_id = cursor.lastrowid
            conn.execute(
                "INSERT INTO memberships (user_id, plan, status, started_at, expires_at) VALUES (?, ?, ?, ?, ?)",
                (
                    user_id,
                    "plus",
                    "trial",
                    (now - timedelta(days=7)).isoformat(),
                    (now + timedelta(days=7)).isoformat(),
                ),
            )
            for entry in DEMO_JOURNAL:
                created = (now - timedelta(days=entry["days_ago"])).isoformat()
                conn.execute(
                    "INSERT INTO journal_entries (user_id, title, content, mood, created_at, updated_at) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (user_id, entry["title"], entry["content"], entry["mood"], created, created),
                )
            demo_moods = [
                (4, "Steady, with a little hope", 1),
                (5, "A good day", 2),
                (3, "Busy", 3),
                (4, None, 4),
                (2, "Tender. Needed a slower day.", 5),
                (3, None, 6),
                (4, "Better after a walk", 7),
                (4, None, 8),
                (3, "Long week", 9),
                (5, "Proud of myself", 10),
                (4, None, 11),
                (4, "Calm morning", 12),
            ]
            for value, note, days in demo_moods:
                created = (now - timedelta(days=days)).isoformat()
                conn.execute(
                    "INSERT INTO mood_checkins (user_id, mood_value, optional_note, created_at) VALUES (?, ?, ?, ?)",
                    (user_id, value, note, created),
                )
            conn.execute(
                "INSERT INTO health_checkins (user_id, sleep, energy, stress, cycle, support, score, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (user_id, 3, 3, 3, 4, 4, 60, (now - timedelta(days=8)).isoformat()),
            )

        if conn.execute("SELECT COUNT(*) FROM news_articles").fetchone()[0] == 0:
            for item in NEWS:
                conn.execute(
                    "INSERT INTO news_articles (title, summary, publisher, source_url, published_at, category, featured, image_url) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (
                        item["title"],
                        item["summary"],
                        item["publisher"],
                        item["source_url"],
                        item["published_at"],
                        item["category"],
                        item["featured"],
                        item["image_url"],
                    ),
                )

        # Backfill/refresh cover images on existing rows (idempotent).
        for item in NEWS:
            conn.execute(
                "UPDATE news_articles SET image_url = ? "
                "WHERE title = ? AND (image_url IS NULL OR image_url <> ?)",
                (item["image_url"], item["title"], item["image_url"]),
            )

        if conn.execute("SELECT COUNT(*) FROM health_articles").fetchone()[0] == 0:
            for item in HEALTH_ARTICLES:
                conn.execute(
                    "INSERT INTO health_articles (title, summary, content, category, source_url, reviewer, last_reviewed_at, read_minutes) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (
                        item["title"],
                        item["summary"],
                        json.dumps(item["content"]),
                        item["category"],
                        item["source_url"],
                        item["reviewer"],
                        item["last_reviewed_at"],
                        item["read_minutes"],
                    ),
                )

        if conn.execute("SELECT COUNT(*) FROM community_events").fetchone()[0] == 0:
            for item in EVENTS:
                conn.execute(
                    "INSERT INTO community_events (title, description, event_type, event_date, location_or_online_link, registration_status) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (
                        item["title"],
                        item["description"],
                        item["event_type"],
                        item["event_date"],
                        item["location_or_online_link"],
                        item["registration_status"],
                    ),
                )


def reset_db() -> None:
    if DB_PATH.exists():
        DB_PATH.unlink()
    init_db()
