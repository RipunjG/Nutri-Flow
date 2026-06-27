<div align="center">
  <img src="web/public/favicon.svg" width="72" alt="Nutri Flow logo" />
  <h1>Nutri Flow</h1>
  <p>AI-powered nutrition intelligence — track 33 nutrients, hit personalized targets, earn a daily score.</p>
</div>

---

Nutri Flow lets you log meals by **photo, voice, or text**. A local AI (Ollama) identifies what you ate, cross-references USDA FoodData Central for lab-accurate values, and computes a 0–100 daily nutrition score against targets calculated from your personal health profile. When you're falling short, an AI suggestion engine tells you exactly what to eat next.

## Features

- **Three input modes** — drag-drop a meal photo, speak a description, or type it out
- **Background processing** — submit a meal and navigate away; parsing and saving happen in the background with a live status toast
- **USDA-verified data** — 400 000+ foods from FoodData Central; LLM estimation used only as a fallback
- **33-nutrient tracking** — macros, all B vitamins, fat-soluble vitamins, and 13 minerals
- **Personalized targets** — calculated from age, gender, weight, height, activity level, muscle goal, and weight goal; pregnancy/lactation adjustments included
- **0–100 daily score** — four scoring rules (linear, inverted for sodium, symmetric for caloric limits, USDA upper-limit aware for fat-soluble vitamins)
- **Lab overrides** — adjust any target by multiplier or fixed offset, with optional date ranges, to reflect doctor or lab-test advice
- **Mini calendar** — browse any past date with colour-coded score dots
- **AI food suggestions** — gap analysis fed to the LLM to recommend what to eat for the rest of the day
- **Light / dark theme** — system-aware, togglable
- **Smooth scroll + tactile UI** — Lenis, GSAP, TiltCard perspective, MagneticButton, custom cursor

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11, FastAPI (async), SQLAlchemy 2.0 async, Alembic |
| Database | PostgreSQL 15 |
| Auth | JWT (python-jose) + bcrypt |
| AI — Vision | Ollama `llava` via `/api/chat` |
| AI — Text / Suggestions | Ollama `llama3.2` via `/api/chat` |
| Nutrition data | USDA FoodData Central REST API |
| Frontend | React 18, Vite, TypeScript, Zustand, React Query, React Router v6 |
| Motion | GSAP, Lenis, Framer Motion, Three.js |
| Dev environment | Docker Compose |

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — the only thing you need on your machine

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/RipunjG/Nutri-Flow.git
cd Nutri-Flow

# 2. Create your .env from the template
cp .env.example .env
# Edit .env and set DB_PASSWORD and SECRET_KEY

# 3. Start all services
docker compose up --build
```

> [!NOTE]
> The backend automatically runs `alembic upgrade head` on startup, so the database schema is applied without any manual steps.

### Pull AI models (first run only)

```bash
docker compose exec ollama ollama pull llava      # ~4.7 GB — meal photo analysis
docker compose exec ollama ollama pull llama3.2   # ~2.0 GB — text input + suggestions
```

Models are stored in a Docker volume and persist across restarts.

### Services

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger / OpenAPI | http://localhost:8000/docs |
| Ollama | http://localhost:11434 |

> [!IMPORTANT]
> Use `docker compose up backend -d` to restart the backend — **not** `docker compose restart backend`, which breaks Docker's internal DNS resolution.

## How It Works

### Meal logging pipeline

1. User submits a photo, voice transcript, or text description
2. `POST /meals/parse/*` sends it to Ollama — `llava` for images, `llama3.2` for text/voice
3. The LLM identifies food items and estimated portions
4. Each item is looked up in USDA FoodData Central; nutrients are scaled to the actual portion
5. If USDA can't find the item, the LLM's direct estimate is used (shown with an uncertainty badge)
6. The confirmed meal is saved; the daily score recalculates on next fetch

### Scoring (0–100)

| Category | Rule |
|---|---|
| Most nutrients (protein, vitamins, minerals) | `min(actual / target × 100, 100)` — more is better |
| Sodium | 100 if ≤ 2 300 mg; drops linearly above that |
| Calories, Fats, Carbohydrates | Rises to 100 at target, drops symmetrically above — 2× target = 0 |
| Vitamin A, D, Iron, Zinc, Selenium | Rises to 100 at RDA; stays 100 up to USDA Tolerable Upper Limit; drops above UL |

Score colours: `0–39` red · `40–69` amber · `70–84` lime · `85–100` green

### Lab overrides

`adjusted_target = (base_target × multiplier) + offset_value`

Useful when a doctor prescribes "+50% Vitamin D" (`multiplier: 1.5`) or "add 400 mg Magnesium" (`offset_value: 400`). Overrides are date-ranged and checked at query time.

## Environment Variables

```bash
# backend/.env (copy from .env.example)
DATABASE_URL=postgresql+asyncpg://postgres:${DB_PASSWORD}@db:5432/nutrients_db
SECRET_KEY=          # JWT signing key, ≥ 32 chars
OLLAMA_BASE_URL=http://ollama:11434
IMAGE_UPLOAD_DIR=/app/uploads
MAX_IMAGE_SIZE_MB=10
USDA_API_KEY=        # optional — omit for ~1 000 unauthenticated requests/day
DB_PASSWORD=         # set a strong password
```

## API Overview

```
POST  /auth/register · /auth/login · /auth/refresh
GET   /users/me          PUT  /users/me

POST  /meals/parse/image   (multipart: file + optional context_file)
POST  /meals/parse/text    { text }
POST  /meals/parse/voice   { transcript }
POST  /meals              GET  /meals?date=YYYY-MM-DD
PUT   /meals/{id}         DELETE /meals/{id}

GET   /daily/{date}
GET   /daily/history?start=YYYY-MM-DD&end=YYYY-MM-DD

GET   /overrides          POST  /overrides
PUT   /overrides/{id}     DELETE /overrides/{id}

GET   /suggestions/{date}?dietary_filter=vegetarian
```

Full interactive docs at `/docs` when the backend is running.

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── routers/       # auth, meals, daily, overrides, suggestions, users
│   │   ├── services/      # ollama, usda, nutrition, scoring, suggestion, auth
│   │   ├── models/        # SQLAlchemy ORM models
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   └── utils/         # nutrient constants, parser, date helpers
│   └── alembic/           # database migrations
├── web/
│   └── src/
│       ├── pages/         # Dashboard, DailyDetail, LogMeal, Overrides, Profile
│       ├── components/    # ScoreGauge, NutrientProgressBar, SuggestionPanel, …
│       ├── store/         # Zustand: auth + background meal queue
│       └── api/           # typed Axios wrappers for every endpoint
└── docker-compose.yml
```

## Deployment

> [!NOTE]
> This project is built to run locally via Docker Compose. For a free portfolio deployment, a single VPS (e.g. Hetzner CX32 at ~$9/month) can host all services as-is. The frontend can be deployed separately to [Vercel](https://vercel.com) for free; the backend Ollama dependency makes fully serverless hosting impractical without swapping to an API-based LLM provider such as [Groq](https://groq.com).
