import type { Timestamp } from "firebase-admin/firestore";

export type PortalType = "parent" | "student" | "accounts" | "admin" | "staff";
export type SchoolRole = "admin" | "staff" | "teacher" | "student" | "parent" | "accounts";
export type SignalType = "attendance.below" | "fee.due" | "grade.below" | "portal.notice" | "portal.action" | "sync.error";

export type PortalSignal = {
  tenantId: string;
  schoolId: string;
  portalId: string;
  eventId: string;
  eventType: SignalType;
  entityType: string;
  entityRef: string;
  recipientUids?: string[];
  audienceRoles?: SchoolRole[];
  payload: Record<string, unknown>;
  sourceTimestamp?: string;
};

export type StoredSignal = PortalSignal & {
  createdAt: Timestamp;
  processed?: boolean;
};

export type AgentFinding = {
  tenantId: string;
  schoolId: string;
  signalId: string;
  eventType: SignalType;
  severity: "info" | "warning" | "critical";
  title: string;
  summary: string;
  evidence: Record<string, unknown>;
  recommendedAction: string;
  status: "new" | "acknowledged" | "resolved";
  createdAt: Timestamp;
};

export type PortalNotification = {
  tenantId: string;
  schoolId: string;
  findingId: string;
  recipientUid: string;
  audience: SchoolRole;
  channel: "portal" | "in_app" | "email" | "sms";
  title: string;
  body: string;
  status: "queued" | "delivered" | "failed";
  createdAt: Timestamp;
  deliveredAt?: Timestamp;
};
