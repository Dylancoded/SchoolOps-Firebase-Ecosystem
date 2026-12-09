export type PortalRole = "admin" | "teacher" | "accountant" | "parent";
export type BranchId = "matoke" | "ststephen";

export const branchOptions: Array<{
  id: BranchId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  { id: "matoke", label: "Matoke branch", shortLabel: "Matoke", description: "Our original learning community, built around close relationships and ambitious foundations." },
  { id: "ststephen", label: "St. Stephen branch", shortLabel: "St. Stephen", description: "A growing branch with the same Imperial standard and room for new horizons." },
];

export const roles: Array<{
  id: PortalRole;
  label: string;
  description: string;
  initials: string;
}> = [
  { id: "admin", label: "Admin", description: "Operations & oversight", initials: "AD" },
  { id: "teacher", label: "Teacher", description: "Classes & learning", initials: "TC" },
  { id: "accountant", label: "Accountant", description: "Payments & reconciliation", initials: "AC" },
  { id: "parent", label: "Student / Parent", description: "Progress & payments", initials: "SP" },
];

const branchOverviews: Record<BranchId, {
  metrics: Array<{ label: string; value: string; change: string; tone: string }>;
  activity: Array<{ time: string; title: string; detail: string; tag: string }>;
}> = {
  matoke: {
    metrics: [
      { label: "Active learners", value: "286", change: "+6.1%", tone: "positive" },
      { label: "Teaching staff", value: "21", change: "+1 this term", tone: "neutral" },
      { label: "Attendance today", value: "96.8%", change: "+1.4%", tone: "positive" },
      { label: "Fees collected", value: "82%", change: "On track", tone: "neutral" },
    ],
    activity: [
      { time: "09:42", title: "Gradebook updated", detail: "Year 10 · Mathematics", tag: "Academic" },
      { time: "08:55", title: "Trip notice published", detail: "Science Museum · 14 May", tag: "Notice" },
      { time: "Yesterday", title: "Payment received", detail: "Amina Okafor · Term 2", tag: "Finance" },
    ],
  },
  ststephen: {
    metrics: [
      { label: "Active learners", value: "196", change: "+11.2%", tone: "positive" },
      { label: "Teaching staff", value: "15", change: "+1 this term", tone: "neutral" },
      { label: "Attendance today", value: "95.4%", change: "+0.8%", tone: "positive" },
      { label: "Fees collected", value: "73%", change: "On track", tone: "neutral" },
    ],
    activity: [
      { time: "10:12", title: "New learner enrolled", detail: "Year 8 · St. Stephen", tag: "Admissions" },
      { time: "09:18", title: "Family notice published", detail: "Welcome evening · 16 May", tag: "Notice" },
      { time: "Yesterday", title: "Payment received", detail: "Daniel Mensah · Term 2", tag: "Finance" },
    ],
  },
};

export function getBranchOverview(branch: BranchId) {
  return branchOverviews[branch];
}

export const schoolOverview = getBranchOverview("matoke");

export const adminLists = {
  students: [
    { name: "Amina Okafor", year: "Year 10", house: "Marlowe", status: "Active" },
    { name: "Daniel Mensah", year: "Year 8", house: "Austen", status: "Active" },
    { name: "Leila Ibrahim", year: "Year 12", house: "Marlowe", status: "Active" },
    { name: "Noah Williams", year: "Year 9", house: "Shelley", status: "Pending" },
  ],
  teachers: [
    { name: "Dr. Eleanor Grant", subject: "English Literature", classes: "4 classes" },
    { name: "Mr. Samuel Adeyemi", subject: "Mathematics", classes: "5 classes" },
    { name: "Ms. Priya Nair", subject: "Biology", classes: "3 classes" },
  ],
  classes: [
    { name: "10A Mathematics", teacher: "Mr. Adeyemi", students: 28, room: "B-204" },
    { name: "12B Biology", teacher: "Ms. Nair", students: 19, room: "Lab 2" },
    { name: "8C English", teacher: "Dr. Grant", students: 31, room: "A-108" },
  ],
};

export const teacherData = {
  classes: [
    { name: "Year 10 Mathematics", detail: "28 learners · Term 2", score: "84%" },
    { name: "Year 9 Mathematics", detail: "26 learners · Term 2", score: "79%" },
  ],
  grades: [
    { student: "Amina Okafor", assignment: "Quadratic functions", score: "92", status: "Saved" },
    { student: "Daniel Mensah", assignment: "Quadratic functions", score: "78", status: "Saved" },
    { student: "Noah Williams", assignment: "Quadratic functions", score: "—", status: "Missing" },
  ],
  trips: [
    { title: "Science Museum visit", date: "14 May 2026", signups: "24 / 28 signed", status: "Open" },
    { title: "Inter-house athletics", date: "21 May 2026", signups: "Whole school", status: "Draft" },
  ],
  payments: [
    { learner: "Amina Okafor", item: "Science Museum trip", amount: "KSh 38", status: "Due" },
    { learner: "Daniel Mensah", item: "Learning materials", amount: "KSh 65", status: "Paid" },
    { learner: "Leila Ibrahim", item: "Term 2 tuition", amount: "KSh 1,250", status: "Paid" },
  ],
};

export const parentData = {
  learner: { name: "Amina Okafor", year: "Year 10 · Marlowe House", attendance: "96%" },
  grades: [
    { subject: "Mathematics", grade: "A", mark: "92%", trend: "up" },
    { subject: "English Literature", grade: "A-", mark: "88%", trend: "steady" },
    { subject: "Biology", grade: "B+", mark: "84%", trend: "up" },
    { subject: "History", grade: "A-", mark: "86%", trend: "steady" },
  ],
  schedule: [
    { time: "08:30", subject: "Mathematics", room: "B-204" },
    { time: "10:15", subject: "English Literature", room: "A-108" },
    { time: "13:00", subject: "Biology", room: "Lab 2" },
    { time: "14:45", subject: "History", room: "C-112" },
  ],
  notices: [
    { title: "Science Museum visit", detail: "Consent form due 07 May", type: "Trip" },
    { title: "Term 2 report cards", detail: "Published 30 Apr", type: "Academic" },
    { title: "Family reading evening", detail: "12 May · 17:30 in the library", type: "Community" },
  ],
  payments: [
    { title: "Term 2 tuition", detail: "Due 30 Apr 2026", amount: "KSh 1,250", status: "Paid" },
    { title: "Science Museum trip", detail: "Due 07 May 2026", amount: "KSh 38", status: "Due" },
    { title: "Learning materials", detail: "Paid 12 Apr 2026", amount: "KSh 65", status: "Paid" },
  ],
};

export type SchoolOverview = typeof schoolOverview;
