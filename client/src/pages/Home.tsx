import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardCheck,
  Database,
  Clock3,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Search,
  Send,
  Radio,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  WalletCards,
  X,
} from "lucide-react";

type Icon = typeof LayoutDashboard;

const navItems: Array<{ label: string; path: string; icon: Icon; roles?: string[] }> = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Students", path: "/students", icon: Users, roles: ["Admin", "Teacher"] },
  { label: "Academics", path: "/academics", icon: BookOpen },
  { label: "Attendance", path: "/attendance", icon: ClipboardCheck },
  { label: "Schedule", path: "/schedule", icon: CalendarDays },
  { label: "Finance", path: "/finance", icon: WalletCards, roles: ["Admin", "Student", "Parent"] },
  { label: "Audit log", path: "/audit", icon: ShieldCheck, roles: ["Admin"] },
  { label: "Settings", path: "/settings", icon: Settings2, roles: ["Admin"] },
  { label: "AI Agent", path: "/agent", icon: Bot, roles: ["Admin"] },
];

function money(cents: number) {
  return `KSh ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(cents / 100)}`;
}

function StatusPill({ status }: { status: string }) {
  const tone = status === "Present" || status === "Paid" || status === "Active" ? "success" : status === "Late" || status === "Due" ? "warning" : status === "Absent" || status === "Overdue" ? "danger" : "neutral";
  return <span className={`status-pill status-${tone}`}><span className="status-dot" />{status}</span>;
}

function LoginScreen() {
  return <div className="login-screen">
    <div className="login-card">
      <div className="brand-lockup"><span className="brand-mark">S</span><span>SchoolOps</span></div>
      <p className="eyebrow">Institutional operations desk</p>
      <h1>Keep the term moving.</h1>
      <p className="login-copy">A role-safe workspace for academic teams, school administrators, students, and families.</p>
      <button className="primary-button login-button" onClick={() => startLogin()}>Sign in with Manus <ArrowUpRight size={16} /></button>
      <p className="login-footnote"><LockKeyhole size={14} /> Access is managed through your institution’s authenticated account.</p>
    </div>
    <div className="login-aside"><span className="aside-number">01</span><p>One source of truth for attendance, grades, schedules, and the decisions around them.</p></div>
  </div>;
}

function MetricCard({ label, value, note, accent }: { label: string; value: string; note: string; accent?: string }) {
  return <div className={`metric-card ${accent ?? ""}`}><div className="metric-top"><span className="eyebrow">{label}</span><ArrowUpRight size={16} /></div><strong>{value}</strong><span className="metric-note">{note}</span></div>;
}

function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: string }) {
  return <div className="section-title"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{action && <span className="section-action">{action}<ChevronRight size={15} /></span>}</div>;
}

