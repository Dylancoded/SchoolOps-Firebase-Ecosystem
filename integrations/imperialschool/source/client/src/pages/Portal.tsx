import { ArrowLeft, BarChart3, Bell, BookOpen, CalendarDays, Check, ChevronDown, ClipboardList, CreditCard, FileText, GraduationCap, LayoutDashboard, Menu, Plus, ShieldCheck, Users, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { getBranchPreference, saveBranchPreference } from "@/lib/branchPreference";
import { adminLists, branchOptions, getBranchOverview, parentData, roles, teacherData, type BranchId, type PortalRole } from "@shared/schoolData";

const logo = "/manus-storage/edu_logo2_df42d310.png";

const roleMeta: Record<PortalRole, { title: string; subtitle: string; icon: typeof ShieldCheck }> = {
  admin: { title: "Good morning, Administrator", subtitle: "Here’s the shape of Imperial today.", icon: ShieldCheck },
  teacher: { title: "Good morning, Samuel", subtitle: "Your classes are ready when you are.", icon: BookOpen },
  accountant: { title: "Good morning, Accounts Team", subtitle: "A clear view of school payments and reconciliation.", icon: CreditCard },
  parent: { title: "Good morning, Amina’s family", subtitle: "A clear view of progress, plans and payments.", icon: GraduationCap },
};

function Rail({ role, branch, setRole, setMobileOpen }: { role: PortalRole; branch: BranchId; setRole: (role: PortalRole) => void; setMobileOpen: (open: boolean) => void }) {
  const items = role === "admin"
    ? [[LayoutDashboard, "Overview"], [Users, "People"], [ClipboardList, "Classes"], [BarChart3, "Reports"]]
    : role === "teacher"
      ? [[LayoutDashboard, "Overview"], [BookOpen, "Gradebook"], [ClipboardList, "Assignments"], [CalendarDays, "Trips"], [CreditCard, "Payments"]]
      : role === "accountant"
        ? [[LayoutDashboard, "Overview"], [CreditCard, "Payments"], [Users, "Families"], [FileText, "Reconciliation"]]
        : [[LayoutDashboard, "Overview"], [FileText, "Report card"], [CalendarDays, "Schedule"], [Bell, "Notices"], [CreditCard, "Payments"]];
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  return <aside className="portal-rail">
    <div className="flex items-center justify-between"><Link href="/" className="flex items-center gap-2"><img src={logo} className="h-10 w-10 object-contain" alt="Imperial crest" /><div><div className="font-display text-[.95rem]">Imperial</div><div className="eyebrow text-[.52rem] text-[var(--gold)]">Portal</div></div></Link><button className="md:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
    <div className="mt-5 rounded-md border border-white/15 bg-white/5 px-3 py-3"><div className="eyebrow text-[.55rem] text-white/40">Active branch</div><div className="mt-1 text-sm font-bold text-white">{branchLabel}</div></div>
    <div className="mt-8"><div className="eyebrow mb-3 px-3 text-white/40">Workspace</div><nav className="space-y-1">{items.map(([Icon, label]) => <a href="#" className={`rail-link ${label === "Overview" ? "active" : ""}`} key={String(label)} onClick={event => event.preventDefault()}><Icon size={16} strokeWidth={1.7} />{String(label)}</a>)}</nav></div>
    <div className="mt-auto pt-12"><div className="eyebrow mb-3 px-3 text-white/40">Demo role</div><div className="space-y-2">{roles.map(item => <button className={`role-chip ${role === item.id ? "selected" : ""}`} key={item.id} onClick={() => { setRole(item.id); setMobileOpen(false); }}><span className="role-avatar">{item.initials}</span><span><strong className="block text-xs">{item.label}</strong><small className="text-[.64rem] opacity-60">{item.description}</small></span></button>)}</div><Link href="/" className="mt-6 flex items-center gap-2 px-3 text-xs font-semibold text-white/55 hover:text-white"><ArrowLeft size={14} /> Back to public site</Link></div>
  </aside>;
}

function Topbar({ role, branch, setBranch, setMobileOpen }: { role: PortalRole; branch: BranchId; setBranch: (branch: BranchId) => void; setMobileOpen: (open: boolean) => void }) {
  const identity = {
    admin: { initials: "IC", name: "I. Centre Admin", label: "Admin account" },
    teacher: { initials: "SA", name: "Samuel Adeyemi", label: "Teacher account" },
    accountant: { initials: "AC", name: "Imperial Accounts", label: "Accountant account" },
    parent: { initials: "AO", name: "Amina’s family", label: "Parent account" },
  }[role];
  return <header className="flex min-h-[76px] items-center justify-between border-b border-[#e9e2df] bg-white px-5 py-3 sm:px-9"><div className="flex items-center gap-3"><button className="rounded-md border border-[#e8dfdd] p-2 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={18} /></button><div className="hidden text-xs font-semibold text-[#817777] sm:block">2026 / 27 · Term 2</div></div><div className="flex items-center gap-3"><label className="hidden items-center gap-2 text-[.63rem] font-bold uppercase tracking-[.1em] text-[#817777] md:flex">Branch<select className="branch-select" value={branch} onChange={event => setBranch(event.target.value as BranchId)} aria-label="Select branch">{branchOptions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><button className="relative rounded-full p-2 text-[#817777] hover:bg-[#f4f1ef]" aria-label="Notifications"><Bell size={17} /><span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--maroon)]" /></button><div className="flex items-center gap-2 border-l border-[#eee8e6] pl-4"><div className="grid h-8 w-8 place-items-center rounded-full bg-[var(--maroon)] text-[.65rem] font-bold text-white">{identity.initials}</div><div className="hidden sm:block"><div className="text-xs font-bold">{identity.name}</div><div className="text-[.65rem] text-[#817777]">{identity.label}</div></div><ChevronDown size={14} className="text-[#817777]" /></div></div></header>;
}

function MetricGrid({ branch }: { branch: BranchId }) {
  const { data } = trpc.school.overview.useQuery({ branch });
  const metrics = data?.metrics ?? getBranchOverview(branch).metrics;
  return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(metric => <div className="metric-card" key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><span className={metric.tone === "positive" ? "text-[#28734a]" : ""}>{metric.change}</span></div>)}</div>;
}

function SectionHeader({ title, meta }: { title: string; meta: string }) {
  return <div className="flex items-center justify-between border-b border-[#eee8e6] px-5 py-4"><div className="flex items-center gap-2 text-sm font-bold"><span className="h-2 w-2 rounded-full bg-[var(--gold)]" />{title}</div><span className="text-[.68rem] text-[#817777]">{meta}</span></div>;
}

function PageIntro({ role, branch, action, icon, onAction }: { role: PortalRole; branch: BranchId; action: string; icon: ReactNode; onAction?: () => void }) {
  const meta = roleMeta[role];
  const Icon = meta.icon;
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  return <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className="eyebrow flex items-center gap-2 text-[var(--maroon)]"><Icon size={14} /> {roles.find(item => item.id === role)?.label} workspace · {branchLabel}</div><h1 className="font-display mt-3 text-4xl tracking-[-.04em] sm:text-5xl">{meta.title}</h1><p className="mt-2 text-sm text-[#817777]">{meta.subtitle}</p></div><button className="button-primary inline-flex w-fit items-center gap-2 !rounded-md !px-4 !py-3 !text-xs" onClick={onAction}>{icon}{action}</button></div>;
}

function ActivityCard({ branch }: { branch: BranchId }) {
  const activity = getBranchOverview(branch).activity;
  return <div className="portal-card"><SectionHeader title="Recent activity" meta="Selected branch" /><div className="space-y-5 p-5">{activity.map(item => <div className="flex gap-3" key={item.title}><div className="pt-1 text-[.68rem] font-bold text-[#a49a98]">{item.time}</div><div className="border-l-2 border-[var(--gold)] pl-3"><div className="text-sm font-bold">{item.title}</div><div className="mt-1 text-xs text-[#817777]">{item.detail}</div><div className="mt-2 text-[.62rem] font-bold uppercase tracking-[.12em] text-[var(--maroon)]">{item.tag}</div></div></div>)}</div></div>;
}

function AdminDashboard({ branch }: { branch: BranchId }) {
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  return <><PageIntro role="admin" branch={branch} action="Add a person" icon={<Plus size={15} />} /><MetricGrid branch={branch} /><div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_.85fr]"><div className="portal-card overflow-hidden"><SectionHeader title="People at a glance" meta={`${branchLabel} · 482 school-wide`} /><table className="portal-table"><thead><tr><th>Name</th><th>Year / subject</th><th>Status</th></tr></thead><tbody>{adminLists.students.map(row => <tr key={row.name}><td className="font-semibold">{row.name}</td><td className="text-[#817777]">{row.year} · {row.house}</td><td><span className={`status-pill status-${row.status.toLowerCase()}`}>{row.status}</span></td></tr>)}</tbody></table><div className="border-t border-[#f1ecea] px-4 py-4 text-xs font-bold text-[var(--maroon)]">View all students <ChevronDown className="ml-1 inline rotate-[-90deg]" size={14} /></div></div><ActivityCard branch={branch} /></div><div className="mt-5 grid gap-5 xl:grid-cols-2"><div className="portal-card overflow-hidden"><SectionHeader title="Class register" meta={branchLabel} /><table className="portal-table"><thead><tr><th>Class</th><th>Lead teacher</th><th>Learners</th><th>Room</th></tr></thead><tbody>{adminLists.classes.map(row => <tr key={row.name}><td className="font-semibold">{row.name}</td><td className="text-[#817777]">{row.teacher}</td><td>{row.students}</td><td className="text-[#817777]">{row.room}</td></tr>)}</tbody></table></div><div className="portal-card overflow-hidden"><SectionHeader title="Teaching staff" meta="Shared Imperial team" /><table className="portal-table"><thead><tr><th>Name</th><th>Subject</th><th>Load</th></tr></thead><tbody>{adminLists.teachers.map(row => <tr key={row.name}><td className="font-semibold">{row.name}</td><td className="text-[#817777]">{row.subject}</td><td>{row.classes}</td></tr>)}</tbody></table></div></div></>;
}

function TeacherDashboard({ branch }: { branch: BranchId }) {
  const saveGrade = trpc.school.saveGrade.useMutation({ onSuccess: result => toast.success(result.message), onError: error => toast.error(error.message) });
  const postAssignment = trpc.school.postAssignment.useMutation({ onSuccess: result => toast.success(result.message), onError: error => toast.error(error.message) });
  const publishTrip = trpc.school.publishTrip.useMutation({ onSuccess: result => toast.success(result.message), onError: error => toast.error(error.message) });
  const recordPayment = trpc.school.recordPayment.useMutation({ onSuccess: result => toast.success(result.message), onError: error => toast.error(error.message) });
  const [score, setScore] = useState("92");
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  return <><PageIntro role="teacher" branch={branch} action="New assignment" icon={<Plus size={15} />} onAction={() => postAssignment.mutate({ title: "Weekly practice set", className: `Year 10 Mathematics · ${branchLabel}`, branch })} /><div className="grid gap-3 md:grid-cols-2">{teacherData.classes.map(item => <div className="metric-card" key={item.name}><div className="flex items-start justify-between"><div><span>{item.detail} · {branchLabel}</span><strong className="!mt-3 !text-[1.4rem]">{item.name}</strong></div><div className="rounded-full bg-[var(--maroon-soft)] p-2 text-[var(--maroon)]"><BookOpen size={17} /></div></div><div className="mt-4 flex items-center justify-between border-t border-[#eee8e6] pt-4 text-xs"><span className="text-[#817777]">Average attainment</span><b className="text-[var(--maroon)]">{item.score}</b></div></div>)}</div><div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_.8fr]"><div className="portal-card overflow-hidden"><SectionHeader title="Gradebook · Year 10 Mathematics" meta={branchLabel} /><table className="portal-table"><thead><tr><th>Student</th><th>Assignment</th><th>Score</th><th>Status</th></tr></thead><tbody>{teacherData.grades.map(row => <tr key={row.student}><td className="font-semibold">{row.student}</td><td className="text-[#817777]">{row.assignment}</td><td>{row.student === "Amina Okafor" ? <input value={score} onChange={event => setScore(event.target.value)} className="form-field w-16 !py-2" aria-label={`Score for ${row.student}`} /> : row.score}</td><td><span className={`status-pill status-${row.status.toLowerCase()}`}>{row.status}</span></td></tr>)}</tbody></table><div className="flex items-center justify-between border-t border-[#f1ecea] px-4 py-4"><span className="text-xs text-[#817777]">Unsaved changes are local to this demo.</span><button className="button-primary !rounded-md !px-3 !py-2 !text-xs" onClick={() => saveGrade.mutate({ student: "Amina Okafor", assignment: `Quadratic functions · ${branchLabel}`, score })}><Check size={14} className="mr-1 inline" />Save grades</button></div></div><div className="portal-card overflow-hidden"><SectionHeader title="Trips & payments" meta={branchLabel} /><div className="space-y-4 p-5"><div className="space-y-4">{teacherData.trips.map(item => <div className="border-b border-[#f1ecea] pb-4 last:border-0 last:pb-0" key={item.title}><div className="flex items-start justify-between gap-3"><div><div className="text-sm font-bold">{item.title}</div><div className="mt-1 text-xs text-[#817777]">{item.date} · {item.signups}</div></div><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status}</span></div></div>)}</div><button className="w-full rounded-md border border-dashed border-[#cfc3c0] px-3 py-3 text-xs font-bold text-[var(--maroon)] hover:bg-[var(--maroon-soft)]" onClick={() => publishTrip.mutate({ title: `Inter-house athletics · ${branchLabel}`, date: "21 May 2026", branch })}>+ Announce a school trip</button><div className="border-t border-[#eee8e6] pt-4">{teacherData.payments.slice(0, 2).map(item => <div className="flex items-center justify-between border-b border-[#f1ecea] py-3 last:border-0" key={item.learner}><div><div className="text-xs font-bold">{item.learner}</div><div className="mt-1 text-[.68rem] text-[#817777]">{item.item}</div></div><div className="text-right"><div className="text-xs font-bold">{item.amount}</div><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status}</span></div></div>)}<button className="mt-2 w-full rounded-md bg-[var(--maroon-soft)] px-3 py-2 text-xs font-bold text-[var(--maroon)]" onClick={() => recordPayment.mutate({ learner: "Amina Okafor", amount: "KSh 38", branch })}>Record a payment</button></div></div></div></div></>;
}

function AccountantDashboard({ branch }: { branch: BranchId }) {
  const recordPayment = trpc.school.recordPayment.useMutation({
    onSuccess: result => toast.success(result.message),
    onError: error => toast.error(error.message),
  });
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  const paidCount = teacherData.payments.filter(item => item.status === "Paid").length;
  const dueCount = teacherData.payments.filter(item => item.status === "Due").length;
  return <>
    <PageIntro
      role="accountant"
      branch={branch}
      action="Record a payment"
      icon={<CreditCard size={15} />}
      onAction={() => recordPayment.mutate({ learner: "Amina Okafor", amount: "KSh 38", branch })}
    />
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="metric-card"><span>Payments recorded</span><strong>{paidCount}</strong><span>Current sample ledger</span></div>
      <div className="metric-card"><span>Payments due</span><strong>{dueCount}</strong><span className="text-[#9a5a12]">Follow-up required</span></div>
      <div className="metric-card"><span>Ledger entries</span><strong>{teacherData.payments.length}</strong><span>{branchLabel}</span></div>
    </div>
    <div className="portal-card mt-5 overflow-hidden">
      <SectionHeader title="Payments & reconciliation" meta={branchLabel} />
      <table className="portal-table">
        <thead><tr><th>Learner</th><th>Item</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>{teacherData.payments.map(item => <tr key={item.learner}>
          <td className="font-semibold">{item.learner}</td>
          <td className="text-[#817777]">{item.item}</td>
          <td className="font-semibold">{item.amount}</td>
          <td><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status}</span></td>
        </tr>)}</tbody>
      </table>
    </div>
    <div className="mt-5"><ActivityCard branch={branch} /></div>
  </>;
}

