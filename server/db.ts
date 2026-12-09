import { createHash } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  User,
  agentEvents,
  agentNotifications,
  agentPolicies,
  agentReports,
  agentRuns,
  auditEvents,
  attendanceRecords,
  classes,
  gradeEntries,
  invoices,
  organizationSettings,
  portalConnections,
  scheduleEntries,
  students,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const values: InsertUser = {
    openId: user.openId,
    organizationId: user.organizationId ?? "demo-academy",
  };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod", "organizationId", "linkedStudentAdmissionNo"] as const;

  for (const field of textFields) {
    const value = user[field];
    if (value !== undefined) {
      values[field] = value === null ? undefined : value;
      updateSet[field] = value ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (user.schoolRole !== undefined) {
    values.schoolRole = user.schoolRole;
    updateSet.schoolRole = user.schoolRole;
  } else if (user.openId === ENV.ownerOpenId) {
    values.schoolRole = "Admin";
    updateSet.schoolRole = "Admin";
  }
  values.lastSignedIn ??= new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

const demoStudents = [
  ["NS-1042", "Amara Okafor", "Grade 10", "A", "Helen Okafor", "helen.okafor@example.com", 96],
  ["NS-1088", "Theo Martin", "Grade 9", "B", "Luc Martin", "luc.martin@example.com", 92],
  ["NS-1104", "Priya Shah", "Grade 11", "A", "Nisha Shah", "nisha.shah@example.com", 89],
  ["NS-1127", "Elias Reed", "Grade 10", "B", "Morgan Reed", "morgan.reed@example.com", 84],
  ["NS-1162", "Sofia Alvarez", "Grade 8", "A", "Marisol Alvarez", "marisol.alvarez@example.com", 98],
  ["NS-1190", "Noah Chen", "Grade 12", "A", "Lina Chen", "lina.chen@example.com", 91],
] as const;

export async function ensureDemoData(organizationId: string, actorId?: number) {
  const db = await getDb();
  if (!db) return;

  const existingOrg = await db.select().from(organizationSettings).where(eq(organizationSettings.organizationId, organizationId)).limit(1);
  if (existingOrg.length === 0) {
    await db.insert(organizationSettings).values({
      organizationId,
      schoolName: "Northstar Academy",
      academicYear: "2026–27",
      term: "Term 1",
      gradingScale: "Standard percentage (A–F)",
      timezone: "America/New_York",
      customInstructions: "Use clear, student-centered language. Escalate safeguarding or disciplinary matters to an authorized administrator.",
    });
  }

  const existingStudents = await db.select().from(students).where(eq(students.organizationId, organizationId));
  if (existingStudents.length > 0) return;

  await db.insert(students).values(demoStudents.map(([admissionNo, fullName, gradeLevel, section, guardianName, guardianEmail, attendanceRate]) => ({
    organizationId,
    admissionNo,
    fullName,
    gradeLevel,
    section,
    guardianName,
    guardianEmail,
    attendanceRate,
    status: "Active" as const,
  })));

  await db.insert(classes).values([
    { organizationId, code: "MATH-101", name: "Applied Mathematics", teacherName: "Dr. Maya Singh", teacherOpenId: null, room: "B-204", scheduleLabel: "Mon / Wed · 09:00", enrolled: 28, curriculumNote: "Quadratics, modelling, and mathematical reasoning." },
    { organizationId, code: "ENG-202", name: "World Literature", teacherName: "Samira Cole", teacherOpenId: null, room: "A-108", scheduleLabel: "Tue / Thu · 10:30", enrolled: 24, curriculumNote: "Close reading, argument, and comparative voice." },
    { organizationId, code: "SCI-114", name: "Environmental Science", teacherName: "Dr. Jordan Lee", teacherOpenId: null, room: "C-012", scheduleLabel: "Mon / Fri · 13:15", enrolled: 26, curriculumNote: "Systems thinking, climate, and field evidence." },
    { organizationId, code: "ART-090", name: "Studio Practice", teacherName: "Ari Brooks", teacherOpenId: null, room: "D-301", scheduleLabel: "Wed · 14:30", enrolled: 18, curriculumNote: "Material exploration and portfolio critique." },
  ]);

  const createdStudents = await db.select().from(students).where(eq(students.organizationId, organizationId));
  const createdClasses = await db.select().from(classes).where(eq(classes.organizationId, organizationId));
  const math = createdClasses.find(item => item.code === "MATH-101") ?? createdClasses[0];
  const literature = createdClasses.find(item => item.code === "ENG-202") ?? createdClasses[1];

  if (math && literature) {
    await db.insert(gradeEntries).values([
      { organizationId, studentId: createdStudents[0].id, classId: math.id, assessment: "Modelling checkpoint", score: 92, maxScore: 100, term: "Term 1" },
      { organizationId, studentId: createdStudents[1].id, classId: math.id, assessment: "Modelling checkpoint", score: 86, maxScore: 100, term: "Term 1" },
      { organizationId, studentId: createdStudents[2].id, classId: literature.id, assessment: "Comparative response", score: 94, maxScore: 100, term: "Term 1" },
      { organizationId, studentId: createdStudents[3].id, classId: literature.id, assessment: "Comparative response", score: 78, maxScore: 100, term: "Term 1" },
    ]);
    await db.insert(attendanceRecords).values([
      { organizationId, studentId: createdStudents[0].id, classId: math.id, date: new Date("2026-09-14T09:00:00Z"), status: "Present", markedBy: actorId },
      { organizationId, studentId: createdStudents[1].id, classId: math.id, date: new Date("2026-09-14T09:00:00Z"), status: "Late", note: "Arrived at 09:07", markedBy: actorId },
      { organizationId, studentId: createdStudents[2].id, classId: literature.id, date: new Date("2026-09-15T10:30:00Z"), status: "Present", markedBy: actorId },
      { organizationId, studentId: createdStudents[3].id, classId: literature.id, date: new Date("2026-09-15T10:30:00Z"), status: "Absent", note: "Family notified", markedBy: actorId },
    ]);
  }

  await db.insert(scheduleEntries).values([
    { organizationId, day: "Monday", startTime: "09:00", endTime: "10:00", title: "Applied Mathematics", room: "B-204", audience: "Grades 10–11" },
    { organizationId, day: "Monday", startTime: "13:15", endTime: "14:15", title: "Environmental Science", room: "C-012", audience: "Grade 10" },
    { organizationId, day: "Tuesday", startTime: "10:30", endTime: "11:30", title: "World Literature", room: "A-108", audience: "Grade 9" },
    { organizationId, day: "Wednesday", startTime: "14:30", endTime: "16:00", title: "Studio Practice", room: "D-301", audience: "Grade 8" },
  ]);

  await db.insert(invoices).values([
    { organizationId, studentId: createdStudents[0].id, invoiceNo: "INV-26041", description: "Term 1 tuition", amountCents: 125000, status: "Paid", dueDate: new Date("2026-09-01T00:00:00Z") },
    { organizationId, studentId: createdStudents[1].id, invoiceNo: "INV-26042", description: "Term 1 tuition", amountCents: 125000, status: "Due", dueDate: new Date("2026-09-30T00:00:00Z") },
    { organizationId, studentId: createdStudents[2].id, invoiceNo: "INV-26043", description: "Term 1 tuition", amountCents: 125000, status: "Paid", dueDate: new Date("2026-09-01T00:00:00Z") },
  ]);

  await db.insert(auditEvents).values([
    { organizationId, actorId, action: "Demo workspace initialized", scope: "system", detail: "Synthetic records created for first-run orientation." },
    { organizationId, actorId, action: "Grading scale confirmed", scope: "academic policy", detail: "Standard percentage (A–F) is active for Term 1." },
  ]);
}

function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(date));
}

