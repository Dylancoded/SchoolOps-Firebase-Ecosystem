# SchoolOps Firebase ecosystem

Firebase Hosting is configured for site `imperialeducentre` in project `btd-experts`; the Hosting URL will be `https://imperialeducentre.web.app` after the site exists. The built frontend is the Imperial public website with its portal at `/portal`. Cloud Functions provides the backend agent and connector boundary.

## Architecture

Firestore is the canonical durable store. Records are scoped by `tenantId` and `schoolId`, with collections for `portals`, `signals`, `findings`, `notifications`, `agentRuns`, and `audit`. A tenant is the organization boundary; a school is a separate site or branch inside that tenant. Imperial branches use `imperial-matoke` and `imperial-st-stephen`.

Connected sites send normalized events to `POST /api/portal-webhook` or write authorized signals through the portal SDK. The event includes the tenant, school, portal, event type, entity reference, recipients, and evidence payload. The backend stores the event, and a Firestore trigger runs the agent. The agent applies deterministic school policies first, then optionally asks the configured AI endpoint to rewrite the explanation. The AI cannot invent facts or mutate the source record.

## Realtime notification flow

1. Portals emit normalized signals into a school-scoped signal collection.
2. A Firestore trigger processes each signal, creates one idempotent finding, and resolves recipients from explicit `recipientUids` or school-role membership.
3. The fan-out layer creates a durable notification document for each recipient and channel. External delivery remains `queued` until a connector acknowledges it.
4. The event is also written to Realtime Database at `live/{tenantId}/{schoolId}/{uid}/{notificationId}`. Each portal subscribes only to its authenticated user's path.
5. A portal acknowledges a notification through `/api/notifications/delivered` with a Firebase ID token. The backend verifies the token, checks notification ownership, and marks the Firestore and RTDB records delivered/read.
6. Offline notifications remain in Firestore; on reconnect the portal reads the inbox and resumes the RTDB listener. Deterministic event IDs prevent duplicate processing.
7. A five-minute scheduled sweep retries unprocessed signals.

## Local setup

The local preview uses the Imperial source server for the website and portal, plus Firebase emulators for the shared signal pipeline. Install dependencies and copy the local-only environment templates:

```powershell
pnpm install
pnpm --dir integrations/imperialschool/source install
npm --prefix functions ci
```

Install the Firebase CLI and a Java runtime supported by the Firebase Emulator Suite, then copy local-only settings:

```powershell
Copy-Item .secret.local.example .secret.local
Copy-Item integrations/imperialschool/source/.env.example integrations/imperialschool/source/.env
```

Replace the example `PORTAL_WEBHOOK_SECRET` in both copied files with the same random local-only value. Then start the emulator suite and website in separate terminals:

```powershell
pnpm firebase:local
pnpm dev:imperial
```

Review the Imperial website and portal at `http://localhost:3000`, and the Emulator UI at `http://localhost:4000`. Portal demo actions are signed server-side and forwarded to the Functions emulator; inspect Firestore under `tenants/imperialeducentre/schools/{imperial-matoke|imperial-st-stephen}/signals` and `findings`. The local preview never deploys or writes to the remote Firebase project. Do not use real student information in this demo.

The static Firebase Hosting emulator is available on port `5000` after the build, but demo tRPC endpoints are served by the Imperial development server on port `3000`. Production portal authentication and Firebase client integration are still required before deploying the portal. Do not place service-account JSON files, production webhook secrets, or AI keys in the repository.

## Imperial portal data layout

Imperial operational records are planned for Realtime Database under `tenants/imperialeducentre/schools/{schoolId}/portalData`, with `schoolId` set to `imperial-matoke` or `imperial-st-stephen`. The initial branches contain metadata only; demo student, grade, attendance, and payment fixtures are not copied into production. Firestore remains the canonical store for the shared signal/finding/notification agent pipeline. RTDB rules require Firebase Auth tenant/school claims for reads and deny direct client writes; trusted write endpoints and the email/password sign-in flow must be completed before the portal is opened.

## Firebase deployment

Use Firebase project `btd-experts`. Check whether Hosting site `imperialeducentre` already exists:

```bash
firebase hosting:sites:list --project btd-experts
```

If it does not, create it before the first deployment:

```bash
firebase hosting:sites:create imperialeducentre --project btd-experts
```

The first release is public-site-only. Build and deploy only Hosting:

```bash
pnpm build:static
firebase deploy --only hosting --project btd-experts
```

The production `/portal` route is gated until authentication and data access are complete. This static-only Hosting configuration does not route `/api/**` to a Cloud Function. The existing RTDB rules in Firebase remain deny-all; the draft repository rules are not ready to deploy because their membership expressions must first be made compatible with RTDB rules syntax and the auth claims/data model.

Enable Authentication, Cloud Firestore, Realtime Database, Storage, and configure function secrets before a later backend deployment. Deploy functions and database rules only after production portal authentication, claim provisioning, trusted write endpoints, and rules tests are complete:

```bash
firebase functions:secrets:set PORTAL_WEBHOOK_SECRET
firebase functions:secrets:set AI_AGENT_API_KEY
firebase deploy --only functions,database --project btd-experts
```

Set `AI_AGENT_BASE_URL` through the Functions parameter flow to an OpenAI-compatible server you control. If it is empty, the agent produces deterministic findings and notifications. Set budget alerts and spend caps before production traffic.

## Portal connector contract

Each portal connector provides a stable `portalId`, Firebase Auth UID, tenant and school IDs, and a mapping from native records to `attendance.below`, `fee.due`, `grade.below`, `portal.notice`, `portal.action`, and `sync.error`. For portal webhooks, compute an HMAC-SHA256 signature over the exact JSON body and send it in `x-schoolops-signature`. Keep the webhook secret in Firebase Secret Manager, never in the browser.

The Imperial local source is a UI prototype with public demo mutations. Its local-only server bridge signs and forwards grade, payment, assignment, and trip events to the Functions emulator; the signing secret is never sent to the browser. Before production, replace the mock role switcher with Firebase Auth and route these actions through authenticated Firebase functions or Firestore writes governed by the supplied rules. The same adapter shape can then be implemented for future school sites.

## Production boundary

This repository is configured for project ID `btd-experts` and Hosting site ID `imperialeducentre`, but contains no production service-account keys, webhook secret, or AI key. Confirm the project and create/verify the Hosting site before deployment. Until production portal authentication and the complete connector are implemented, do not deploy the demo portal as a production system. External channels remain queued until their connectors acknowledge delivery.

## Official Firebase references

[Firebase Hosting](https://firebase.google.com/docs/hosting), [TypeScript Cloud Functions](https://firebase.google.com/docs/functions/typescript), [Firestore role-based access](https://firebase.google.com/docs/firestore/solutions/role-based-access), [Realtime Database](https://firebase.google.com/docs/database), and [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans).
