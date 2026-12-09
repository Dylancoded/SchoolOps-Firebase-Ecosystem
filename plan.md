# SchoolOps Institutional Management — Implementation Plan

## Product scope

Build a real authenticated school operations workspace based on the provided institutional assistant prompt. The first usable release combines a role-aware dashboard with persistent, organization-scoped records for students, classes, attendance, gradebooks, schedules, finance, audit logs, and an assistant panel. Institution-specific values remain configurable; the initial interface uses `Northstar Academy`, academic year `2026–27`, term `Term 1`, grading scale `Standard percentage`, timezone `America/New_York`, and an explicit demo-data label.

The system uses the initialized Manus OAuth flow and managed MySQL database. No fake sessions or development bypasses are added. Every protected tRPC procedure resolves the authenticated user and filters by their active organization. The `users` record carries the institution role needed by the prompt (Admin, Teacher, Student, Parent); the existing platform admin role remains separate and is treated as an institutional Admin for the first owner account.

## Implementation approach

- Extend the Drizzle schema with organization settings and organization-scoped domain tables: students, classes, attendance records, grade entries, schedules, invoices, and audit events.
- Add database helpers for dashboard summaries, role-aware lists, settings, and safe mutations. Keep identifiers internal and return presentation-safe objects only.
- Add tRPC procedures for `dashboard`, `students`, `classes`, `attendance`, `gradebook`, `schedule`, `finance`, `audit`, `settings`, and `assistant`. Use protected procedures for all institutional data and explicit role guards for admin-only or teacher-write paths.
- Enforce ambiguous updates by requiring an admission number/student identifier rather than accepting a first-name-only update. Return a clear, professional denial when a role is out of scope.
- Build a single responsive app shell with a narrow left rail, warm paper-like canvas, editorial typography, compact data cards, role-aware navigation, and a command-style assistant drawer. The primary view is intentionally a working dashboard rather than a marketing page.
- Use synthetic seed/fallback records only when the organization has no records, and label them as demo data. Persist user-created settings and domain updates to the managed database.
- Keep the route manifest synchronized for `/`, `/students`, `/academics`, `/attendance`, `/finance`, `/schedule`, `/audit`, `/settings`, and `/agent`.

## Design direction

### Alternatives considered

- Swiss editorial operations desk (0.07): high-contrast typography, disciplined rules, and quiet data density.
- Soft campus notebook (0.06): gentle pastels, rounded modules, and more approachable student-facing language.
- Midnight command center (0.05): dark canvas, neon signals, and high-alert operational emphasis.

### Chosen movement: Swiss editorial operations desk

**Core principles:** make the security boundary visible; create calm hierarchy in dense data; privilege scanability over decoration; make every mutation feel deliberate.

**Color philosophy:** use parchment and graphite as the dependable institutional base, with one ownable saffron signal for active work and a muted teal for healthy academic progress. Reds are reserved for permissions and exceptions, not decoration.

**Layout paradigm:** a persistent left rail anchors context while a broad, asymmetrical working canvas moves from a single operational headline into a two-column evidence field. Tables align like printed registers, with generous margins and strong horizontal rules instead of card-grid repetition.

**Signature elements:** a saffron vertical “active line” on selected navigation; small uppercase record labels with ruled separators; compact status chips that read like registrar stamps.

**Interaction philosophy:** show the minimum information needed for the next authorized action, surface role boundaries before a user reaches a forbidden action, and use inline confirmations rather than hidden state changes.

**Animation:** short 160–220ms fades and horizontal easing for panels; no looping decoration. Table rows may lift by 1px on hover; assistant responses enter with a subtle upward reveal.

**Typography system:** use a high-contrast serif for section headlines and an efficient sans-serif for controls and data. The system fallback stack is `Georgia, Cambria, Times New Roman, serif` for display and `Inter, ui-sans-serif, system-ui, sans-serif` for interface text so the app remains self-contained.