export async function getInstitutionSnapshot(organizationId: string, actorId?: number) {
  const db = await getDb();
  if (!db) return null;
  await ensureDemoData(organizationId, actorId);

  const [settingsRows, studentRows, classRows, attendanceRows, gradeRows, scheduleRows, invoiceRows, auditRows] = await Promise.all([
    db.select().from(organizationSettings).where(eq(organizationSettings.organizationId, organizationId)).limit(1),
    db.select().from(students).where(eq(students.organizationId, organizationId)),
    db.select().from(classes).where(eq(classes.organizationId, organizationId)),
    db.select().from(attendanceRecords).where(eq(attendanceRecords.organizationId, organizationId)).orderBy(desc(attendanceRecords.date)),
    db.select().from(gradeEntries).where(eq(gradeEntries.organizationId, organizationId)).orderBy(desc(gradeEntries.updatedAt)),
    db.select().from(scheduleEntries).where(eq(scheduleEntries.organizationId, organizationId)),
    db.select().from(invoices).where(eq(invoices.organizationId, organizationId)).orderBy(desc(invoices.dueDate)),
    db.select().from(auditEvents).where(eq(auditEvents.organizationId, organizationId)).orderBy(desc(auditEvents.createdAt)).limit(8),
  ]);

  const studentById = new Map(studentRows.map(student => [student.id, student]));
  const classById = new Map(classRows.map(item => [item.id, item]));
  const totalAttendance = studentRows.reduce((sum, student) => sum + student.attendanceRate, 0);
  const dueInvoices = invoiceRows.filter(invoice => invoice.status !== "Paid");
  const averageScore = gradeRows.length === 0 ? 0 : Math.round(gradeRows.reduce((sum, item) => sum + (item.score / item.maxScore) * 100, 0) / gradeRows.length);

  return {
    settings: settingsRows[0] ? {
      schoolName: settingsRows[0].schoolName,
      academicYear: settingsRows[0].academicYear,
      term: settingsRows[0].term,
      gradingScale: settingsRows[0].gradingScale,
      timezone: settingsRows[0].timezone,
      customInstructions: settingsRows[0].customInstructions ?? "",
    } : null,
    metrics: {
      students: studentRows.length,
      attendance: studentRows.length ? Math.round(totalAttendance / studentRows.length) : 0,
      averageScore,
      outstandingCents: dueInvoices.reduce((sum, invoice) => sum + invoice.amountCents, 0),
      dueCount: dueInvoices.length,
    },
    students: studentRows.map(student => ({
      admissionNo: student.admissionNo,
      fullName: student.fullName,
      gradeLevel: student.gradeLevel,
      section: student.section,
      attendanceRate: student.attendanceRate,
      status: student.status,
      guardianName: student.guardianName ?? "—",
    })),
    classes: classRows.map(item => ({ code: item.code, name: item.name, teacherName: item.teacherName, room: item.room, scheduleLabel: item.scheduleLabel, enrolled: item.enrolled, curriculumNote: item.curriculumNote ?? "" })),
    attendance: attendanceRows.map(item => ({ date: formatDate(item.date), status: item.status, note: item.note ?? "", admissionNo: studentById.get(item.studentId)?.admissionNo ?? "—", studentName: studentById.get(item.studentId)?.fullName ?? "Student", classCode: classById.get(item.classId)?.code ?? "—", className: classById.get(item.classId)?.name ?? "Class" })),
    grades: gradeRows.map(item => ({ studentName: studentById.get(item.studentId)?.fullName ?? "Student", admissionNo: studentById.get(item.studentId)?.admissionNo ?? "—", classCode: classById.get(item.classId)?.code ?? "—", assessment: item.assessment, score: item.score, maxScore: item.maxScore, percentage: Math.round((item.score / item.maxScore) * 100), term: item.term })),
    schedule: scheduleRows.map(item => ({ day: item.day, startTime: item.startTime, endTime: item.endTime, title: item.title, room: item.room, audience: item.audience })),
    invoices: invoiceRows.map(invoice => ({ invoiceNo: invoice.invoiceNo, admissionNo: studentById.get(invoice.studentId)?.admissionNo ?? "—", studentName: studentById.get(invoice.studentId)?.fullName ?? "Student", description: invoice.description, amountCents: invoice.amountCents, status: invoice.status, dueDate: formatDate(invoice.dueDate) })),
    audit: auditRows.map(item => ({ action: item.action, scope: item.scope, detail: item.detail ?? "", createdAt: formatDate(item.createdAt) })),
  };
}