function Overview({ summary }: { summary: any }) {
  const attentionItems = summary.attendance.filter((item: any) => item.status !== "Present").slice(0, 2).map((item: any) => ({
    title: `${item.status} recorded`,
    detail: `${item.studentName} · ${item.classCode}`,
    tone: item.status === "Absent" ? "danger" : "warning",
  }));
  if (summary.metrics.dueCount > 0) attentionItems.push({ title: `${summary.metrics.dueCount} finance item${summary.metrics.dueCount === 1 ? "" : "s"} open`, detail: "Authorized balance register", tone: "teal" });
  return <div className="content-stack">
    <div className="welcome-row"><div><p className="eyebrow">{summary.settings?.term} · {summary.settings?.academicYear}</p><h1>Good morning. <em>Keep the term moving.</em></h1><p className="lede">Your operational view is current as of today. Review the exceptions first, then move into the registers.</p></div><div className="context-card"><span className="context-swatch" /><div><span className="eyebrow">Active context</span><strong>{summary.settings?.schoolName}</strong><span>{summary.settings?.gradingScale}</span></div></div></div>
    <div className="metrics-grid"><MetricCard label="Active students" value={String(summary.metrics.students)} note="In your authorized view" accent="metric-saffron" /><MetricCard label="Attendance" value={`${summary.metrics.attendance}%`} note="Current authorized view" accent="metric-teal" /><MetricCard label="Average grade" value={`${summary.metrics.averageScore}%`} note="Recent authorized assessments" /><MetricCard label="Open finance items" value={money(summary.metrics.outstandingCents)} note={`${summary.metrics.dueCount} authorized record${summary.metrics.dueCount === 1 ? "" : "s"}`} accent="metric-rose" /></div>
    <div className="dashboard-grid">
      <section className="panel trend-panel"><SectionTitle eyebrow="Authorized pulse" title="Attendance trend" action="View register" /><div className="chart-wrap"><div className="chart-y"><span>100%</span><span>75%</span><span>50%</span></div><div className="chart"><div className="chart-grid-line line-one" /><div className="chart-grid-line line-two" /><div className="chart-grid-line line-three" /><svg viewBox="0 0 700 210" preserveAspectRatio="none" aria-label="Attendance trend illustration"><path d="M0,126 C44,116 75,124 110,104 S174,90 220,101 S290,74 336,85 S402,102 446,72 S516,92 560,65 S624,76 700,42" fill="none" stroke="currentColor" strokeWidth="3" /></svg><div className="chart-labels">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => <span key={day}>{day}</span>)}</div></div></div><div className="chart-caption"><span><i className="legend-dot" /> Current authorized view</span><strong>{summary.metrics.attendance}% <small>attendance</small></strong></div></section>
      <section className="panel attention-panel"><SectionTitle eyebrow="Needs a look" title="Attention rail" action="Review exceptions" /><div className="attention-list">{attentionItems.length === 0 ? <div className="empty-state">No exceptions are present in your authorized view.</div> : attentionItems.map((item: any, index: number) => <div className="attention-item" key={`${item.title}-${index}`}><span className={`attention-icon ${item.tone}`}>{item.tone === "danger" ? <AlertTriangle size={16} /> : item.tone === "teal" ? <WalletCards size={16} /> : <Clock3 size={16} />}</span><div><strong>{item.title}</strong><span>{item.detail}</span></div><ChevronRight size={16} /></div>)}</div><div className="permission-note"><ShieldCheck size={15} /><span>Actions are limited to your <strong>{summary.role}</strong> role.</span></div></section>
    </div>
    <div className="dashboard-grid lower-grid">
      <section className="panel table-panel"><SectionTitle eyebrow="Academic operations" title="Class pulse" action="Open academics" /><div className="table-scroll"><table><thead><tr><th>Class</th><th>Lead</th><th>Room</th><th>Enrolled</th><th>Status</th></tr></thead><tbody>{summary.classes.map((item: any) => <tr key={item.code}><td><strong>{item.code}</strong><span>{item.name}</span></td><td>{item.teacherName}</td><td>{item.room}</td><td>{item.enrolled}</td><td><StatusPill status="Active" /></td></tr>)}</tbody></table></div></section>
      <section className="panel activity-panel"><SectionTitle eyebrow="Traceability" title="Recent activity" action="Audit log" /><div className="activity-list">{summary.audit.slice(0, 4).map((item: any, index: number) => <div className="activity-item" key={`${item.action}-${index}`}><span className="activity-line" /><div><strong>{item.action}</strong><span>{item.detail}</span></div><time>{item.createdAt}</time></div>)}</div></section>
    </div>
  </div>;
}

function StudentsView({ summary, role }: { summary: any; role: string }) {
  const [query, setQuery] = useState("");
  const students = summary.students.filter((student: any) => student.fullName.toLowerCase().includes(query.toLowerCase()) || student.admissionNo.toLowerCase().includes(query.toLowerCase()));
  return <div className="content-stack"><SectionTitle eyebrow="Student register" title="A clear view of every learner" action={`${summary.students.length} active records`} /><div className="toolbar"><div className="search-field"><Search size={17} /><input placeholder="Search by name or admission number" value={query} onChange={event => setQuery(event.target.value)} /></div><span className="scope-note"><ShieldCheck size={15} /> {role === "Admin" ? "Institution-wide view" : "Assigned academic view"}</span></div><section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>Student</th><th>Grade</th><th>Section</th><th>Attendance</th><th>Guardian</th><th>Status</th></tr></thead><tbody>{students.map((student: any) => <tr key={student.admissionNo}><td><strong>{student.fullName}</strong><span>{student.admissionNo}</span></td><td>{student.gradeLevel}</td><td>{student.section}</td><td><div className="inline-progress"><span style={{ width: `${student.attendanceRate}%` }} /><b>{student.attendanceRate}%</b></div></td><td>{student.guardianName}</td><td><StatusPill status={student.status} /></td></tr>)}</tbody></table></div></section></div>;
}

