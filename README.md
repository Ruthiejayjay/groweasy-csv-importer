# RowCraft: Universal AI CSV Cleaner & Mapper

An AI-powered CSV cleaning, normalization, and schema-mapping workspace that handles **any** arbitrary CSV export (CRM leads, e-commerce orders, inventory sheets, spreadsheets, or messy custom exports) using a fast hybrid Gemini + deterministic transformation engine, backed by PostgreSQL and Clerk authentication.

## How it works

1. **Authenticate:** Sign in via Clerk (`@clerk/nextjs` + `@clerk/express`) so every import is scoped to your account and persisted in PostgreSQL.
2. **Upload & Preview:** Drag & drop or browse for any `.csv` file. The file is parsed client-side first (no network call) so you can inspect raw headers and rows, choose a schema mode (**Auto-Clean**, **CRM Leads**, **E-commerce Orders**, **Product Inventory**, or **Custom**), and toggle deduplication.
3. **AI Schema Planning (1 Fast Call):** On confirmation, the backend profiles every column (non-empty counts, cardinality, distinct category values, and sample rows) and makes a single schema-constrained Gemini call (`thinkingBudget: 0`) to produce a structured `TransformPlan`.
4. **Deterministic Transformation:** `transformEngine.ts` applies the plan across all rows in milliseconds (normalizing whitespace, emails, phone numbers, currencies, ISO dates, booleans, and inconsistent category labels), tracking every cleaned cell and skipping only genuinely empty, duplicate, or rule-violating rows.
5. **Bulk Persistence & Results:** Cleaned rows (`JSONB`) and metadata are bulk-inserted into PostgreSQL in 500-row chunks, and the frontend renders the AI data quality report, KPIs, and dynamic output table.

## Project structure

```text
groweasy-csv-importer/
  backend/                          Express 5 + TypeScript API
    src/
      db/                           pool.ts, schema.ts, importRepository.ts (bulk JSONB persistence)
      middleware/                   requireAuth.ts (Clerk JWT verification)
      routes/                       import.ts (GET /api/presets, POST /api/import)
      services/                     csvService, aiPlannerService, transformEngine
      services/__tests__/           Vitest unit tests
      types/                        schema.ts, importResult.ts
      utils/                        errors.ts, batchRetry.ts
      server.ts
  frontend/                         Next.js 16 (App Router, Tailwind CSS v4)
    app/                            page.tsx, layout.tsx, sign-in/, sign-up/
    components/                     UploadZone, PreviewTable, ProgressBar, ResultsTable, ThemeToggle
    lib/                            types.ts
    proxy.ts                        Next.js 16 Clerk route protection
  docker-compose.yml                PostgreSQL 16 + backend + frontend
  README.md
```

## Tech stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Papa Parse, Clerk (`@clerk/nextjs`)
- **Backend:** Node.js, Express 5, TypeScript, `@clerk/express`, `csv-parse`, `multer` (CSV-only, 10MB limit)
- **Database:** PostgreSQL 16 (`pg` with parameterized chunked bulk inserts and `JSONB` row storage; works with local Docker Postgres or hosted Neon/Supabase)
- **AI:** Google Gemini (`gemini-2.5-flash`) via `@google/genai` with strict JSON `responseSchema` and `thinkingBudget: 0`
- **Testing:** Vitest
- **Containerization:** Docker, Docker Compose

## Local setup

### 1. Start PostgreSQL

```bash
docker compose up -d postgres
```

*(Note: `docker-compose.yml` exposes Postgres on host port `5433` by default to avoid colliding with a local Postgres instance on `5432`.)*

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Add DATABASE_URL, GEMINI_API_KEY, CLERK_PUBLISHABLE_KEY, and CLERK_SECRET_KEY to .env
npm run dev
```

Runs on **http://localhost:4000**. Confirm health and DB status with `curl http://localhost:4000/health`.

### 3. Frontend

```bash
cd frontend
npm install
# Create frontend/.env.local with your API URL and Clerk keys (see table below)
npm run dev
```

Runs on **http://localhost:3000**.

## Full stack with Docker

```bash
docker compose up --build
```