export async function getAssignedClassCodes(organizationId: string, teacherOpenId: string) {
  const db = await getDb();
  if (!db) return [];
  const assigned = await db.select({ code: classes.code }).from(classes).where(and(eq(classes.organizationId, organizationId), eq(classes.teacherOpenId, teacherOpenId)));
  return assigned.map(item => item.code);
}

export async function updateOrganizationSettings(organizationId: string, values: Partial<Pick<typeof organizationSettings.$inferInsert, "schoolName" | "academicYear" | "term" | "gradingScale" | "timezone" | "customInstructions">>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(organizationSettings).set(values).where(eq(organizationSettings.organizationId, organizationId));
}

export async function updateStudent(organizationId: string, admissionNo: string, values: Partial<Pick<typeof students.$inferInsert, "gradeLevel" | "section" | "status" | "attendanceRate">>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(students).set(values).where(and(eq(students.organizationId, organizationId), eq(students.admissionNo, admissionNo)));
}

export async function appendAudit(organizationId: string, actorId: number | undefined, action: string, scope: string, detail: string) {
  const db = await getDb();
  if (!db) return;
  await db.insert(auditEvents).values({ organizationId, actorId, action, scope, detail });
}

const DEFAULT_PORTALS = [
  ["Parent", "Parent portal"],
  ["Student", "Student portal"],
  ["Accounts", "Accounts / finance portal"],
  ["Admin", "Administration portal"],
  ["Staff", "Staff portal"],
] as const;

