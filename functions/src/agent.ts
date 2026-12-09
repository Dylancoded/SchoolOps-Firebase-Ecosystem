import { FieldValue } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { db, now, schoolCollection } from "./firestore.js";
import { fanOutFinding } from "./notifications.js";
import type { AgentFinding, PortalSignal, SchoolRole, StoredSignal } from "./types.js";

export const AI_AGENT_API_KEY = defineSecret("AI_AGENT_API_KEY");
export const AI_AGENT_BASE_URL = defineString("AI_AGENT_BASE_URL", { default: "" });

const roleAudiences: Record<PortalSignal["eventType"], SchoolRole[]> = {
  "attendance.below": ["parent", "student", "teacher", "staff"],
  "fee.due": ["parent", "student", "accounts"],
  "grade.below": ["parent", "student", "teacher"],
  "portal.notice": ["parent", "student", "teacher", "staff"],
  "portal.action": ["admin", "staff"],
  "sync.error": ["admin", "staff"],
};

function deterministicFinding(signal: StoredSignal): AgentFinding {
  const payload = signal.payload;
  const type = signal.eventType;
  const severity = type === "sync.error" ? "critical" : type === "grade.below" || type === "fee.due" ? "warning" : "info";
  const title = type === "attendance.below" ? "Attendance needs review" : type === "fee.due" ? "Balance needs review" : type === "grade.below" ? "Assessment needs academic follow-up" : type === "sync.error" ? "Portal sync needs attention" : "New portal event";
  const summary = typeof payload.summary === "string" ? payload.summary : `The ${type} signal from ${signal.portalId} requires review in the authorized school workspace.`;
  const recommendedAction = type === "sync.error" ? "Review the connector status and retry the failed portal sync." : type === "fee.due" ? "Confirm the authoritative accounts record before sending a payment notice." : type === "grade.below" ? "Review the assessment with the assigned teacher before changing any grade." : "Review the event and follow the school's configured operational policy.";
  return {
    tenantId: signal.tenantId,
    schoolId: signal.schoolId,
    signalId: signal.eventId,
    eventType: type,
    severity,
    title,
    summary,
    evidence: { entityType: signal.entityType, entityRef: signal.entityRef, payload },
    recommendedAction,
    status: "new",
    createdAt: now(),
  };
}

async function aiEnhance(finding: AgentFinding) {
  const baseUrl = AI_AGENT_BASE_URL.value();
  const apiKey = AI_AGENT_API_KEY.value();
  if (!baseUrl || !apiKey) return finding;
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: "You are a cautious school operations analyst. Rewrite only the title, summary, and recommendedAction from the supplied finding. Do not invent facts, identifiers, recipients, or completed actions. Return JSON with title, summary, recommendedAction." },
          { role: "user", content: JSON.stringify(finding) },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (!response.ok) return finding;
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return finding;
    const rewritten = JSON.parse(content) as Partial<Pick<AgentFinding, "title" | "summary" | "recommendedAction">>;
    return { ...finding, title: rewritten.title || finding.title, summary: rewritten.summary || finding.summary, recommendedAction: rewritten.recommendedAction || finding.recommendedAction };
  } catch (error) {
    console.warn("[Firebase Agent] AI enhancement unavailable; using deterministic finding", String(error));
    return finding;
  }
}

export async function processSignal(signal: StoredSignal) {
  const signals = schoolCollection(signal.tenantId, signal.schoolId, "signals");
  const signalRef = signals.doc(signal.eventId);
  const findingRef = schoolCollection(signal.tenantId, signal.schoolId, "findings").doc(signal.eventId);
  const existingFinding = await findingRef.get();
  if (existingFinding.exists) return { created: false, findingId: signal.eventId };

  const finding = await aiEnhance(deterministicFinding(signal));
  await findingRef.create(finding);
  await signals.doc(signal.eventId).set({ processed: true, processedAt: FieldValue.serverTimestamp() }, { merge: true });
  const roles = signal.audienceRoles?.length ? signal.audienceRoles : roleAudiences[signal.eventType];
  const recipients = await fanOutFinding(signal, finding, roles);
  await schoolCollection(signal.tenantId, signal.schoolId, "agentRuns").add({
    type: "signal.processed",
    signalId: signal.eventId,
    findingId: signal.eventId,
    recordsScanned: 1,
    recipients,
    summary: finding.summary,
    createdAt: FieldValue.serverTimestamp(),
  });
  return { created: true, findingId: signal.eventId, recipients };
}

export async function processPendingSignals(limit = 50) {
  const snapshot = await db.collectionGroup("signals").where("processed", "==", false).limit(limit).get();
  let processed = 0;
  for (const doc of snapshot.docs) {
    await processSignal(doc.data() as StoredSignal);
    processed += 1;
  }
  return processed;
}