function AcademicsView({ summary }: { summary: any }) {
  return <div className="content-stack"><SectionTitle eyebrow="Academic records" title="Gradebook and curriculum" action={summary.settings?.gradingScale} /><div className="class-cards">{summary.classes.map((item: any) => <div className="class-card" key={item.code}><div className="class-card-top"><span className="code-tag">{item.code}</span><span>{item.scheduleLabel}</span></div><h3>{item.name}</h3><p>{item.curriculumNote}</p><div className="class-meta"><span><Users size={15} /> {item.enrolled} learners</span><span><GraduationCap size={15} /> {item.teacherName}</span></div></div>)}</div><section className="panel table-panel"><SectionTitle eyebrow="Recent assessments" title="Review before publishing" action="4 entries" /><div className="table-scroll"><table><thead><tr><th>Student</th><th>Class</th><th>Assessment</th><th>Score</th><th>Band</th><th>Term</th></tr></thead><tbody>{summary.grades.map((grade: any) => <tr key={`${grade.admissionNo}-${grade.assessment}`}><td><strong>{grade.studentName}</strong><span>{grade.admissionNo}</span></td><td>{grade.classCode}</td><td>{grade.assessment}</td><td><strong>{grade.score}/{grade.maxScore}</strong></td><td><span className="grade-badge">{grade.percentage >= 90 ? "A" : grade.percentage >= 80 ? "B" : "C"}</span><span className="muted-inline">{grade.percentage}%</span></td><td>{grade.term}</td></tr>)}</tbody></table></div></section></div>;
}

function AttendanceView({ summary }: { summary: any }) {
  return <div className="content-stack"><SectionTitle eyebrow="Attendance register" title="Exceptions first" action="Record attendance" /><div className="notice-banner"><span className="notice-icon"><ClipboardCheck size={18} /></span><div><strong>Review the register before you publish.</strong><span>Attendance actions are recorded against the active organization and appear in the audit trail.</span></div></div><section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>Date</th><th>Student</th><th>Class</th><th>Mark</th><th>Note</th></tr></thead><tbody>{summary.attendance.map((item: any, index: number) => <tr key={`${item.studentName}-${index}`}><td>{item.date}</td><td><strong>{item.studentName}</strong></td><td>{item.className}</td><td><StatusPill status={item.status} /></td><td className="note-cell">{item.note || "No note recorded"}</td></tr>)}</tbody></table></div></section></div>;
}

function ScheduleView({ summary }: { summary: any }) {
  return <div className="content-stack"><SectionTitle eyebrow="Institutional schedule" title="This week at a glance" action="America/New_York" /><div className="schedule-list">{summary.schedule.map((item: any, index: number) => <div className="schedule-row" key={`${item.day}-${item.startTime}-${index}`}><div className="schedule-day"><span>{item.day.slice(0, 3)}</span><strong>{item.startTime}</strong></div><div className="schedule-main"><strong>{item.title}</strong><span>{item.audience} · Room {item.room}</span></div><span className="schedule-duration">{item.endTime}</span><ChevronRight size={16} /></div>)}</div></div>;
}

function FinanceView({ summary }: { summary: any }) {
  return <div className="content-stack"><SectionTitle eyebrow="Finance register" title="Fees and balances" action="Administrator view" /><div className="finance-callout"><div><span className="eyebrow">Outstanding in current view</span><strong>{money(summary.metrics.outstandingCents)}</strong><span>Use the invoice register for due dates and status.</span></div><WalletCards size={34} /></div><section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>Invoice</th><th>Student</th><th>Description</th><th>Amount</th><th>Due</th><th>Status</th></tr></thead><tbody>{summary.invoices.map((invoice: any) => <tr key={invoice.invoiceNo}><td><strong>{invoice.invoiceNo}</strong></td><td>{invoice.studentName}</td><td>{invoice.description}</td><td>{money(invoice.amountCents)}</td><td>{invoice.dueDate}</td><td><StatusPill status={invoice.status} /></td></tr>)}</tbody></table></div></section></div>;
}

function AuditView({ summary }: { summary: any }) {
  return <div className="content-stack"><SectionTitle eyebrow="Traceability" title="Audit log" action="Admin only" /><div className="audit-intro"><ShieldCheck size={22} /><div><strong>Every operational change should be explainable.</strong><span>Events are scoped to this organization and shown without exposing internal system identifiers.</span></div></div><section className="panel audit-list">{summary.audit.map((item: any, index: number) => <div className="audit-row" key={`${item.action}-${index}`}><span className="audit-index">0{index + 1}</span><div><strong>{item.action}</strong><span>{item.detail}</span></div><div className="audit-scope">{item.scope}</div><time>{item.createdAt}</time></div>)}</section></div>;
}