const DEFAULT_POLICIES = [
  { name: "Attendance below threshold", signal: "attendance_below", threshold: 90, severity: "Warning" as const, audience: "Parent, Staff", channels: "In-app, Parent portal" },
  { name: "Overdue or due balance", signal: "fee_due", threshold: 0, severity: "Warning" as const, audience: "Parent, Accounts", channels: "In-app, Parent portal" },
  { name: "Low assessment result", signal: "grade_below", threshold: 70, severity: "Critical" as const, audience: "Parent, Student, Staff", channels: "In-app, Student portal" },
] as const;

const agentEventKey = (eventType: string, entityRef: string) => createHash("sha256").update(`${eventType}:${entityRef}`).digest("hex").slice(0, 24);

export async function ensureAgentDefaults(organizationId: string) {
  const db = await getDb();
  if (!db) return;
  const existingPortals = await db.select().from(portalConnections).where(eq(portalConnections.organizationId, organizationId));
  if (existingPortals.length === 0) {
    await db.insert(portalConnections).values(DEFAULT_PORTALS.map(([portalType, displayName]) => ({ organizationId, portalType, displayName, status: "Not connected" as const })));
  }
  const existingPolicies = await db.select().from(agentPolicies).where(eq(agentPolicies.organizationId, organizationId));
  if (existingPolicies.length === 0) {
    await db.insert(agentPolicies).values(DEFAULT_POLICIES.map(policy => ({ organizationId, ...policy, enabled: 1, cooldownMinutes: 1440 })));
  }
}

