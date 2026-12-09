import { createHmac, randomUUID } from "node:crypto";
import type { BranchId } from "../shared/schoolData";

type EventType =
  | "attendance.below"
  | "fee.due"
  | "grade.below"
  | "portal.notice"
  | "portal.action"
  | "sync.error";

const schoolIds: Record<BranchId, string> = {
  matoke: "imperial-matoke",
  ststephen: "imperial-st-stephen",
};

export async function publishImperialSignal(input: {
  branch: BranchId;
  eventType: EventType;
  entityType: string;
  entityRef: string;
  payload: Record<string, unknown>;
}) {
  const endpoint = process.env.PORTAL_WEBHOOK_URL;
  const secret = process.env.PORTAL_WEBHOOK_SECRET;
  if (!endpoint && !secret) return;
  if (!endpoint || !secret) {
    throw new Error("Both PORTAL_WEBHOOK_URL and PORTAL_WEBHOOK_SECRET are required to connect Firebase.");
  }
  const parsedEndpoint = new URL(endpoint);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(parsedEndpoint.hostname)) {
    throw new Error("The demo portal bridge may only send events to a local Firebase emulator.");
  }

  const signal = {
    tenantId: "imperialeducentre",
    schoolId: schoolIds[input.branch],
    portalId: "imperial-school",
    eventId: randomUUID(),
    eventType: input.eventType,
    entityType: input.entityType,
    entityRef: input.entityRef.slice(0, 180),
    payload: input.payload,
  };
  const body = JSON.stringify(signal);
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", "x-schoolops-signature": signature },
    body,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Firebase portal webhook rejected the event with status ${response.status}.`);
  }
}
