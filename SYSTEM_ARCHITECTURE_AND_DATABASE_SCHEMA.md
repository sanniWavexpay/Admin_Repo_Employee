# WorkSync — Enterprise Employee Management System
## Complete System Architecture, Role Hierarchy, Login Workflow & Database Schema Specification

> **Document Version**: 1.0.0  
> **Target System**: Single Unified Enterprise Web Portal (Adminux React + Vite + Redux Toolkit + RTK Query) + Node.js/Express Backend + MongoDB + React Native Expo Mobile App.

---

## Table of Contents
1. [Architecture Decision: Single Panel vs Multiple Panels](#1-architecture-decision-single-panel-vs-multiple-panels)
2. [Login & Role Identification Workflow (Auto-detect vs Tabs)](#2-login--role-identification-workflow)
3. [Multi-Branch / Multi-Organization Data Flow](#3-multi-branch--multi-organization-data-flow)
4. [Role & Permission Matrix](#4-role--permission-matrix)
5. [Complete Database Schema (Field-by-Field Specification)](#5-complete-database-schema-field-by-field-specification)
   - 5.1 `companies` (Parent Company / Organization)
   - 5.2 `branches` (Offices / Locations)
   - 5.3 `departments` (Departments)
   - 5.4 `designations` (Designations / Job Titles)
   - 5.5 `users` (Authentication & Core Identity)
   - 5.6 `employee_profiles` (Detailed HR, Bank & Emergency Info)
   - 5.7 `attendance` (Daily Punch, Geolocation & Duration)
   - 5.8 `leave_types` (Leave Categories & Quotas)
   - 5.9 `leave_balances` (Employee Yearly Leave Balance)
   - 5.10 `leave_requests` (Applications & Approvals)
   - 5.11 `tasks` (Task Assignment & Tracking)
   - 5.12 `payroll` (Salary Ledgers & Payslips)
   - 5.13 `loans_and_advances` (Employee Loans & Salary Advance)
   - 5.14 `loan_repayments` (Monthly EMI Deduction History)
   - 5.15 `holidays` (Holiday Calendars)
   - 5.16 `audit_logs` (Security & Activity Tracking)
6. [Redux Toolkit (RTK Query) State Design](#6-redux-toolkit-rtk-query-state-design)
7. [Step-by-Step Implementation Roadmap](#7-step-by-step-implementation-roadmap)


## 1. Architecture Decision: Single Panel vs Multiple Panels

### "Kya yeh zyada complicated ho jayega? Ek hi panel se smoothly ho jayega?"

**Answer: Bilkul smooth chalega aur single panel rakhna do alag panels banane se 5x ZYADA AASAN aur clean hai.**

### Kyun? Compare Karke Samajhiye:

| Factor | ❌ 2 Ya 3 Alag Panels Banane Par | ✅ Ek Hi Unified Panel (RBAC) Banane Par |
| :--- | :--- | :--- |
| **Code Maintenance** | Har button, table, header, theme 2-3 baar likhna padega. | Ek baar component banega, dono roles use karenge. |
| **Bug Fixes** | Agar ek bug fix kiya toh doosre panel me bhi manually copy-paste karna padega. | Ek jagah fix kiya, sabke liye instant fix. |
| **Hosting & Deployment**| 2-3 alag servers/ports (`admin.example.com`, `emp.example.com`). | Ek hi build (`dist/`), ek hi hosting domain. |
| **Login Experience** | Employees galat URL par chale jate hain aur login fail hota hai. | Ek hi universal login page — system automatically right jagah bhej deta hai. |
| **Performance** | Browser me alag-alag heavy assets load hote hain. | Single cached bundle — instant navigation. |

> [!NOTE]
> **Industry Proof**: Duniya ke top HRMS aur enterprise platforms jaise **Zoho People, Darwinbox, Keka, Slack, Jira, GitHub** sabhi single application me **Role-Based Access Control (RBAC)** use karte hain.

---

## 2. Login & Role Identification Workflow

### "Login time kaise identify karega? Tab de ya email/password se auto filter kare?"

Dono approaches standard hain. Aap apni pasand ke anusaar choose kar sakte hain:

```mermaid
flowchart TD
    Start([User opens /auth/signin]) --> Form[User enters Email & Password]
    Form --> API[POST /api/auth/login]
    API --> CheckDB[(Find User in DB by Email)]
    
    CheckDB --> VerifyPass{Password Match?}
    VerifyPass -- No --> Error[Show 'Invalid Credentials' Error]
    
    VerifyPass -- Yes --> ExtractRole[Extract user.role & user.branchId]
    ExtractRole --> IssueJWT[Generate JWT Token with Role & Permissions]
    IssueJWT --> ReturnPayload[Return { token, user: { id, name, role, branchId } }]
    
    ReturnPayload --> StoreRedux[Frontend Redux Store sets user & token]
    
    StoreRedux --> RouteDecision{Check user.role}
    RouteDecision -- "super_admin" --> R1["Redirect to /admin/dashboard<br/>(Full Access + All Branches Dropdown)"]
    RouteDecision -- "branch_admin" --> R2["Redirect to /admin/dashboard<br/>(Filtered to their Branch)"]
    RouteDecision -- "employee" --> R3["Redirect to /portal/dashboard<br/>(Employee Self-Service View)"]
```

### Recommendation: Auto-Detection (No Confusing Tabs)
- **Kyun best hai?** Employee ya Admin ko sochna nahi padta ki "Main kaunse tab me login karun?". 
- User sirf apna **Email** aur **Password** daalega.
- Backend database se check karega ki yeh user kis role ka hai (`super_admin`, `branch_admin`, ya `employee`).
- Response aate hi Redux state set hogi aur router automatically sahi dashboard par redirect kar dega.

### Optional: Tabbed Login (Agar aapko visual separation chahiye)
Agar aapko login screen par visual choice chahiye, toh login screen par do simple tabs diye ja sakte hain:
- `[ 🏢 Management / Admin Login ]`
- `[ 👤 Employee Self-Service ]`
*(Backend dono tab me credentials verify karega aur check karega ki user us role ka member hai ya nahi).*

---

## 3. Multi-Branch / Multi-Organization Data Flow

### Top Header Branch Dropdown Kaise Kaam Karega:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Super Admin
    participant Header as Header (Branch Dropdown)
    participant Redux as Redux Store (branchSlice)
    participant RTK as RTK Query (apiSlice)
    participant Server as Express Backend
    participant DB as MongoDB

    Admin->>Header: Selects "Bengaluru Tech Hub" from Dropdown
    Header->>Redux: dispatch(setSelectedBranch("branch_id_123"))
    Note over Redux: selectedBranchId updated & saved in localStorage
    Redux->>RTK: Invalidates / Refetches active queries
    RTK->>Server: GET /api/employees?branchId=branch_id_123
    Server->>DB: find({ branchId: "branch_id_123", status: "active" })
    DB-->>Server: Returns Bengaluru branch records only
    Server-->>RTK: 200 OK [ Bengaluru Employees ]
    RTK-->>Admin: Dashboard UI updates instantly without page reload
```

---

## 4. Role & Permission Matrix

| Module / Feature | 👑 Super Admin | 🏢 Branch Admin / Manager | 💼 Employee |
| :--- | :---: | :---: | :---: |
| **Branch Switcher Dropdown** | ✅ All Branches + Single Branch | 🔒 Locked to own branch | ❌ Not visible |
| **Add / Edit Branch** | ✅ Full Access | ❌ No Access | ❌ No Access |
| **Add / Edit Employees** | ✅ All Branches | ✅ Own Branch only | ❌ View team only |
| **Daily Attendance Monitor** | ✅ All Branches | ✅ Own Branch only | ❌ View own history only |
| **Live Punch In / Out** | ➖ (Optional) | ➖ (Optional) | ✅ Full Punch Clock |
| **Leave Approval / Reject** | ✅ All Branches | ✅ Own Branch only | ❌ (Apply leaves only) |
| **Task Assignment** | ✅ Assign to any employee | ✅ Assign in own branch | ❌ Update own task status |
| **Loan & Advance Approvals** | ✅ Approve / Disburse all | ✅ View / Approve own branch | ❌ Apply for loan & view EMI |
| **Payroll Processing** | ✅ Generate & Disburse all | 👁️ View branch ledger | 📄 View own payslips only |
| **Company Settings** | ✅ Full Access | ❌ No Access | ❌ No Access |

---

## 5. Complete Database Schema (Field-by-Field Specification)

Neeche MongoDB / Mongoose ka complete relational document structure diya gaya hai:

---

### 5.1 Collection: `companies`
> Company ki master information store karne ke liye.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Unique Company identifier |
| `name` | String | Yes | - | Legal Company name (e.g. "WorkSync Global Pvt Ltd") |
| `registrationNumber` | String | No | null | CIN / GST / Registration Number |
| `email` | String | Yes | - | Corporate contact email |
| `phone` | String | Yes | - | Official contact phone |
| `website` | String | No | null | Company website URL |
| `logoUrl` | String | No | null | Company Logo image path |
| `currency` | String | Yes | "INR" | Base currency code (`INR`, `USD`, `EUR`) |
| `timezone` | String | Yes | "Asia/Kolkata"| Default company timezone |
| `status` | String (Enum) | Yes | "active" | Status: `active`, `suspended`, `inactive` |
| `createdAt` | Date | Yes | Date.now | Record creation timestamp |
| `updatedAt` | Date | Yes | Date.now | Last update timestamp |

---

### 5.2 Collection: `branches`
> Har office, factory ya branch location ka record.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Unique Branch identifier |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `name` | String | Yes | - | Branch name (e.g. "Mumbai Corporate HQ") |
| `code` | String | Yes | - | Unique branch code (e.g. `MUM-01`, `BLR-02`) |
| `email` | String | No | null | Branch contact email |
| `phone` | String | No | null | Branch contact phone |
| `address` | Object | Yes | - | Detailed address object: |
| `address.street` | String | Yes | - | Street address |
| `address.city` | String | Yes | - | City (e.g. "Mumbai") |
| `address.state` | String | Yes | - | State (e.g. "Maharashtra") |
| `address.country` | String | Yes | "India" | Country name |
| `address.postalCode` | String | Yes | - | Pincode / Postal Code |
| `coordinates` | Object | No | null | Geo-coordinates for Mobile Punch Geofencing: |
| `coordinates.latitude`| Number | No | null | Latitude (e.g. `19.0760`) |
| `coordinates.longitude`| Number | No | null | Longitude (e.g. `72.8777`) |
| `radiusMeters` | Number | No | 150 | Allowed radius for punch in (meters) |
| `timezone` | String | Yes | "Asia/Kolkata"| Branch specific timezone |
| `status` | String (Enum) | Yes | "active" | `active`, `inactive` |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.3 Collection: `departments`
> Departments (HR, Engineering, Sales, Accounts etc.).

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Unique Department identifier |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `name` | String | Yes | - | Department name (e.g. "Engineering") |
| `code` | String | Yes | - | Short code (e.g. "ENG", "HR", "SALES") |
| `headOfDepartmentId`| ObjectId | No | null | Ref -> `users._id` (Department Head) |
| `description` | String | No | "" | Description of department responsibilities |
| `status` | String (Enum) | Yes | "active" | `active`, `inactive` |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.4 Collection: `designations`
> Job designations / positions.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Unique Designation identifier |
| `departmentId` | ObjectId | Yes | - | Ref -> `departments._id` |
| `title` | String | Yes | - | Title (e.g. "Senior React Developer") |
| `level` | String | No | null | Band/Level (e.g. "L1", "L2", "Senior", "Lead") |
| `status` | String (Enum) | Yes | "active" | `active`, `inactive` |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.5 Collection: `users`
> Core authentication, role, credentials aur basic details.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Unique User identifier |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `branchId` | ObjectId | No (Yes for non-superadmin) | null | Ref -> `branches._id` |
| `employeeCode` | String | Yes (Unique) | - | Unique Code (e.g. `EMP-2026-001`) |
| `firstName` | String | Yes | - | First name |
| `lastName` | String | Yes | - | Last name |
| `email` | String | Yes (Unique) | - | Official Login Email address |
| `passwordHash` | String | Yes | - | Bcrypt hashed password |
| `phone` | String | Yes | - | Phone number |
| `avatarUrl` | String | No | "/assets/img/default-avatar.jpg" | Profile photo URL |
| `role` | String (Enum) | Yes | "employee" | `super_admin`, `branch_admin`, `employee` |
| `departmentId` | ObjectId | No | null | Ref -> `departments._id` |
| `designationId` | ObjectId | No | null | Ref -> `designations._id` |
| `reportingManagerId`| ObjectId | No | null | Ref -> `users._id` (Direct Manager) |
| `status` | String (Enum) | Yes | "active" | `active`, `invited`, `suspended`, `resigned`, `terminated` |
| `isEmailVerified` | Boolean | Yes | false | Email verification status |
| `lastLoginAt` | Date | No | null | Last login timestamp |
| `resetPasswordToken`| String | No | null | Password reset token |
| `resetPasswordExpires`| Date | No | null | Reset token expiration time |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.6 Collection: `employee_profiles`
> Detailed personal, banking, salary structure, and emergency info.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Identifier |
| `userId` | ObjectId | Yes (Unique) | - | Ref -> `users._id` (1-to-1 relationship) |
| `dateOfBirth` | Date | No | null | Date of birth |
| `gender` | String (Enum) | No | "not_specified"| `male`, `female`, `other`, `not_specified` |
| `maritalStatus` | String (Enum) | No | "single" | `single`, `married`, `other` |
| `dateOfJoining` | Date | Yes | Date.now | Joining date |
| `employmentType` | String (Enum) | Yes | "full_time" | `full_time`, `part_time`, `contract`, `intern` |
| `shiftTiming` | Object | Yes | - | Standard shift info: |
| `shiftTiming.startTime`| String | Yes | "09:30" | 24hr format ("09:30") |
| `shiftTiming.endTime` | String | Yes | "18:30" | 24hr format ("18:30") |
| `shiftTiming.workDays` | Array of String | Yes | ["Mon","Tue","Wed","Thu","Fri"] | Weekly working days |
| `bankDetails` | Object | No | - | Salary account information: |
| `bankDetails.bankName`| String | No | null | Name of the bank (e.g. "HDFC Bank") |
| `bankDetails.accountNumber`| String | No | null | Account number |
| `bankDetails.ifscCode`| String | No | null | IFSC / SWIFT Code |
| `bankDetails.panNumber`| String | No | null | Tax PAN Number |
| `emergencyContact` | Object | No | - | Emergency contact info: |
| `emergencyContact.name`| String | No | null | Contact person name |
| `emergencyContact.relation`| String | No | null | Relationship (e.g. "Spouse", "Father") |
| `emergencyContact.phone`| String | No | null | Emergency phone number |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.7 Collection: `attendance`
> Daily punch in / check out logs.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Attendance record ID |
| `userId` | ObjectId | Yes | - | Ref -> `users._id` |
| `branchId` | ObjectId | Yes | - | Ref -> `branches._id` |
| `date` | String | Yes | - | Date string in format `YYYY-MM-DD` (Indexed) |
| `checkInTime` | Date | No | null | Exact punch-in timestamp |
| `checkOutTime` | Date | No | null | Exact punch-out timestamp |
| `durationMinutes` | Number | Yes | 0 | Total minutes worked today |
| `status` | String (Enum) | Yes | "absent" | `present`, `absent`, `half_day`, `late`, `on_leave`, `holiday`, `weekend` |
| `punchSource` | String (Enum) | Yes | "web" | `web`, `mobile_app`, `biometric` |
| `checkInLocation` | Object | No | null | `{ latitude, longitude, addressText }` |
| `checkOutLocation` | Object | No | null | `{ latitude, longitude, addressText }` |
| `isLate` | Boolean | Yes | false | Flag if punch-in occurred after grace period |
| `overtimeMinutes` | Number | Yes | 0 | Overtime minutes beyond regular shift |
| `notes` | String | No | "" | Reason / comment from employee |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.8 Collection: `leave_types`
> Leave categories configured per company (e.g., Casual Leave, Sick Leave).

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Leave Type ID |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `name` | String | Yes | - | Name (e.g. "Casual Leave", "Sick Leave", "Paid Leave") |
| `code` | String | Yes | - | Code (e.g. `CL`, `SL`, `PL`, `ML`) |
| `annualQuota` | Number | Yes | 12 | Default annual allocated quota in days |
| `isPaid` | Boolean | Yes | true | Whether salary is deducted or paid |
| `carryForwardMax` | Number | Yes | 0 | Max days allowed to carry over next year |
| `status` | String (Enum) | Yes | "active" | `active`, `inactive` |

---

### 5.9 Collection: `leave_balances`
> Track allocated, used and available leaves per employee per year.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Balance ID |
| `userId` | ObjectId | Yes | - | Ref -> `users._id` |
| `leaveTypeId` | ObjectId | Yes | - | Ref -> `leave_types._id` |
| `year` | Number | Yes | 2026 | Financial / Calendar year |
| `allocatedDays` | Number | Yes | 12 | Total days given for the year |
| `usedDays` | Number | Yes | 0 | Days taken / approved |
| `pendingDays` | Number | Yes | 0 | Days locked in pending applications |
| `remainingDays` | Number | Yes | 12 | Available balance (`allocated - used`) |

---

### 5.10 Collection: `leave_requests`
> Leave applications and approvals.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Leave request ID |
| `userId` | ObjectId | Yes | - | Ref -> `users._id` (Applicant) |
| `branchId` | ObjectId | Yes | - | Ref -> `branches._id` |
| `leaveTypeId` | ObjectId | Yes | - | Ref -> `leave_types._id` |
| `startDate` | Date | Yes | - | Leave start date |
| `endDate` | Date | Yes | - | Leave end date |
| `totalDays` | Number | Yes | 1 | Total days requested |
| `isHalfDay` | Boolean | Yes | false | Whether application is for half-day |
| `reason` | String | Yes | - | Reason entered by applicant |
| `attachmentUrl` | String | No | null | Medical certificate or supporting document URL |
| `status` | String (Enum) | Yes | "pending" | `pending`, `approved`, `rejected`, `cancelled` |
| `actionTakenBy` | ObjectId | No | null | Ref -> `users._id` (Admin/Manager who approved/rejected) |
| `actionTakenAt` | Date | No | null | Timestamp of approval/rejection |
| `rejectionReason`| String | No | null | Remarks if rejected |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.11 Collection: `tasks`
> Task assignment & tracking module.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Task ID |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `branchId` | ObjectId | Yes | - | Ref -> `branches._id` |
| `title` | String | Yes | - | Task title |
| `description` | String | No | "" | Detailed task description/specs |
| `assignedBy` | ObjectId | Yes | - | Ref -> `users._id` (Creator/Manager) |
| `assignedTo` | ObjectId | Yes | - | Ref -> `users._id` (Assigned Employee) |
| `priority` | String (Enum) | Yes | "medium" | `low`, `medium`, `high`, `urgent` |
| `status` | String (Enum) | Yes | "todo" | `todo`, `in_progress`, `in_review`, `completed` |
| `dueDate` | Date | No | null | Deadline timestamp |
| `completedAt` | Date | No | null | Timestamp when marked completed |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.12 Collection: `payroll`
> Monthly salary ledgers, earnings, deductions, and payslips.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Payroll record ID |
| `userId` | ObjectId | Yes | - | Ref -> `users._id` |
| `branchId` | ObjectId | Yes | - | Ref -> `branches._id` |
| `month` | Number | Yes | - | Month index (1 to 12) |
| `year` | Number | Yes | - | Calendar year (e.g. 2026) |
| `basicSalary` | Number | Yes | 0 | Basic pay amount |
| `hra` | Number | Yes | 0 | House Rent Allowance |
| `specialAllowance`| Number | Yes | 0 | Special allowances |
| `bonus` | Number | Yes | 0 | Incentive / Performance bonus |
| `totalEarnings` | Number | Yes | 0 | Gross earnings sum |
| `pfDeduction` | Number | Yes | 0 | Provident Fund deduction |
| `taxDeduction` | Number | Yes | 0 | TDS / Income Tax deduction |
| `loanEmiDeduction`| Number | Yes | 0 | Monthly Loan / Advance EMI deduction |
| `unpaidLeaveDeduction`| Number | Yes | 0 | Deduction for loss of pay (LWP) |
| `totalDeductions`| Number | Yes | 0 | Gross deductions sum |
| `netSalary` | Number | Yes | 0 | Net pay (`totalEarnings - totalDeductions`) |
| `paymentStatus` | String (Enum) | Yes | "pending" | `pending`, `processed`, `paid` |
| `paymentDate` | Date | No | null | Date of bank disbursal |
| `payslipPdfUrl` | String | No | null | Generated PDF download link |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.13 Collection: `loans_and_advances`
> Employees ke liye Company Loans aur Salary Advances track karne ke liye.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Unique Loan Record identifier |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `branchId` | ObjectId | Yes | - | Ref -> `branches._id` |
| `userId` | ObjectId | Yes | - | Ref -> `users._id` (Employee who applied) |
| `loanType` | String (Enum) | Yes | "salary_advance" | `salary_advance` (short term 1-2 months) ya `company_loan` (long term with EMI) |
| `principalAmount`| Number | Yes | - | Total loan/advance amount approved (e.g. ₹50,000) |
| `interestRate` | Number | Yes | 0 | Annual interest rate (usually 0% in most companies) |
| `totalRepaymentAmount`| Number | Yes | - | Total amount to be repaid (`principal + interest`) |
| `tenureMonths` | Number | Yes | 1 | Number of months / EMI installments (e.g. 5 months) |
| `monthlyEmiAmount`| Number | Yes | - | Monthly deduction amount (`totalRepayment / tenure`) |
| `amountPaid` | Number | Yes | 0 | Total amount repaid so far |
| `remainingBalance`| Number | Yes | - | Pending balance to be collected |
| `disbursementDate`| Date | No | null | Date when loan was credited to employee |
| `startDeductionMonth`| Number | Yes | - | Month index from which EMI starts (e.g. 11 for Nov) |
| `startDeductionYear` | Number | Yes | - | Year from which EMI starts (e.g. 2026) |
| `reason` | String | Yes | - | Purpose (e.g. "Medical Emergency", "Home Renovation") |
| `status` | String (Enum) | Yes | "pending" | `pending`, `approved`, `active`, `repaid_closed`, `rejected`, `cancelled` |
| `approvedBy` | ObjectId | No | null | Ref -> `users._id` (Admin who approved) |
| `approvedAt` | Date | No | null | Approval timestamp |
| `rejectionReason`| String | No | null | Remarks if loan rejected |
| `createdAt` | Date | Yes | Date.now | Timestamp |
| `updatedAt` | Date | Yes | Date.now | Timestamp |

---

### 5.14 Collection: `loan_repayments`
> Har mahine payroll se jo EMI ya installment deduct hoti hai uska historical ledger.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Repayment record identifier |
| `loanId` | ObjectId | Yes | - | Ref -> `loans_and_advances._id` |
| `userId` | ObjectId | Yes | - | Ref -> `users._id` |
| `payrollId` | ObjectId | No | null | Ref -> `payroll._id` (Linked monthly salary run) |
| `installmentNumber`| Number | Yes | 1 | e.g. Installment 1 of 6 |
| `amountDeducted` | Number | Yes | - | Amount deducted in this installment (₹) |
| `deductionDate` | Date | Yes | Date.now | Date of salary deduction |
| `month` | Number | Yes | - | Month of salary run |
| `year` | Number | Yes | - | Year of salary run |
| `remainingBalanceAfter`| Number | Yes | - | Loan balance remaining after this EMI |
| `paymentMode` | String (Enum) | Yes | "payroll_deduction" | `payroll_deduction`, `manual_cash`, `direct_bank_transfer` |
| `notes` | String | No | "" | Remarks |
| `createdAt` | Date | Yes | Date.now | Timestamp |

---

### 5.15 Collection: `holidays`
> Public and company holidays.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Holiday ID |
| `companyId` | ObjectId | Yes | - | Ref -> `companies._id` |
| `branchId` | ObjectId | No | null | Ref -> `branches._id` (null = all branches) |
| `title` | String | Yes | - | Holiday name (e.g. "Diwali", "Independence Day") |
| `date` | Date | Yes | - | Holiday date |
| `description` | String | No | "" | Description |
| `isOptional` | Boolean | Yes | false | Whether it is a restricted/optional holiday |

---

### 5.16 Collection: `audit_logs`
> Enterprise compliance and security audit trails.

| Field Name | Data Type | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Yes | Auto | Log ID |
| `userId` | ObjectId | No | null | Ref -> `users._id` (Who performed action) |
| `branchId` | ObjectId | No | null | Ref -> `branches._id` |
| `action` | String | Yes | - | Action tag (e.g. `USER_CREATED`, `LEAVE_APPROVED`) |
| `entity` | String | Yes | - | Target collection (e.g. "leave_requests") |
| `entityId` | ObjectId | No | null | ID of modified document |
| `ipAddress` | String | No | null | Client IP address |
| `userAgent` | String | No | null | Browser / Device user agent |
| `createdAt` | Date | Yes | Date.now | Timestamp |

---

## 6. Redux Toolkit (RTK Query) State Design

Store me state cleanly organized rahegi:

```typescript
// store.ts state layout
{
  auth: {
    user: {
      id: "usr_101",
      name: "Rahul Sharma",
      email: "rahul@worksync.io",
      role: "super_admin", // or "branch_admin", "employee"
      branchId: "blr_01",
    },
    token: "eyJhbGciOiJIUzI1NiIsIn...",
    isAuthenticated: true,
  },
  branch: {
    selectedBranchId: "all", // "all" for super admin, or specific branchId
    availableBranches: [
      { id: "all", name: "All Branches" },
      { id: "mum_01", name: "Mumbai HQ" },
      { id: "blr_01", name: "Bengaluru Tech Hub" }
    ]
  },
  // RTK Query API Cache
  api: {
    queries: {
      "getEmployees({ branchId: 'blr_01' })": { ... },
      "getAttendance({ date: '2026-10-31' })": { ... },
      "getLeaves({ status: 'pending' })": { ... }
    }
  }
}
```

### RTK Query Tag Types for Instant Auto-Sync:
```typescript
tagTypes: ['Employees', 'Attendance', 'Leaves', 'Tasks', 'Payroll', 'Loans', 'Branches']
```
- Jab Admin kisi employee ki leave approve karega (`updateLeaveStatus` mutation), toh `invalidatesTags: ['Leaves', 'Attendance']` trigger hoga.
- Frontend par bina page refresh kiye pending list se leave gayab ho jayegi aur attendance update ho jayegi!

---

## 7. Step-by-Step Implementation Roadmap

```mermaid
flowchart LR
    Step1["Step 1: Database & Express API Models"] --> Step2["Step 2: JWT Auth & RBAC Middleware"]
    Step2 --> Step3["Step 3: Redux Toolkit & RTK Query"]
    Step3 --> Step4["Step 4: Top Header Branch Dropdown"]
    Step4 --> Step5["Step 5: Admin Employee Management Pages"]
    Step5 --> Step6["Step 6: Employee Self-Service Pages"]
    Step6 --> Step7["Step 7: Expo React Native Mobile App"]
```

1. **Step 1: Backend Server Setup** — Mongoose models create karna using the 14 schemas defined above.
2. **Step 2: Authentication & RBAC Middleware** — JWT login endpoint jo email/password verify karke role + branchId emit karega.
3. **Step 3: Frontend Redux Store Setup** — `@reduxjs/toolkit` aur `react-redux` configure karna with `authSlice`, `branchSlice`, aur `apiSlice`.
4. **Step 4: Dynamic Header & Sidebar** — Top header me branch switcher dropdown + Sidebar me Role ke mutabiq dynamic menu items render karna.
5. **Step 5: Admin Management Pages** — Employee directory, live punch monitor, leave approval inbox, payroll ledger.
6. **Step 6: Employee Self-Service Pages** — Live punch clock with timer, apply leave modal, my tasks board, payslip download.
7. **Step 7: Mobile App (React Native + Expo)** — Mobile punch in/out with geolocation check, task updates, push notifications.
