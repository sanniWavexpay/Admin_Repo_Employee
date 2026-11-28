const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: __dirname + '/../.env' });

const User = require('./models/User');
const Branch = require('./models/Branch');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Loan = require('./models/Loan');
const Payroll = require('./models/Payroll');
const Task = require('./models/Task');
const Holiday = require('./models/Holiday');

const connectDB = require('./config/db');

const seedData = async () => {
  try {
    await connectDB();
    console.log('[Seeder] Clearing old collections...');

    await Promise.all([
      User.deleteMany(),
      Branch.deleteMany(),
      Attendance.deleteMany(),
      Leave.deleteMany(),
      Loan.deleteMany(),
      Payroll.deleteMany(),
      Task.deleteMany(),
      Holiday.deleteMany(),
    ]);

    console.log('[Seeder] Populating Branches...');
    const branches = await Branch.insertMany([
      {
        branchId: 'mum_01',
        name: '🏢 Mumbai Corporate HQ',
        code: 'MUM-01',
        city: 'Mumbai',
        isHeadquarter: true,
        address: 'Bandra Kurla Complex (BKC), G-Block, Bandra East, Mumbai 400051',
        phone: '+91 22 6194 8800',
        email: 'mumbai.hq@worksync.io',
        gstin: '27AAACW8921P1Z5',
        branchHead: 'Priya Verma',
        totalStaff: 142,
      },
      {
        branchId: 'blr_01',
        name: '⚡ Bengaluru Tech Park',
        code: 'BLR-01',
        city: 'Bengaluru',
        isHeadquarter: false,
        address: 'Ecospace Business Park, Outer Ring Road, Bellandur, Bengaluru 560103',
        phone: '+91 80 4421 9900',
        email: 'bengaluru.tech@worksync.io',
        gstin: '29AAACW8921P1Z1',
        branchHead: 'Amitabh Joshi',
        totalStaff: 218,
      },
      {
        branchId: 'del_01',
        name: '🏛️ Delhi Regional Office',
        code: 'DEL-01',
        city: 'Delhi',
        isHeadquarter: false,
        address: 'Aerocity Hospitality District, Worldmark 2, New Delhi 110037',
        phone: '+91 11 4982 7700',
        email: 'delhi.regional@worksync.io',
        gstin: '07AAACW8921P1Z8',
        branchHead: 'Sneha Kulkarni',
        totalStaff: 89,
      },
      {
        branchId: 'pun_01',
        name: '🚀 Pune Operations Hub',
        code: 'PUN-01',
        city: 'Pune',
        isHeadquarter: false,
        address: 'Hinjawadi Infotech Park, Phase 2, Pune 411057',
        phone: '+91 20 6712 3300',
        email: 'pune.ops@worksync.io',
        gstin: '27AAACW8921P1Z5',
        branchHead: 'Rohan Deshmukh',
        totalStaff: 114,
      },
    ]);

    console.log('[Seeder] Populating Corporate Users & Roles...');
    const defaultPassword = 'password123'; // Will be hashed via pre-save hook

    const usersToCreate = [
      // 1. Super Admin
      {
        name: 'Vikramaditya Roy',
        email: 'superadmin@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-ADM-001',
        avatar: '/assets/img/modern-ai-image/user-4.jpg',
        role: 'super_admin',
        department: 'Executive Management',
        designation: 'VP of Global Operations',
        branchId: 'all',
        branchName: 'All Branches (Consolidated)',
        status: 'Active',
        salary: 250000,
        phone: '+91 98200 11001',
        emergencyContact: '+91 98200 11002 (Spouse)',
        currentAddress: 'Penthouse 12, Altamount Road, Cumballa Hill, Mumbai 400026',
        bloodGroup: 'B+ Positive',
      },
      // 2. Branch Admin: Mumbai HQ
      {
        name: 'Priya Verma',
        email: 'priya.verma@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-MUM-012',
        avatar: '/assets/img/modern-ai-image/user-2.jpg',
        role: 'branch_admin',
        department: 'HR & Talent',
        designation: 'Senior HR & Branch Manager',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        status: 'Active',
        salary: 92000,
        phone: '+91 98201 44589',
        emergencyContact: '+91 98201 99882 (Family)',
        currentAddress: 'A-402, Highline Residency, BKC Extension, Mumbai 400051',
        bloodGroup: 'O+ Positive',
      },
      // 3. Branch Admin: Bengaluru Tech Hub
      {
        name: 'Amitabh Joshi',
        email: 'amitabh.joshi@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-BLR-004',
        avatar: '/assets/img/modern-ai-image/user-3.jpg',
        role: 'branch_admin',
        department: 'Engineering',
        designation: 'Principal Architect & Branch Head',
        branchId: 'blr_01',
        branchName: '⚡ Bengaluru Tech Park',
        status: 'Active',
        salary: 145000,
        phone: '+91 98450 33211',
        currentAddress: 'Villa 14, Palm Meadows, Whitefield, Bengaluru 560066',
        bloodGroup: 'A+ Positive',
      },
      // 4. Employee: Rahul Sharma (Bengaluru)
      {
        name: 'Rahul Sharma',
        email: 'employee@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-1042',
        avatar: '/assets/img/modern-ai-image/user-1.jpg',
        role: 'employee',
        department: 'Engineering',
        designation: 'Staff Frontend Engineer',
        branchId: 'blr_01',
        branchName: '⚡ Bengaluru Tech Park',
        status: 'Active',
        salary: 85000,
        phone: '+91 98451 77620',
        emergencyContact: '+91 98451 77629 (Father)',
        currentAddress: 'Flat 304, Green Glen Layout, Bellandur, Bengaluru 560103',
        bloodGroup: 'B+ Positive',
      },
      // 5. Employee: Siddharth Nair (Mumbai)
      {
        name: 'Siddharth Nair',
        email: 'siddharth.nair@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-1055',
        avatar: '/assets/img/modern-ai-image/user-4.jpg',
        role: 'employee',
        department: 'Operations',
        designation: 'DevOps Specialist',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        status: 'Active',
        salary: 78000,
      },
      // 6. Employee: Neha Mehra (Delhi)
      {
        name: 'Neha Mehra',
        email: 'neha.mehra@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-1061',
        avatar: '/assets/img/modern-ai-image/user-5.jpg',
        role: 'employee',
        department: 'Sales & Marketing',
        designation: 'Enterprise Account Executive',
        branchId: 'del_01',
        branchName: '🏛️ Delhi Regional Office',
        status: 'Active',
        salary: 82000,
      },
      // 7. Employee: Vikram Bose (Pune)
      {
        name: 'Vikram Bose',
        email: 'vikram.bose@worksync.io',
        password: defaultPassword,
        employeeCode: 'EMP-1073',
        avatar: '/assets/img/modern-ai-image/user-2.jpg',
        role: 'employee',
        department: 'Engineering',
        designation: 'QA Automation Lead',
        branchId: 'pun_01',
        branchName: '🚀 Pune Operations Hub',
        status: 'Active',
        salary: 76000,
      },
    ];

    for (const u of usersToCreate) {
      await User.create(u);
    }

    console.log('[Seeder] Populating Attendance Logs...');
    const today = new Date().toISOString().split('T')[0];
    await Attendance.insertMany([
      {
        employeeCode: 'EMP-1042',
        name: 'Rahul Sharma',
        avatar: '/assets/img/modern-ai-image/user-1.jpg',
        department: 'Engineering',
        branchId: 'blr_01',
        branchName: '⚡ Bengaluru Tech Park',
        date: today,
        firstIn: '09:28 AM',
        lastOut: 'Active on Duty',
        totalHours: '06h 42m',
        status: 'On Time',
        statusBadge: 'bg-success-subtle text-success',
        deviceType: 'Biometric Gate',
        punchLogs: [{ time: '09:28 AM', type: 'IN', device: 'Biometric Gate', location: 'Gate 01' }],
      },
      {
        employeeCode: 'EMP-MUM-012',
        name: 'Priya Verma',
        avatar: '/assets/img/modern-ai-image/user-2.jpg',
        department: 'HR & Talent',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        date: today,
        firstIn: '09:15 AM',
        lastOut: 'Active on Duty',
        totalHours: '07h 05m',
        status: 'On Time',
        statusBadge: 'bg-success-subtle text-success',
        deviceType: 'Biometric Gate',
        punchLogs: [{ time: '09:15 AM', type: 'IN', device: 'Biometric Gate', location: 'Turnstile A' }],
      },
      {
        employeeCode: 'EMP-1055',
        name: 'Siddharth Nair',
        avatar: '/assets/img/modern-ai-image/user-4.jpg',
        department: 'Operations',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        date: today,
        firstIn: '09:52 AM',
        lastOut: 'Active on Duty',
        totalHours: '05h 45m',
        status: 'Late Mark',
        statusBadge: 'bg-warning-subtle text-warning',
        lateMins: 22,
        deviceType: 'Mobile GPS Punch',
        punchLogs: [{ time: '09:52 AM', type: 'IN', device: 'Mobile GPS Punch', location: 'Mumbai BKC' }],
      },
    ]);

    console.log('[Seeder] Populating Leave Requests...');
    await Leave.insertMany([
      {
        employeeCode: 'EMP-1042',
        name: 'Rahul Sharma',
        avatar: '/assets/img/modern-ai-image/user-1.jpg',
        department: 'Engineering',
        branchId: 'blr_01',
        branchName: '⚡ Bengaluru Tech Park',
        leaveType: 'Casual Leave (CL)',
        startDate: '04 Nov 2026',
        endDate: '05 Nov 2026',
        days: 2,
        reason: 'Family wedding event in native hometown',
        remainingQuota: 4,
        totalQuota: 12,
        status: 'Approved',
        appliedOn: '01 Nov 2026',
      },
      {
        employeeCode: 'EMP-1055',
        name: 'Siddharth Nair',
        avatar: '/assets/img/modern-ai-image/user-4.jpg',
        department: 'Operations',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        leaveType: 'Sick Leave (SL)',
        startDate: '06 Nov 2026',
        endDate: '07 Nov 2026',
        days: 2,
        reason: 'Viral fever, doctor prescribed 48hr medical bed rest',
        remainingQuota: 3,
        totalQuota: 8,
        status: 'Pending',
        appliedOn: '04 Nov 2026',
      },
    ]);

    console.log('[Seeder] Populating Loans & Advances...');
    await Loan.insertMany([
      {
        loanId: 'LN-2026-081',
        employeeCode: 'EMP-1042',
        name: 'Rahul Sharma',
        avatar: '/assets/img/modern-ai-image/user-1.jpg',
        department: 'Engineering',
        branchId: 'blr_01',
        branchName: '⚡ Bengaluru Tech Park',
        loanType: 'Salary Advance',
        principalAmount: 40000,
        monthlyEMI: 10000,
        tenureMonths: 4,
        monthsPaid: 2,
        disbursedDate: '15 Aug 2026',
        status: 'Active',
        autoPayrollDeduct: true,
        notes: 'Advance against festival expenditure',
      },
      {
        loanId: 'LN-2026-094',
        employeeCode: 'EMP-1055',
        name: 'Siddharth Nair',
        avatar: '/assets/img/modern-ai-image/user-4.jpg',
        department: 'Operations',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        loanType: 'Medical / Emergency',
        principalAmount: 50000,
        monthlyEMI: 12500,
        tenureMonths: 4,
        monthsPaid: 0,
        status: 'Pending',
        autoPayrollDeduct: true,
        notes: 'Emergency hospital admission deposit assistance',
      },
    ]);

    console.log('[Seeder] Populating Payroll Ledger...');
    await Payroll.insertMany([
      {
        payrollId: 'PAY-1001',
        employeeCode: 'EMP-1042',
        name: 'Rahul Sharma',
        avatar: '/assets/img/modern-ai-image/user-1.jpg',
        designation: 'Staff Frontend Engineer',
        department: 'Engineering',
        branchId: 'blr_01',
        branchName: '⚡ Bengaluru Tech Park',
        basicSalary: 45000,
        hraAllowance: 22000,
        specialAllowance: 18000,
        pfDeduction: 5400,
        tdsDeduction: 6200,
        loanEmiDeduction: 10000,
        netPayable: 63400,
        paymentStatus: 'Paid',
        paymentDate: '31 Oct 2026',
        bankAccountMasked: 'HDFC •••• 4892',
      },
      {
        payrollId: 'PAY-1002',
        employeeCode: 'EMP-MUM-012',
        name: 'Priya Verma',
        avatar: '/assets/img/modern-ai-image/user-2.jpg',
        designation: 'Senior HR & Branch Manager',
        department: 'HR & Talent',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        basicSalary: 50000,
        hraAllowance: 24000,
        specialAllowance: 18000,
        pfDeduction: 6000,
        tdsDeduction: 7500,
        loanEmiDeduction: 10000,
        netPayable: 68500,
        paymentStatus: 'Paid',
        paymentDate: '31 Oct 2026',
        bankAccountMasked: 'ICICI •••• 9210',
      },
      {
        payrollId: 'PAY-1003',
        employeeCode: 'EMP-1055',
        name: 'Siddharth Nair',
        avatar: '/assets/img/modern-ai-image/user-4.jpg',
        designation: 'DevOps Specialist',
        department: 'Operations',
        branchId: 'mum_01',
        branchName: '🏢 Mumbai Corporate HQ',
        basicSalary: 42000,
        hraAllowance: 19000,
        specialAllowance: 17000,
        pfDeduction: 5040,
        tdsDeduction: 5200,
        loanEmiDeduction: 0,
        netPayable: 67760,
        paymentStatus: 'Processing',
        bankAccountMasked: 'SBI •••• 1140',
      },
    ]);

    console.log('[Seeder] Populating Tasks...');
    await Task.insertMany([
      {
        taskId: 'tsk_01',
        employeeCode: 'EMP-1042',
        title: 'Redux Toolkit RTK Query Cache Invalidation',
        project: 'WorkSync Core Web',
        priority: 'Urgent',
        deadline: 'Today, 06:00 PM',
        status: 'In Progress',
        notes: 'Implement tag-based optimistic cache updates for branch selector.',
      },
      {
        taskId: 'tsk_02',
        employeeCode: 'EMP-1042',
        title: 'Attendance Geofence API Integration',
        project: 'Mobile App Module',
        priority: 'Medium',
        deadline: '06 Nov 2026',
        status: 'In Progress',
        notes: 'Verify 150m GPS radius restriction for Bengaluru tech park terminal.',
      },
      {
        taskId: 'tsk_03',
        employeeCode: 'EMP-1042',
        title: 'Salary Advance & EMI Schema Validation',
        project: 'Payroll Core Services',
        priority: 'Normal',
        deadline: '08 Nov 2026',
        status: 'Under Review',
        notes: 'Verify auto-deduction logic on monthly net pay disbursement.',
      },
      {
        taskId: 'tsk_04',
        employeeCode: 'EMP-1042',
        title: 'Multi-Branch Role Scope Security Audit',
        project: 'Security & Compliance',
        priority: 'Urgent',
        deadline: '30 Oct 2026',
        status: 'Completed',
        notes: 'Completed zero-leak isolation test for Mumbai and Bengaluru branch admins.',
      },
    ]);

    console.log('[Seeder] Populating 2026 Corporate Holidays...');
    await Holiday.insertMany([
      { holidayId: 'hol_01', name: 'Republic Day', date: '26', day: 'Monday', month: 'January 2026', monthShort: 'JAN', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_02', name: 'Maha Shivratri', date: '18', day: 'Wednesday', month: 'February 2026', monthShort: 'FEB', type: 'Regional State', branches: 'Mumbai, Pune' },
      { holidayId: 'hol_03', name: 'Holi Festival of Colors', date: '04', day: 'Wednesday', month: 'March 2026', monthShort: 'MAR', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_04', name: 'Ugadi / Gudi Padwa', date: '20', day: 'Friday', month: 'March 2026', monthShort: 'MAR', type: 'Regional State', branches: 'Bengaluru, Mumbai, Pune' },
      { holidayId: 'hol_05', name: 'Good Friday', date: '03', day: 'Friday', month: 'April 2026', monthShort: 'APR', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_06', name: 'Independence Day', date: '15', day: 'Saturday', month: 'August 2026', monthShort: 'AUG', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_07', name: 'Ganesh Chaturthi', date: '15', day: 'Tuesday', month: 'September 2026', monthShort: 'SEP', type: 'Regional State', branches: 'Mumbai, Pune' },
      { holidayId: 'hol_08', name: 'Mahatma Gandhi Jayanti', date: '02', day: 'Friday', month: 'October 2026', monthShort: 'OCT', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_09', name: 'Dussehra (Vijayadashami)', date: '20', day: 'Tuesday', month: 'October 2026', monthShort: 'OCT', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_10', name: 'Diwali Festival (Deepavali)', date: '12', day: 'Thursday', month: 'November 2026', monthShort: 'NOV', type: 'Gazetted National', branches: 'All National Branches' },
      { holidayId: 'hol_11', name: 'Christmas Celebration', date: '25', day: 'Friday', month: 'December 2026', monthShort: 'DEC', type: 'Company Shutdown', branches: 'All National Branches' },
    ]);

    console.log('[Seeder] 🎉 All collections seeded successfully with 100% field parity!');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]:', error);
    process.exit(1);
  }
};

seedData();

