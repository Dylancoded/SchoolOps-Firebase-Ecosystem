# Imperial Educational Centre + SchoolOps Firebase ecosystem

The Imperial public website and portal are served from `integrations/imperialschool/source`; the shared Firebase backend lives in `functions/`. In local development, “Open portal” opens the demo at `/portal`. Production keeps `/portal` gated until Firebase Authentication and the secured database integration are ready.

- `pnpm dev:imperial`: local Imperial site and demo portal at `http://localhost:3000`.
- `pnpm build:static`: build the Imperial site and portal into `dist/public/`.
- `pnpm firebase:local`: build the site and functions, then start the Firebase Emulator Suite for project `btd-experts`.
- `pnpm dev`: existing SchoolOps server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve the existing SchoolOps application.
- `pnpm check` / `pnpm test`: run type checking and tests.

## Local review

Install the root, Imperial source, and Functions dependencies once:

```powershell
pnpm install
pnpm --dir integrations/imperialschool/source install
npm --prefix functions ci
```

Install the Firebase CLI and a Java runtime supported by the Firebase Emulator Suite. Then copy the local-only environment templates:

```powershell
Copy-Item .secret.local.example .secret.local
Copy-Item integrations/imperialschool/source/.env.example integrations/imperialschool/source/.env
```

Replace the example `PORTAL_WEBHOOK_SECRET` in both copied files with the same random local-only value. Start `pnpm firebase:local` in one terminal and `pnpm dev:imperial` in another. Review the site and portal at `http://localhost:3000`; the Emulator UI is at `http://localhost:4000`. Portal demo actions are signed by the local server and sent to the Functions emulator, which writes signals and findings to the Firestore emulator. No secret is sent to the browser.

The local portal still uses representative sample records and demo role switching. Do not use it with real student data. Realtime Database is the planned operational store for Imperial portal records; Firestore remains the shared ecosystem's signals/findings store. The RTDB rules reserve branch-scoped paths, allow reads only for authenticated school members with the appropriate role, and deny client writes until trusted write endpoints are deployed. No sample student data is seeded into production.

Read [FIREBASE_DEPLOYMENT.md](FIREBASE_DEPLOYMENT.md) for the architecture and deployment checklist. Hosting is configured for site `imperialeducentre` in project `btd-experts`, giving `imperialeducentre.web.app` once that Hosting site exists. `pnpm firebase:local` never deploys to the remote project.
