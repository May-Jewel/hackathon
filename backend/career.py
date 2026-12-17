"""Deterministic, explainable career matching for the HER CAREER MVP."""
from __future__ import annotations

INTEREST_LABELS = {
    "technology": "Technology",
    "health": "Health & care",
    "education": "Education",
    "creative": "Creative & media",
    "business": "Business & finance",
    "social-impact": "Social impact",
    "engineering": "Engineering & trades",
    "hospitality": "Hospitality & service",
}

SKILL_LABELS = {
    "communication": "Communication",
    "problem-solving": "Problem solving",
    "organisation": "Organising",
    "leadership": "Leadership",
    "caregiving": "Caregiving",
    "design": "Design",
    "data": "Working with data",
    "teaching": "Teaching",
    "sales": "Persuading & selling",
    "languages": "Languages",
}

WORK_TYPE_LABELS = {
    "onsite": "On-site",
    "hybrid": "Hybrid",
    "remote": "Remote",
    "flexible": "Flexible hours",
}

CAREERS = [
    {
        "key": "frontend-developer",
        "title": "Front-end Developer",
        "tagline": "Build the interfaces people use every day.",
        "interests": ["technology", "creative"],
        "skills": ["problem-solving", "design", "data", "communication"],
        "work_types": ["hybrid", "remote", "onsite"],
        "core_skills": [
            {"name": "HTML & CSS", "skill": "design"},
            {"name": "JavaScript", "skill": "problem-solving"},
            {"name": "React basics", "skill": "problem-solving"},
            {"name": "Git & GitHub", "skill": "organisation"},
            {"name": "Accessible design", "skill": "design"},
        ],
        "growth": "Junior developer → Front-end engineer → Product engineer",
        "resources": [
            {"title": "freeCodeCamp — Responsive Web Design", "url": "https://www.freecodecamp.org/learn/2022/responsive-web-design/"},
            {"title": "MDN — Learn web development", "url": "https://developer.mozilla.org/en-US/docs/Learn"},
            {"title": "Frontend Mentor — practice projects", "url": "https://www.frontendmentor.io/"},
        ],
        "focus": "finish two small, real portfolio projects",
    },
    {
        "key": "data-analyst",
        "title": "Data Analyst",
        "tagline": "Turn numbers into decisions people can act on.",
        "interests": ["technology", "business"],
        "skills": ["data", "problem-solving", "organisation", "communication"],
        "work_types": ["hybrid", "remote", "onsite"],
        "core_skills": [
            {"name": "Spreadsheets", "skill": "data"},
            {"name": "SQL", "skill": "data"},
            {"name": "Data visualisation", "skill": "design"},
            {"name": "Statistics basics", "skill": "data"},
            {"name": "Storytelling with data", "skill": "communication"},
        ],
        "growth": "Junior analyst → Analyst → Analytics lead",
        "resources": [
            {"title": "Khan Academy — Statistics & probability", "url": "https://www.khanacademy.org/math/statistics-probability"},
            {"title": "Mode — SQL tutorial", "url": "https://mode.com/sql-tutorial/"},
            {"title": "Google Data Analytics (audit free)", "url": "https://www.coursera.org/professional-certificates/google-data-analytics"},
        ],
        "focus": "analyse one public dataset and publish a short write-up",
    },
    {
        "key": "ux-designer",
        "title": "UX / Product Designer",
        "tagline": "Make products feel clear, human and worth using.",
        "interests": ["creative", "technology"],
        "skills": ["design", "communication", "problem-solving"],
        "work_types": ["hybrid", "remote", "flexible"],
        "core_skills": [
            {"name": "User research", "skill": "communication"},
            {"name": "Wireframing", "skill": "design"},
            {"name": "Figma", "skill": "design"},
            {"name": "Usability testing", "skill": "problem-solving"},
            {"name": "Portfolio storytelling", "skill": "communication"},
        ],
        "growth": "Junior designer → Product designer → Design lead",
        "resources": [
            {"title": "Figma — Learn design", "url": "https://www.figma.com/resource-library/"},
            {"title": "Nielsen Norman Group — UX articles", "url": "https://www.nngroup.com/articles/"},
            {"title": "Google UX Design (audit free)", "url": "https://www.coursera.org/professional-certificates/google-ux-design"},
        ],
        "focus": "redesign one everyday app and document your thinking",
    },
    {
        "key": "digital-marketing",
        "title": "Digital Marketing Specialist",
        "tagline": "Help good work reach the people who need it.",
        "interests": ["business", "creative", "technology"],
        "skills": ["communication", "sales", "design", "data"],
        "work_types": ["hybrid", "remote", "flexible"],
        "core_skills": [
            {"name": "Content writing", "skill": "communication"},
            {"name": "Social analytics", "skill": "data"},
            {"name": "SEO basics", "skill": "data"},
            {"name": "Campaign planning", "skill": "organisation"},
            {"name": "Canva & visual content", "skill": "design"},
        ],
        "growth": "Marketing assistant → Specialist → Marketing lead",
        "resources": [
            {"title": "Google Digital Garage", "url": "https://learndigital.withgoogle.com/digitalgarage"},
            {"title": "HubSpot Academy", "url": "https://academy.hubspot.com/"},
            {"title": "Meta Blueprint", "url": "https://www.facebook.com/business/learn"},
        ],
        "focus": "run one small campaign for a cause you care about",
    },
    {
        "key": "community-health-worker",
        "title": "Community Health Worker",
        "tagline": "Bring clear, caring health information closer to home.",
        "interests": ["health", "social-impact"],
        "skills": ["caregiving", "communication", "teaching", "languages"],
        "work_types": ["onsite", "flexible"],
        "core_skills": [
            {"name": "Health communication", "skill": "communication"},
            {"name": "Active listening", "skill": "caregiving"},
            {"name": "Community outreach", "skill": "organisation"},
            {"name": "Record keeping", "skill": "organisation"},
            {"name": "Referral pathways", "skill": "caregiving"},
        ],
        "growth": "Community volunteer → Health worker → Programme coordinator",
        "resources": [
            {"title": "OpenWHO — free public health courses", "url": "https://openwho.org/"},
            {"title": "WHO — Health topics", "url": "https://www.who.int/health-topics"},
            {"title": "UNICEF — Community health resources", "url": "https://www.unicef.org/health"},
        ],
        "focus": "volunteer with one local health or community organisation",
        "note": "Roles and certification requirements vary by location — check local requirements.",
    },
    {
        "key": "teacher-educator",
        "title": "Teacher / Learning Facilitator",
        "tagline": "Turn what you know into someone else's breakthrough.",
        "interests": ["education", "social-impact"],
        "skills": ["teaching", "communication", "organisation", "leadership"],
        "work_types": ["onsite", "hybrid", "flexible"],
        "core_skills": [
            {"name": "Lesson planning", "skill": "teaching"},
            {"name": "Classroom facilitation", "skill": "teaching"},
            {"name": "Assessment basics", "skill": "teaching"},
            {"name": "Parent communication", "skill": "communication"},
            {"name": "Digital learning tools", "skill": "design"},
        ],
        "growth": "Teaching assistant → Facilitator → Programme lead",
        "resources": [
            {"title": "Khan Academy — teacher resources", "url": "https://www.khanacademy.org/teachers"},
            {"title": "UNESCO — Education resources", "url": "https://www.unesco.org/en/education"},
            {"title": "Coursera — Foundations of Teaching", "url": "https://www.coursera.org/learn/teaching"},
        ],
        "focus": "facilitate one short workshop for a group you already know",
        "note": "Formal teaching roles may require local certification — check requirements.",
    },
    {
        "key": "ngo-project-coordinator",
        "title": "NGO Project Coordinator",
        "tagline": "Keep meaningful projects moving and people supported.",
        "interests": ["social-impact", "business"],
        "skills": ["organisation", "leadership", "communication", "languages"],
        "work_types": ["hybrid", "onsite", "flexible"],
        "core_skills": [
            {"name": "Project planning", "skill": "organisation"},
            {"name": "Budget tracking", "skill": "data"},
            {"name": "Stakeholder communication", "skill": "communication"},
            {"name": "Monitoring & evaluation", "skill": "data"},
            {"name": "Report writing", "skill": "communication"},
        ],
        "growth": "Project assistant → Coordinator → Programme manager",
        "resources": [
            {"title": "Coursera — Project Management Basics", "url": "https://www.coursera.org/learn/project-management-foundations"},
            {"title": "UN SDG — Learn about the Goals", "url": "https://www.un.org/sustainabledevelopment/sustainable-development-goals/"},
            {"title": "PM4NGOs — project management guides", "url": "https://pm4ngos.org/"},
        ],
        "focus": "map one community project from idea to simple budget",
    },
    {
        "key": "small-business-owner",
        "title": "Small Business Owner",
        "tagline": "Grow something of your own, at your own pace.",
        "interests": ["business", "creative", "hospitality"],
        "skills": ["sales", "organisation", "leadership", "communication", "data"],
        "work_types": ["flexible", "onsite", "remote"],
        "core_skills": [
            {"name": "Business planning", "skill": "organisation"},
            {"name": "Bookkeeping", "skill": "data"},
            {"name": "Marketing", "skill": "sales"},
            {"name": "Customer care", "skill": "communication"},
            {"name": "Pricing", "skill": "data"},
        ],
        "growth": "Side project → Registered business → Growing team",
        "resources": [
            {"title": "ILO — Start and Improve Your Business", "url": "https://www.ilo.org/topics/enterprise-development"},
            {"title": "Coursera — Business Foundations", "url": "https://www.coursera.org/learn/business-foundations"},
            {"title": "Canva — small business toolkit", "url": "https://www.canva.com/small-business/"},
        ],
        "focus": "test your offer with five real customers before scaling",
    },
]


