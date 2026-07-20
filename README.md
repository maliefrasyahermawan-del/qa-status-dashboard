# QA Dashboard — Product Quality Status Determination

A full-stack Quality Assurance analytics + decision workflow system, rebuilt as a
portfolio project from a Power BI dashboard originally built during a Data Analyst
internship. Instead of a static mockup, this is a working app: a real PostgreSQL
database, a JWT-authenticated REST API, and a React dashboard on top — batches can be
registered, imported in bulk, and put through an actual approve/reject/quarantine
decision workflow with a full audit trail.

> All data (batches, reviewers, product catalog) is synthetic/generated for
> demonstration purposes — not real production or company data.

## What it does

- **Analytics dashboard** — six report tabs (Overview, Quality Status, Summary Reject,
  Summary Release, Tree Map, Duration) built with Recharts: KPI cards, donut charts,
  stacked bar charts, and a Status → Division → Department → Product Type → Product Name
  treemap, all recomputed live from whatever the filters currently return.
- **Decision workflow** — newly registered or imported batches start as `Pending`. A
  reviewer picks them up from the **Decisions** queue and approves them as `Release`,
  `Reject` (with a reason), or `Karantina` (with a reason), leaving a full audit record
  of who decided what and when.
- **Auth & roles** — email/password login (bcrypt-hashed, JWT sessions) with three roles:
  `admin`, `qa_lead`, `reviewer`.
- **Bulk import** — upload a `.csv` or `.xlsx` file, get a preview before committing,
  bulk-insert via the API with per-row validation (duplicates and bad rows are reported,
  not silently dropped).
- **Export** — download the current (filtered) view as an Excel workbook or a PDF report.
- **Cascading filters** — Division → Department → Product Type → Product Name narrow each
  other based on what's actually in the dataset, instead of four independent dropdowns.

## Tech stack

| Layer     | Stack                                                              |
| --------- | ------------------------------------------------------------------- |
| Frontend  | React 19, Vite, Recharts, SheetJS (import/export), jsPDF            |
| Backend   | Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs`                  |
| Database  | PostgreSQL (local), `pg` driver, hand-written SQL schema/migrations |

## Project structure

```
src/                    React frontend
  api/client.js         Fetch wrapper + JWT handling
  auth/AuthContext.jsx  Login/session state
  pages/                One file per dashboard tab
  components/           Charts, filter bar, modals, tables
  data/, utils/          Shared catalog + client-side aggregation helpers

server/                 Express backend
  src/routes/           auth.js, batches.js
  src/middleware/       JWT auth + role guard
  src/seed.js            Seeds ~1,740 demo batches + demo user accounts
  schema.sql             Table definitions (users, batches, audit_log)
```

## Getting started

### 1. Database

Create a PostgreSQL database and a dedicated app role, then apply the schema:

```bash
psql -U postgres -c "CREATE ROLE qa_app WITH LOGIN PASSWORD 'your-password';"
psql -U postgres -c "CREATE DATABASE qa_dashboard OWNER qa_app;"
psql -U qa_app -d qa_dashboard -f server/schema.sql
```

### 2. Backend

```bash
cd server
cp .env.example .env   # fill in your Postgres credentials + a random JWT_SECRET
npm install
npm run seed            # wipes and repopulates users + ~1,740 demo batches
npm run dev              # starts the API on http://localhost:4000
```

### 3. Frontend

```bash
npm install
npm run dev              # starts the app on http://localhost:5173
```

### 4. Sign in

Demo accounts (also shown on the login screen):

| Role     | Email                              | Password     |
| -------- | ----------------------------------- | ------------- |
| admin    | `admin@qadash.local`                | `Admin123!`   |
| qa_lead  | `qalead@qadash.local`               | `QaLead123!`  |
| reviewer | `aisyah.putri@qadash.local` (etc.)  | `Reviewer123!`|

## Notes on a couple of bugs found while building this

- **Date handling** uses **local** `Date` getters end-to-end rather than
  `toISOString()`-based extraction, to avoid an off-by-one-day/year bug that shows up in
  any timezone ahead of UTC (a `new Date(y, m, d)` local-midnight value shifts to the
  previous calendar day when read back via `toISOString()`).
- **Every async Express route is wrapped** in `server/src/utils/asyncHandler.js` —
  Express 4 does not forward rejected promises to its error middleware on its own, so an
  unwrapped handler can take down the whole process on a single failed query.

## License

MIT — feel free to reuse any part of this for your own portfolio.