function SettingsView({ summary, onSaved }: { summary: any; onSaved: () => void }) {
  const [form, setForm] = useState({ schoolName: summary.settings?.schoolName ?? "", academicYear: summary.settings?.academicYear ?? "", term: summary.settings?.term ?? "", gradingScale: summary.settings?.gradingScale ?? "", timezone: summary.settings?.timezone ?? "", customInstructions: summary.settings?.customInstructions ?? "" });
  const mutation = trpc.settings.update.useMutation({ onSuccess: onSaved });
  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(current => ({ ...current, [key]: event.target.value }));
  return <div className="content-stack"><SectionTitle eyebrow="Institution configuration" title="Keep context current" action="Admin only" /><div className="settings-layout"><section className="panel settings-panel"><div className="form-grid"><label>School name<input value={form.schoolName} onChange={update("schoolName")} /></label><label>Academic year<input value={form.academicYear} onChange={update("academicYear")} /></label><label>Current term<input value={form.term} onChange={update("term")} /></label><label>Grading scale<input value={form.gradingScale} onChange={update("gradingScale")} /></label><label>Local timezone<input value={form.timezone} onChange={update("timezone")} /></label><label className="wide-field">School instructions<textarea rows={5} value={form.customInstructions} onChange={update("customInstructions")} /></label></div><div className="form-actions"><span>{mutation.isSuccess ? <><Check size={15} /> Saved to this organization</> : "Changes are recorded in the audit log."}</span><button className="primary-button" disabled={mutation.isPending} onClick={() => mutation.mutate(form)}>{mutation.isPending ? "Saving…" : "Save context"}</button></div></section><aside className="policy-card"><Sparkles size={18} /><p className="eyebrow">Policy note</p><h3>Make the rules visible.</h3><p>Use custom instructions to give the assistant the local language, escalation paths, and grading conventions it should follow.</p></aside></div></div>;
}

