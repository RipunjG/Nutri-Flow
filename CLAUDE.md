# Nutrients Tracker — CLAUDE.md

## Project Overview

A full-stack web app that tracks daily macro and micronutrient intake against personalized targets. Users log meals via image, voice, or text; a local AI (Ollama) estimates nutritional content; the app cross-references USDA FoodData Central for accurate values; computes a 0–100 daily score and gives AI-powered food suggestions for remaining gaps.

**Current status:** Fully working end-to-end. Docker environment running with Ollama models pulled and USDA API integrated.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11, FastAPI (async), SQLAlchemy 2.0 async, Alembic |
| Database | PostgreSQL 15 |
| Auth | JWT via python-jose + bcrypt (direct, no passlib) |
| AI – Vision | Ollama `llava` model via `/api/chat` (single-stage food image → nutrients) |
| AI – Text/Voice/Suggest | Ollama `llama3.2` model via `/api/chat` |
| Nutrition Data | USDA FoodData Central API (free, lab-measured values for 400k+ foods) |
| Voice Input | Browser Web Speech API (no server needed) |
| Web Frontend | React 18, Vite, TypeScript, Zustand, React Query, React Router v6 |
| Dev Environment | Docker Compose (all services containerized) |

**Mobile:** Not built yet. After web app is approved, native Swift (iOS) and Kotlin (Android) will be built as separate projects consuming the same backend API. Do NOT suggest React Native.

---

## Running the Project

**Only Docker Desktop is required on the host.**

