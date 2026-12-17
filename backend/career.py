"""Deterministic, explainable career matching for the HER CAREER MVP."""
from __future__ import annotations

from .translations_my import (
    CAREERS_MY,
    INTEREST_LABELS_MY,
    SKILL_LABELS_MY,
    WORK_TYPE_LABELS_MY,
)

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


def _label_interest(key: str, lang: str = "en") -> str:
    if lang == "my":
        return INTEREST_LABELS_MY.get(key, INTEREST_LABELS.get(key, key))
    return INTEREST_LABELS.get(key, key)


def _label_skill(key: str, lang: str = "en") -> str:
    if lang == "my":
        return SKILL_LABELS_MY.get(key, SKILL_LABELS.get(key, key))
    return SKILL_LABELS.get(key, key)


def _label_work_type(key: str, lang: str = "en") -> str:
    if lang == "my":
        return WORK_TYPE_LABELS_MY.get(key, WORK_TYPE_LABELS.get(key, key))
    return WORK_TYPE_LABELS.get(key, key)


def evaluate(
    interests: list[str],
    skills: list[str],
    work_type: str,
    career_break: bool = False,
    lang: str = "en",
) -> dict:
    is_my = lang == "my"
    scored = []
    for career in CAREERS:
        my_career = CAREERS_MY.get(career["key"], {}) if is_my else {}
        matched_interests = [i for i in interests if i in career["interests"]]
        matched_skills = [s for s in skills if s in career["skills"]]
        score = 42
        score += min(len(matched_interests), 2) * 14
        score += min(len(matched_skills), 4) * 7
        if work_type in career["work_types"]:
            score += 5
        score = min(score, 96)

        if is_my:
            why_parts = []
            if matched_interests:
                why_parts.append(
                    "သင့်ရဲ့ " + "၊ ".join(_label_interest(i, "my") for i in matched_interests) + " အပေါ် စိတ်ဝင်စားမှု"
                )
            if matched_skills:
                why_parts.append(
                    "သင့်ရဲ့ " + "၊ ".join(_label_skill(s, "my") for s in matched_skills[:2]) + " အားသာချက်များ"
                )
            why = (
                "ဤလမ်းကြောင်းသည် " + " နှင့် ".join(why_parts) + " တို့နှင့် ချိတ်ဆက်နေပါသည်။"
                if why_parts
                else "သင့်နှင့် ကိုက်ညီမည့်အရာကို ရှာဖွေနေစဉ် စူးစမ်းလေ့လာသင့်သော ကျယ်ပြန့်သည့် လမ်းကြောင်းတစ်ခု ဖြစ်ပါသည်။"
            )
            title = my_career.get("title", career["title"])
            tagline = my_career.get("tagline", career["tagline"])
            core_skill_names = my_career.get("core_skills", [c["name"] for c in career["core_skills"]])
            growth = my_career.get("growth", career["growth"])
            res_titles = my_career.get("resources", [])
            resources = [
                {"title": res_titles[idx] if idx < len(res_titles) else r["title"], "url": r["url"]}
                for idx, r in enumerate(career["resources"])
            ]
            note_val = my_career.get("note", career.get("note"))
        else:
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
            title = career["title"]
            tagline = career["tagline"]
            core_skill_names = [c["name"] for c in career["core_skills"]]
            growth = career["growth"]
            resources = career["resources"]
            note_val = career.get("note")

        scored.append(
            {
                "key": career["key"],
                "title": title,
                "tagline": tagline,
                "fit": score,
                "why": why,
                "skills": core_skill_names,
                "growth": growth,
                "resources": resources,
                "note": note_val,
                "work_types": [_label_work_type(w, lang) for w in career["work_types"]],
            }
        )

    scored.sort(key=lambda item: item["fit"], reverse=True)
    top = scored[:3]
    primary_raw = next(c for c in CAREERS if c["key"] == top[0]["key"])
    primary_top = top[0]

    if is_my:
        primary_my = CAREERS_MY.get(primary_raw["key"], {})
        primary_focus = primary_my.get("focus", primary_raw["focus"])
        primary_title = primary_top["title"]
        primary_resources = primary_top["resources"]
        primary_core_names = primary_top["skills"]

        roadmap = [
            {
                "phase": "၀၁",
                "title": "ရှိပြီးသားများကို ပြန်လည်စုစည်းပါ",
                "timeframe": "အပတ် ၁–၂",
                "description": "သင့်တွင် ရှိပြီးသားအရာများကို အမည်တပ်ပါ။ အခကြေးငွေရအလုပ်၊ မိသားစုပြုစုစောင့်ရှောက်မှုနှင့် ရပ်ရွာအတွေ့အကြုံအားလုံးက အရေးပါပါသည်။",
                "tasks": [
                    "အလုပ်ခွင်၊ အိမ် သို့မဟုတ် ရပ်ရွာတွင် သင်ဂုဏ်ယူရသော လုပ်ဆောင်ခဲ့မှု ငါးခုကို စာရင်းပြုစုပါ။",
                    "တစ်ခုချင်းစီအတွက် လိုအပ်ခဲ့သော ကျွမ်းကျင်မှုများကို ရိုးရှင်းသော စကားလုံးများဖြင့် ချရေးပါ။",
                    f"ပထမဆုံး စူးစမ်းလေ့လာရန် လမ်းကြောင်းတစ်ခု ရွေးချယ်ပါ — {primary_title}။",
                ],
            },
            {
                "phase": "၀၂",
                "title": "လိုအပ်ချက်တစ်ခုကို ဖြည့်ဆည်းပါ",
                "timeframe": "အပတ် ၃–၄",
                "description": "အရာအားလုံးကို တစ်ခါတည်း သင်ယူနေစရာ မလိုပါ။ နောက်တစ်ဆင့်ကို ဖွင့်ပေးမည့် အသေးငယ်ဆုံး ကျွမ်းကျင်မှုကို ရွေးချယ်ပါ။",
                "tasks": [
                    f"ပထမဆုံး သင်ခန်းစာအပိုင်းကို ပြီးစီးအောင် လေ့လာပါ — {primary_resources[0]['title']}။",
                    f"လက်တွေ့လေ့ကျင့်ပါ — {primary_focus}။",
                    "သင်ခက်ခဲသည်ဟု ခံစားရသော အရာတစ်ခုကို မှတ်သားထားပါ — ၎င်းသည် ရှုံးနိမ့်မှုမဟုတ်ဘဲ နောက်ထပ်သင်ယူစရာ ဖြစ်ပါသည်။",
                ],
            },
            {
                "phase": "၀၃",
                "title": "မြင်သာအောင် ပြသပါ",
                "timeframe": "အပတ် ၅–၈",
                "description": "သင့်အတွေ့အကြုံများကို CV၊ Portfolio နှင့် ယုံကြည်မှုရှိရှိ ပြောပြနိုင်မည့် အကြောင်းအရာတစ်ခုအဖြစ် ပြောင်းလဲပါ။",
                "tasks": [
                    "ရာထူးအမည်များထက် ရလဒ်များကို အခြေခံ၍ သင့် CV ကို ပြန်လည်ပြင်ဆင်ပါ။",
                    "မျှဝေပြသနိုင်မည့် Portfolio လက်ရာ သို့မဟုတ် အလုပ်နမူနာတစ်ခု ဖန်တီးပါ။",
                    "သင်ယုံကြည်ရသူ နှစ်ဦးထံမှ ရိုးသားသော အကြံပြုချက် တောင်းခံပါ။",
                ],
            },
            {
                "phase": "၀၄",
                "title": "ရှေ့သို့ ခြေလှမ်းလှမ်းပါ",
                "timeframe": "အပတ် ၉–၁၂",
                "description": "ပြီးပြည့်စုံသော လျှောက်လွှာတစ်ခုတည်းထက် မှန်မှန်လုပ်ဆောင်သော ဆက်သွယ်မှုငယ်များက ပိုမိုအကျိုးရှိပါသည်။",
                "tasks": [
                    "ရာထူး သို့မဟုတ် အခွင့်အလမ်း ငါးခုသို့ လျှောက်ထားပါ — အရေအတွက်ထက် အရည်အသွေးကို ဦးစားပေးပါ။",
                    "ထိုအလုပ်ကို လက်ရှိလုပ်ကိုင်နေသူတစ်ဦးနှင့် စကားတစ်ကြိမ် ဆွေးနွေးကြည့်ပါ။",
                    "သင်သင်ယူခဲ့သည်များကို ပြန်လည်သုံးသပ်ပြီး နောက်ရက် ၉၀ အတွက် အစီအစဉ်ကို ညှိယူပါ။",
                ],
            },
        ]

        gaps = []
        user_skills = set(skills)
        for idx, core in enumerate(primary_raw["core_skills"]):
            if core["skill"] not in user_skills:
                skill_name = primary_core_names[idx] if idx < len(primary_core_names) else core["name"]
                gaps.append(
                    {
                        "skill": skill_name,
                        "why": f"{primary_title} အတွက် အဓိကကျွမ်းကျင်မှုတစ်ခုအဖြစ် ဖော်ပြထားပါသည်။",
                        "resource": primary_resources[len(gaps) % len(primary_resources)],
                    }
                )
            if len(gaps) == 3:
                break
        if not gaps:
            for idx, core in enumerate(primary_raw["core_skills"][:2]):
                skill_name = primary_core_names[idx] if idx < len(primary_core_names) else core["name"]
                gaps.append(
                    {
                        "skill": skill_name,
                        "why": "ဤအားသာချက်ကို ဆက်လက်ထက်မြက်အောင် လေ့ကျင့်ပါ — ၎င်းက သင့်ကို ထူးခြားပေါ်လွင်စေပါလိမ့်မည်။",
                        "resource": primary_resources[0],
                    }
                )

        note = (
            "အလုပ်အကိုင် ခေတ္တရပ်နားခဲ့ခြင်းသည် သင့်အတွေ့အကြုံများကို ပျောက်ပျက်မသွားစေပါ။ မိသားစုပြုစုစောင့်ရှောက်မှု၊ ရပ်ရွာလုပ်ငန်းနှင့် သင်ယူမှုအားလုံးသည် ပြောင်းလဲအသုံးချနိုင်သော ကျွမ်းကျင်မှုများကို တည်ဆောက်ပေးပါသည် — သင်သိပြီးသားအရာများအပေါ် အခြေခံ၍ သင့်လမ်းညွှန်ကို တည်ဆောက်ထားပါသည်။"
            if career_break
            else "သင့်လမ်းညွှန်သည် စာမေးပွဲတစ်ခုမဟုတ်ဘဲ စတင်ရာနေရာတစ်ခုသာ ဖြစ်ပါသည်။ သင့်ဘဝနှင့် အရှိန်အဟုန်အတိုင်း ညှိယူအသုံးပြုပါ။"
        )
    else:
        roadmap = [
            {
                "phase": "01",
                "title": "Take stock",
                "timeframe": "Weeks 1–2",
                "description": "Name what you already carry. Experience from paid work, caregiving and community life all counts.",
                "tasks": [
                    "List five things you have done that you are proud of — at work, at home or in your community.",
                    "Write down the skills each one required, in plain language.",
                    f"Choose one direction to explore first: {primary_raw['title'].lower()}.",
                ],
            },
            {
                "phase": "02",
                "title": "Close one gap",
                "timeframe": "Weeks 3–4",
                "description": "You do not need to learn everything. Pick the smallest skill that unlocks the next step.",
                "tasks": [
                    f"Complete the first module of: {primary_raw['resources'][0]['title']}.",
                    f"Practise by {primary_raw['focus']}.",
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
        for core in primary_raw["core_skills"]:
            if core["skill"] not in user_skills:
                gaps.append(
                    {
                        "skill": core["name"],
                        "why": f"Listed as a core skill for {primary_raw['title'].lower()}.",
                        "resource": primary_raw["resources"][len(gaps) % len(primary_raw["resources"])],
                    }
                )
            if len(gaps) == 3:
                break
        if not gaps:
            for core in primary_raw["core_skills"][:2]:
                gaps.append(
                    {
                        "skill": core["name"],
                        "why": "Keep sharpening this strength — it will set you apart.",
                        "resource": primary_raw["resources"][0],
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
            "key": primary_raw["key"],
            "title": primary_top["title"],
            "tagline": primary_top["tagline"],
            "growth": primary_top["growth"],
            "resources": primary_top["resources"],
            "note": primary_top["note"],
        },
    }