function ParentDashboard({ branch }: { branch: BranchId }) {
  const recordPayment = trpc.school.recordPayment.useMutation({ onSuccess: result => toast.success(result.message), onError: error => toast.error(error.message) });
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  return <><PageIntro role="parent" branch={branch} action="Make a payment" icon={<CreditCard size={15} />} onAction={() => recordPayment.mutate({ learner: `${parentData.learner.name} · ${branchLabel}`, amount: "KSh 38", branch })} /><div className="grid gap-3 sm:grid-cols-3"><div className="metric-card sm:col-span-2"><span>Learner overview · {branchLabel}</span><div className="mt-3 flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-full bg-[var(--maroon)] font-display text-xl text-white">AO</div><div><strong className="!mt-0 !text-[1.45rem]">{parentData.learner.name}</strong><div className="mt-1 text-xs text-[#817777]">{parentData.learner.year}</div></div><div className="ml-auto text-right"><div className="font-display text-2xl text-[var(--maroon)]">{parentData.learner.attendance}</div><div className="text-[.67rem] uppercase tracking-[.1em] text-[#817777]">Attendance</div></div></div></div><div className="metric-card"><span>Payments due</span><strong>KSh 38</strong><span className="text-[#9a5a12]">Due 07 May 2026</span></div></div><div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_.9fr]"><div className="portal-card overflow-hidden"><SectionHeader title="Latest report card" meta={`${branchLabel} · Term 2`} /><table className="portal-table"><thead><tr><th>Subject</th><th>Grade</th><th>Mark</th><th>Trend</th></tr></thead><tbody>{parentData.grades.map(row => <tr key={row.subject}><td className="font-semibold">{row.subject}</td><td><span className="font-display text-lg text-[var(--maroon)]">{row.grade}</span></td><td>{row.mark}</td><td><span className="text-xs text-[#28734a]">{row.trend === "up" ? "↑ Improving" : "→ Steady"}</span></td></tr>)}</tbody></table><div className="border-t border-[#f1ecea] px-4 py-4 text-xs font-bold text-[var(--maroon)]">Download full report <ArrowLeft className="ml-1 inline rotate-180" size={14} /></div></div><div className="portal-card overflow-hidden"><SectionHeader title="Today’s schedule" meta={branchLabel} /><div className="p-5">{parentData.schedule.map(row => <div className="flex items-center gap-3 border-b border-[#f1ecea] py-3 first:pt-0 last:border-0 last:pb-0" key={row.time}><span className="w-11 text-xs font-bold text-[#a49a98]">{row.time}</span><div className="border-l-2 border-[var(--gold)] pl-3"><div className="text-sm font-bold">{row.subject}</div><div className="text-xs text-[#817777]">{row.room}</div></div></div>)}</div></div></div><div className="mt-5 grid gap-5 xl:grid-cols-[.9fr_1.1fr]"><div className="portal-card overflow-hidden"><SectionHeader title="Notices" meta={`${branchLabel} · 3 updates`} /><div className="space-y-4 p-5">{parentData.notices.map(item => <div className="flex gap-3" key={item.title}><div className="mt-1 rounded-full bg-[var(--maroon-soft)] p-2 text-[var(--maroon)]"><Bell size={14} /></div><div><div className="text-sm font-bold">{item.title}</div><div className="mt-1 text-xs text-[#817777]">{item.detail}</div></div></div>)}</div></div><div className="portal-card overflow-hidden"><SectionHeader title="Payments" meta={`${branchLabel} · Term 2`} /><table className="portal-table"><thead><tr><th>Item</th><th>Amount</th><th>Status</th></tr></thead><tbody>{parentData.payments.map(row => <tr key={row.title}><td><div className="font-semibold">{row.title}</div><div className="mt-1 text-xs text-[#817777]">{row.detail}</div></td><td className="font-semibold">{row.amount}</td><td><span className={`status-pill status-${row.status.toLowerCase()}`}>{row.status}</span></td></tr>)}</tbody></table></div></div></>;
}