```bash
# Start all services (PostgreSQL, Ollama, backend, web)
docker compose up --build

# Pull AI models once (only needed after first docker compose up — persists in Docker volume):
docker compose exec ollama ollama pull llava        # ~4.7 GB, for image analysis
docker compose exec ollama ollama pull llama3.2     # ~2 GB, for text + suggestions
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |
| Ollama | http://localhost:11434 |

The backend auto-runs `alembic upgrade head` on startup, so DB migrations apply automatically.

**Note:** Do NOT `docker compose restart backend` — it breaks Docker DNS. Use `docker compose up backend -d` or `docker compose up` instead.

---

## Project Structure

```
nutrients-tracker/
├── docker-compose.yml
├── .env                          # Dev secrets (not committed to git)
├── .env.example                  # Template for .env
├── get_daily_nutrition.py        # Original file — DO NOT DELETE (also copied to backend/app/)
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py                # Reads DATABASE_URL env var for migrations
│   │   └── versions/
│   │       └── 0001_initial_schema.py
│   └── app/
│       ├── main.py               # FastAPI app, CORS, router registration, /uploads mount
│       ├── config.py             # pydantic-settings — reads .env (includes usda_api_key)
│       ├── database.py           # Async SQLAlchemy engine + get_db() dependency
│       ├── get_daily_nutrition.py # Core nutrition calculator (moved here from root)
│       ├── models/
│       │   ├── user.py           # User ORM model (profile fields included)
│       │   ├── meal.py           # Meal + MealNutrient ORM models
│       │   └── feedback_override.py
│       ├── schemas/
│       │   ├── user.py           # UserCreate, UserUpdate, UserOut, LoginRequest, TokenResponse
│       │   ├── meal.py           # MealCreate, MealUpdate, MealOut, NutrientEstimate (+ uncertainty_percent)
│       │   ├── daily.py          # DailyDetailOut, DayScore, TargetDetail
│       │   └── override.py       # OverrideCreate, OverrideUpdate, OverrideOut
│       ├── routers/
│       │   ├── deps.py           # get_current_user() FastAPI dependency (JWT → User)
│       │   ├── auth.py           # POST /auth/register|login|refresh (emails normalized to lowercase)
│       │   ├── users.py          # GET/PUT /users/me
│       │   ├── meals.py          # POST /meals/parse/image|text|voice + CRUD /meals
│       │   ├── daily.py          # GET /daily/{date} + GET /daily/history
│       │   ├── overrides.py      # CRUD /overrides
│       │   └── suggestions.py    # GET /suggestions/{date}
│       ├── services/
│       │   ├── auth_service.py       # hash_password/verify_password (bcrypt direct), create_access_token, decode_token
│       │   ├── nutrition_service.py  # Wraps get_daily_nutrition(), normalizes Sodium, applies overrides
│       │   ├── ollama_service.py     # Ollama /api/chat calls: analyze_image(), analyze_text(), get_suggestions()
│       │   ├── usda_service.py       # USDA FoodData Central API: lookup_nutrients(food_name, portion_g)
│       │   ├── scoring_service.py    # compute_daily_score() → (float, dict)
│       │   └── suggestion_service.py # build_gaps() + calls ollama_service.get_suggestions()
│       └── utils/
│           ├── nutrition_constants.py  # NUTRIENT_KEYS, NUTRIENT_UNITS, SODIUM_KEY, TARGET_IS_UPPER_BOUND, NUTRIENT_UPPER_LIMITS
│           ├── nutrition_parser.py     # parse_ollama_nutrient_response(), parse_ollama_suggestion_response()
│           └── date_helpers.py         # age_from_birthday(birthday: date) → float
│
└── web/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.ts            # Proxy /api → backend:8000 in Docker
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx               # BrowserRouter, QueryClientProvider, NavBar, AuthGuard, Routes
        ├── api/
        │   ├── client.ts         # Axios instance with JWT interceptor + 401 redirect to /login
        │   ├── auth.ts           # register(), login(), getMe(), updateMe()
        │   ├── meals.ts          # parseMealImage(file, contextFile?), parseMealText/Voice(), saveMeal(), getMeals(), updateMeal(), deleteMeal()
        │   ├── daily.ts          # getDailyDetail(), getDailyHistory()
        │   ├── overrides.ts      # getOverrides(), createOverride(), deleteOverride()
        │   └── suggestions.ts    # getSuggestions()
        ├── store/
        │   └── authStore.ts      # Zustand: { user, token, setAuth(), logout() } + localStorage
        ├── pages/
        │   ├── LoginPage.tsx
        │   ├── RegisterPage.tsx  # Full profile form on registration (birthday, gender, goals, etc.)
        │   ├── DashboardPage.tsx # Score gauge + macro cards + today's meal list + nav to /log and /daily
        │   ├── DailyDetailPage.tsx # Date navigator, score gauge, sectioned nutrient bars, meal list, SuggestionPanel
        │   ├── LogMealPage.tsx   # Three-tab log: Image / Voice / Text → NutrientPreviewCard → save
        │   ├── OverridesPage.tsx # List + add/delete feedback overrides (lab results)
        │   └── ProfilePage.tsx   # Edit profile fields, sign out
        ├── components/
        │   ├── dashboard/ScoreGauge.tsx          # SVG arc gauge, color-coded 0–100
        │   ├── daily/NutrientProgressBar.tsx      # Progress bar per nutrient; "Adjusted" + "Over" badges; Sodium uses actual/target for width
        │   ├── meals/ImageUploadTab.tsx           # Drag-drop meal photo + optional nutrition label photo → AI parse
        │   ├── meals/VoiceInputTab.tsx            # Web Speech API → AI parse
        │   ├── meals/TextInputTab.tsx             # Textarea → AI parse
        │   ├── meals/NutrientPreviewCard.tsx      # Editable nutrient fields; shows ±N% estimate or "USDA verified" badge
        │   └── suggestions/SuggestionPanel.tsx    # Collapsible panel, calls /suggestions/{date}
        └── utils/
            ├── scoreColor.ts     # scoreColor(n) → hex, scoreLabel(n) → string
            └── nutrientKeys.ts   # NUTRIENT_KEYS array, NUTRIENT_SECTIONS grouped object, PENALIZES_OVERAGE set
