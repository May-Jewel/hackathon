# Halcyon — A space of her own

A working full-stack MVP for **Halcyon**, a women's wellbeing and empowerment platform. It brings
five connected spaces into one warm, editorial web app:

| Space | Route | What it does |
| --- | --- | --- |
| **Dashboard** | `/dashboard` | A featured cover-story carousel with 3-second auto-advance, then curated women's news grouped into four categories, each with real outlets and links to the original source. |
| **Your Space** | `/emotions` | Daily mood check-ins, a 7/14/30-day mood chart, a private journal, and an optional AI companion. |
| **Career** | `/career` | A four-step strengths assessment that returns three explainable career matches, a tickable 90-day roadmap, skill gaps, learning resources, and AI-tailored next-step suggestions. |
| **Health** | `/health` | A non-diagnostic five-question wellness check-in with a gentle snapshot, plus a library of reviewed health articles with a reader view. |
| **Community** | `/community` | Sample events with free registration/cancellation, the four-month "Her Together" campaign roadmap, and community-care guidelines. |

It is a **prototype**: all content is curated sample material, clearly labelled as such, and the app
is intentionally honest about what it is and is not.

---

## Quick start

**Requirements:** Node.js 20+, Python 3.10+.

```powershell
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
pip install -r backend/requirements.txt

# 3. Seed the demo database (optional — the API seeds automatically on first start)
npm run seed

# 4. Run API + web app together
npm run dev
```

- Web app: <http://localhost:5173>
- API docs (Swagger): <http://127.0.0.1:8000/docs>

You can also run the two halves separately with `npm run dev:api` and `npm run dev:web`.

### Demo account

| Email | Password |
| --- | --- |
| `demo@her.app` | `herdemo` |

The sign-in page has a **"Step into the demo space"** button that fills these in for you. The demo
account is pre-seeded with 12 mood check-ins, 3 journal entries, one wellness check-in, a membership
record, 7 news stories, 6 health articles and 5 community events. There is no career assessment yet,
so you can try the wizard from the start.

You can also **Create account** on the sign-in page to start a fresh, empty space.

> **Resetting the demo:** `npm run seed` (i.e. `python -m backend.seed`) drops and reloads the
> SQLite database at `backend/her.db`. Stop the API first if it is running, or run `npm run seed`
> before `npm run dev`.

---

## AI in this project

Halcyon uses a large language model for two optional features, and stays useful without one.

- **Where it is used**
  - **The chat companion** on *Your Space* (`POST /api/ai/chat`).
  - **Career suggestions** — `GET /api/career/suggestions` adds tailored next steps alongside the
    deterministic roadmap.
- **How it is wired.** Both go through the same helper, `_groq_request()` in `backend/main.py`, which
  calls the Groq chat-completions API with the configured model (default `openai/gpt-oss-120b`,
  overridable via `GROQ_MODEL`). The chat uses temperature 0.7 / 600 tokens; career suggestions use
  0.5 / 900 tokens and a JSON-only prompt.
- **Graceful fallback.** If `GROQ_API_KEY` is unset, the network is down, the model errors, or the
  response cannot be parsed, the feature silently falls back to local content — rule-based replies
  for the chat and locally derived career ideas. Career suggestion calls are made with
  `strict=False` specifically so a model failure never breaks the request.
- **Safety first.** Crisis and abuse phrases are matched **server-side before** any model call, so a
  harmful message always receives the fixed safety response rather than a generated one.
- **The model never invents sources.** The career prompt forbids inventing employers, salaries,
  qualifications, links or job openings.

Running with **no key at all is a supported configuration** — the app works end-to-end, just with
simpler AI copy.

---

## Tech stack

- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS v4, React Router 7, Recharts, lucide-react
- **Backend:** FastAPI + Uvicorn, SQLite (via Python's `sqlite3`, no ORM)
- **AI:** Groq chat completions (optional), with local fallbacks
- **Auth:** PBKDF2-SHA256 password hashing (200k rounds) and HMAC-SHA256 signed bearer tokens, stdlib only
- **Fonts:** Fraunces (display serif) + Manrope (UI sans), Noto Sans Myanmar, loaded via Google Fonts with local fallbacks

No paid services are required to run the app; a Groq key only enriches the two AI features.

---

## Project structure

```
backend/
  main.py            FastAPI app, auth, all endpoints, wellness scoring, Groq client + safety rules
  career.py          Career catalog, deterministic matcher, roadmap + gap generator
  db.py              Schema, seed content (news, health articles, events, demo user data)
  seed.py            Reset + reseed helper (`python -m backend.seed`)
  security.py        Password hashing and signed tokens
  smoke_test.py      End-to-end API + safety checks (see "Testing")
  requirements.txt
  her.db              SQLite database (created/seeded automatically on first start)

src/
  App.tsx            Routes + protected layout
  main.tsx           Provider setup
  index.css          Design tokens, components, animations, readability floor
  types.ts           Shared API types
  components/        Shell (sidebar/topbar/mobile nav), ui primitives (PageHeader, Tag,
                     Modal…), CoverArt, MoodFlower, TodayMoodFlower, MoodFace,
                     ScoreRing + ProgressBar, Logo
  context/           AuthContext, LanguageContext, ToastContext
  lib/               api client, formatting/date helpers, mood catalog, career options
  pages/             Login, Dashboard, Emotions, Career, Health, Community

public/test.png      Logo + favicon image (replace this file to rebrand)
public/robots.txt    Disallow all (private prototype, not for indexing)
```

### API overview

All endpoints are under `/api` and return JSON. Except for register/login, every endpoint requires
`Authorization: Bearer <token>`.

| Area | Endpoints |
| --- | --- |
| Auth & profile | `POST /auth/register`, `POST /auth/login`, `GET /me`, `PATCH /me` |
| News | `GET /news` |
| Mood check-ins | `GET /moods`, `POST /moods`, `DELETE /moods/{id}` |
| Journal | `GET /journal`, `POST /journal`, `DELETE /journal/{id}` |
| Career | `GET /career/profile`, `POST /career/assessment`, `GET /career/suggestions` |
| Health | `GET /health/articles`, `GET /health/checkins`, `POST /health/checkins` |
| Community | `GET /community/events`, `POST /community/events/{id}/register`, `DELETE /community/events/{id}/register` |
| AI companion | `POST /ai/chat` (authenticated, stateless) |
| Service | `GET /api/health` |

---

## How the key features work

### Dashboard (news)
- 7 seeded stories from real publishers (UN Women, World Bank, ILO, UNESCO, UNFPA, WHO) with links
  to the original sources. Summaries are curated sample copy, not scraped article text.
- **Featured carousel** at the top: large cover story, 3-second auto-advance, smooth horizontal
  transition, prev/next arrows, pagination dots, and it pauses on hover or keyboard interaction.
- Below it, stories are grouped into four categories — *Women's Rights & Society*, *Health &
  Wellbeing*, *Education & Career*, *Opportunities & Initiatives* — as cards with a **View All** path.
  Every headline and publisher is real; nothing is invented.
- **The mood flower** (`src/components/MoodFlower.tsx`, wrapped by
  `src/components/TodayMoodFlower.tsx` inside the shared `PageHeader`) follows the signed-in user
  across every page: it sits on the right of the page header line, opposite the page title, and
  links to *Your Space*. It is driven by today's mood check-in — Radiant is in full bloom with
  sparkles, Good blooms fresh and green, Okay is opening in gold, Tender droops as a half-open bud,
  Low hangs wilted with fallen petals, and before any check-in today it shows a closed bud waiting
  to bloom. Saving a check-in updates it straight away. An accessible name and hover tooltip
  describe the current state.

### Your Space (emotions)
- Five-point mood check-in with an optional note, a mood chart with 7/14/30-day ranges, average,
  check-in count and streak, plus a gentle weekly reflection message.
- A private journal with prompts, a mood tag, expandable entries and delete. Content is rendered as
  plain text (no HTML injection).
- An optional **AI companion** — a warm, non-judgmental reflective listener, **not** a therapist,
  doctor or crisis service. The conversation is not saved. Self-harm and abuse phrases are detected
  server-side and route to a fixed crisis/safety reply plus a "You're not alone" panel with real
  signposting (local emergency services, Befrienders Worldwide directory). The companion can be
  ignored entirely.

### Career
- Four steps: interests (up to 3), strengths (up to 4, including caregiving and organising),
  education/experience/career break, and preferred work rhythm.
- The backend matcher (`backend/career.py`) scores 8 career directions against interests, skills and
  work type, returning the **top 3** with a fit percentage and a plain-language "why", skill chips,
  a growth path and a caution note where relevant (e.g. local certification requirements).
- A 90-day roadmap (4 phases, 12 tasks) built around whether the user has taken a career break.
  Check-offs are stored per user **and per assessment** (`localStorage` key
  `her_roadmap_{userId}_{profile.updated_at}`), so retaking the assessment starts a fresh roadmap
  instead of carrying over stale progress.
- **Tailored suggestions**: after results load, the app calls `GET /api/career/suggestions` and
  renders an extra "Ways to move forward" panel. The **Suggest more** button passes `?fresh=true`
  to generate a new batch that excludes everything already shown. Results are cached per
  assessment and language, so switching back does not re-bill the model; a retake automatically
  starts a new set. If the model is unavailable the panel falls back to locally derived ideas.
- Skill gaps and trusted external learning resources (OpenWHO, WHO, UNICEF and other public sources).
- Guidance only — not a guarantee of employment or a psychometric test.

### Health
- A five-question wellness self-check (rest, energy, stress, cycle, support). The backend computes a
  0–100 wellbeing snapshot score from weighted answers, with bands and practical, non-medical
  suggestions. It is explicitly **not a medical test or diagnosis**.
- Check-in history is saved for the user.
- A library of 6 reviewed reads across menstrual health, mental wellbeing, nutrition, pregnancy &
  postpartum and preventive care. Every card shows a last-reviewed date; the reader modal shows the
  reviewer, review date, an "educational information only" notice and a source link.

### Community
- The four-month proposed programme (Her Voices → Her Health → Her Future → Her Together) with
  monthly themes, labelled as proposed activities rather than confirmed events.
- 5 sample events with free registration and cancellation saved to the account (one past event is
  shown as ended). No payment, no real venue booking.
- Community-care guidelines (consent, privacy, speak up safely).

### Notifications
The bell in the top bar opens a **For you / A few gentle reminders** panel with two short
motivational notes. It is static, localised copy — there is no push notification backend.

### Language
- The top-bar language pill and the account menu switch between **English** and **မြန်မာ** (Burmese).
- The choice is persisted in `localStorage` (`her_lang`) and drives navigation labels, page
  headers, subtitles, the account menu and the mobile bottom navigation. The dictionaries in
  `src/context/LanguageContext.tsx` are kept at key parity for both languages; `t()` falls back to
  English when a Burmese key is missing.
- Page body copy remains English — this is a navigation/localisation shell, not a full translation.

---

## Design

- **Palette:** plum + berry for primary actions, blush/cream paper surfaces, sage for health and
  growth, gold for gentle highlights.
- **Type:** Fraunces for headings (large, light, italic accents), Manrope for UI and body copy.
- **Logo:** `src/components/Logo.tsx` renders `public/test.png` as an `<img>` with `object-contain`,
  sized by `h-16` (default) / `h-12` (compact). Swap that file to rebrand; it is also the favicon.
- **Imagery:** no remote images. News and article covers are generated CSS/SVG art (`CoverArt`)
  tinted by category, so the app works fully offline.
- **Motion:** short fade/scale/slide transitions plus subtle ambient motion; all animation is
  reduced under `prefers-reduced-motion`.
- **Responsive:** desktop sidebar, collapsing top bar and a five-item bottom tab bar on mobile.
- **Accessibility:** semantic landmarks, focus rings, `aria-pressed` toggles, labelled progress
  bars, screen-reader text on icon-only actions, and a CSS "readability floor" that lifts the
  faintest text tiers to WCAG AA contrast on the paper and plum surfaces. Lighthouse audits on the
  login, dashboard, emotions, career, health and community pages returned **Accessibility 100**,
  **Best Practices 100** and **SEO 100** at the time of writing.

> Note on accessibility numbers: audits were run against the dev build in headless Chrome at an
> 800px viewport. Re-run them after any change; the readability floor lives at the bottom of
> `src/index.css`.

---

## Safety, trust and prototype boundaries

These boundaries are enforced in code and copy:

1. **The AI is optional and bounded.** It never claims to be a therapist, doctor or crisis service.
   It cannot diagnose, prescribe or replace a professional. The chat is stateless and not written to
   the database.
2. **Crisis and abuse routing.** Self-harm and abuse phrases are normalised (case, curly apostrophes,
   whitespace) and matched server-side **before** any model is called. The response lists real
   signposting (local emergency services, a trusted person, Befrienders Worldwide directory) and
   does not attempt to counsel someone in crisis.
3. **No invented sources.** News items and health articles use real publishers/URLs. Summaries are
   curated sample copy. The career prompt explicitly forbids invented employers, salaries,
   qualifications, links and job openings. Always verify content against the original source.
4. **Health content is education, not diagnosis.** The wellness check-in is described as a
   self-reflection tool; article reader views carry an explicit educational-use notice and a
   "speak with a qualified professional" message. The seed reviewer field says clinical review is
   pending — the content is sample copy and **must** be reviewed by qualified clinicians before any
   real launch.
5. **Everything is labelled.** News, events, health articles and the career roadmap all state that
   this is a prototype with sample data. Events are not real bookings; registrations are stored in
   the local SQLite database only.
6. **Privacy basics.** Passwords are hashed, journal and mood data are scoped to the logged-in user,
   and the frontend never renders user text as HTML. Journal entries are labelled "Private to your
   account"; the UI does not claim encryption-at-rest beyond what the prototype actually does.
   Career suggestions are cached in server memory only and are never written to the database.
7. **Tokens.** Tokens are bearer tokens kept in `localStorage` and signed with the `HER_SECRET`
   environment variable (a development default is built in and **must** be replaced in production).
   There is no token revocation server-side; signing out discards the token client-side.
8. **API keys stay server-side.** `GROQ_API_KEY` is read by the backend from the environment or
   `.env` and is never sent to the browser.

### Known MVP limitations

- No password reset, email verification, token refresh/revocation or rate limiting.
- AI replies depend on an external model when a key is present; without one the chat is limited to
  the built-in rule-based replies by design. Model output is not persisted, so history lives only in
  the current session.
- Health suggestions are duplicated client-side and server-side; when a check-in is loaded from
  history the client recomputes bands/suggestions, while a fresh check-in uses the server response.
- Roadmap check-off progress is stored in this browser (`localStorage`), not in the database.
- Career suggestion caching is in-process memory, so it resets when the API restarts.
- Event capacities, waitlists, organisers and moderation tools are not implemented.
- Burmese localisation covers navigation/headings/subtitles only; AI replies are requested in
  Burmese but are not reviewed for dialect quality.
- The production build is a single ~840 kB JS chunk (Recharts is the main contributor); code
  splitting would be a sensible next step. There is no production server for the static build —
  Vite's dev server proxies `/api` to the FastAPI service.

---

## Testing

### API + safety smoke test

With the API running (`npm run dev:api`):

```powershell
python backend/smoke_test.py
```

The script checks: login and rejected passwords, auth required on the AI endpoint, crisis and
abuse detection phrases, that ordinary messages get a supportive reply, that seeded news/health/
event content exists, health article reviewer and review dates, career assessment matching
(3 explainable matches, 4-phase roadmap, skill-gap resources) and persistence, check-in scoring,
and event registration/cancellation.

**Note:** the smoke test writes to the demo database (it creates a career profile, two check-ins
and registers then cancels an event). Run `python -m backend.seed` afterwards to restore the clean
demo state.

### Manual checks performed

- Demo login, wrong-password rejection and sign-out.
- Mood check-in, journal entry creation, AI companion reply and crisis-phrase handling in the UI.
- Career wizard end-to-end, results view, roadmap tick persistence, retake resetting progress, and
  the Suggest more flow.
- Wellness check-in with score/suggestions, article reader modal, event registration and cancel.
- English ↔ Burmese navigation switch.
- Lighthouse accessibility/best-practices/SEO audits on login, dashboard, emotions, career, health
  and community pages.

---

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `GROQ_API_KEY` | *(unset)* | Enables the AI chat companion and career suggestions. Without it, local fallbacks are used. |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Override the Groq model used by both AI features. |
| `HER_SECRET` | development placeholder | HMAC key for signing auth tokens. Set a long random value in production. |

The backend loads these from the process environment first, then fills in any missing values from a
`.env` file at the project root.

Database: `backend/her.db` (SQLite, created and seeded automatically on API startup if missing).
API port: 8000. Web dev port: 5173 with `/api` proxied to `http://127.0.0.1:8000` (see
`vite.config.ts`).
