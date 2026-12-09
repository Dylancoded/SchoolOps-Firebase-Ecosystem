import { getDatabase } from "firebase-admin/database";
import { FieldValue } from "firebase-admin/firestore";
import type { AgentFinding, SchoolRole, StoredSignal } from "./types.js";
import { db, now, schoolCollection, userDoc } from "./firestore.js";

const rtdb = getDatabase();

async function resolveRecipients(signal: StoredSignal, audienceRoles: SchoolRole[]) {
  if (signal.recipientUids?.length) {
    return signal.recipientUids.map(uid => ({ uid, role: "parent" as SchoolRole }));
  }
  const snapshot = await db.collection("users").where("tenantId", "==", signal.tenantId).where("schoolIds", "array-contains", signal.schoolId).get();
  return snapshot.docs
    .map(doc => ({ uid: doc.id, role: doc.data().role as SchoolRole }))
    .filter(item => audienceRoles.includes(item.role));
}

export async function fanOutFinding(signal: StoredSignal, finding: AgentFinding, audienceRoles: SchoolRole[], channels: Array<"portal" | "in_app" | "email" | "sms"> = ["portal", "in_app"]) {
  const recipients = await resolveRecipients(signal, audienceRoles);
  const notifications = schoolCollection(signal.tenantId, signal.schoolId, "notifications");
  const batch = db.batch();
  const realtimeWrites: Array<Promise<void>> = [];

  for (const recipient of recipients) {
    for (const channel of channels) {
      const notificationId = `${finding.signalId}_${recipient.uid}_${channel}`;
      const notificationRef = notifications.doc(notificationId);
      const payload = {
        tenantId: signal.tenantId,
        schoolId: signal.schoolId,
        findingId: finding.signalId,
        recipientUid: recipient.uid,
        audience: recipient.role,
        channel,
        title: finding.title,
        body: finding.summary,
        status: "queued" as const,
        createdAt: now(),
      };
      batch.set(notificationRef, payload, { merge: true });
      realtimeWrites.push(rtdb.ref(`live/${signal.tenantId}/${signal.schoolId}/${recipient.uid}/${notificationId}`).set({
        type: "agent.finding",
        findingId: finding.signalId,
        title: finding.title,
        body: finding.summary,
        severity: finding.severity,
        channel,
        createdAt: Date.now(),
        read: false,
      }));
    }
  }

  await batch.commit();
  await Promise.all(realtimeWrites);
  await schoolCollection(signal.tenantId, signal.schoolId, "audit").add({
    action: "agent.notification_fanout",
    signalId: signal.eventId,
    findingId: finding.signalId,
    recipientCount: recipients.length,
    channels,
    createdAt: FieldValue.serverTimestamp(),
  });
  return recipients.length;
}

export async function markNotificationDelivered(tenantId: string, schoolId: string, notificationId: string, uid: string) {
  const ref = schoolCollection(tenantId, schoolId, "notifications").doc(notificationId);
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.data()?.recipientUid !== uid) return false;
  await ref.update({ status: "delivered", deliveredAt: FieldValue.serverTimestamp() });
  await rtdb.ref(`live/${tenantId}/${schoolId}/${uid}/${notificationId}/read`).set(true);
  return true;
}