function parseFindingList(raw: string) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function AgentView() {
  const overview = trpc.agent.overview.useQuery(undefined, { refetchInterval: 15000 });
  const [liveMessage, setLiveMessage] = useState("Waiting for the first live event.");
  const [portalUrls, setPortalUrls] = useState<Record<string, string>>({});
  const runMonitor = trpc.agent.runMonitor.useMutation({ onSuccess: () => overview.refetch() });
  const acknowledge = trpc.agent.acknowledge.useMutation({ onSuccess: () => overview.refetch() });
  const connectPortal = trpc.agent.connectPortal.useMutation({ onSuccess: () => overview.refetch() });

  useEffect(() => {
    const source = new EventSource("/api/agent/events");
    const handleEvent = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data);
        setLiveMessage(`${payload.title ?? "Agent event"} · ${payload.occurredAt ? new Date(payload.occurredAt).toLocaleTimeString() : "now"}`);
        void overview.refetch();
      } catch {
        setLiveMessage("A new agent event is available.");
      }
    };
    source.addEventListener("alert.created", handleEvent);
    source.addEventListener("report.created", handleEvent);
    source.addEventListener("run.completed", handleEvent);
    return () => source.close();
  }, [overview.refetch]);

  if (overview.isLoading || !overview.data) return <div className="content-stack"><div className="loading-line" /></div>;
  const data = overview.data;
  return <div className="content-stack">
    <div className="welcome-row"><div><p className="eyebrow"><Bot size={14} /> Agent control center</p><h1>Let the agent <em>watch the term.</em></h1><p className="lede">The agent evaluates authorized school records, creates explainable findings, queues audience notifications, and keeps a durable report trail.</p></div><div className="context-card agent-context"><span className="context-swatch live-swatch" /><div><span className="eyebrow"><Radio size={13} /> Live monitoring</span><strong>{data.realtime}</strong><span>{liveMessage}</span></div></div></div>
    <div className="metrics-grid"><MetricCard label="Open alerts" value={String(data.alerts.filter((item: any) => item.status === "New").length)} note="Awaiting administrator review" accent="metric-rose" /><MetricCard label="Connected portals" value={String(data.connections.filter((item: any) => item.status === "Connected").length)} note="Credentials are never stored here" accent="metric-teal" /><MetricCard label="Reports" value={String(data.reports.length)} note="Durable agent outputs" /><MetricCard label="Agent model" value="GPT-5 mini" note="Server-side, grounded in scope" accent="metric-saffron" /></div>
    <div className="agent-grid">
      <section className="panel agent-panel"><SectionTitle eyebrow="Portal fabric" title="Connect school systems" action="Admin only" /><div className="portal-list">{data.connections.map((connection: any) => <div className="portal-row" key={connection.portalType}><div className="portal-icon"><Database size={17} /></div><div className="portal-main"><strong>{connection.displayName}</strong><span>{connection.status} · {connection.authType}</span><input value={portalUrls[connection.portalType] ?? connection.baseUrl} onChange={event => setPortalUrls(current => ({ ...current, [connection.portalType]: event.target.value }))} placeholder="https://portal.school.example" /></div><button className="secondary-button" disabled={connectPortal.isPending} onClick={() => connectPortal.mutate({ portalType: connection.portalType, displayName: connection.displayName, baseUrl: portalUrls[connection.portalType] ?? connection.baseUrl })}>{connection.status === "Connected" ? "Manage" : "Prepare"}</button></div>)}</div><p className="agent-note">Portal preparation records the endpoint and connector intent. The actual protected credential and API mapping are added only after you provide the portal's documented integration details.</p></section>
      <section className="panel agent-panel"><SectionTitle eyebrow="Agent policy" title="Rules the agent watches" action="Explainable" /><div className="policy-list">{data.policies.map((policy: any) => <div className="policy-row" key={policy.name}><span className={`severity-dot ${policy.severity.toLowerCase()}`} /><div><strong>{policy.name}</strong><span>{policy.threshold ? `Threshold ${policy.threshold}% · ` : ""}{policy.audience}</span></div><StatusPill status={policy.enabled ? "Active" : "Paused"} /></div>)}</div><button className="primary-button wide-button" disabled={runMonitor.isPending} onClick={() => runMonitor.mutate()}>{runMonitor.isPending ? "Running monitor…" : "Run monitor now"}<ArrowUpRight size={16} /></button></section>
    </div>
    <div className="agent-grid lower-grid">
      <section className="panel agent-panel"><SectionTitle eyebrow="Findings" title="Warnings and follow-up" action={`${data.alerts.length} total`} /><div className="agent-alert-list">{data.alerts.length === 0 ? <div className="empty-state">No findings yet. Run the monitor to evaluate the current register.</div> : data.alerts.slice(0, 8).map((alert: any) => <div className="agent-alert" key={alert.eventKey}><span className={`severity-bar ${alert.severity.toLowerCase()}`} /><div><div className="agent-alert-top"><strong>{alert.title}</strong><StatusPill status={alert.status} /></div><span>{alert.summary}</span><small>{new Date(alert.occurredAt).toLocaleString()} · {alert.eventType}</small></div>{alert.status === "New" && <button className="icon-button" onClick={() => acknowledge.mutate({ eventKey: alert.eventKey, status: "Acknowledged" })} aria-label="Acknowledge alert"><Check size={15} /></button>}</div>)}</div></section>
      <section className="panel agent-panel"><SectionTitle eyebrow="Reports" title="Findings and results" action="AI generated" /><div className="report-list">{data.reports.length === 0 ? <div className="empty-state">The first report will appear after the agent completes a monitor run.</div> : data.reports.slice(0, 3).map((report: any) => <article className="report-card" key={`${report.title}-${report.createdAt}`}><div className="report-card-head"><FileText size={17} /><span>{new Date(report.createdAt).toLocaleDateString()}</span></div><h3>{report.title}</h3><p>{report.summary}</p><div className="report-findings">{parseFindingList(report.findings).slice(0, 3).map((finding: any) => <span key={finding.title}><b>{finding.severity}</b>{finding.title}</span>)}</div><small>{report.recommendations}</small></article>)}</div></section>
    </div>
  </div>;
}