export default function Portal() {
  const [role, setRole] = useState<PortalRole>("admin");
  const [branch, setBranch] = useState<BranchId>(getBranchPreference);
  const [mobileOpen, setMobileOpen] = useState(false);
  const updateBranch = (nextBranch: BranchId) => {
    setBranch(nextBranch);
    saveBranchPreference(nextBranch);
  };
  const branchLabel = branchOptions.find(item => item.id === branch)?.label ?? "Matoke branch";
  return <div className="portal-shell"><div className={`fixed inset-0 z-40 bg-black/35 md:hidden ${mobileOpen ? "block" : "hidden"}`} onClick={() => setMobileOpen(false)} /><div className={`${mobileOpen ? "fixed inset-y-0 left-0 z-50 block" : "hidden md:flex"}`}><Rail role={role} branch={branch} setRole={setRole} setMobileOpen={setMobileOpen} /></div><main className="portal-main"><Topbar role={role} branch={branch} setBranch={updateBranch} setMobileOpen={setMobileOpen} /><div className="portal-content">{role === "admin" ? <AdminDashboard branch={branch} /> : role === "teacher" ? <TeacherDashboard branch={branch} /> : role === "accountant" ? <AccountantDashboard branch={branch} /> : <ParentDashboard branch={branch} />}</div><footer className="px-5 pb-8 text-center text-[.68rem] text-[#a49a98] sm:px-9">Imperial Educational Centre · {branchLabel} · Demo portal · Data shown is representative</footer></main></div>;
}
