import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

interface FlowStep {
  title: string;
  desc: string;
  color: string;
  icon: string;
}

interface Callout {
  type: 'tip' | 'warning' | 'security' | 'info';
  title: string;
  body: string;
}

interface GuideSection {
  id: string;
  group: 'Foundations' | 'HR & People' | 'Operations' | 'Finance & Payroll' | 'Security & Apps';
  icon: string;
  accent: string;
  title: string;
  subtitle: string;
  routeLink?: { label: string; to: string };
  highlights: { label: string; value: string }[];
  bullets: { heading: string; detail: string }[];
  workflow?: FlowStep[];
  matrix?: { headers: string[]; rows: string[][] };
  callouts?: Callout[];
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'overview-roles',
    group: 'Foundations',
    icon: 'bi-compass-fill',
    accent: '#6366F1',
    title: 'Overview & Roles Matrix',
    subtitle: 'Understand the 3-tier WorkSync architecture and exact access rules for every role.',
    highlights: [
      { label: 'Access Tiers', value: '3 Roles' },
      { label: 'Data Scoping', value: 'Branch-Locked' },
      { label: 'Timezone Standard', value: 'Asia/Kolkata (IST)' },
      { label: 'Auth Security', value: 'Strict Signed JWT' },
    ],
    matrix: {
      headers: ['Capability', 'Super Admin', 'Branch Admin', 'Employee'],
      rows: [
        ['View All Branches Consolidated', '✅ Yes', '❌ Own Branch Only', '❌ Self Only'],
        ['Create / Edit Branch Admin', '✅ Yes', '❌ Blocked', '❌ Blocked'],
        ['Edit Monthly Gross Salary', '✅ All Staff', '✅ Own Branch Employees (Not Self)', '❌ Never'],
        ['Approve Own Leave / Loan', '❌ Blocked', '❌ Blocked (Super Admin Only)', '❌ Blocked'],
        ['Approve Branch Admin Requests', '✅ Yes', '❌ Blocked', '❌ Blocked'],
        ['Early Month-End Salary Disburse', '✅ With Confirmation', '❌ Blocked', '❌ Blocked'],
        ['Global Departments & Policies', '✅ Full Control', '👁 Read / Own Branch', '❌ No Access'],
        ['Biometric Face ID Reset', '✅ All Staff', '✅ Own Branch Employees', '❌ Admin Only'],
      ],
    },
    bullets: [
      {
        heading: 'Strict Branch Isolation',
        detail: 'Every Branch Admin is permanently locked to their assigned branch ID on both frontend and backend APIs. Only Super Admin can switch between consolidated hubs or single branches.',
      },
      {
        heading: 'Server-Verified Identity',
        detail: 'Every protected route validates a signed Bearer JWT token, checks live tokenVersion revocation (invalidating old sessions after password reset), and blocks Inactive/Terminated users.',
      },
    ],
    callouts: [
      {
        type: 'security',
        title: 'Self-Approval Prohibition',
        body: 'Admins can never approve or reject their own leaves, loans, or regularizations. Branch Admin requests are always routed to Super Admin.',
      },
    ],
  },
  {
    id: 'dashboard',
    group: 'Foundations',
    icon: 'bi-speedometer2',
    accent: '#0EA5E9',
    title: 'Dashboard & Analytics',
    subtitle: 'Executive KPI snapshot, real-time attendance trends, leave inbox, and live punch ticker.',
    routeLink: { label: 'Open Dashboard', to: '/app/dashboard' },
    highlights: [
      { label: 'KPI Cards', value: '4 Live Metrics' },
      { label: 'Date Control', value: 'Range + Presets' },
      { label: 'Holiday Alerts', value: 'IST Auto-Synced' },
      { label: 'Loading UX', value: 'Shimmer Skeletons' },
    ],
    bullets: [
      {
        heading: 'Unique Employee Counting',
        detail: 'Present and On Leave KPI cards count unique employees (including Half Day under Present) rather than raw punch rows so counts never exceed headcount.',
      },
      {
        heading: 'Clean Loan Totals',
        detail: 'Loan amount totals count only Active/Settled loans, and monthly EMI totals count only Active loans — Rejected and Pending applications are excluded.',
      },
      {
        heading: 'Notification Bell Sync',
        detail: 'Pending leave approvals, regularizations, loans, and policy alerts surface with IST timestamps and deep-link straight to ?filter=pending views.',
      },
    ],
    callouts: [
      {
        type: 'tip',
        title: 'Use Single Branch View Before Bulk Actions',
        body: 'When reviewing payroll or staff metrics as Super Admin, pick a specific branch from the top selector to verify branch-level totals before exporting or disbursing.',
      },
    ],
  },
  {
    id: 'branches-biometric',
    group: 'HR & People',
    icon: 'bi-buildings-fill',
    accent: '#10B981',
    title: 'Branches & Biometric Gates',
    subtitle: 'Manage office hubs, 150m GPS geofence coordinates, and cloud/LAN biometric terminals.',
    routeLink: { label: 'Open Branch Profile', to: '/app/company/profile' },
    highlights: [
      { label: 'GPS Fence', value: '150m Default' },
      { label: 'Hardware Sync', value: 'Cloud ADMS / LAN' },
      { label: 'Webhook Auth', value: 'Device API Key' },
      { label: 'Shift Controls', value: 'Global Policy' },
    ],
    bullets: [
      {
        heading: 'Hardware Terminal Authentication',
        detail: 'Physical thumb/face gate terminals push scans to POST /api/attendance/biometric-webhook using their unique Device Serial & API Key. Client browsers can never spoof hardware gate punches.',
      },
      {
        heading: 'Active Headcount Only',
        detail: 'Branch employee totals exclude Inactive and Terminated accounts so office rosters accurately reflect live staff.',
      },
    ],
    callouts: [
      {
        type: 'warning',
        title: 'Verify Branch GPS Coordinates',
        body: 'Always set accurate latitude, longitude, and radiusMeters for every branch so mobile and web GPS punches enforce the exact office perimeter.',
      },
    ],
  },
  {
    id: 'employees',
    group: 'HR & People',
    icon: 'bi-people-fill',
    accent: '#7C3AED',
    title: 'Employees Directory & Onboarding',
    subtitle: 'Register staff, update profiles, lock/unlock salaries, reset Face IDs, and manage status.',
    routeLink: { label: 'Open Employees Directory', to: '/app/company/management' },
    highlights: [
      { label: 'Default Filter', value: 'All Dates' },
      { label: 'Auto Cascade', value: '6 Collections' },
      { label: 'Face Reset', value: 'Confirm Modal' },
      { label: 'CSV Export', value: 'Formula-Safe' },
    ],
    workflow: [
      { title: 'Add Employee', desc: 'Auto-assign code, branch, salary & policy quotas.', color: '#6366F1', icon: 'bi-person-plus-fill' },
      { title: 'First Login', desc: 'Employee links Bank/IFSC & enrolls Face ID.', color: '#0EA5E9', icon: 'bi-person-bounding-box' },
      { title: 'Identity Sync', desc: 'Profile edits cascade to Attendance, Leaves, Loans, Tasks, Teams & Payroll.', color: '#10B981', icon: 'bi-arrow-repeat' },
      { title: 'Deactivate Safely', desc: 'Switch to Inactive to block login/payroll while preserving history.', color: '#F59E0B', icon: 'bi-shield-slash' },
    ],
    bullets: [
      {
        heading: 'Safe Edit Status Handling',
        detail: 'Employees currently on approved leave display an "On Leave" badge visually, while the Edit modal preserves their real database status (Active, On Probation, Inactive, On Notice).',
      },
      {
        heading: 'Face ID Security Reset',
        detail: 'Once enrolled, Face ID is permanently locked against self-replacement. Admins must confirm inside the Face ID Reset modal before clearing an employee’s biometric vector.',
      },
      {
        heading: 'Password Reset Session Revocation',
        detail: 'Resetting an employee password immediately bumps tokenVersion so previously issued tokens stop working right away.',
      },
    ],
  },
  {
    id: 'attendance',
    group: 'Operations',
    icon: 'bi-clock-history',
    accent: '#2563EB',
    title: 'Attendance, Breaks & Regularization',
    subtitle: 'Strict AI face + GPS punches, break tracking, late penalty logic, and regularization reviews.',
    routeLink: { label: 'Open Daily Attendance', to: '/app/company/user-roles' },
    highlights: [
      { label: 'Default View', value: 'Today (IST)' },
      { label: 'Late Rule', value: '3 Late = 0.5 Day' },
      { label: 'Web/Mobile Check', value: 'Face + GPS' },
      { label: 'DB Constraint', value: 'Unique Per Day' },
    ],
    workflow: [
      { title: 'Punch-In', desc: 'AI Face Scan + 150m GPS check (unless WFH assigned).', color: '#2563EB', icon: 'bi-camera-fill' },
      { title: 'Work & Breaks', desc: 'Lunch, Quick Exit & Official Duty tracked live.', color: '#8B5CF6', icon: 'bi-cup-hot-fill' },
      { title: 'Missed / Late', desc: 'Flagged automatically; unique index prevents duplicates.', color: '#F59E0B', icon: 'bi-exclamation-circle-fill' },
      { title: 'Regularize', desc: 'Employee submits true times; HR approves/rejects with remarks.', color: '#10B981', icon: 'bi-check2-circle' },
    ],
    bullets: [
      {
        heading: '3rd Late Mark Rule (No Double Cut)',
        detail: 'Every 3rd late mark triggers exactly ONE 0.5-day penalty (either adjusted via CL/PL if auto-offset is ON, or counted as 0.5d LOP) — never double-deducted.',
      },
      {
        heading: 'Duplicate Prevention',
        detail: 'MongoDB enforces a unique compound index on { employeeCode, date } so concurrent taps or webhook retries can never produce duplicate daily records.',
      },
      {
        heading: 'Pending Regularization Bypass',
        detail: 'Pending regularization requests remain visible across all dates so yesterday’s missed punch-outs never hide behind Today’s filter.',
      },
    ],
    callouts: [
      {
        type: 'security',
        title: 'Biometric Gate Bypass Closed',
        body: 'The user-facing Web/Mobile punch dropdown no longer exposes "Biometric Gate", and the backend strictly ignores spoofed deviceType values on /api/attendance/punch.',
      },
    ],
  },
  {
    id: 'leaves',
    group: 'Operations',
    icon: 'bi-calendar2-check-fill',
    accent: '#8B5CF6',
    title: 'Leave Approvals & Quotas',
    subtitle: 'Full lifecycle tracking from request to decision with overlap protection and quota refunds.',
    routeLink: { label: 'Open Leave Approvals', to: '/app/company/leaves' },
    highlights: [
      { label: 'Default View', value: 'Today + Pending' },
      { label: 'Activity Tracking', value: 'Created + Updated' },
      { label: 'Overlap Check', value: 'DB Guarded' },
      { label: 'Refund Policy', value: 'Auto on Reject' },
    ],
    workflow: [
      { title: 'Apply Leave', desc: 'Overlap check + balance check + optional handover colleague.', color: '#6366F1', icon: 'bi-send-fill' },
      { title: 'Pending Inbox', desc: 'Appears immediately under Today regardless of future leave date.', color: '#F59E0B', icon: 'bi-inbox-fill' },
      { title: 'Approve / Reject', desc: 'Atomic update deducts quota once (never self-approved).', color: '#10B981', icon: 'bi-check-lg' },
      { title: 'Reversal Safe', desc: 'Changing Approved → Rejected automatically refunds quota.', color: '#EF4444', icon: 'bi-arrow-counterclockwise' },
    ],
    bullets: [
      {
        heading: 'Today’s Activity Visibility',
        detail: 'Any leave whose start–end overlaps Today, OR was submitted today (createdAt), OR was approved/rejected today (updatedAt) appears in Today’s Leave tab.',
      },
      {
        heading: 'Unique Employee KPIs',
        detail: 'On Leave and Upcoming KPI cards count unique employees rather than raw row counts so one employee with multiple leaves never inflates headcount.',
      },
    ],
  },
  {
    id: 'loans',
    group: 'Finance & Payroll',
    icon: 'bi-cash-coin',
    accent: '#EC4899',
    title: 'Loans & Salary Advances',
    subtitle: 'Controlled employee applications, payout proof recording, strict state machine, and EMI recovery.',
    routeLink: { label: 'Open Loans & Advances', to: '/app/company/loans' },
    highlights: [
      { label: 'Status Tabs', value: 'All / Active / Pending / Settled / Rejected' },
      { label: 'Payout Proof', value: 'Mode + UTR + Note' },
      { label: 'State Guard', value: 'No Resurrection' },
      { label: 'Salary Cap', value: 'Blocks ₹0 Salary' },
    ],
    workflow: [
      { title: 'Employee Applies', desc: 'Active staff only; integer tenure & salary-cap validated.', color: '#6366F1', icon: 'bi-file-earmark-text' },
      { title: 'HR Reviews', desc: 'Verify eligibility; Branch Admin requests go to Super Admin.', color: '#F59E0B', icon: 'bi-search' },
      { title: 'Record Payout', desc: 'Select NEFT/IMPS/UPI/Cash + enter UTR & remarks.', color: '#10B981', icon: 'bi-bank' },
      { title: 'Auto EMI Sync', desc: 'Full EMI recovered at payroll disburse advances monthsPaid.', color: '#EC4899', icon: 'bi-graph-up-arrow' },
    ],
    bullets: [
      {
        heading: 'Strict Status State Machine',
        detail: 'Only valid transitions are allowed: Pending → Active/Rejected, and Active → Settled. Rejected or Settled loans can never be reopened or toggle Auto-Payroll ON.',
      },
      {
        heading: 'Interest-Aware Balances',
        detail: 'Remaining balance calculates from totalPayable (principal + interest) minus recovered EMIs, clamped at ₹0.',
      },
    ],
  },
  {
    id: 'tasks',
    group: 'Operations',
    icon: 'bi-kanban-fill',
    accent: '#0D9488',
    title: 'Teams & Task Delegation',
    subtitle: 'Hierarchical team groups, master team tasks, leader sub-task delegation, and activity threads.',
    routeLink: { label: 'Open Tasks & Projects', to: '/app/project/dashboard' },
    highlights: [
      { label: 'Default Filter', value: 'All Dates' },
      { label: 'Delegation', value: 'Team → Sub-Task' },
      { label: 'KPI Basis', value: 'Date-Scoped' },
      { label: 'RBAC Guard', value: 'Branch + Owner' },
    ],
    bullets: [
      {
        heading: 'Strict Task Permissions',
        detail: 'Only Admins (within their branch) or Team Leaders (delegating sub-tasks under their team task) can create tasks. Updates, status changes, and deletions strictly enforce ownership and branch scope.',
      },
      {
        heading: 'Accurate KPI Cards',
        detail: 'Open Tasks, Completed Deliverables, Overdue Escalations, and Completion Rate stay synced to dateScopedTasks so switching status tabs never zeroes out summary cards.',
      },
    ],
  },
  {
    id: 'payroll',
    group: 'Finance & Payroll',
    icon: 'bi-wallet2',
    accent: '#059669',
    title: 'Payroll, Excel & UTR Disbursement',
    subtitle: 'End-to-end monthly salary reconciliation, 2-sheet Bank Excel export, and split-batch UTR payouts.',
    routeLink: { label: 'Open Payroll & Salaries', to: '/app/finance/dashboard' },
    highlights: [
      { label: 'Cycle Selector', value: 'Auto 6 Months' },
      { label: 'DB Constraint', value: 'Unique Per Month' },
      { label: 'Bank Upload', value: '2-Sheet .xlsx' },
      { label: 'Zero-Activity', value: 'Full Month LOP' },
    ],
    workflow: [
      { title: '1. Clear Approvals', desc: 'Approve/reject month leaves & pending regularizations.', color: '#6366F1', icon: 'bi-list-check' },
      { title: '2. Sync Att & LOP', desc: 'Recalculate days, half-days, PF, TDS, EMI & zero-activity.', color: '#0EA5E9', icon: 'bi-calculator' },
      { title: '3. Export .xlsx', desc: 'Sheet 1: Bank-Ready (>₹0). Sheet 2: Full 27-col audit.', color: '#10B981', icon: 'bi-file-earmark-spreadsheet' },
      { title: '4. Bank Transfer', desc: 'Upload Sheet 1 to NetBanking, get Bank UTR / Batch Ref.', color: '#F59E0B', icon: 'bi-bank2' },
      { title: '5. Disburse Batch', desc: 'Enter UTR; only Bank-Ready (>₹0) staff mark Paid.', color: '#7C3AED', icon: 'bi-send-check-fill' },
    ],
    bullets: [
      {
        heading: 'Split-Batch Missing-Bank Protection',
        detail: 'If 4 staff have Bank + IFSC linked and 3 do not, Batch 1 pays and marks Paid ONLY the 4 eligible staff (₹0 / missing bank stay in Processing). Once the remaining 3 add bank details, run Batch 2 with its own UTR.',
      },
      {
        heading: 'Zero-Activity Completed Month Guard',
        detail: 'If a month has ended and an employee logged 0 present days, 0 paid leaves, and 0 missed outs, payroll automatically sets Paid Days = 0 and Net Pay = ₹0 (PF, TDS, and EMI = ₹0).',
      },
      {
        heading: 'Atomic Disbursement & Month-End Guard',
        detail: 'Each Processing row is claimed atomically so double-clicks never double-advance loan EMIs, double-deduct CL/PL, or flip On Hold rows to Paid. Early disbursement before month-end is blocked for Branch Admin and requires Super Admin confirmation.',
      },
      {
        heading: 'Multiple Active Loans & Full-EMI Rule',
        detail: 'All active auto-deduct loans sum into the monthly deduction, and monthsPaid only advances when the full EMI amount is actually recovered.',
      },
    ],
    callouts: [
      {
        type: 'info',
        title: 'What is a Bank UTR / Batch Reference?',
        body: 'UTR (Unique Transaction Reference) is the receipt ID returned by your Corporate NetBanking portal after uploading Sheet 1 (e.g., HDFC-NEFT-20270102-9042). Enter that real reference in Step 2 — it becomes the permanent payment proof on every employee’s payslip.',
      },
    ],
  },
  {
    id: 'security-settings',
    group: 'Security & Apps',
    icon: 'bi-shield-lock-fill',
    accent: '#DC2626',
    title: 'Security, Policies & Env Setup',
    subtitle: 'Company policies, white-label branding, environment secrets, and external gateway status.',
    routeLink: { label: 'Open Security & Settings', to: '/app/account-settings' },
    highlights: [
      { label: 'Prod JWT', value: 'Min 16-Char Secret' },
      { label: 'CORS Policy', value: 'Exact Project Origins' },
      { label: 'OTP Security', value: '5 Attempts Max' },
      { label: 'Secrets Storage', value: 'select: false' },
    ],
    bullets: [
      {
        heading: 'Required Production Environment Variables',
        detail: 'Always configure JWT_SECRET (16+ random characters), NODE_ENV=production, MONGO_URI, and CLIENT_ORIGIN on your backend host (Render). Production refuses to boot with a missing/weak JWT_SECRET.',
      },
      {
        heading: 'External Integrations Note',
        detail: 'Production hides reset OTPs from API JSON responses — connect an SMTP provider (e.g., Nodemailer + Gmail/Resend/SES) to email OTPs. For PAYOUT_GATEWAY mode, wire live RazorpayX/Cashfree HTTP APIs before switching off BANK_SHEET mode.',
      },
    ],
    callouts: [
      {
        type: 'security',
        title: 'Never Commit Secrets',
        body: 'Keep JWT_SECRET, MONGO_URI, SMTP keys, and Payout Gateway secrets strictly inside host environment variables — never inside frontend code or Git commits.',
      },
    ],
  },
  {
    id: 'portal-mobile',
    group: 'Security & Apps',
    icon: 'bi-phone-fill',
    accent: '#4F46E5',
    title: 'Employee Portal & Mobile App',
    subtitle: 'Self-service experience across Web Portal and React Native Android APK.',
    routeLink: { label: 'Open Holiday Calendar', to: '/portal/holidays' },
    highlights: [
      { label: 'Web Filtering', value: 'Strict employeeCode' },
      { label: 'Mobile Logout', value: 'Clears Bio Token' },
      { label: 'Payslips', value: 'Real-Time PDF' },
      { label: 'Year Rollover', value: 'Dynamic IST Year' },
    ],
    bullets: [
      {
        heading: 'Strict Self-Service Isolation',
        detail: 'Employee pages (Attendance, Leaves, Loans, Payslips, Tasks) filter strictly by authenticated employeeCode/userId. Empty/missing employeeCode never exposes company records.',
      },
      {
        heading: 'Mobile Shared-Device Safety',
        detail: 'Logging out on Mobile clears both the session JWT and the saved Fingerprint biometric link so the next user on the same device can never sign in as the previous account.',
      },
      {
        heading: 'Change Password Flow',
        detail: 'Both Web (/auth/change-password) and Mobile Profile call the live PUT /api/auth/change-password endpoint, bump tokenVersion, and require signing in again with the new password.',
      },
    ],
  },
  {
    id: 'checklist-faq',
    group: 'Security & Apps',
    icon: 'bi-patch-check-fill',
    accent: '#14B8A6',
    title: 'Go-Live Checklist & FAQ',
    subtitle: 'Quick monthly closing checklist and answers to the most common admin questions.',
    highlights: [
      { label: 'Closing Rhythm', value: '1st–5th of Month' },
      { label: 'Unique Indexes', value: 'Verified Live' },
      { label: 'Duplicate Cleanup', value: 'Complete' },
      { label: 'Status', value: 'Production Ready' },
    ],
    bullets: [
      {
        heading: 'Monthly Payroll Closing Checklist',
        detail: '1) Clear all Pending Leaves & Regularizations → 2) Confirm Loan EMIs & Bank/IFSC links → 3) Pick previous month → 4) Click Sync Attendance & LOP → 5) Review Sheet 2 (.xlsx) → 6) Upload Sheet 1 & Transfer → 7) Enter real Bank UTR & Disburse Batch.',
      },
      {
        heading: 'Why does Payroll default to January 2027 in Jan 2027?',
        detail: 'The dropdown dynamically generates the current month + previous 5 months from the live system clock. Always pick the completed month (e.g., December 2026) when running month-end payroll.',
      },
      {
        heading: 'Why did someone with 0 punches show ₹0?',
        detail: 'By design, once a month ends, an employee with 0 present days, 0 approved paid leaves, and 0 missed outs receives 0 paid days (full month LOP) so no salary is generated without attendance.',
      },
      {
        heading: 'What happens if someone forgets Bank/IFSC?',
        detail: 'They are safely excluded from Excel Sheet 1 and remain in Processing when you run Batch 1. Once they update their profile, run Batch 2 with a new Bank UTR.',
      },
    ],
  },
];