**Brand essence:** a trustworthy operations desk for schools that turns policy into clear, role-safe action. Personality: exacting, calm, humane.

**Brand voice:** headlines are direct and composed; CTAs say exactly what will happen. Example lines: “Keep the term moving.” and “Review the register before you publish.”

**Wordmark & logo:** a simple monogram of two offset vertical rules forming an open “S”/ledger mark, paired with the `SchoolOps` wordmark.

**Signature brand color:** saffron `#D99A2B`, used only for active context and high-value actions.

## Project structure

- `client/src/App.tsx` — app shell, route state, authenticated loading boundary.
- `client/src/pages/Home.tsx` — dashboard, role-aware workspace sections, and AI Agent control center.
- `client/src/index.css` — design tokens, layout primitives, responsive rules.
- `drizzle/schema.ts` — users plus organization-scoped institutional and agent-control tables.
- `server/db.ts` — typed database access and organization-aware helpers.
- `server/routers.ts` — protected institutional and agent procedures.
- `server/agent.ts` and `server/agentStream.ts` — grounded monitoring, findings, reports, and realtime events.
- `firebase.json`, rules files, and `functions/` — Firebase Hosting, Cloud Functions, Firestore, Realtime Database, and Storage deployment boundary.
- `portal-sdk/` — reusable client integration for Imperial and future school portals.
- `integrations/imperialschool/` — Imperial source and connector mapping.
- `README.md`, `FIREBASE_DEPLOYMENT.md`, and `.firebaserc.example` — local build and deployment instructions.

## AI agent control-plane extension

SchoolOps includes an administrator-only agent control center backed by durable database records. The agent evaluates authorized attendance, fee, and grade signals against configurable policies; creates deduplicated, explainable findings; queues audience-aware in-app and portal-ready notifications; generates reports with findings and recommended next steps; and records each monitor run. The server-side LLM uses the available `gpt-5-mini` model and is instructed to ground all answers in authorized records and never mutate data implicitly.

The integration layer models Parent, Student, Accounts, Admin, and Staff portal connections with endpoint metadata and protected-credential status, but intentionally does not store credentials or claim external connectivity before the school supplies documented endpoints and authentication details. A protected SSE stream delivers live alert, report, and run-completion events to administrators, with the database remaining the durable source of truth.

## Firebase deployment architecture

Firebase is added as a local, deployable integration boundary rather than replacing the working SchoolOps preview runtime. Hosting serves the compiled frontend; Cloud Functions handles portal webhooks, authenticated notification acknowledgements, scheduled retries, and administrator-triggered agent runs. Firestore is the durable canonical store, and Realtime Database is the low-latency fan-out channel used by every signed-in portal.

The data model uses `tenantId` for the organization and `schoolId` for each school website or branch. Imperial maps its Matoke and St. Stephen branches to stable school IDs. Parent, Student, Accounts, Admin, and Staff portals subscribe only to their authenticated user path, while the agent writes findings and queued notifications through server-side functions. Two future schools can use the same signal contract and portal SDK without sharing tenant or school data.

The supplied Imperial source is preserved under `integrations/imperialschool/source` and the connector mapping is documented separately. The prototype's public role switcher and mock mutations remain clearly identified as migration work: production portal actions must use Firebase Auth, custom claims, school-scoped Firestore rules, and verified connector endpoints. The downloadable package intentionally excludes Firebase project IDs, service-account keys, webhook secrets, and AI keys.

## Build workflow

Use the initialized `web-db-user` stack for the existing preview. Run `pnpm dev`, apply additive schema changes with `pnpm db:push`, run `pnpm check` and `pnpm build`, and verify `/api/health` and `/manus-routes.json`. For Firebase, run `npm install` and `npm run build` inside `functions` and `portal-sdk`, use `firebase emulators:start` locally, then deploy with `firebase deploy` after configuring the project ID and Secret Manager values. Save the implementation to the canonical `main` remote; publication remains separate from checkpointing and will not be enabled automatically.
