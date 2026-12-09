# Imperial School connector

Imperial is the first school site in the shared ecosystem. Map the supplied portal's two branches to stable Firebase school IDs:

- `imperial-matoke` — source branch `matoke`
- `imperial-st-stephen` — source branch `ststephen`

Keep the source portal's `admin`, `teacher`, `accountant`, and `parent` experiences, but replace demo role switching with Firebase Auth and custom claims. Map the visible `accountant` role to the ecosystem's `accounts` authorization role. The supplied UI actions map to these normalized operations:

- Gradebook save → `grade.below` or a portal action signal after authoritative write.
- Assignment and trip publishing → `portal.notice`.
- Payment recording and fee balances → `fee.due` or a portal action signal after Accounts confirmation.
- Attendance exceptions → `attendance.below`.
- Sync and connector failures → `sync.error`.

Use `portal-sdk` from the repository root to subscribe each signed-in portal user to `live/{tenantId}/{schoolId}/{uid}` and to the durable Firestore notification inbox. Do not put the webhook secret, service account, AI key, or Firebase Admin credentials in the browser.

The two future school websites should receive their own stable `schoolId` values and `portalId` values, then reuse the same event types and notification flow. This avoids cross-school reads and keeps the AI agent's policy engine consistent while allowing different portal field mappings.
