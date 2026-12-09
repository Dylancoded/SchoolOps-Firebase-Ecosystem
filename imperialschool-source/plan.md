# Imperial Educational Centre — implementation plan

## Product approach

Build a responsive React/Express/tRPC/Drizzle school website and operations prototype in the initialized Webdev starter. The first release is intentionally self-contained: public pages use real supplied brand assets and editorial content; portal views use realistic mock data and mock role selection so the interaction design can be reviewed without credentials or production records. The server exposes typed tRPC read and write-shaped procedures that can later be connected to the managed database without changing the UI contract.

## Design direction

### Considered styles
- Academic editorial / prospectus: 0.06 — confident typography, generous whitespace, institutional maroon.
- Modern campus utility: 0.08 — dashboard patterns and restrained functional color.
- Heritage athletic: 0.04 — crest-led, energetic, more collegiate than civic.

**Chosen direction: Academic editorial / prospectus.**

- **Design movement:** contemporary university prospectus with magazine-like page rhythm and a quiet operations console.
- **Core principles:** give the crest room to breathe; make hierarchy visible before decoration; pair warm white space with decisive maroon blocks; keep portal actions obvious and low-friction.
- **Color philosophy:** maroon communicates conviction and belonging, black gives the system a serious administrative spine, and white lets academic content feel calm. The supplied navy/yellow logo remains unchanged as the protected brand signature.
- **Layout paradigm:** offset editorial columns and full-bleed color bands instead of a generic centered card grid. Portal pages use a fixed left rail and a flexible reading canvas.
- **Signature elements:** thin gold rule lines echo the crest; oversized section numerals; small uppercase eyebrow labels with generous tracking.
- **Interaction philosophy:** every button should indicate a next step, not just an action. Role switching is immediate but clearly labeled as demo mode.
- **Animation:** restrained 180–260ms transitions, gentle lift on interactive cards, no looping motion that competes with reading.
- **Typography system:** Georgia/serif display headlines for institutional gravitas; Inter/system sans for navigation, labels and dashboard density. Uppercase micro-labels use 0.14em tracking.
- **Brand essence:** a disciplined, humane learning community for ambitious families who want academic rigor with visible care. Personality: composed, curious, exacting.
- **Brand voice:** direct, warm, quietly ambitious. Example lines: “A serious start for a life of learning.” / “See how Imperial helps every learner move forward.”
- **Wordmark & logo:** use the supplied crest lockup in its original navy/yellow treatment, paired with a small maroon wordmark in UI contexts rather than redrawing it.
- **Signature brand color:** Imperial Maroon `#68111d`.

## Application architecture

- `client/src/pages/Home.tsx`: public marketing site sections for Hero, About, Academics, Admissions, News and Contact.
- `client/src/pages/Portal.tsx`: responsive role-based mock portal with Admin, Teacher and Student/Parent modes.
- `shared/schoolData.ts`: shared types and representative data contracts for the portal and backend.
- `server/routers.ts`: public tRPC procedures for dashboard reads and mock write actions.
- `server/_core/index.ts`: existing Express runtime and health endpoint, retained as the deployment boundary.
- `client/public/manus-routes.json`: route manifest for the public site, 404 and portal.
- `app.config.ts`: project-level logo metadata using the durable uploaded crest URL.

## Branch model

Imperial operates two branches: Matoke and St. Stephen. The public site exposes a branch selector and a dedicated two-branch overview section. The portal keeps branch context in shared typed state, sends the selected branch to the tRPC overview procedure, and carries the active branch through metrics, activity, schedules, notices, payments and role-specific actions. The initial records remain representative demo data until the school supplies the production branch roster and addresses.

## Backend/data posture

Keep the initialized managed Server + Database resources enabled. The UI is mock-authenticated for this preview, while tRPC procedures mirror the future persistence boundaries: dashboard overview, grade updates, announcements, trips and payment records. The existing Drizzle users table remains available for later real authentication and relational tables can be added when the school approves its data model.

## Delivery workflow

Implement the responsive UI, run TypeScript checks and production build, start the configured development service, verify `/api/health` and `/manus-routes.json`, inspect desktop and mobile screenshots, then commit the project files and create a downloadable source archive.