const GROUP_ORDER: GuideSection['group'][] = [
  'Foundations',
  'HR & People',
  'Operations',
  'Finance & Payroll',
  'Security & Apps',
];

const CALLOUT_STYLES: Record<Callout['type'], { bg: string; border: string; icon: string; color: string; badge: string }> = {
  tip: { bg: 'rgba(14, 165, 233, 0.09)', border: 'rgba(14, 165, 233, 0.3)', icon: 'bi-lightbulb-fill', color: '#0284C7', badge: 'PRO TIP' },
  info: { bg: 'rgba(99, 102, 241, 0.09)', border: 'rgba(99, 102, 241, 0.3)', icon: 'bi-info-circle-fill', color: '#4F46E5', badge: 'NOTE' },
  warning: { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.35)', icon: 'bi-exclamation-triangle-fill', color: '#D97706', badge: 'WARNING' },
  security: { bg: 'rgba(239, 68, 68, 0.09)', border: 'rgba(239, 68, 68, 0.3)', icon: 'bi-shield-check', color: '#DC2626', badge: 'SECURITY' },
};

const SuperAdminGuide: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(GUIDE_SECTIONS[0].id);
  const [search, setSearch] = useState('');

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GUIDE_SECTIONS;
    return GUIDE_SECTIONS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q) ||
        s.bullets.some((b) => b.heading.toLowerCase().includes(q) || b.detail.toLowerCase().includes(q))
    );
  }, [search]);

  const activeIndex = GUIDE_SECTIONS.findIndex((s) => s.id === activeId);
  const activeSection = GUIDE_SECTIONS[activeIndex] || GUIDE_SECTIONS[0];
  const prevSection = activeIndex > 0 ? GUIDE_SECTIONS[activeIndex - 1] : null;
  const nextSection = activeIndex < GUIDE_SECTIONS.length - 1 ? GUIDE_SECTIONS[activeIndex + 1] : null;

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const tocItems = useMemo(() => {
    const list: { id: string; label: string; icon: string }[] = [
      { id: 'sec-overview', label: 'Overview', icon: 'bi-compass' },
      { id: 'sec-highlights', label: 'Key Specs', icon: 'bi-stars' },
    ];
    if (activeSection.workflow) {
      list.push({ id: 'sec-workflow', label: 'Visual Workflow', icon: 'bi-diagram-3' });
    }
    if (activeSection.matrix) {
      list.push({ id: 'sec-matrix', label: 'Permission Matrix', icon: 'bi-grid-3x3-gap' });
    }
    list.push({ id: 'sec-rules', label: 'How It Works', icon: 'bi-journal-text' });
    if (activeSection.callouts && activeSection.callouts.length > 0) {
      list.push({ id: 'sec-callouts', label: 'Important Notes', icon: 'bi-shield-exclamation' });
    }
    return list;
  }, [activeSection]);

  return (
    <div className="container-fluid py-3 px-3 px-xl-4" style={{ maxWidth: '1600px', margin: '0 auto' }}>
      {/* Full-Width 3-Column Docs Workspace (Main Sidebar hidden on /app/admin-guide) */}
      <style>{`
        @media (min-width: 992px) {
          .ws-guide-left { width: 265px; flex: 0 0 265px; }
          .ws-guide-right { width: 220px; flex: 0 0 220px; }
        }
      `}</style>
      <div className="d-flex flex-column flex-lg-row align-items-start gap-4">
        {/* LEFT COLUMN: Dedicated Guide Navigation Sidebar */}
        <div className="w-100 ws-guide-left flex-shrink-0">
          <div
            className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3 position-sticky"
            style={{ top: '80px', maxHeight: 'calc(100vh - 104px)', overflowY: 'auto' }}
          >
            {/* Back to Dashboard */}
            <Link
              to="/app/dashboard"
              className="btn btn-sm rounded-3 px-3 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 mb-3 text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #0F172A 0%, #334155 100%)', border: 'none' }}
            >
              <i className="bi bi-arrow-left"></i>
              <span>Back to Dashboard</span>
            </Link>

            <div className="d-flex align-items-center justify-content-between px-1 mb-2">
              <span className="fw-bold text-body small d-flex align-items-center gap-1.5">
                <i className="bi bi-book-half text-primary"></i>
                WorkSync Docs
              </span>
              <span className="badge rounded-pill bg-primary-subtle text-primary" style={{ fontSize: '10px' }}>
                v2.0
              </span>
            </div>

            <div className="input-group input-group-sm mb-3">
              <span className="input-group-text bg-body-tertiary border-end-0 rounded-start-3">
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control bg-body-tertiary border-start-0 ps-0 shadow-none rounded-end-3"
                placeholder="Search docs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-outline-secondary border-start-0"
                  onClick={() => setSearch('')}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>

            {filteredSections.length === 0 ? (
              <div className="text-center py-4 text-secondary small">
                <i className="bi bi-search d-block fs-4 mb-1 opacity-50"></i>
                No matching topic found.
              </div>
            ) : (
              GROUP_ORDER.map((group) => {
                const items = filteredSections.filter((s) => s.group === group);
                if (items.length === 0) return null;
                return (
                  <div key={group} className="mb-3">
                    <div
                      className="text-uppercase fw-bold text-secondary px-2 mb-1.5"
                      style={{ fontSize: '10px', letterSpacing: '0.8px' }}
                    >
                      {group}
                    </div>
                    <div className="d-flex flex-column gap-1">
                      {items.map((item) => {
                        const isActive = item.id === activeSection.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setActiveId(item.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`btn btn-sm text-start rounded-3 px-2.5 py-2 d-flex align-items-center gap-2 border-0 ${
                              isActive ? 'text-white shadow-sm fw-semibold' : 'text-body bg-transparent'
                            }`}
                            style={
                              isActive
                                ? { background: `linear-gradient(135deg, ${item.accent}, #4F46E5)` }
                                : { transition: 'background 0.15s ease' }
                            }
                          >
                            <span
                              className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                              style={{
                                width: 25,
                                height: 25,
                                background: isActive ? 'rgba(255,255,255,0.22)' : `${item.accent}18`,
                                color: isActive ? '#FFFFFF' : item.accent,
                              }}
                            >
                              <i className={`bi ${item.icon}`} style={{ fontSize: '12.5px' }}></i>
                            </span>
                            <span className="text-truncate small">{item.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* CENTER COLUMN: Spacious Documentation Canvas */}
        <div className="w-100 flex-grow-1" style={{ minWidth: 0 }}>
          {/* Compact Royal Hero Banner */}
          <div
            className="rounded-4 p-4 mb-4 text-white shadow-sm position-relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 52%, #7C3AED 100%)',
            }}
          >
            <div className="position-relative d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3" style={{ zIndex: 1 }}>
              <div>
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                  <span className="badge rounded-pill px-3 py-1 fw-semibold" style={{ background: 'rgba(255,255,255,0.18)', fontSize: '11px' }}>
                    <i className="bi bi-shield-lock-fill me-1"></i>Super Admin Exclusive
                  </span>
                  <span className="badge rounded-pill px-3 py-1 fw-semibold" style={{ background: 'rgba(16,185,129,0.28)', fontSize: '11px' }}>
                    <i className="bi bi-stars me-1"></i>Full-View Docs Mode
                  </span>
                </div>
                <h3 className="fw-bold mb-1 text-white">Enterprise System Guide &amp; Workflow Hub</h3>
                <p className="mb-0 text-white-50 small" style={{ maxWidth: '640px' }}>
                  Complete visual manual covering every module, permission boundary, payroll rule, and security control across Web &amp; Mobile.
                </p>
              </div>
              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                <div className="px-3 py-2 rounded-3 text-center" style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(6px)' }}>
                  <div className="fw-bold fs-5 lh-1">{GUIDE_SECTIONS.length}</div>
                  <small className="text-white-50" style={{ fontSize: '10.5px' }}>Modules</small>
                </div>
                <div className="px-3 py-2 rounded-3 text-center" style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(6px)' }}>
                  <div className="fw-bold fs-5 lh-1">5</div>
                  <small className="text-white-50" style={{ fontSize: '10.5px' }}>Workflows</small>
                </div>
              </div>
            </div>
          </div>

          <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 p-xl-5">
            {/* Section Header */}
            <div id="sec-overview" className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-4 mb-4 border-bottom" style={{ scrollMarginTop: '90px' }}>
              <div className="d-flex align-items-start gap-3">
                <div
                  className="rounded-4 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                  style={{
                    width: 52,
                    height: 52,
                    background: `linear-gradient(135deg, ${activeSection.accent}, #4F46E5)`,
                  }}
                >
                  <i className={`bi ${activeSection.icon} fs-4`}></i>
                </div>
                <div>
                  <span
                    className="badge rounded-pill px-2.5 py-1 fw-bold mb-1.5"
                    style={{
                      fontSize: '10px',
                      letterSpacing: '0.6px',
                      background: `${activeSection.accent}1A`,
                      color: activeSection.accent,
                    }}
                  >
                    {activeSection.group.toUpperCase()} &bull; {activeIndex + 1} / {GUIDE_SECTIONS.length}
                  </span>
                  <h4 className="fw-bold mb-1 text-body">{activeSection.title}</h4>
                  <p className="text-secondary small mb-0">{activeSection.subtitle}</p>
                </div>
              </div>

              {activeSection.routeLink && (
                <Link
                  to={activeSection.routeLink.to}
                  className="btn btn-sm rounded-3 px-3 py-2 fw-semibold text-white d-inline-flex align-items-center gap-2 text-nowrap flex-shrink-0 shadow-sm"
                  style={{ background: `linear-gradient(135deg, ${activeSection.accent}, #4F46E5)`, border: 'none' }}
                >
                  <span>{activeSection.routeLink.label}</span>
                  <i className="bi bi-arrow-right"></i>
                </Link>
              )}
            </div>

            {/* Key Highlights Strip */}
            <div id="sec-highlights" className="row g-3 mb-4" style={{ scrollMarginTop: '90px' }}>
              {activeSection.highlights.map((h) => (
                <div key={h.label} className="col-6 col-md-3">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                    <div className="text-secondary text-uppercase fw-semibold mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      {h.label}
                    </div>
                    <div className="fw-bold text-body small">{h.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Workflow Diagram */}
            {activeSection.workflow && (
              <div id="sec-workflow" className="mb-4" style={{ scrollMarginTop: '90px' }}>
                <h6 className="fw-bold text-body mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-diagram-3-fill" style={{ color: activeSection.accent }}></i>
                  End-to-End Visual Workflow
                </h6>
                <div className="d-flex flex-column flex-xxl-row align-items-stretch gap-2">
                  {activeSection.workflow.map((step, idx) => (
                    <React.Fragment key={step.title}>
                      <div className="flex-fill p-3 rounded-4 border bg-body position-relative shadow-sm">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <span
                            className="rounded-3 d-inline-flex align-items-center justify-content-center text-white flex-shrink-0"
                            style={{ width: 30, height: 30, background: step.color }}
                          >
                            <i className={`bi ${step.icon}`} style={{ fontSize: '14px' }}></i>
                          </span>
                          <span className="fw-bold small text-body">{step.title}</span>
                        </div>
                        <p className="text-secondary mb-0" style={{ fontSize: '12px', lineHeight: 1.45 }}>
                          {step.desc}
                        </p>
                      </div>
                      {idx < activeSection.workflow!.length - 1 && (
                        <div className="d-flex align-items-center justify-content-center text-secondary px-1">
                          <i className="bi bi-arrow-right fs-5 d-none d-xxl-inline"></i>
                          <i className="bi bi-arrow-down fs-5 d-inline d-xxl-none"></i>
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {/* Permissions Matrix Table */}
            {activeSection.matrix && (
              <div id="sec-matrix" className="mb-4" style={{ scrollMarginTop: '90px' }}>
                <h6 className="fw-bold text-body mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-grid-3x3-gap-fill" style={{ color: activeSection.accent }}></i>
                  Role Permission Matrix
                </h6>
                <div className="table-responsive rounded-3 border">
                  <table className="table table-hover align-middle mb-0 small">
                    <thead className="bg-body-tertiary">
                      <tr>
                        {activeSection.matrix.headers.map((head) => (
                          <th key={head} className="py-2.5 px-3 fw-bold text-secondary text-uppercase" style={{ fontSize: '11px' }}>
                            {head}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeSection.matrix.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={`py-2.5 px-3 ${cIdx === 0 ? 'fw-semibold text-body' : 'text-secondary'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Feature & Rule Details */}
            <div id="sec-rules" className="mb-4" style={{ scrollMarginTop: '90px' }}>
              <h6 className="fw-bold text-body mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-journal-text" style={{ color: activeSection.accent }}></i>
                How It Works &amp; Key Rules
              </h6>
              <div className="d-flex flex-column gap-3">
                {activeSection.bullets.map((b) => (
                  <div key={b.heading} className="p-3 rounded-3 border bg-body-tertiary d-flex align-items-start gap-3">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 mt-0.5"
                      style={{
                        width: 24,
                        height: 24,
                        background: `${activeSection.accent}20`,
                        color: activeSection.accent,
                      }}
                    >
                      <i className="bi bi-check2 fw-bold"></i>
                    </span>
                    <div>
                      <div className="fw-bold text-body small mb-1">{b.heading}</div>
                      <p className="text-secondary small mb-0" style={{ lineHeight: 1.55 }}>{b.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Callouts */}
            {activeSection.callouts && activeSection.callouts.length > 0 && (
              <div id="sec-callouts" className="d-flex flex-column gap-3 mb-4" style={{ scrollMarginTop: '90px' }}>
                {activeSection.callouts.map((c) => {
                  const st = CALLOUT_STYLES[c.type];
                  return (
                    <div
                      key={c.title}
                      className="rounded-4 p-3 d-flex align-items-start gap-3"
                      style={{ background: st.bg, border: `1px solid ${st.border}` }}
                    >
                      <i className={`bi ${st.icon} fs-5 flex-shrink-0 mt-0.5`} style={{ color: st.color }}></i>
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="badge rounded-pill px-2 py-0.5 fw-bold" style={{ fontSize: '9.5px', background: st.color, color: '#FFFFFF' }}>
                            {st.badge}
                          </span>
                          <span className="fw-bold small text-body">{c.title}</span>
                        </div>
                        <p className="small text-secondary mb-0" style={{ lineHeight: 1.5 }}>{c.body}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Prev / Next Navigation Footer */}
            <div className="pt-4 border-top d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center justify-content-between gap-2">
              {prevSection ? (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-2"
                  onClick={() => {
                    setActiveId(prevSection.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <i className="bi bi-arrow-left"></i>
                  <span className="text-truncate">{prevSection.title}</span>
                </button>
              ) : (
                <div />
              )}

              {nextSection ? (
                <button
                  type="button"
                  className="btn btn-sm rounded-3 px-3 py-2 text-white fw-semibold d-flex align-items-center justify-content-end gap-2"
                  style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', border: 'none' }}
                  onClick={() => {
                    setActiveId(nextSection.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span className="text-truncate">{nextSection.title}</span>
                  <i className="bi bi-arrow-right"></i>
                </button>
              ) : (
                <Link
                  to="/app/dashboard"
                  className="btn btn-success btn-sm rounded-3 px-3 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
                >
                  <i className="bi bi-check2-circle"></i>
                  <span>Back to Dashboard</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky "On This Page" Outline & Quick Jump Sidebar */}
        <div className="ws-guide-right d-none d-xl-block flex-shrink-0">
          <div className="position-sticky d-flex flex-column gap-3" style={{ top: '80px' }}>
            {/* On This Page TOC */}
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3">
              <div className="text-uppercase fw-bold text-secondary mb-2.5 d-flex align-items-center gap-1.5" style={{ fontSize: '10.5px', letterSpacing: '0.7px' }}>
                <i className="bi bi-list-ul text-primary"></i>
                On This Page
              </div>
              <div className="d-flex flex-column gap-1 border-start border-2 ps-2.5" style={{ borderColor: 'rgba(99,102,241,0.22)' }}>
                {tocItems.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => scrollToAnchor(t.id)}
                    className="btn btn-sm btn-link text-start text-decoration-none text-secondary p-1 rounded-2 d-flex align-items-center gap-2"
                    style={{ fontSize: '12.5px' }}
                  >
                    <i className={`bi ${t.icon}`} style={{ fontSize: '12px', color: activeSection.accent }}></i>
                    <span className="text-truncate">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Progress Card */}
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3">
              <div className="d-flex align-items-center justify-content-between mb-1.5 small">
                <span className="fw-bold text-body">Reading Progress</span>
                <span className="fw-semibold" style={{ color: activeSection.accent }}>
                  {activeIndex + 1}/{GUIDE_SECTIONS.length}
                </span>
              </div>
              <div className="progress bg-body-tertiary rounded-pill mb-2.5" style={{ height: '6px' }}>
                <div
                  className="progress-bar rounded-pill"
                  style={{
                    width: `${Math.round(((activeIndex + 1) / GUIDE_SECTIONS.length) * 100)}%`,
                    background: `linear-gradient(90deg, ${activeSection.accent}, #7C3AED)`,
                  }}
                />
              </div>
              {activeSection.routeLink && (
                <Link
                  to={activeSection.routeLink.to}
                  className="btn btn-sm btn-outline-primary rounded-3 w-100 fw-semibold d-flex align-items-center justify-content-center gap-1.5"
                >
                  <i className="bi bi-box-arrow-up-right"></i>
                  <span className="text-truncate">Open Live Page</span>
                </Link>
              )}
            </div>

            {/* Quick Status Badge */}
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="rounded-circle bg-success d-inline-block" style={{ width: 8, height: 8 }}></span>
                <span className="fw-bold small text-body">System Healthy</span>
              </div>
              <p className="text-secondary mb-0" style={{ fontSize: '11px', lineHeight: 1.45 }}>
                Strict JWT, Unique DB Indexes, IST Sync &amp; 2-Sheet Payroll active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminGuide;