def _label_interest(key: str) -> str:
    return INTEREST_LABELS.get(key, key)


def _label_skill(key: str) -> str:
    return SKILL_LABELS.get(key, key)


def evaluate(
    interests: list[str],
    skills: list[str],
    work_type: str,
    career_break: bool = False,
) -> dict:
    scored = []
    for career in CAREERS:
        matched_interests = [i for i in interests if i in career["interests"]]
        matched_skills = [s for s in skills if s in career["skills"]]
        score = 42
        score += min(len(matched_interests), 2) * 14
        score += min(len(matched_skills), 4) * 7
        if work_type in career["work_types"]:
            score += 5
        score = min(score, 96)

        why_parts = []
        if matched_interests:
            why_parts.append(
                "your interest in " + ", ".join(_label_interest(i).lower() for i in matched_interests)
            )
        if matched_skills:
            why_parts.append(
                "your " + ", ".join(_label_skill(s).lower() for s in matched_skills[:2]) + " strengths"
            )
        why = (
            "This path connects with " + " and ".join(why_parts) + "."
            if why_parts
            else "A broad path worth exploring while you narrow down what fits."
        )

        scored.append(
            {
                "key": career["key"],
                "title": career["title"],
                "tagline": career["tagline"],
                "fit": score,
                "why": why,
                "skills": [c["name"] for c in career["core_skills"]],
                "growth": career["growth"],
                "resources": career["resources"],
                "note": career.get("note"),
                "work_types": [WORK_TYPE_LABELS[w] for w in career["work_types"]],
            }
        )

    scored.sort(key=lambda item: item["fit"], reverse=True)
    top = scored[:3]
    primary = next(c for c in CAREERS if c["key"] == top[0]["key"])

    roadmap = [
        {
            "phase": "01",
            "title": "Take stock",
            "timeframe": "Weeks 1–2",
            "description": "Name what you already carry. Experience from paid work, caregiving and community life all counts.",
            "tasks": [
                "List five things you have done that you are proud of — at work, at home or in your community.",
                "Write down the skills each one required, in plain language.",
                f"Choose one direction to explore first: {primary['title'].lower()}.",
            ],
        },
        {
            "phase": "02",
            "title": "Close one gap",
            "timeframe": "Weeks 3–4",
            "description": "You do not need to learn everything. Pick the smallest skill that unlocks the next step.",
            "tasks": [
                f"Complete the first module of: {primary['resources'][0]['title']}.",
                f"Practise by {primary['focus']}.",
                "Note one thing you found hard — that is your next lesson, not a failure.",
            ],
        },
        {
            "phase": "03",
            "title": "Make it visible",
            "timeframe": "Weeks 5–8",
            "description": "Translate your experience into a CV, a portfolio and a story you can say out loud.",
            "tasks": [
                "Refresh your CV around outcomes, not job titles.",
                "Create one portfolio piece or work sample you can share.",
                "Ask two people you trust for honest feedback.",
            ],
        },
        {
            "phase": "04",
            "title": "Step out",
            "timeframe": "Weeks 9–12",
            "description": "Small, consistent outreach beats one perfect application.",
            "tasks": [
                "Apply to five roles or opportunities — quality over quantity.",
                "Have one conversation with someone already doing the work.",
                "Review what you learned and adjust your plan for the next 90 days.",
            ],
        },
    ]

    gaps = []
    user_skills = set(skills)
    for core in primary["core_skills"]:
        if core["skill"] not in user_skills:
            gaps.append(
                {
                    "skill": core["name"],
                    "why": f"Listed as a core skill for {primary['title'].lower()}.",
                    "resource": primary["resources"][len(gaps) % len(primary["resources"])],
                }
            )
        if len(gaps) == 3:
            break
    if not gaps:
        for core in primary["core_skills"][:2]:
            gaps.append(
                {
                    "skill": core["name"],
                    "why": "Keep sharpening this strength — it will set you apart.",
                    "resource": primary["resources"][0],
                }
            )

    note = (
        "A career break does not erase your experience. Caregiving, community work and study "
        "all build transferable skills — we have built your roadmap around what you already know."
        if career_break
        else "Your roadmap is a starting point, not a test. Adjust it to your life and pace."
    )

    return {
        "matches": top,
        "roadmap": roadmap,
        "gaps": gaps,
        "note": note,
        "primary": {
            "key": primary["key"],
            "title": primary["title"],
            "tagline": primary["tagline"],
            "growth": primary["growth"],
            "resources": primary["resources"],
            "note": primary.get("note"),
        },
    }
