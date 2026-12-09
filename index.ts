import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { getAuth, onAuthStateChanged, type Auth, type User } from "firebase/auth";
import { addDoc, collection, getFirestore, onSnapshot, orderBy, query, where, type Firestore } from "firebase/firestore";
import { getDatabase, onChildAdded, ref, type Database } from "firebase/database";

export type PortalClientConfig = {
  firebase: FirebaseOptions;
  tenantId: string;
  schoolId: string;
  portalId: string;
  apiBaseUrl: string;
};

export type PortalSignalInput = {
  eventId: string;
  eventType: "attendance.below" | "fee.due" | "grade.below" | "portal.notice" | "portal.action" | "sync.error";
  entityType: string;
  entityRef: string;
  recipientUids?: string[];
  audienceRoles?: Array<"admin" | "staff" | "teacher" | "student" | "parent" | "accounts">;
  payload?: Record<string, unknown>;
};

export function createPortalClient(config: PortalClientConfig) {
  const app: FirebaseApp = getApps().length ? getApp() : initializeApp(config.firebase);
  const auth: Auth = getAuth(app);
  const firestore: Firestore = getFirestore(app);
  const realtime: Database = getDatabase(app);
  const signalCollection = collection(firestore, "tenants", config.tenantId, "schools", config.schoolId, "signals");
  const notificationCollection = collection(firestore, "tenants", config.tenantId, "schools", config.schoolId, "notifications");

  return {
    app,
    auth,
    firestore,
    realtime,
    onAuthChanged(listener: (user: User | null) => void) { return onAuthStateChanged(auth, listener); },
    subscribeLiveNotifications(uid: string, listener: (event: Record<string, unknown>) => void) {
      return onChildAdded(ref(realtime, `live/${config.tenantId}/${config.schoolId}/${uid}`), snapshot => listener(snapshot.val() as Record<string, unknown>));
    },
    subscribeInbox(uid: string, listener: (items: Record<string, unknown>[]) => void) {
      return onSnapshot(query(notificationCollection, where("recipientUid", "==", uid), orderBy("createdAt", "desc")), snapshot => listener(snapshot.docs.map(item => ({ id: item.id, ...item.data() }))));
    },
    async emitSignal(input: PortalSignalInput) {
      if (!auth.currentUser) throw new Error("Firebase Auth is required before emitting a portal signal");
      return addDoc(signalCollection, { ...input, tenantId: config.tenantId, schoolId: config.schoolId, portalId: config.portalId, payload: input.payload ?? {}, processed: false, createdAt: new Date() });
    },
    async acknowledgeNotification(notificationId: string) {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("Firebase Auth is required before acknowledging a notification");
      const response = await fetch(`${config.apiBaseUrl.replace(/\/$/, "")}/api/notifications/delivered`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ tenantId: config.tenantId, schoolId: config.schoolId, notificationId }) });
      if (!response.ok) throw new Error("Notification acknowledgement failed");
      return response.json() as Promise<{ updated: boolean }>;
    },
  };
}