```

---

## Key Design Decisions

### Nutrition Calculator
`backend/app/get_daily_nutrition.py` is the core function. It takes `(age, gender, weight_kg, height_cm, activity_level, muscle_goal, weight_goal, is_pregnant, is_lactating)` and returns a dict of 33 nutrient keys.

**Critical:** The function returns `Sodium (mg)` as the string `"< 2300"` (a policy limit, not a number). `nutrition_service.py:_normalize()` converts this to `2300.0` before any scoring or comparison.

### Auth
- Passwords hashed with `bcrypt` directly (no passlib — passlib 1.7.4 is incompatible with bcrypt 4.x+)
- Emails are **always normalized to lowercase** on register and login — stored lowercase in DB

### Feedback Overrides
`adjusted_target = (base_target × multiplier) + offset_value`

- `multiplier=1.5` means "50% more than base target" (for percentage-based doctor advice)
- `offset_value=400` means "add 400 of the nutrient's unit absolutely"
- Both can be combined
- Overrides have `start_date` and optional `end_date` — checked at query time against the requested date

### Scoring (0–100)
In `scoring_service.py`, four distinct scoring rules:

| Nutrient category | Rule |
|---|---|
| Default (protein, most vitamins/minerals) | `min(actual / target × 100, 100)` — more is better, capped at 100 |
| **Sodium** (inverted) | 100 if ≤ 2300 mg; drops linearly above that |
| **Calories, Fats, Carbs** (`TARGET_IS_UPPER_BOUND`) | Rises to 100 at target, then drops symmetrically — 2× target = 0 |
| **Vitamin A, D, Iron, Zinc, Selenium** (USDA UL) | Rises to 100 at RDA target; stays 100 up to USDA Tolerable Upper Limit; drops above UL |

Score colors: `0–39` red `#EF4444` | `40–69` amber `#F59E0B` | `70–84` yellow-green `#84CC16` | `85–100` green `#22C55E`

### Nutrient Progress Bar
- **Regular nutrients:** bar width = score percentage (same as before)
- **Sodium:** bar width = `actual / 2300 × 100` (shows consumption of limit, not score) — color still reflects score
- **Calories/Fats/Carbs:** bar at 100% when over target, color turns red via score drop; shows "Over" badge
- `PENALIZES_OVERAGE` set in `nutrientKeys.ts` drives the "Over" badge (Calories, Fats, Carbs, Sodium)

### Meal Logging (Two-Step Flow)
1. POST `/meals/parse/image|text|voice` → returns `NutrientEstimate` (preview only, not saved)
2. User reviews/edits in `NutrientPreviewCard` (shows uncertainty badge)
3. POST `/meals` with confirmed nutrients → saved to DB

This prevents bad AI estimates from silently polluting the data.

### Ollama Integration (CalorieMate-inspired structure)
- All calls use `/api/chat` endpoint (not `/api/generate`) — more reliable for structured JSON output
- **Image flow:** Single-stage — `llava` receives meal photo + optional context photo (nutrition label), performs visual assessment and returns food items + nutrient estimates in one call
- **Text/voice flow:** `llama3.2` identifies food items + portions, then USDA lookup, then LLM fallback
- **Timeout:** 120 seconds (image calls can be slow on CPU-only systems)
- **Context images:** `/meals/parse/image` accepts an optional `context_file` (nutrition label, packaging) — sent as second image in the `images` array; overrides visual estimates

### USDA FoodData Central API
`usda_service.py` provides accurate, lab-measured nutrition data as the primary source:

1. LLM identifies food name + portion size in grams
2. USDA API searched for each item (`/fdc/v1/foods/search`)
3. Nutrients scaled from per-100g to actual portion
4. All 33 NUTRIENT_KEYS mapped from USDA nutrient IDs
5. If USDA finds the food: `uncertainty_percent` is set low (~10%)
6. If USDA misses: falls back to LLM direct estimation with `uncertainty_percent` ~30–50%

Unit conversions applied: Water g→L (÷1000), Copper mg→mcg (×1000), Fluoride mcg→mg (÷1000)

Optional env var `USDA_API_KEY` raises daily rate limit beyond the unauthenticated ~1000 req/day.

### Uncertainty Percentage
`NutrientEstimate.uncertainty_percent` (0–100):
- `0` = USDA verified data (shown as green "USDA verified" badge)
- `5–15` = USDA match with high confidence
- `20–35` = typical LLM estimate with known portion
- `40–50` = LLM estimate from unclear image or vague description

### Daily Scores Are Never Cached
`/daily/{date}` always aggregates raw `meal_nutrients` on-the-fly. This ensures editing or deleting a meal instantly reflects in the score without cache invalidation logic.

---

## Database Schema (Summary)

**`users`** — id (UUID PK), email (unique, lowercase), hashed_password, name, birthday, gender, weight_kg, height_cm, activity_level, muscle_goal, weight_goal, is_pregnant, is_lactating, created_at, updated_at

**`meals`** — id, user_id (FK), meal_date (DATE — explicit, user-controlled), logged_at (TIMESTAMP — server time), name, input_type (`image|voice|text`), raw_input, image_url, ai_description

