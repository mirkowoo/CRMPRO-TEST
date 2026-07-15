# CRM Pro — Open Source CRM Template

A full-featured CRM built with **React + TypeScript + Vite**, backed by **Praxsuite** for data storage, authentication, and role-based access control.

## Features

- **Dashboard** — KPI cards, pipeline chart, recent activity
- **Leads** — Full CRUD table with status tracking
- **Contacts** — Contact management linked to accounts
- **Accounts** — Company directory with revenue tracking, customer 360 panel
- **Opportunities** — Kanban board with pipeline stages
- **Activities** — Tasks, calls, and meetings linked to contacts/accounts/opportunities
- **Quotes** — CPQ-lite quoting with line items and an approval lifecycle
- **Sequences** — Outbound cadences with per-step progress
- **Forecasts** — Per-rep commit/best-case/pipeline rollups
- **Reports** — Charts and performance metrics
- **Settings** — Profile, user management, notifications, security
- **Dark/Light theme** toggle
- **Role-based access** — admin, sales_agent, viewer (read-only)
- **Real authentication** — End-user login via Praxsuite Gateway

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/your-org/crm-pro.git
cd crm-pro

# 2. Install dependencies
npm install

# 3. Configure your Praxsuite workspace
cp .env.example .env
# Edit .env with your workspace ID and API key

# 4. Start dev server
npm run dev
```

## Praxsuite Setup

This project uses [Praxsuite](https://praxsuite.com) as its backend. You need:

1. **Create a workspace** at [portal.praxsuite.com](https://portal.praxsuite.com)
2. **Create tables**: `CRM Leads`, `CRM Contacts`, `CRM Accounts`, `CRM Opportunities`, `CRM Activities`, `CRM Products`, `CRM Quotes`, `CRM Quote Line Items`, `CRM Sequences`, `CRM Sequence Steps`, `CRM Forecasts`
3. **Create roles**: `admin`, `sales_agent`, `viewer`
4. **Create end users** and assign roles
5. **Generate an API key** and put it in `.env`

### Table Schema

| Table | Columns |
|-------|---------|
| CRM Leads | Name, Company, Status, Source, Email, Phone, Owner, Notes |
| CRM Contacts | Name, Account (→CRM Accounts), Email, Phone, Title, Last Activity |
| CRM Accounts | Name, Industry, Employees, Revenue, Website |
| CRM Opportunities | Name, Account (→CRM Accounts), Stage, Amount, Close Date, Probability, Owner |
| CRM Activities | Subject, Type (status), Status (status), Priority (status), Due Date, Owner, Contact (→CRM Contacts), Account (→CRM Accounts), Opportunity (→CRM Opportunities), Notes, Completed |
| CRM Products | Name, Family, Price, Billing, Description |
| CRM Quotes | Quote Number, Account (→CRM Accounts), Opportunity (→CRM Opportunities), Status (status), Amount, Expiry Date, Owner, Terms |
| CRM Quote Line Items | Line Item, Quote (→CRM Quotes), Product (→CRM Products), Quantity, Unit Price |
| CRM Sequences | Name, Persona, Status (status), Owner, Active Prospects, Completion Rate |
| CRM Sequence Steps | Title, Sequence (→CRM Sequences), Day, Channel (status), Pending Count, Done Count |
| CRM Forecasts | Rep, Commit, Best Case, Pipeline, Closed Won, Target, Coverage |

`Owner` is kept as free text everywhere rather than a relation to a Users table: Praxsuite already has its own workspace user/role system, so a CRM-specific Users table would just duplicate it.

### Data layer notes

Relation ("Table") columns come back from PraxQL as `[{ Id, Record }]`, and status/single-select columns come back as `{ Id, Name, Color, Position }`. `src/hooks/useData.ts` flattens both generically (`flattenPraxRow`) into plain `<Field>` (display value) + `<Field>Id` (linked row id) so every page can keep treating rows as flat objects. Quote line items and sequence steps live in their own tables and are joined client-side into `Quote.Items[]` / `Sequence.Steps[]` by `useQuotes()` / `useSequences()`.

### Roles

| Role | Access |
|------|--------|
| `admin` | Full read/write access, user management |
| `sales_agent` | Read/write on CRM data |
| `viewer` | Read-only access to all CRM data |

### Demo Credentials

| User | Email | Password | Role |
|------|-------|----------|------|
| Admin | admin@crmpro.demo | CrmPro2026! | admin |
| Sales Agent | carlos@crmpro.demo | CrmPro2026! | sales_agent |
| Viewer | viewer@crmpro.demo | CrmPro2026! | viewer |

## Architecture

```
src/
├── lib/praxsuite.ts          # Praxsuite Gateway API client (PraxQL + Auth)
├── context/AuthContext.tsx    # Authentication & role-based access context
├── hooks/useData.ts          # Data hooks for each CRM table
├── components/
│   ├── Sidebar.tsx            # Navigation sidebar
│   ├── Header.tsx             # Top header with search, theme, notifications
│   ├── NewRecordModal.tsx     # Create new record modal
│   └── Icons.tsx              # SVG icon components
├── pages/
│   ├── LoginPage.tsx          # Login form (Praxsuite end-user auth)
│   ├── DashboardPage.tsx      # KPI dashboard
│   ├── LeadsPage.tsx          # Leads table
│   ├── ContactsPage.tsx       # Contacts table
│   ├── AccountsPage.tsx       # Accounts table
│   ├── OpportunitiesPage.tsx  # Kanban board
│   ├── ActivitiesPage.tsx     # Tasks/calls/meetings
│   ├── QuotesPage.tsx         # CPQ-lite quoting
│   ├── SequencesPage.tsx      # Outbound cadences
│   ├── ForecastsPage.tsx      # Per-rep pipeline rollups
│   ├── ReportsPage.tsx        # Reports & charts
│   └── SettingsPage.tsx       # Settings panel
└── App.tsx                    # Root app with routing & theme
```

## Automation recommendations (not yet built)

These gaps were identified while wiring the data layer to real tables. None of them are implemented: they need a business-logic decision first (e.g. exactly what "Qualified" should create), so treat this as a backlog, not a spec.

- **Lead to Contact/Opportunity conversion.** Leads have a `Status` field (New/Contacted/Qualified) but nothing acts on it. A `Qualified` lead should presumably create a Contact (and optionally an Opportunity), matching the conversion flow typical of other CRMs.
- **Opportunity stage-change alert.** `OpportunitiesPage`'s Kanban columns are derived client-side from `Probability` (`probToStage()`); nothing ever writes to the real `Stage` column, so there's no event to hook an automation to yet. Settings already advertises "Oportunidad actualizada, cambios de etapa" as a notification preference.
- **Overdue-task reminder.** `CRM Activities` has `Due Date` and `Completed`; nothing currently alerts when a task passes its due date unfinished. Settings advertises "Tareas vencidas" for this.
- **Weekly pipeline digest.** The existing `Daily Pipeline Digest` automation (`VITE_AUTOMATION_PIPELINE_DIGEST`) already covers this on a schedule; it's intentionally not triggered from the frontend. Settings' "Reporte semanal" preference maps to this one.

## Read-Only Validation

Users with the `viewer` role:
- Can view all CRM data (leads, contacts, accounts, opportunities, reports)
- Cannot create, edit, or delete records
- See a "Solo lectura" badge instead of the "Nuevo" button
- Cannot access the new record modal
- Profile fields are read-only

## License

MIT
