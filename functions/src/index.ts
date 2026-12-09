import "firebase-functions/logger";
import { createHmac, timingSafeEqual } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { defineSecret } from "firebase-functions/params";
import { z } from "zod";
import { auth, db, schoolCollection, userDoc } from "./firestore.js";
import { AI_AGENT_API_KEY, processPendingSignals, processSignal } from "./agent.js";
import { markNotificationDelivered } from "./notifications.js";
import type { StoredSignal } from "./types.js";
import type { Request, Response } from "express";

initializeApp();

const PORTAL_WEBHOOK_SECRET = defineSecret("PORTAL_WEBHOOK_SECRET");
const portalSignalSchema = z.object({
  tenantId: z.string().min(1).max(120),
  schoolId: z.string().min(1).max(120),
  portalId: z.string().min(1).max(120),
  eventId: z.string().min(1).max(180),
  eventType: z.enum(["attendance.below", "fee.due", "grade.below", "portal.notice", "portal.action", "sync.error"]),
  entityType: z.string().min(1).max(80),
  entityRef: z.string().min(1).max(180),
  recipientUids: z.array(z.string().min(1)).max(100).optional(),
  audienceRoles: z.array(z.enum(["admin", "staff", "teacher", "student", "parent", "accounts"])).max(10).optional(),
  payload: z.record(z.string(), z.unknown()).default({}),
  sourceTimestamp: z.string().optional(),
});

function rawBody(req: Request) {
  return JSON.stringify(req.body ?? {});
}

function validSignature(body: string, signature: string | undefined, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const provided = Buffer.from(signature, "utf8");
  const actual = Buffer.from(expected, "utf8");
  return provided.length === actual.length && timingSafeEqual(provided, actual);
}

async function handlePortalWebhook(req: Request, res: Response) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST required" });
    return;
  }
  const body = rawBody(req);
  if (!validSignature(body, req.header("x-schoolops-signature"), PORTAL_WEBHOOK_SECRET.value())) {
    res.status(401).json({ error: "Invalid portal signature" });
    return;
  }
  const parsed = portalSignalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid portal event payload" });
    return;
  }
  const signal = parsed.data;
  await schoolCollection(signal.tenantId, signal.schoolId, "signals").doc(signal.eventId).set({ ...signal, processed: false, createdAt: new Date() }, { merge: true });
  res.status(202).json({ accepted: true, eventId: signal.eventId });
}

export const api = onRequest({ region: "us-central1", secrets: [PORTAL_WEBHOOK_SECRET] }, async (req, res) => {
  if (req.path === "/health" || req.path === "/api/health") {
    res.status(200).json({ status: "ok", service: "schoolops-firebase", realtime: true });
    return;
  }
  if (req.path.endsWith("/portal-webhook")) {
    await handlePortalWebhook(req, res);
    return;
  }
  if (req.path.endsWith("/notifications/delivered") && req.method === "POST") {
    if (!req.headers.authorization?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    try {
      const token = await auth.verifyIdToken(req.headers.authorization.slice(7));
      const payload = z.object({ tenantId: z.string(), schoolId: z.string(), notificationId: z.string() }).parse(req.body);
      const updated = await markNotificationDelivered(payload.tenantId, payload.schoolId, payload.notificationId, token.uid);
      res.status(updated ? 200 : 404).json({ updated });
    } catch {
      res.status(401).json({ error: "Invalid authentication" });
    }
    return;
  }
  res.status(404).json({ error: "Not found" });
});

export const portalWebhook = onRequest({ region: "us-central1", secrets: [PORTAL_WEBHOOK_SECRET] }, handlePortalWebhook);

export const onPortalSignalCreated = onDocumentCreated({ document: "tenants/{tenantId}/schools/{schoolId}/signals/{signalId}", region: "us-central1", retry: true, secrets: [AI_AGENT_API_KEY] }, async event => {
  const data = event.data?.data();
  if (!data || data.processed === true) return;
  await processSignal(data as StoredSignal);
});

export const runAgent = onCall({ region: "us-central1", secrets: [AI_AGENT_API_KEY] }, async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in to run the school agent.");
  if (request.auth.token.role !== "admin") throw new HttpsError("permission-denied", "Only administrators can run the school agent.");
  const processed = await processPendingSignals(100);
  return { processed };
});

export const provisionPortalUser = onCall({ region: "us-central1" }, async request => {
  if (!request.auth || request.auth.token.role !== "admin") throw new HttpsError("permission-denied", "Only administrators can provision portal users.");
  const input = z.object({ uid: z.string().min(1), tenantId: z.string().min(1), schoolIds: z.array(z.string().min(1)).min(1), role: z.enum(["admin", "staff", "teacher", "student", "parent", "accounts"]), linkedStudentIds: z.array(z.string()).default([]) }).parse(request.data);
  if (input.tenantId !== request.auth.token.tenantId) throw new HttpsError("permission-denied", "The user must belong to your organization.");
  await auth.setCustomUserClaims(input.uid, { tenantId: input.tenantId, schoolIds: input.schoolIds, role: input.role });
  await userDoc(input.uid).set({ tenantId: input.tenantId, schoolIds: input.schoolIds, role: input.role, linkedStudentIds: input.linkedStudentIds, updatedAt: new Date() }, { merge: true });
  return { success: true, uid: input.uid };
});

export const submitPortalSignal = onCall({ region: "us-central1" }, async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in before submitting a portal action.");
  const signal = portalSignalSchema.parse(request.data);
  if (signal.tenantId !== request.auth.token.tenantId || !Array.isArray(request.auth.token.schoolIds) || !request.auth.token.schoolIds.includes(signal.schoolId)) {
    throw new HttpsError("permission-denied", "This account is not assigned to the selected school.");
  }
  if (!["admin", "staff", "teacher", "accounts"].includes(String(request.auth.token.role))) {
    throw new HttpsError("permission-denied", "This portal role cannot submit operational signals.");
  }
  await schoolCollection(signal.tenantId, signal.schoolId, "signals").doc(signal.eventId).set({ ...signal, processed: false, submittedBy: request.auth.uid, createdAt: new Date() }, { merge: true });
  return { accepted: true, eventId: signal.eventId };
});

export const scheduledAgentSweep = onSchedule({ schedule: "every 5 minutes", region: "us-central1", timeZone: "UTC", secrets: [AI_AGENT_API_KEY] }, async () => {
  await processPendingSignals(100);
});