**`meal_nutrients`** — id, meal_id (FK), nutrient_key (exact string from `get_daily_nutrition()`), amount (always float), unit; UNIQUE(meal_id, nutrient_key)

**`feedback_overrides`** — id, user_id (FK), nutrient_key, source (text reason), multiplier (float, default 1.0), offset_value (float, default 0.0), start_date, end_date (nullable), is_active

---

## API Endpoints

```
POST /auth/register    → { access_token, user }
POST /auth/login       → { access_token, user }
POST /auth/refresh     → { access_token, user }

GET  /users/me
PUT  /users/me

POST /meals/parse/image    (multipart: file + optional context_file)  → NutrientEstimate
POST /meals/parse/text     { text }                                    → NutrientEstimate
POST /meals/parse/voice    { transcript }                              → NutrientEstimate
POST /meals                                                            → MealOut
GET  /meals?date=YYYY-MM-DD                                           → MealOut[]
PUT  /meals/{id}
DELETE /meals/{id}

GET  /daily/{date}          → { date, score, targets, totals, percentages, meals, active_overrides }
GET  /daily/history?start=&end=  → [{ date, score }]

GET    /overrides
POST   /overrides
PUT    /overrides/{id}
DELETE /overrides/{id}

GET  /suggestions/{date}?dietary_filter=vegetarian
```

**`NutrientEstimate` response:**
```json
{
  "description": "2 slices pepperoni pizza",
  "nutrients": { "Target Calories (kcal)": 560.0, ... },
  "uncertainty_percent": 0
}
```

---

## Environment Variables

```bash
# backend reads these (via pydantic-settings)
DATABASE_URL=postgresql+asyncpg://postgres:${DB_PASSWORD}@db:5432/nutrients_db
SECRET_KEY=...              # JWT signing key, at least 32 chars
OLLAMA_BASE_URL=http://ollama:11434
IMAGE_UPLOAD_DIR=/app/uploads
MAX_IMAGE_SIZE_MB=10
USDA_API_KEY=               # optional — leave empty for unauthenticated (~1000 req/day)

# docker-compose reads these from .env
DB_PASSWORD=...
SECRET_KEY=...
```

---

## The 33 Nutrient Keys

These are the exact string keys returned by `get_daily_nutrition()` and used throughout the system. They must match exactly between backend and frontend (`web/src/utils/nutrientKeys.ts`).

```
Target Calories (kcal), Protein (g), Fats (g), Carbohydrates (g), Fiber (g), Water (Liters),
Vitamin A (mcg), Vitamin C (mg), Vitamin D (mcg), Vitamin E (mg), Vitamin K (mcg),
B1 Thiamin (mg), B2 Riboflavin (mg), B3 Niacin (mg), B5 Pantothenic Acid (mg),
B6 (mg), B7 Biotin (mcg), B9 Folate (mcg), B12 (mcg),
Calcium (mg), Iron (mg), Magnesium (mg), Phosphorus (mg), Potassium (mg),
Sodium (mg), Zinc (mg), Copper (mcg), Manganese (mg), Selenium (mcg),
Iodine (mcg), Fluoride (mg), Chromium (mcg), Molybdenum (mcg)
```

---

## Adding a New Feature

1. **Backend:** Add ORM model → Pydantic schema → router → register in `app/main.py`
2. **Frontend:** Add API function in `web/src/api/` → add page/component → add route in `App.tsx` and nav link in `NavBar`
3. **DB change:** Write a new Alembic migration in `backend/alembic/versions/` (increment revision number, set `down_revision` to previous)

---

## Known Issues / Next Steps

- Image uploads are stored locally in `/app/uploads` (Docker volume) — for production, replace with S3 or similar
- No pagination on `/meals` or `/daily/history` — add if data grows large
- `updated_at` on `users` table won't auto-update via SQLAlchemy's `onupdate` in async mode without an explicit trigger or session event — consider a Postgres trigger if precise update timestamps are needed
- Voice input on mobile browsers (Safari) has limited Web Speech API support — addressed when native mobile apps are built (Swift/Kotlin)
- USDA API covers generic/whole foods well; restaurant-specific dishes (e.g. "McDonald's Big Mac") may fall back to LLM estimation
- After web app is stable and approved: build native iOS (Swift) and Android (Kotlin) apps consuming the same backend API
