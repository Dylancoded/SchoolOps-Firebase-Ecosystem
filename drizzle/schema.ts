import { int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  organizationId: varchar("organizationId", { length: 64 }).default("demo-academy").notNull(),
  schoolRole: mysqlEnum("schoolRole", ["Admin", "Teacher", "Student", "Parent"]).default("Student").notNull(),
  linkedStudentAdmissionNo: varchar("linkedStudentAdmissionNo", { length: 32 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const organizationSettings = mysqlTable("organizationSettings", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull().unique(),
  schoolName: varchar("schoolName", { length: 160 }).notNull(),
  academicYear: varchar("academicYear", { length: 32 }).notNull(),
  term: varchar("term", { length: 64 }).notNull(),
  gradingScale: varchar("gradingScale", { length: 120 }).notNull(),
  timezone: varchar("timezone", { length: 64 }).notNull(),
  customInstructions: text("customInstructions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const students = mysqlTable("students", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  admissionNo: varchar("admissionNo", { length: 32 }).notNull(),
  fullName: varchar("fullName", { length: 160 }).notNull(),
  gradeLevel: varchar("gradeLevel", { length: 32 }).notNull(),
  section: varchar("section", { length: 32 }).notNull(),
  guardianName: varchar("guardianName", { length: 160 }),
  guardianEmail: varchar("guardianEmail", { length: 320 }),
  status: mysqlEnum("status", ["Active", "Alumni", "On leave"]).default("Active").notNull(),
  attendanceRate: int("attendanceRate").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  admissionOrganizationIdx: uniqueIndex("students_admission_org_idx").on(table.organizationId, table.admissionNo),
}));

export const classes = mysqlTable("classes", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  code: varchar("code", { length: 32 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  teacherName: varchar("teacherName", { length: 160 }).notNull(),
  teacherOpenId: varchar("teacherOpenId", { length: 64 }),
  room: varchar("room", { length: 32 }).notNull(),
  scheduleLabel: varchar("scheduleLabel", { length: 120 }).notNull(),
  enrolled: int("enrolled").default(0).notNull(),
  curriculumNote: text("curriculumNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  codeOrganizationIdx: uniqueIndex("classes_code_org_idx").on(table.organizationId, table.code),
}));

export const attendanceRecords = mysqlTable("attendanceRecords", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  studentId: int("studentId").notNull(),
  classId: int("classId").notNull(),
  date: timestamp("date").notNull(),
  status: mysqlEnum("status", ["Present", "Absent", "Late", "Excused"]).notNull(),
  note: text("note"),
  markedBy: int("markedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const gradeEntries = mysqlTable("gradeEntries", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  studentId: int("studentId").notNull(),
  classId: int("classId").notNull(),
  assessment: varchar("assessment", { length: 160 }).notNull(),
  score: int("score").notNull(),
  maxScore: int("maxScore").notNull(),
  term: varchar("term", { length: 64 }).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const scheduleEntries = mysqlTable("scheduleEntries", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  day: varchar("day", { length: 16 }).notNull(),
  startTime: varchar("startTime", { length: 16 }).notNull(),
  endTime: varchar("endTime", { length: 16 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  room: varchar("room", { length: 32 }).notNull(),
  audience: varchar("audience", { length: 80 }).notNull(),
});

export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  studentId: int("studentId").notNull(),
  invoiceNo: varchar("invoiceNo", { length: 32 }).notNull(),
  description: varchar("description", { length: 160 }).notNull(),
  amountCents: int("amountCents").notNull(),
  status: mysqlEnum("status", ["Paid", "Due", "Overdue"]).notNull(),
  dueDate: timestamp("dueDate").notNull(),
});

export const auditEvents = mysqlTable("auditEvents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  actorId: int("actorId"),
  action: varchar("action", { length: 160 }).notNull(),
  scope: varchar("scope", { length: 80 }).notNull(),
  detail: text("detail"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const portalConnections = mysqlTable("portalConnections", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  portalType: mysqlEnum("portalType", ["Parent", "Student", "Accounts", "Admin", "Staff"]).notNull(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  baseUrl: varchar("baseUrl", { length: 500 }),
  status: mysqlEnum("status", ["Not connected", "Needs credentials", "Connected", "Syncing", "Error"]).default("Not connected").notNull(),
  authType: varchar("authType", { length: 64 }).default("Protected secret").notNull(),
  lastSyncAt: timestamp("lastSyncAt"),
  lastError: text("lastError"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  portalOrganizationIdx: uniqueIndex("portal_connections_type_org_idx").on(table.organizationId, table.portalType),
}));

export const agentPolicies = mysqlTable("agentPolicies", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  signal: varchar("signal", { length: 80 }).notNull(),
  threshold: int("threshold"),
  severity: mysqlEnum("severity", ["Info", "Warning", "Critical"]).default("Warning").notNull(),
  audience: varchar("audience", { length: 120 }).notNull(),
  channels: varchar("channels", { length: 160 }).notNull(),
  enabled: int("enabled").default(1).notNull(),
  cooldownMinutes: int("cooldownMinutes").default(1440).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  policyOrganizationIdx: uniqueIndex("agent_policies_name_org_idx").on(table.organizationId, table.name),
}));

export const agentEvents = mysqlTable("agentEvents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  source: varchar("source", { length: 80 }).notNull(),
  eventType: varchar("eventType", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 80 }).notNull(),
  entityRef: varchar("entityRef", { length: 120 }).notNull(),
  severity: mysqlEnum("severity", ["Info", "Warning", "Critical"]).default("Info").notNull(),
  status: mysqlEnum("status", ["New", "Acknowledged", "Resolved"]).default("New").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  summary: text("summary").notNull(),
  details: text("details"),
  occurredAt: timestamp("occurredAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  eventOrganizationIdx: uniqueIndex("agent_events_entity_org_idx").on(table.organizationId, table.eventType, table.entityRef),
}));

export const agentNotifications = mysqlTable("agentNotifications", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  eventId: int("eventId"),
  channel: varchar("channel", { length: 40 }).notNull(),
  audience: varchar("audience", { length: 120 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  status: mysqlEnum("status", ["Queued", "Sent", "Failed", "Simulated"]).default("Queued").notNull(),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const agentReports = mysqlTable("agentReports", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  reportType: varchar("reportType", { length: 80 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  summary: text("summary").notNull(),
  findings: text("findings").notNull(),
  recommendations: text("recommendations").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const agentRuns = mysqlTable("agentRuns", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: varchar("organizationId", { length: 64 }).notNull(),
  runType: varchar("runType", { length: 80 }).notNull(),
  status: mysqlEnum("status", ["Running", "Completed", "Failed"]).default("Running").notNull(),
  recordsScanned: int("recordsScanned").default(0).notNull(),
  findingsCount: int("findingsCount").default(0).notNull(),
  summary: text("summary"),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type OrganizationSettings = typeof organizationSettings.$inferSelect;
export type Student = typeof students.$inferSelect;