function Assistant({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Array<{ from: "user" | "assistant"; text: string }>>([{ from: "assistant", text: "I can help with authorized attendance, gradebook, schedule, fee, student-register, and institution-settings questions." }]);
  const ask = trpc.agent.ask.useMutation({ onSuccess: result => { setMessages(current => [...current, { from: "assistant", text: result.answer }]); } });
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!query.trim() || ask.isPending) return; const next = query.trim(); setMessages(current => [...current, { from: "user", text: next }]); setQuery(""); ask.mutate({ query: next }); };
  return <aside className="assistant-drawer"><div className="assistant-head"><div><span className="eyebrow"><Sparkles size={13} /> SchoolOps assistant</span><strong>Ask the desk</strong></div><button className="icon-button" onClick={onClose} aria-label="Close assistant"><X size={17} /></button></div><div className="assistant-messages">{messages.map((message, index) => <div className={`assistant-message ${message.from}`} key={`${message.from}-${index}`}>{message.text}</div>)}{ask.isPending && <div className="assistant-message assistant typing">Thinking through authorized context…</div>}</div><form className="assistant-form" onSubmit={submit}><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Ask about attendance…" /><button className="send-button" type="submit" aria-label="Send question"><Send size={16} /></button></form></aside>;
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const userQuery = trpc.auth.me.useQuery();
  const logout = trpc.auth.logout.useMutation({ onSuccess: () => userQuery.refetch() });
  const summaryQuery = trpc.dashboard.summary.useQuery(undefined, { enabled: Boolean(userQuery.data) });
  const summary = summaryQuery.data;
  const role = summary?.role ?? (userQuery.data?.role === "admin" ? "Admin" : userQuery.data?.schoolRole ?? "Student");
  const currentItem = useMemo(() => navItems.find(item => item.path === location) ?? navItems[0], [location]);
  const visibleNav = navItems.filter(item => !item.roles || item.roles.includes(role));

  if (userQuery.isLoading) return <div className="loading-screen"><div className="brand-lockup"><span className="brand-mark">S</span><span>SchoolOps</span></div><div className="loading-line" /></div>;
  if (!userQuery.data) return <LoginScreen />;
  if (summaryQuery.isLoading || !summary) return <div className="loading-screen"><div className="brand-lockup"><span className="brand-mark">S</span><span>SchoolOps</span></div><p>Preparing your organization workspace…</p><div className="loading-line" /></div>;

  const view = location === "/students" && (role === "Admin" || role === "Teacher") ? <StudentsView summary={summary} role={role} /> : location === "/academics" ? <AcademicsView summary={summary} /> : location === "/attendance" ? <AttendanceView summary={summary} /> : location === "/schedule" ? <ScheduleView summary={summary} /> : location === "/finance" && ["Admin", "Student", "Parent"].includes(role) ? <FinanceView summary={summary} /> : location === "/audit" && role === "Admin" ? <AuditView summary={summary} /> : location === "/settings" && role === "Admin" ? <SettingsView summary={summary} onSaved={() => summaryQuery.refetch()} /> : location === "/agent" && role === "Admin" ? <AgentView /> : <Overview summary={summary} />;

  return <div className="app-shell"><aside className="sidebar"><div className="brand-lockup"><span className="brand-mark">S</span><span>SchoolOps</span></div><div className="sidebar-context"><span className="eyebrow">Organization</span><strong>{summary.settings?.schoolName}</strong><span>{summary.settings?.academicYear} · {summary.settings?.term}</span></div><nav className="main-nav">{visibleNav.map(item => { const IconComponent = item.icon; return <button key={item.path} className={`nav-item ${currentItem.path === item.path ? "active" : ""}`} onClick={() => setLocation(item.path)}><IconComponent size={17} /><span>{item.label}</span>{currentItem.path === item.path && <span className="nav-active-line" />}</button>; })}</nav><div className="sidebar-bottom"><button className="assistant-trigger" onClick={() => setAssistantOpen(true)}><span className="assistant-icon"><Sparkles size={15} /></span><span><strong>Ask the desk</strong><small>Authorized guidance</small></span><ChevronRight size={15} /></button><div className="user-mini"><span className="avatar">{(userQuery.data.name ?? "U").slice(0, 1).toUpperCase()}</span><div><strong>{userQuery.data.name ?? "Authenticated user"}</strong><span>{role}</span></div><button className="icon-button" onClick={() => logout.mutate()} aria-label="Sign out"><LogOut size={15} /></button></div></div></aside><main className="main-area"><header className="topbar"><div className="breadcrumb"><Menu className="mobile-menu-icon" size={18} /><span>Operations</span><ChevronRight size={14} /><strong>{currentItem.label}</strong></div><div className="topbar-actions">{summary.isDemo && <span className="demo-badge"><span /> Demo data</span>}<button className="topbar-icon"><Search size={17} /></button><button className="topbar-icon notification"><Activity size={17} /><i /></button></div></header><div className="page-content">{view}</div></main>{assistantOpen && <Assistant onClose={() => setAssistantOpen(false)} />}</div>;
}
