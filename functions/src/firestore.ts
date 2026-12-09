import { getFirestore, FieldValue, Timestamp, type DocumentReference } from "firebase-admin/firestore";
import type { Auth } from "firebase-admin/auth";
import { getAuth } from "firebase-admin/auth";

export const db = getFirestore();
export const auth: Auth = getAuth();

export function schoolCollection(tenantId: string, schoolId: string, collection: string) {
  return db.collection("tenants").doc(tenantId).collection("schools").doc(schoolId).collection(collection);
}

export function schoolDoc(tenantId: string, schoolId: string) {
  return db.collection("tenants").doc(tenantId).collection("schools").doc(schoolId);
}

export function userDoc(uid: string) {
  return db.collection("users").doc(uid);
}

export function now() {
  return Timestamp.now();
}

export function serverTimestamp() {
  return FieldValue.serverTimestamp();
}

export function isAdmin(authToken: Record<string, unknown> | undefined) {
  return authToken?.role === "admin";
}

export function refPath(ref: DocumentReference) {
  return ref.path;
}
