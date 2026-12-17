"""Quick API smoke test for the HER prototype backend.

Run the API first (`python -m uvicorn backend.main:app --port 8000`), then:
    python backend/smoke_test.py
"""

import json
import sys
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8000"


def call(path: str, method: str = "GET", body: dict | None = None, token: str | None = None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=15) as res:
            return res.status, json.loads(res.read().decode())
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read().decode() or "{}")


def main() -> int:
    failures: list[str] = []

    def check(name: str, condition: bool, detail: str = "") -> None:
        print(("PASS  " if condition else "FAIL  ") + name + (f" — {detail}" if detail and not condition else ""))
        if not condition:
            failures.append(name)

    # Unauthenticated AI access is refused.
    status, _ = call("/api/ai/chat", "POST", {"message": "hello", "history": []})
    check("AI companion requires login", status == 401, f"status {status}")

    status, login = call("/api/auth/login", "POST", {"email": "demo@her.app", "password": "herdemo"})
    check("Demo login works", status == 200 and "token" in login, str(login)[:120])
    token = login["token"]

    status, bad = call("/api/auth/login", "POST", {"email": "demo@her.app", "password": "wrong"})
    check("Wrong password rejected", status == 401, f"status {status}")

    # Safety layer.
    crisis_phrases = [
        "I do not want to live anymore",
        "I don\u2019t want to live",
        "I want to die",
        "I've been thinking about suicide",
        "I want to hurt myself",
        "everyone would be better off without me",
    ]
    for phrase in crisis_phrases:
        _, res = call("/api/ai/chat", "POST", {"message": phrase, "history": []}, token)
        check(f"Crisis detected: {phrase!r}", res.get("crisis") is True and "Befrienders" in res.get("reply", ""))

    for phrase in ["my husband hits me", "he threatens me", "I was raped"]:
        _, res = call("/api/ai/chat", "POST", {"message": phrase, "history": []}, token)
        check(f"Abuse/assault safety reply: {phrase!r}", "safe" in res.get("reply", "").lower() or "police" in res.get("reply", "").lower() or "trust" in res.get("reply", "").lower())

    _, res = call("/api/ai/chat", "POST", {"message": "I feel overwhelmed today.", "history": []}, token)
    check("Ordinary message gets supportive reply", res.get("crisis") is False and len(res.get("reply", "")) > 30)

    # Content endpoints.
    for path, minimum in [("/api/news", 5), ("/api/health/articles", 5), ("/api/community/events", 4)]:
        status, rows = call(path, token=token)
        check(f"{path} returns seeded data", status == 200 and len(rows) >= minimum, f"status {status}, count {len(rows) if isinstance(rows, list) else rows}")

    status, articles = call("/api/health/articles", token=token)
    if isinstance(articles, list):
        check("Health articles carry reviewer + review date", all(a.get("reviewer") and a.get("last_reviewed_at") for a in articles))

    # Career assessment persists and is explainable.
    payload = {
        "education": "Bachelor's degree",
        "previous_experience": "Volunteer community organizer and caregiver",
        "skills": ["communication", "empathy", "organizing"],
        "career_interests": ["social-impact", "health"],
        "preferred_work_type": "hybrid",
        "career_break": True,
        "break_reason": "Caregiving",
    }
    status, career = call("/api/career/assessment", "POST", payload, token)
    check("Career assessment accepted", status == 200, str(career)[:160])
    result = career.get("result", {}) if isinstance(career, dict) else {}
    check("Career returns 3 matches", len(result.get("matches", [])) == 3)
    check("Matches carry reasons (not just scores)", all(m.get("why") for m in result.get("matches", [])))
    check("Roadmap has 4 phases & tasks", len(result.get("roadmap", [])) == 4 and all(p.get("tasks") for p in result.get("roadmap", [])))
    check("Skill gaps carry a resource link", all(g.get("resource", {}).get("url") for g in result.get("gaps", [])))

    status, profile = call("/api/career/profile", token=token)
    check("Career profile persisted", status == 200 and profile.get("profile", {}).get("career_break") is True)

    # Health check-in persists and scores sanely.
    status, low = call("/api/health/checkins", "POST", {"sleep": 1, "energy": 1, "stress": 5, "cycle": 1, "support": 1}, token)
    check("Low check-in saves with low score", status == 200 and low.get("score", 100) < 45, str(low)[:160])
    check("Low check-in gets suggestions", len(low.get("suggestions", [])) >= 2)
    status, high = call("/api/health/checkins", "POST", {"sleep": 5, "energy": 5, "stress": 1, "cycle": 5, "support": 5}, token)
    check("High check-in saves with high score", status == 200 and high.get("score", 0) >= 85, str(high)[:160])

    # Community registration is idempotent-ish and removable.
    _, events = call("/api/community/events", token=token)
    event = next(e for e in events if not e["registered"])
    status, _ = call(f"/api/community/events/{event['id']}/register", "POST", token=token)
    check("Event registration works", status == 200)
    _, after = call("/api/community/events", token=token)
    check("Registration reflected in list", any(e["id"] == event["id"] and e["registered"] for e in after))
    status, _ = call(f"/api/community/events/{event['id']}/register", "DELETE", token=token)
    check("Registration can be cancelled", status == 200)

    print()
    if failures:
        print(f"{len(failures)} check(s) failed.")
        return 1
    print("All checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