- Frontend: **http://localhost:3000**
- Backend: **http://localhost:4000**
- PostgreSQL: **localhost:5433**

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Express server port | `4000` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:3000` |
| `DATABASE_URL` | PostgreSQL connection string (SSL auto-enabled for non-localhost URLs) | *(required)* |
| `CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key (`pk_...`) | *(required)* |
| `CLERK_SECRET_KEY` | Clerk Secret Key (`sk_...`) | *(required)* |
| `GEMINI_API_KEY` | Gemini API key | *(required)* |
| `GEMINI_MODEL` | Gemini model name | `gemini-2.5-flash` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL (no trailing `/api`) | `http://localhost:4000` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key (`pk_...`) | *(required)* |
| `CLERK_SECRET_KEY` | Clerk Secret Key (`sk_...`) | *(required)* |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in route | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Sign-up route | `/sign-up` |

## API

### `GET /health`
Returns server, database, and AI provider readiness:
```json
{ "status": "ok", "dbConnected": true, "providerConfigured": true }
```

### `GET /api/me` *(Authenticated)*
Verifies the Clerk `Authorization: Bearer <token>` header and returns `{ "userId": "..." }`.

### `GET /api/presets`
Returns the available schema presets (`auto`, `crm_leads`, `ecommerce_orders`, `product_inventory`).

### `POST /api/import` *(Authenticated)*
`multipart/form-data` with:
- `file` *(required)*: `.csv` file (max 10MB)
- `schemaMode` *(optional)*: `auto` (default), `crm_leads`, `ecommerce_orders`, `product_inventory`, or `custom`
- `customColumns` *(optional)*: JSON array or comma-separated target columns (when `schemaMode=custom`)
- `requiredFields` *(optional)*: JSON array or comma-separated required column keys
- `deduplicate` *(optional)*: `"true"` to skip exact duplicate cleaned rows

**Response**
```json
{
  "importId": "uuid",
  "fileName": "export.csv",
  "schemaMode": "auto",
  "columns": [{ "key": "email", "label": "Email", "sourceColumns": ["Email Address"], "type": "email" }],
  "aiSummary": {
    "detectedDomain": "Sales Pipeline",
    "summary": "Standardized 1,994 records and normalized dates and status labels.",
    "issuesDetected": ["Inconsistent date formats", "Mixed casing in status column"]
  },
  "imported": [{ "row": 1, "data": { "email": "alex@example.com" } }],
  "skipped": [],
  "totalRows": 1994,
  "totalImported": 1994,
  "totalSkipped": 0,
  "cellsCleaned": 412,
  "durationMs": 2840
}
```

**Error responses** follow a consistent shape:
```json
{ "code": "INVALID_CSV", "message": "Only .csv files are accepted" }
```
Error codes: `UNAUTHORIZED`, `NO_FILE_UPLOADED`, `INVALID_CSV`, `EMPTY_CSV`, `AI_EXTRACTION_FAILED`, `AI_PROVIDER_NOT_CONFIGURED`, `INTERNAL_ERROR`.

## Testing

```bash
cd backend
npm test
```

## Key design decisions

- **Hybrid schema-first AI architecture:** Instead of sending every row through an LLM in slow batches, Gemini inspects column profiles and 12 sample rows in a single schema-constrained call to generate a `TransformPlan`. TypeScript then transforms thousands of rows deterministically in milliseconds, making it roughly 80x faster and resilient to rate limits.
- **No rigid domain lock-in:** Auto-Clean preserves any CSV's natural schema and never drops rows for missing domain-specific fields, while presets and custom schemas remain one click away.
- **Dynamic `JSONB` + chunked bulk inserts:** Storing `cleaned_data` as `JSONB` lets PostgreSQL persist any CSV layout cleanly, and 500-row multi-value inserts keep remote Neon writes under a few hundred milliseconds.
- **Defense against hallucinated headers:** `aiPlannerService` validates every `sourceColumns` entry against the real CSV headers and falls back safely if needed.

## Roadmap

- [x] PostgreSQL persistence + Clerk authentication
- [x] Universal schema-first AI engine (works on any CSV in seconds)
- [ ] SaaS workspace shell & navigation (*New Import*, *Former Files*, *Schema Presets*)
- [ ] Built-in sample CSVs & interactive mapping preview
- [ ] Real-time SSE progress streaming
- [ ] Rich results explorer (search, filters, inline editing, CSV/JSON download)
- [ ] Former files history & re-export from PostgreSQL
