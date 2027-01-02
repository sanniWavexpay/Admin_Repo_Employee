const mongoose = require('mongoose');

const AttendancePolicySchema = new mongoose.Schema(
  {
    branchId: {
      type: String,
      default: 'all',
      unique: true,
      trim: true,
    },
    shiftStartTime: {
      type: String,
      default: '09:30', // 24-hour HH:mm
      trim: true,
    },
    shiftEndTime: {
      type: String,
      default: '18:30', // 24-hour HH:mm
      trim: true,
    },
    earliestPunchInMinsBefore: {
      type: Number,
      default: 120, // Allowed up to 2 hrs prior to shift start
      min: 15,
      max: 360,
    },
    graceMinutes: {
      type: Number,
      default: 15, // Up to 09:45 AM = On Time (Grace Used)
      min: 0,
      max: 60,
    },
    lateMarkCutoffMinutes: {
      type: Number,
      default: 90, // 09:46 AM - 11:00 AM = Late Mark; > 90 mins = Half Day
      min: 15,
      max: 240,
    },
    maxLateCutoffMinutes: {
      type: Number,
      default: 300, // Beyond 5 hours (02:30 PM), normal check-in blocked -> HR Regularization
      min: 120,
      max: 480,
    },
    lateMarksPerHalfDay: {
      type: Number,
      default: 3, // Every 3rd late mark in a month converts to Half Day
      min: 1,
      max: 10,
    },
    lunchAllowanceMinutes: {
      type: Number,
      default: 45, // 45 mins paid lunch break
      min: 15,
      max: 120,
    },
    quickExitAllowanceMinutes: {
      type: Number,
      default: 15, // 15 mins paid courier / gate errand / quick break
      min: 5,
      max: 60,
    },
    fullDayMinHours: {
      type: Number,
      default: 8.0, // Minimum net effective hours for Full Day
      min: 4,
      max: 12,
    },
    halfDayMinHours: {
      type: Number,
      default: 4.0, // Minimum net effective hours for Half Day
      min: 1,
      max: 8,
    },
    minStayBeforeEndDayMinutes: {
      type: Number,
      default: 30, // Prevent instant accidental shift-end immediately after check-in
      min: 5,
      max: 240,
    },
    duplicateScanCooldownSeconds: {
      type: Number,
      default: 180, // 3 min anti-double-scan cooldown
      min: 0,
      max: 600,
    },
    gpsRadiusMeters: {
      type: Number,
      default: 150,
      min: 50,
      max: 2000,
    },
    updatedBy: {
      type: String,
      default: 'Vikramaditya Roy',
      trim: true,
    },
    // White-Label Company Letterhead & Payslip Branding
    branding: {
      companyName: { type: String, default: 'WorkSync Enterprise Pvt. Ltd.', trim: true },
      companyTagline: { type: String, default: 'Enterprise Workforce & Payroll Management', trim: true },
      companyAddress: { type: String, default: 'Level 14, Corporate Business Park, BKC, Mumbai - 400051', trim: true },
      companyPhone: { type: String, default: '+91 22 6192 4000', trim: true },
      companyEmail: { type: String, default: 'payroll@worksync.io', trim: true },
      companyGstin: { type: String, default: '27AAACW8921P1Z5', trim: true },
      companyPan: { type: String, default: 'AAACW8921P', trim: true },
      signatoryName: { type: String, default: 'Authorized Signatory', trim: true },
      signatoryTitle: { type: String, default: 'Director — HR & Payroll', trim: true },
      logoUrl: { type: String, default: '' },
      accentColor: { type: String, default: '#4F46E5', trim: true },
      footerNote: {
        type: String,
        default: 'This is a computer-generated official payslip issued on company letterhead and does not require a physical signature.',
        trim: true,
      },
    },
    // Direct Salary Payout Gateway Configuration (RazorpayX / Cashfree Payouts)
    payoutGateway: {
      provider: {
        type: String,
        enum: ['none', 'razorpayx', 'cashfree'],
        default: 'none',
      },
      mode: {
        type: String,
        enum: ['sandbox', 'live'],
        default: 'sandbox',
      },
      sourceAccountNumber: { type: String, default: '', trim: true },
      keyId: { type: String, default: '', trim: true },
      keySecret: { type: String, default: '', trim: true, select: false },
    },
    // Dynamic Annual Leave Quotas & Policy Rules
    leavePolicy: {
      earnedPL: { type: Number, default: 12, min: 0, max: 60 },
      casualCL: { type: Number, default: 4, min: 0, max: 30 },
      sickSL: { type: Number, default: 3, min: 0, max: 30 },
      compOffDefault: { type: Number, default: 0, min: 0, max: 30 },
      maternityPaternityDays: { type: Number, default: 84, min: 0, max: 365 },
      maxConsecutiveDays: { type: Number, default: 15, min: 1, max: 90 },
      allowHalfDay: { type: Boolean, default: true },
      allowNegativeBalance: { type: Boolean, default: false },
      carryForwardEnabled: { type: Boolean, default: true },
      maxCarryForwardDays: { type: Number, default: 6, min: 0, max: 60 },
      leaveCategories: {
        type: [String],
        default: [
          'Casual Leave (CL)',
          'Sick Leave (SL)',
          'Earned Leave (PL)',
          'Comp Off',
          'Maternity/Paternity',
        ],
      },
    },
    // Dynamic Employee Loans & Salary Advance Rules
    loanPolicy: {
      enabled: { type: Boolean, default: true },
      minAmount: { type: Number, default: 5000, min: 500, max: 100000 },
      maxAmount: { type: Number, default: 150000, min: 5000, max: 5000000 },
      maxSalaryMultiplier: { type: Number, default: 3, min: 0, max: 12 },
      maxTenureMonths: { type: Number, default: 12, min: 1, max: 60 },
      allowedTenures: {
        type: [Number],
        default: [3, 6, 9, 12],
      },
      interestRateAnnualPct: { type: Number, default: 0, min: 0, max: 36 },
      minServiceMonths: { type: Number, default: 0, min: 0, max: 60 },
      allowMultipleActiveLoans: { type: Boolean, default: false },
      autoDeductPayrollDefault: { type: Boolean, default: true },
      loanCategories: {
        type: [String],
        default: [
          'Salary Advance',
          'Medical / Emergency',
          'Home Assistance',
          'Higher Education',
          'Festival / Family',
        ],
      },
    },
    // Dynamic Attendance -> Leave -> LOP Payroll Reconciliation Policy
    payrollPolicy: {
      autoSyncAttendanceLop: { type: Boolean, default: true },
      payDayBasis: {
        type: String,
        enum: ['CALENDAR_DAYS', 'FIXED_30_DAYS'],
        default: 'CALENDAR_DAYS',
      },
      weeklyOffRule: {
        type: String,
        enum: ['SUNDAY_ONLY', 'SAT_SUN', 'ALT_SAT_SUN'],
        default: 'SUNDAY_ONLY',
      },
      autoOffsetHalfDayWithLeave: { type: Boolean, default: true },
      missedPunchOutDeduction: {
        type: String,
        enum: ['HALF_DAY', 'FULL_DAY', 'NONE'],
        default: 'HALF_DAY',
      },
      missingPunchRule: {
        type: String,
        enum: ['FROM_FIRST_PUNCH', 'STRICT_FULL_MONTH', 'EXPLICIT_ONLY'],
        default: 'FROM_FIRST_PUNCH',
      },
      sandwichRuleEnabled: { type: Boolean, default: false },
      overtimePayEnabled: { type: Boolean, default: false },
      overtimeRateMultiplier: { type: Number, default: 1.0, min: 0.5, max: 3.0 },
      pfRatePct: { type: Number, default: 12, min: 0, max: 25 },
      tdsThresholdAmount: { type: Number, default: 60000, min: 0 },
      tdsRatePct: { type: Number, default: 5, min: 0, max: 30 },
      holdNoticePeriodSalaries: { type: Boolean, default: true },
    },
    // AI Face Recognition & Mobile Biometric Verification Policy
    biometricPolicy: {
      requireFaceForWebLogin: { type: Boolean, default: false },
      requireFaceForWebPunch: { type: Boolean, default: true },
      requireFaceForMobilePunch: { type: Boolean, default: true },
      requireFingerprintForMobilePunch: { type: Boolean, default: true },
      faceMatchThreshold: { type: Number, default: 0.52, min: 0.3, max: 0.8 },
    },
    // Employee ID Format Configuration (Auto Branch-Scoped vs Legacy Custom IDs)
    employeeIdConfig: {
      mode: { type: String, enum: ['auto_branch', 'custom'], default: 'auto_branch' },
      defaultPrefix: { type: String, default: 'EMP', trim: true },
      separator: { type: String, default: '-', trim: true },
      paddingDigits: { type: Number, default: 3, min: 2, max: 6 },
      allowManualOverride: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AttendancePolicy', AttendancePolicySchema);