export async function getAgentControlPlane(organizationId: string) {
  const db = await getDb();
  if (!db) return null;
  await ensureAgentDefaults(organizationId);
  const [connections, policies, events, notifications, reports, runs] = await Promise.all([
    db.select().from(portalConnections).where(eq(portalConnections.organizationId, organizationId)),
    db.select().from(agentPolicies).where(eq(agentPolicies.organizationId, organizationId)),
    db.select().from(agentEvents).where(eq(agentEvents.organizationId, organizationId)).orderBy(desc(agentEvents.createdAt)).limit(20),
    db.select().from(agentNotifications).where(eq(agentNotifications.organizationId, organizationId)).orderBy(desc(agentNotifications.createdAt)).limit(20),
    db.select().from(agentReports).where(eq(agentReports.organizationId, organizationId)).orderBy(desc(agentReports.createdAt)).limit(10),
    db.select().from(agentRuns).where(eq(agentRuns.organizationId, organizationId)).orderBy(desc(agentRuns.startedAt)).limit(10),
  ]);
  return {
    connections: connections.map(item => ({ portalType: item.portalType, displayName: item.displayName, baseUrl: item.baseUrl ?? "", status: item.status, authType: item.authType, lastSyncAt: item.lastSyncAt?.toISOString() ?? null, lastError: item.lastError ?? "" })),
    policies: policies.map(item => ({ name: item.name, signal: item.signal, threshold: item.threshold, severity: item.severity, audience: item.audience, channels: item.channels, enabled: item.enabled === 1, cooldownMinutes: item.cooldownMinutes })),
    alerts: events.map(item => ({ eventKey: agentEventKey(item.eventType, item.entityRef), source: item.source, eventType: item.eventType, severity: item.severity, status: item.status, title: item.title, summary: item.summary, details: item.details ?? "", occurredAt: item.occurredAt.toISOString() })),
    notifications: notifications.map(item => ({ channel: item.channel, audience: item.audience, title: item.title, content: item.content, status: item.status, createdAt: item.createdAt.toISOString() })),
    reports: reports.map(item => ({ reportType: item.reportType, title: item.title, summary: item.summary, findings: item.findings, recommendations: item.recommendations, createdAt: item.createdAt.toISOString() })),
    runs: runs.map(item => ({ runType: item.runType, status: item.status, recordsScanned: item.recordsScanned, findingsCount: item.findingsCount, summary: item.summary ?? "", startedAt: item.startedAt.toISOString(), completedAt: item.completedAt?.toISOString() ?? null })),
  };
}

export async function getAgentPolicies(organizationId: string) {
  const db = await getDb();
  if (!db) return [];
  await ensureAgentDefaults(organizationId);
  return db.select().from(agentPolicies).where(eq(agentPolicies.organizationId, organizationId));
}

export async function createAgentRun(organizationId: string, runType: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(agentRuns).values({ organizationId, runType, status: "Running" });
  const rows = await db.select().from(agentRuns).where(and(eq(agentRuns.organizationId, organizationId), eq(agentRuns.runType, runType))).orderBy(desc(agentRuns.startedAt)).limit(1);
  if (!rows[0]) throw new Error("Agent run could not be created");
  return rows[0];
}

export async function completeAgentRun(runId: number, status: "Completed" | "Failed", recordsScanned: number, findingsCount: number, summary: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(agentRuns).set({ status, recordsScanned, findingsCount, summary, completedAt: new Date() }).where(eq(agentRuns.id, runId));
}

export async function createAgentEventIfNew(input: typeof agentEvents.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const existing = await db.select().from(agentEvents).where(and(eq(agentEvents.organizationId, input.organizationId), eq(agentEvents.eventType, input.eventType), eq(agentEvents.entityRef, input.entityRef))).limit(1);
  if (existing[0]) return { event: existing[0], created: false };
  await db.insert(agentEvents).values(input);
  const created = await db.select().from(agentEvents).where(and(eq(agentEvents.organizationId, input.organizationId), eq(agentEvents.eventType, input.eventType), eq(agentEvents.entityRef, input.entityRef))).limit(1);
  if (!created[0]) throw new Error("Agent event could not be created");
  return { event: created[0], created: true };
}

export async function createAgentNotification(input: typeof agentNotifications.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(agentNotifications).values(input);
}

export async function createAgentReport(input: typeof agentReports.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(agentReports).values(input);
}

export async function updateAgentEventStatus(organizationId: string, eventKey: string, status: "Acknowledged" | "Resolved") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const events = await db.select().from(agentEvents).where(eq(agentEvents.organizationId, organizationId));
  const event = events.find(item => agentEventKey(item.eventType, item.entityRef) === eventKey);
  if (!event) return false;
  await db.update(agentEvents).set({ status }).where(and(eq(agentEvents.organizationId, organizationId), eq(agentEvents.id, event.id)));
  return true;
}

export async function updatePortalConnection(organizationId: string, portalType: "Parent" | "Student" | "Accounts" | "Admin" | "Staff", values: Partial<Pick<typeof portalConnections.$inferInsert, "displayName" | "baseUrl" | "status" | "lastError">>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await ensureAgentDefaults(organizationId);
  await db.update(portalConnections).set(values).where(and(eq(portalConnections.organizationId, organizationId), eq(portalConnections.portalType, portalType)));
}
