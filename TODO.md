# SchoolOps Institutional Management — Outcomes

## Authenticated, tenant-scoped institutional workspace

- Use real Manus OAuth authentication and persistent managed database records; do not bypass authentication in development or create fake sessions.
- Support configurable institution context: school name, academic year and term, grading scale, timezone, and custom school instructions.
- Support authenticated users with full name, role (Admin, Teacher, Student, Parent), and organization or tenant ID.
- Scope every data access and mutation to the active organization ID and never query or modify data across tenants.
- Never expose raw SQL, internal database IDs, or system error codes to the user.

## Role-based navigation and access enforcement

- Administrators can view, edit, and audit financial records, institutional schedules, teacher allocations, and aggregate student data.
- Teachers can access gradebooks, class attendance sheets, and curriculum materials for assigned classes but cannot view other teachers' payroll records or unassigned student administrative files.
- Students and parents can view personal attendance logs, report cards, fee balances, and course schedules and cannot access internal staff notes, disciplinary flags, or other students' records.
- When access is denied, show a polite role-specific message that explains the current role does not grant permission.

## Academic and operational records

- Provide dashboard metrics, student and class management, attendance, gradebook and grading-scale handling, schedules, fees and financial records, and audit logs.
- When a requested student update is ambiguous, require a lookup or clarifying identifier such as admission number or grade level before mutating a record.
- Display grading data according to the active configured grading scale.
- Provide a configurable assistant interface for authorized operational queries using professional, objective, supportive language.

## Working interface and delivery

- Provide a responsive operations workspace with role-aware navigation, summary metrics, data registers, clear status signals, and configuration surfaces.
- Label synthetic demo data and keep institution-specific values configurable until the school supplies its own data and policies.
- Serve `/manus-routes.json` with the complete page route set for `/`, `/students`, `/academics`, `/attendance`, `/finance`, `/schedule`, `/audit`, `/settings`, and `/agent`.
- Keep TypeScript diagnostics enabled, pass the project typecheck, and produce a successful production build.

## AI agent monitoring and controlled operations

- Provide an administrator-only AI Agent control center that evaluates authorized attendance, fee, and grade records against configurable policies, creates explainable findings, deduplicates repeated findings, and records monitor runs.
- Use the server-side built-in `gpt-5-mini` model for grounded agent analysis and assistant answers; the agent must use only authorized records, must not invent data, and must not claim that a record changed or a notification was delivered unless that operation completed.
- Queue audience-aware notifications for Parent, Student, Accounts, Admin, and Staff channels. In-app notifications may be marked sent; external portal channels must remain simulated or queued until a verified connector and protected credential are configured.
- Generate durable reports containing a summary, findings, recommendations, records scanned, and run status; surface reports and results in the administrator control center.

## Portal connector and realtime boundary

- Model Parent, Student, Accounts, Admin, and Staff portal connections with endpoint metadata, connection status, sync metadata, and protected-credential status without storing credentials in application source or exposing them to the browser.
- Provide a protected server-sent event stream for administrator alert, report, and monitor-completion events, while retaining durable database records as the source of truth and refetching the control plane on a short interval.
- Keep actual external portal/database synchronization pending until documented endpoints, field mappings, authentication method, and authorized credentials are supplied; do not claim a live integration before verification.
- Include the `/agent` page in the managed route manifest and preserve passing diagnostics, database migration, runtime health, and production build checks.

## Firebase ecosystem package

- Provide a Firebase Hosting, Cloud Functions, Firestore, Realtime Database, Storage, emulator, and rules configuration that can be deployed from a local checkout without committed Firebase credentials.
- Use `tenantId` and `schoolId` as the mandatory isolation boundary so Imperial School and two future school websites can share the backend without cross-school reads or writes.
- Preserve the supplied Imperial School website and portal source under `integrations/imperialschool/source`, and document the mapping of the Matoke and St. Stephen branches to stable Firebase school IDs.
- Provide a reusable portal SDK for Firebase Auth, durable inbox subscriptions, low-latency realtime notification subscriptions, normalized signal emission, and notification acknowledgement.
- Process portal signals through Cloud Functions triggers and scheduled retries. Create idempotent findings, queue audience-specific notifications, fan out events to Realtime Database, and retain Firestore as the durable source of truth.
- Keep external portal, email, and SMS delivery queued until a verified connector acknowledges delivery; never claim delivery solely because a notification record was created.
- Provide local emulator and Firebase deployment instructions, budget/spend-control guidance, and a downloadable archive containing the source, rules, functions, SDK, and Imperial connector mapping.
