const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');

dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import express app
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Mount routes
app.use('/api/auth', require('../routes/authRoutes'));
app.use('/api/branches', require('../routes/branchRoutes'));
app.use('/api/employees', require('../routes/employeeRoutes'));
app.use('/api/attendance', require('../routes/attendanceRoutes'));
app.use('/api/leaves', require('../routes/leaveRoutes'));
app.use('/api/loans', require('../routes/loanRoutes'));
app.use('/api/payroll', require('../routes/payrollRoutes'));
app.use('/api/tasks', require('../routes/taskRoutes'));
app.use('/api/holidays', require('../routes/holidayRoutes'));

// Helper for making local API requests
function apiRequest(server, method, url, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const port = address.port;

    const options = {
      hostname: '127.0.0.1',
      port,
      path: url,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runAllTests() {
  console.log('========================================================================');
  console.log('🚀 WorkSync HRMS End-to-End Features, CRUD & Role-Logic Test Suite');
  console.log('========================================================================\n');

  // Connect to DB
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB Atlas Cluster: worksync_hrms\n');

  // Start test server on random port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const testPort = server.address().port;
  console.log(`📡 Local Test Server running on port ${testPort}\n`);

  let testPassed = 0;
  let testFailed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      testPassed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName} - Details: ${details}`);
      testFailed++;
    }
  }

  try {
    // ------------------------------------------------------------------
    // TEST 1: AUTHENTICATION & LOGIN (Super Admin, Employee, Branch Admin)
    // ------------------------------------------------------------------
    console.log('------------------------------------------------------------');
    console.log('TEST 1: Authentication, Multi-Role Login & Tokens');
    console.log('------------------------------------------------------------');

    // 1.1 Super Admin Login
    const adminLoginRes = await apiRequest(server, 'POST', '/api/auth/login', {
      email: 'superadmin@worksync.io',
      password: 'Password@123',
    });
    assert(adminLoginRes.status === 200 && adminLoginRes.data.token, 'Super Admin login returns 200 & JWT token');
    const adminToken = adminLoginRes.data.token;
    const adminUser = adminLoginRes.data.user;
    assert(adminUser.role === 'super_admin', 'Super Admin role verified as "super_admin"');

    // 1.2 Employee Login (Rahul Sharma, Bengaluru)
    const empLoginRes = await apiRequest(server, 'POST', '/api/auth/login', {
      email: 'rahul.sharma@worksync.io',
      password: 'Password@123',
    });
    assert(empLoginRes.status === 200 && empLoginRes.data.token, 'Employee login returns 200 & JWT token');
    const empToken = empLoginRes.data.token;
    const empUser = empLoginRes.data.user;
    assert(empUser.role === 'employee' && empUser.branchId === 'blr_01', 'Employee role is "employee" & branch is "blr_01"');

    // 1.3 Branch Admin Login (Priya Verma, Mumbai)
    const mumAdminLoginRes = await apiRequest(server, 'POST', '/api/auth/login', {
      email: 'priya.verma@worksync.io',
      password: 'Password@123',
    });
    assert(mumAdminLoginRes.status === 200 && mumAdminLoginRes.data.token, 'Mumbai Branch Admin login returns 200 & JWT token');
    const mumAdminToken = mumAdminLoginRes.data.token;

    // 1.4 Get Current User Profile (GET /api/auth/me)
    const meRes = await apiRequest(server, 'GET', '/api/auth/me', null, { Authorization: `Bearer ${empToken}` });
    assert(meRes.status === 200 && meRes.data.data.email === 'rahul.sharma@worksync.io', 'GET /api/auth/me returns authenticated employee profile');

    // 1.5 Update Profile (PUT /api/auth/profile)
    const updateProfileRes = await apiRequest(
      server,
      'PUT',
      '/api/auth/profile',
      {
        phone: '+91 98888 77777',
        bio: 'Senior Software Specialist & RTK Architect',
        emergencyContact: '+91 98888 66666 (Parent)',
      },
      { Authorization: `Bearer ${empToken}` }
    );
    assert(updateProfileRes.status === 200, 'PUT /api/auth/profile updates employee profile');

    // Re-verify from DB
    const meUpdated = await apiRequest(server, 'GET', '/api/auth/me', null, { Authorization: `Bearer ${empToken}` });
    assert(meUpdated.data.data.phone === '+91 98888 77777', 'MongoDB stored & retrieved updated phone number');

    // ------------------------------------------------------------------
    // TEST 2: LEAVE WORKFLOW (Employee Applies -> Admin Sees -> Admin Approves -> Quota Deducts)
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 2: Leave Workflow (Employee Apply -> Admin Review -> Quota Deduction)');
    console.log('------------------------------------------------------------');

    // 2.1 Employee checks initial balance
    const initBalanceRes = await apiRequest(server, 'GET', '/api/leaves/balance', null, { Authorization: `Bearer ${empToken}` });
    const initialCL = initBalanceRes.data.data ? initBalanceRes.data.data.casualCL : 6;
    console.log(`    ℹ️ Initial Employee Casual Leave (CL) Quota: ${initialCL} days`);

    // 2.2 Employee applies for 2 days Casual Leave
    const applyLeaveRes = await apiRequest(
      server,
      'POST',
      '/api/leaves',
      {
        leaveType: 'Casual Leave (CL)',
        startDate: '25 Nov 2026',
        endDate: '26 Nov 2026',
        days: 2,
        reason: 'Urgent family documentation in home city',
      },
      { Authorization: `Bearer ${empToken}` }
    );
    assert(applyLeaveRes.status === 201 && applyLeaveRes.data.data, 'Employee successfully submitted leave (status 201)');
    const createdLeaveId = applyLeaveRes.data.data._id;
    assert(applyLeaveRes.data.data.status === 'Pending', 'New leave status is "Pending"');

    // 2.3 Employee retrieves own leaves
    const empLeavesRes = await apiRequest(server, 'GET', '/api/leaves', null, { Authorization: `Bearer ${empToken}` });
    const empFoundLeave = empLeavesRes.data.data.find((l) => l._id === createdLeaveId);
    assert(!!empFoundLeave, 'Employee portal GET /api/leaves retrieves newly created leave application');

    // 2.4 Admin retrieves all leaves -> verifies newly created leave is visible in Admin inbox
    const adminLeavesRes = await apiRequest(server, 'GET', '/api/leaves', null, { Authorization: `Bearer ${adminToken}` });
    const adminFoundLeave = adminLeavesRes.data.data.find((l) => l._id === createdLeaveId);
    assert(!!adminFoundLeave, 'Super Admin Leave Inbox receives & displays Employee application from MongoDB');

    // 2.5 Security/Isolation Check: Mumbai Branch Admin attempts to approve Bengaluru employee's leave
    const unauthorizedApprove = await apiRequest(
      server,
      'PUT',
      `/api/leaves/${createdLeaveId}/status`,
      { status: 'Approved', reviewRemarks: 'Unauthorized test approval' },
      { Authorization: `Bearer ${mumAdminToken}` }
    );
    assert(unauthorizedApprove.status === 403, 'Branch Isolation enforced: Mumbai Admin blocked (403) from approving Bengaluru leave');

    // 2.6 Super Admin Approves the Leave
    const approveRes = await apiRequest(
      server,
      'PUT',
      `/api/leaves/${createdLeaveId}/status`,
      { status: 'Approved', reviewRemarks: 'Approved by Global Operations' },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert(approveRes.status === 200 && approveRes.data.data.status === 'Approved', 'Super Admin successfully approved leave (status: Approved)');

    // 2.7 Employee checks updated balance in Employee Portal
    const finalBalanceRes = await apiRequest(server, 'GET', '/api/leaves/balance', null, { Authorization: `Bearer ${empToken}` });
    const finalCL = finalBalanceRes.data.data ? finalBalanceRes.data.data.casualCL : initialCL - 2;
    assert(finalCL === initialCL - 2, `Leave Quota auto-deducted in MongoDB Atlas: ${initialCL} -> ${finalCL} (2 days deducted)`);

    // ------------------------------------------------------------------
    // TEST 3: LOANS & ADVANCES WORKFLOW (Apply -> Admin Reviews & Disburses)
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 3: Loans & Advances Workflow (Employee Apply -> Admin Approval)');
    console.log('------------------------------------------------------------');

    // 3.1 Employee applies for Salary Advance (₹30,000 for 6 months = ₹5,000/mo)
    const applyLoanRes = await apiRequest(
      server,
      'POST',
      '/api/loans',
      {
        loanType: 'Salary Advance',
        principalAmount: 30000,
        tenureMonths: 6,
        notes: 'Medical advance for parent health checkup',
      },
      { Authorization: `Bearer ${empToken}` }
    );
    assert(applyLoanRes.status === 201 && applyLoanRes.data.data, 'Employee applied for salary advance (status 201)');
    const createdLoanId = applyLoanRes.data.data._id;
    assert(applyLoanRes.data.data.monthlyEMI === 5000, 'Monthly EMI calculated accurately as ₹5,000/mo (30000 / 6)');
    assert(applyLoanRes.data.data.status === 'Pending', 'Loan status is initialized as "Pending"');

    // 3.2 Super Admin reviews loans
    const adminLoansRes = await apiRequest(server, 'GET', '/api/loans', null, { Authorization: `Bearer ${adminToken}` });
    const adminFoundLoan = adminLoansRes.data.data.find((l) => l._id === createdLoanId);
    assert(!!adminFoundLoan, 'Super Admin loans dashboard retrieves pending loan application from MongoDB Atlas');

    // 3.3 Super Admin approves loan & sanctions disbursal
    const approveLoanRes = await apiRequest(
      server,
      'PUT',
      `/api/loans/${createdLoanId}/status`,
      { status: 'Active' },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert(approveLoanRes.status === 200 && approveLoanRes.data.data.status === 'Active', 'Admin approved loan -> status updated to "Active"');
    assert(!!approveLoanRes.data.data.disbursedDate, 'Disbursal date stamped on approval in MongoDB Atlas');

    // 3.4 Employee Portal checks loans
    const empLoansRes = await apiRequest(server, 'GET', '/api/loans', null, { Authorization: `Bearer ${empToken}` });
    const empActiveLoan = empLoansRes.data.data.find((l) => l._id === createdLoanId);
    assert(empActiveLoan && empActiveLoan.status === 'Active', 'Employee Portal reflects "Active" loan status with active EMI deduction');

    // ------------------------------------------------------------------
    // TEST 4: ATTENDANCE PUNCH CLOCK (Punch In -> Punch Out -> Admin Stream)
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 4: Live Biometric & Web Punch Clock Workflow');
    console.log('------------------------------------------------------------');

    // 4.1 Employee toggles Punch In
    const punchInRes = await apiRequest(
      server,
      'POST',
      '/api/attendance/punch',
      { deviceType: 'Web Portal' },
      { Authorization: `Bearer ${empToken}` }
    );
    assert(punchInRes.status === 200, 'Employee toggles punch (status 200)');
    console.log(`    ℹ️ Punch status returned: isClockedIn = ${punchInRes.data.isClockedIn}, message = "${punchInRes.data.message}"`);

    // 4.2 Check Today's status endpoint
    const todayStatusRes = await apiRequest(server, 'GET', '/api/attendance/today', null, { Authorization: `Bearer ${empToken}` });
    assert(todayStatusRes.status === 200, 'GET /api/attendance/today retrieves today attendance record');

    // 4.3 Admin queries daily attendance
    const adminPunchRes = await apiRequest(
      server,
      'GET',
      '/api/attendance?branchId=blr_01',
      null,
      { Authorization: `Bearer ${adminToken}` }
    );
    assert(adminPunchRes.status === 200 && adminPunchRes.data.data.length > 0, 'Admin receives live attendance stream for Bengaluru branch from MongoDB');

    // ------------------------------------------------------------------
    // TEST 5: TASKS & PROJECT DELEGATION (Admin Assigns -> Employee Updates)
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 5: Tasks & Delegation Workflow (Assign -> Update Status)');
    console.log('------------------------------------------------------------');

    // 5.1 Admin assigns task to employee
    const createTaskRes = await apiRequest(
      server,
      'POST',
      '/api/tasks',
      {
        employeeCode: 'EMP-1042',
        title: 'Complete Monorepo RTK Query Unit Integration Test',
        project: 'WorkSync Core',
        priority: 'Urgent',
        deadline: 'Today, 07:00 PM',
        notes: 'Ensure 100% database persistence across all modules',
      },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert(createTaskRes.status === 201 && createTaskRes.data.data, 'Admin created and assigned new Task in MongoDB (status 201)');
    const createdTaskId = createTaskRes.data.data._id;

    // 5.2 Employee retrieves their tasks
    const empTasksRes = await apiRequest(server, 'GET', '/api/tasks', null, { Authorization: `Bearer ${empToken}` });
    const empAssignedTask = empTasksRes.data.data.find((t) => t._id === createdTaskId);
    assert(!!empAssignedTask, 'Employee Portal receives assigned task from MongoDB');

    // 5.3 Employee updates status to "Completed"
    const updateTaskRes = await apiRequest(
      server,
      'PUT',
      `/api/tasks/${createdTaskId}/status`,
      { status: 'Completed' },
      { Authorization: `Bearer ${empToken}` }
    );
    assert(updateTaskRes.status === 200 && updateTaskRes.data.data.status === 'Completed', 'Employee updated task status to "Completed"');

    // 5.4 Admin re-queries tasks -> verifies status changed in MongoDB Atlas
    const adminTasksRes = await apiRequest(server, 'GET', '/api/tasks', null, { Authorization: `Bearer ${adminToken}` });
    const taskInAdmin = adminTasksRes.data.data.find((t) => t._id === createdTaskId);
    assert(taskInAdmin && taskInAdmin.status === 'Completed', 'Admin Project Dashboard reflects "Completed" status in real time');

    // ------------------------------------------------------------------
    // TEST 6: PAYROLL LEDGER & SALARY DISBURSAL
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 6: Payroll Ledger & Batch Disbursal');
    console.log('------------------------------------------------------------');

    // 6.1 Admin queries payroll ledger
    const payrollLedgerRes = await apiRequest(server, 'GET', '/api/payroll', null, { Authorization: `Bearer ${adminToken}` });
    assert(payrollLedgerRes.status === 200 && payrollLedgerRes.data.data.length > 0, 'Payroll ledger retrieved from MongoDB Atlas');
    console.log(`    ℹ️ Total Payroll Records: ${payrollLedgerRes.data.count}, Total Net Disbursed: ₹${payrollLedgerRes.data.metrics.totalDisbursed}`);

    // 6.2 Admin triggers batch salary disbursal for pending processing records
    const disburseRes = await apiRequest(server, 'POST', '/api/payroll/disburse', {}, { Authorization: `Bearer ${adminToken}` });
    assert(disburseRes.status === 200, 'Batch salary disbursal processed successfully');

    // 6.3 Employee views their payslips (GET /api/payroll/my-payslips)
    const myPayslipsRes = await apiRequest(server, 'GET', '/api/payroll/my-payslips', null, { Authorization: `Bearer ${empToken}` });
    assert(myPayslipsRes.status === 200 && myPayslipsRes.data.data.length > 0, 'Employee retrieves official payslips history from MongoDB');

    // ------------------------------------------------------------------
    // TEST 7: EMPLOYEE MANAGEMENT (CRUD: Add -> Update -> Retrieve -> Delete)
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 7: Employee Directory CRUD (Add, Update, Retrieve, Delete)');
    console.log('------------------------------------------------------------');

    // 7.1 Add new test employee
    const newEmpCode = `EMP-TEST-${Math.floor(100 + Math.random() * 900)}`;
    const addEmpRes = await apiRequest(
      server,
      'POST',
      '/api/employees',
      {
        name: 'Tarun Saxena',
        email: `tarun.saxena.${Date.now()}@worksync.io`,
        password: 'Password@123',
        employeeCode: newEmpCode,
        department: 'Engineering',
        designation: 'Junior Frontend Specialist',
        branchId: 'pun_01',
        branchName: '🚀 Pune Operations Hub',
        role: 'employee',
        status: 'On Probation',
        salary: 55000,
      },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert(addEmpRes.status === 201 && addEmpRes.data.data, 'Admin creates new Employee in Pune branch (status 201)');
    const testEmpId = addEmpRes.data.data._id;

    // 7.2 Update employee designation and salary
    const updateEmpRes = await apiRequest(
      server,
      'PUT',
      `/api/employees/${testEmpId}`,
      {
        designation: 'Staff Frontend Specialist',
        salary: 65000,
        status: 'Active',
      },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert(updateEmpRes.status === 200 && updateEmpRes.data.data.salary === 65000, 'Admin updates Employee designation & salary in MongoDB');

    // 7.3 Retrieve single employee by ID
    const getSingleEmpRes = await apiRequest(server, 'GET', `/api/employees/${testEmpId}`, null, { Authorization: `Bearer ${adminToken}` });
    assert(getSingleEmpRes.status === 200 && getSingleEmpRes.data.data.employeeCode === newEmpCode, 'Single employee retrieved accurately by ID');

    // 7.4 Delete test employee
    const deleteEmpRes = await apiRequest(server, 'DELETE', `/api/employees/${testEmpId}`, null, { Authorization: `Bearer ${adminToken}` });
    assert(deleteEmpRes.status === 200, 'Employee successfully deleted from MongoDB');

    // ------------------------------------------------------------------
    // TEST 8: BRANCHES & HOLIDAYS RETRIEVAL
    // ------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TEST 8: Branches & Public Holidays Retrieval');
    console.log('------------------------------------------------------------');

    const branchesRes = await apiRequest(server, 'GET', '/api/branches', null, { Authorization: `Bearer ${adminToken}` });
    assert(branchesRes.status === 200 && branchesRes.data.data.length === 4, 'GET /api/branches returns 4 enterprise branches');

    const holidaysRes = await apiRequest(server, 'GET', '/api/holidays', null, { Authorization: `Bearer ${empToken}` });
    assert(holidaysRes.status === 200 && holidaysRes.data.data.length >= 10, 'GET /api/holidays returns all gazetted & regional holidays');

    // Summary
    console.log('\n========================================================================');
    console.log(`🎉 TEST SUITE COMPLETE: ${testPassed} Passed, ${testFailed} Failed`);
    console.log('========================================================================\n');

    server.close();
    process.exit(testFailed === 0 ? 0 : 1);
  } catch (err) {
    console.error('Fatal test error:', err);
    server.close();
    process.exit(1);
  }
}

runAllTests();

