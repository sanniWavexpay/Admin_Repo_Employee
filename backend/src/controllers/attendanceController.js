const Attendance = require('../models/Attendance');
const AttendancePolicy = require('../models/AttendancePolicy');
const Branch = require('../models/Branch');
const Leave = require('../models/Leave');
const Holiday = require('../models/Holiday');
const User = require('../models/User');
const {
  getLocalDateStr,
  to12Hour,
  formatTime12,
  parseTimeToMinutes,
  formatDurationHHMM,
  getStatusBadge,
  recalculateAttendanceMetrics,
  calculateDistanceMeters,
} = require('../utils/attendanceEngine');
const { verifyFaceDescriptor } = require('../utils/faceMatcher');
const { extractDescriptorFromBase64 } = require('../utils/serverFaceEngine');

/**
 * Fetch active company attendance policy or seed default in MongoDB.
 */
const getOrCreatePolicy = async () => {
  let policy = await AttendancePolicy.findOne({ branchId: 'all' }).select('+payoutGateway.keySecret');
  if (!policy) {
    policy = await AttendancePolicy.create({ branchId: 'all' });
  }
  return policy;
};

/**
 * Count how many prior Late Marks employee incurred this month (excluding given date).
 */
const getMonthPriorLateCount = async (employeeCode, monthPrefix, excludeDate) => {
  return Attendance.countDocuments({
    employeeCode,
    date: { $regex: `^${monthPrefix}`, $ne: excludeDate },
    $or: [{ status: 'Late Mark' }, { latePenaltyHalfDay: true }],
  });
};

/**
 * Auto-transition unclosed attendance records from previous dates to Missed Out.
 */
const markMissedPastRecords = async (filter = {}) => {
  const todayStr = getLocalDateStr();
  const staleDocs = await Attendance.find({
    ...filter,
    date: { $lt: todayStr },
    currentState: { $in: ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'] },
  });

  for (const doc of staleDocs) {
    doc.currentState = 'MISSED_OUT';
    doc.lastOut = 'Missed Punch-Out';
    doc.status = 'Missed Out';
    doc.statusBadge = getStatusBadge('Missed Out');
    await doc.save();
  }
};

/**
 * Resolve holiday / leave context for an employee on a specific YYYY-MM-DD date.
 */
const resolveDayContext = async (employeeCode, branchId, dateStr) => {
  const d = new Date(`${dateStr}T00:00:00`);
  const dayOfWeek = d.getDay(); // 0 = Sunday

  // 1. Check approved leave overlapping today
  const activeLeave = await Leave.findOne({
    employeeCode,
    status: 'Approved',
    startDate: { $lte: dateStr },
    endDate: { $gte: dateStr },
  });

  if (activeLeave) {
    if (Number(activeLeave.days) === 0.5) {
      return { leaveContext: 'Half Day - First Half', activeLeave, isHolidayToday: false, holidayName: '' };
    }
    return { leaveContext: 'Full Day Leave', activeLeave, isHolidayToday: false, holidayName: '' };
  }

  // 2. Check Holiday calendar match
  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const dd = String(d.getDate()).padStart(2, '0');
  const mmShort = monthNames[d.getMonth()];
  const holiday = await Holiday.findOne({
    year: d.getFullYear(),
    monthShort: mmShort,
    approvalStatus: { $in: ['Confirmed', null] },
    $or: [{ isoDate: dateStr }, { date: dd }, { date: String(d.getDate()) }, { date: dateStr }],
    $and: [{ $or: [{ branchId: 'all' }, { branchId }] }],
  });

  if (holiday) {
    return { leaveContext: 'Holiday Working', activeLeave: null, isHolidayToday: true, holidayName: holiday.name };
  }

  if (dayOfWeek === 0) {
    return { leaveContext: 'Week-Off Working', activeLeave: null, isHolidayToday: true, holidayName: 'Sunday Weekly Off' };
  }

  return { leaveContext: 'None', activeLeave: null, isHolidayToday: false, holidayName: '' };
};

const DEFAULT_LEAVE_POLICY = {
  earnedPL: 12,
  casualCL: 4,
  sickSL: 3,
  compOffDefault: 0,
  maternityPaternityDays: 84,
  maxConsecutiveDays: 15,
  allowHalfDay: true,
  allowNegativeBalance: false,
  carryForwardEnabled: true,
  maxCarryForwardDays: 6,
  leaveCategories: [
    'Casual Leave (CL)',
    'Sick Leave (SL)',
    'Earned Leave (PL)',
    'Comp Off',
    'Maternity/Paternity',
  ],
};

const DEFAULT_LOAN_POLICY = {
  enabled: true,
  minAmount: 5000,
  maxAmount: 150000,
  maxSalaryMultiplier: 3,
  maxTenureMonths: 12,
  allowedTenures: [3, 6, 9, 12],
  interestRateAnnualPct: 0,
  minServiceMonths: 0,
  allowMultipleActiveLoans: false,
  autoDeductPayrollDefault: true,
  loanCategories: [
    'Salary Advance',
    'Medical / Emergency',
    'Home Assistance',
    'Higher Education',
    'Festival / Family',
  ],
};

const DEFAULT_PAYROLL_POLICY = {
  autoSyncAttendanceLop: true,
  payDayBasis: 'CALENDAR_DAYS',
  autoOffsetHalfDayWithLeave: true,
  missedPunchOutDeduction: 'HALF_DAY',
  missingPunchRule: 'FROM_FIRST_PUNCH',
  sandwichRuleEnabled: false,
  overtimePayEnabled: false,
  overtimeRateMultiplier: 1.0,
  pfRatePct: 12,
  tdsThresholdAmount: 60000,
  tdsRatePct: 5,
  holdNoticePeriodSalaries: true,
};

// @desc    Get active attendance & shift policy
// @route   GET /api/attendance/policy
// @access  Private
const getPolicy = async (req, res, next) => {
  try {
    const policy = await getOrCreatePolicy();
    const obj = policy.toObject();
    const rawGw = obj.payoutGateway || {};
    const rawLeave = obj.leavePolicy || {};
    const rawLoan = obj.loanPolicy || {};
    const rawPayroll = obj.payrollPolicy || {};

    res.status(200).json({
      success: true,
      data: {
        ...obj,
        leavePolicy: {
          ...DEFAULT_LEAVE_POLICY,
          ...rawLeave,
          leaveCategories:
            Array.isArray(rawLeave.leaveCategories) && rawLeave.leaveCategories.length > 0
              ? rawLeave.leaveCategories
              : DEFAULT_LEAVE_POLICY.leaveCategories,
        },
        loanPolicy: {
          ...DEFAULT_LOAN_POLICY,
          ...rawLoan,
          allowedTenures:
            Array.isArray(rawLoan.allowedTenures) && rawLoan.allowedTenures.length > 0
              ? rawLoan.allowedTenures
              : DEFAULT_LOAN_POLICY.allowedTenures,
          loanCategories:
            Array.isArray(rawLoan.loanCategories) && rawLoan.loanCategories.length > 0
              ? rawLoan.loanCategories
              : DEFAULT_LOAN_POLICY.loanCategories,
        },
        payrollPolicy: {
          ...DEFAULT_PAYROLL_POLICY,
          ...rawPayroll,
        },
        payoutGateway: {
          provider: rawGw.provider || 'none',
          mode: rawGw.mode || 'sandbox',
          sourceAccountNumber: rawGw.sourceAccountNumber || '',
          keyId: rawGw.keyId || '',
          keySecret: rawGw.keySecret ? '••••••••' : '',
          hasKeySecret: Boolean(rawGw.keySecret),
        },
        shiftStartFormatted: to12Hour(policy.shiftStartTime),
        shiftEndFormatted: to12Hour(policy.shiftEndTime),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update shift, grace, lunch, courier & half-day policy rules
// @route   PUT /api/attendance/policy
// @access  Private (Super Admin)
const updatePolicy = async (req, res, next) => {
  try {
    const policy = await getOrCreatePolicy();
    const fields = [
      'shiftStartTime',
      'shiftEndTime',
      'earliestPunchInMinsBefore',
      'graceMinutes',
      'lateMarkCutoffMinutes',
      'maxLateCutoffMinutes',
      'lateMarksPerHalfDay',
      'lunchAllowanceMinutes',
      'quickExitAllowanceMinutes',
      'fullDayMinHours',
      'halfDayMinHours',
      'minStayBeforeEndDayMinutes',
      'duplicateScanCooldownSeconds',
      'gpsRadiusMeters',
    ];

    for (const key of fields) {
      if (req.body[key] !== undefined && req.body[key] !== '') {
        policy[key] = req.body[key];
      }
    }

    if (req.body.gpsRadiusMeters !== undefined && req.body.gpsRadiusMeters !== '') {
      const nextRadius = Math.max(25, Math.min(5000, Number(req.body.gpsRadiusMeters) || 150));
      policy.gpsRadiusMeters = nextRadius;
      await Branch.updateMany({}, { $set: { 'coordinates.radiusMeters': nextRadius } });
    }

    if (req.body.branding && typeof req.body.branding === 'object') {
      const existingBranding = policy.branding ? (policy.branding.toObject ? policy.branding.toObject() : { ...policy.branding }) : {};
      policy.branding = {
        ...existingBranding,
        ...req.body.branding,
      };
    }

    if (req.body.employeeIdConfig && typeof req.body.employeeIdConfig === 'object') {
      const existingCfg = policy.employeeIdConfig
        ? policy.employeeIdConfig.toObject
          ? policy.employeeIdConfig.toObject()
          : { ...policy.employeeIdConfig }
        : { mode: 'auto_branch', defaultPrefix: 'EMP', separator: '-', paddingDigits: 3, allowManualOverride: true };
      const incomingCfg = req.body.employeeIdConfig;
      policy.employeeIdConfig = {
        ...existingCfg,
        mode: incomingCfg.mode === 'custom' ? 'custom' : 'auto_branch',
        defaultPrefix: String(incomingCfg.defaultPrefix ?? existingCfg.defaultPrefix ?? 'EMP').trim().toUpperCase() || 'EMP',
        separator: incomingCfg.separator !== undefined ? String(incomingCfg.separator) : (existingCfg.separator ?? '-'),
        paddingDigits: Math.min(6, Math.max(2, Number(incomingCfg.paddingDigits ?? existingCfg.paddingDigits ?? 3) || 3)),
        allowManualOverride: incomingCfg.allowManualOverride !== undefined ? Boolean(incomingCfg.allowManualOverride) : Boolean(existingCfg.allowManualOverride ?? true),
      };
    }

    if (req.body.payoutGateway && typeof req.body.payoutGateway === 'object') {
      const existingGw = policy.payoutGateway
        ? policy.payoutGateway.toObject
          ? policy.payoutGateway.toObject()
          : { ...policy.payoutGateway }
        : {};
      const incoming = { ...req.body.payoutGateway };
      if (!incoming.keySecret || incoming.keySecret === '••••••••') {
        incoming.keySecret = existingGw.keySecret || '';
      }
      policy.payoutGateway = {
        ...existingGw,
        ...incoming,
      };
    }

    if (req.body.leavePolicy && typeof req.body.leavePolicy === 'object') {
      const existingLeave = policy.leavePolicy
        ? policy.leavePolicy.toObject
          ? policy.leavePolicy.toObject()
          : { ...policy.leavePolicy }
        : { ...DEFAULT_LEAVE_POLICY };
      const incomingLeave = { ...req.body.leavePolicy };
      if (Array.isArray(incomingLeave.leaveCategories)) {
        const cleaned = Array.from(
          new Set(incomingLeave.leaveCategories.map((c) => String(c || '').trim()).filter(Boolean))
        );
        incomingLeave.leaveCategories = cleaned.length > 0 ? cleaned : DEFAULT_LEAVE_POLICY.leaveCategories;
      }
      policy.leavePolicy = {
        ...DEFAULT_LEAVE_POLICY,
        ...existingLeave,
        ...incomingLeave,
      };
    }

    if (req.body.loanPolicy && typeof req.body.loanPolicy === 'object') {
      const existingLoan = policy.loanPolicy
        ? policy.loanPolicy.toObject
          ? policy.loanPolicy.toObject()
          : { ...policy.loanPolicy }
        : { ...DEFAULT_LOAN_POLICY };
      const incomingLoan = { ...req.body.loanPolicy };

      const nextMin = Number(incomingLoan.minAmount ?? existingLoan.minAmount ?? 5000);
      const nextMax = Number(incomingLoan.maxAmount ?? existingLoan.maxAmount ?? 150000);
      if (nextMin > nextMax) {
        return res.status(400).json({
          success: false,
          message: 'Minimum loan amount cannot exceed Maximum loan amount.',
        });
      }

      const maxTen = Math.min(60, Math.max(1, Number(incomingLoan.maxTenureMonths ?? existingLoan.maxTenureMonths ?? 12)));
      incomingLoan.maxTenureMonths = maxTen;

      if (Array.isArray(incomingLoan.allowedTenures)) {
        const cleanedTenures = Array.from(
          new Set(
            incomingLoan.allowedTenures
              .map((t) => Number(t))
              .filter((t) => Number.isFinite(t) && t >= 1 && t <= maxTen)
          )
        ).sort((a, b) => a - b);
        incomingLoan.allowedTenures = cleanedTenures.length > 0 ? cleanedTenures : [Math.min(6, maxTen)];
      }

      if (Array.isArray(incomingLoan.loanCategories)) {
        const cleanedCats = Array.from(
          new Set(incomingLoan.loanCategories.map((c) => String(c || '').trim()).filter(Boolean))
        );
        incomingLoan.loanCategories = cleanedCats.length > 0 ? cleanedCats : DEFAULT_LOAN_POLICY.loanCategories;
      }

      policy.loanPolicy = {
        ...DEFAULT_LOAN_POLICY,
        ...existingLoan,
        ...incomingLoan,
      };
    }

    if (req.body.payrollPolicy && typeof req.body.payrollPolicy === 'object') {
      const existingPayroll = policy.payrollPolicy
        ? policy.payrollPolicy.toObject
          ? policy.payrollPolicy.toObject()
          : { ...policy.payrollPolicy }
        : { ...DEFAULT_PAYROLL_POLICY };
      policy.payrollPolicy = {
        ...DEFAULT_PAYROLL_POLICY,
        ...existingPayroll,
        ...req.body.payrollPolicy,
      };
    }

    if (req.body.biometricPolicy && typeof req.body.biometricPolicy === 'object') {
      const existingBio = policy.biometricPolicy
        ? policy.biometricPolicy.toObject
          ? policy.biometricPolicy.toObject()
          : { ...policy.biometricPolicy }
        : {};
      policy.biometricPolicy = {
        ...existingBio,
        ...req.body.biometricPolicy,
      };
    }

    if (Number(policy.halfDayMinHours) >= Number(policy.fullDayMinHours)) {
      return res.status(400).json({
        success: false,
        message: 'Half-Day threshold hours must be less than Full-Day minimum hours.',
      });
    }

    if (Number(policy.graceMinutes) >= Number(policy.lateMarkCutoffMinutes)) {
      return res.status(400).json({
        success: false,
        message: 'Late cutoff minutes must exceed Grace Period minutes.',
      });
    }

    policy.updatedBy = (req.user && req.user.name) || 'Vikramaditya Roy';
    await policy.save();

    const savedObj = policy.toObject();
    const savedGw = savedObj.payoutGateway || {};
    res.status(200).json({
      success: true,
      message: 'Company attendance & shift policy updated in MongoDB Atlas!',
      data: {
        ...savedObj,
        payoutGateway: {
          ...savedGw,
          keySecret: savedGw.keySecret ? '••••••••' : '',
          hasKeySecret: Boolean(savedGw.keySecret),
        },
        shiftStartFormatted: to12Hour(policy.shiftStartTime),
        shiftEndFormatted: to12Hour(policy.shiftEndTime),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get daily attendance & biometric punch logs
// @route   GET /api/attendance
// @access  Private
const getPunchLogs = async (req, res, next) => {
  try {
    const scopeFilter = {};
    if (req.user && req.user.role === 'employee') {
      scopeFilter.employeeCode = req.user.employeeCode;
    } else if (req.branchFilter) {
      scopeFilter.branchId = req.branchFilter;
    }

    await markMissedPastRecords(scopeFilter);
    const policy = await getOrCreatePolicy();

    const query = { ...scopeFilter };

    if (req.query.employeeCode && req.user?.role !== 'employee') {
      query.employeeCode = String(req.query.employeeCode).trim().toUpperCase();
    }
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }
    if (req.query.deviceType && req.query.deviceType !== 'all') {
      query.deviceType = req.query.deviceType;
    }
    if (req.query.date) {
      query.date = req.query.date;
    }
    if (req.query.regStatus && req.query.regStatus !== 'all') {
      query['regularization.status'] = req.query.regStatus;
    }
    if (req.query.search) {
      const regex = new RegExp(req.query.search, 'i');
      query.$or = [{ name: regex }, { employeeCode: regex }, { department: regex }];
    }

    const rawLogs = await Attendance.find(query).sort({ date: -1, createdAt: -1 });
    const seenKeys = new Set();
    const logs = rawLogs.filter((doc) => {
      const k = `${doc.employeeCode}__${doc.date}`;
      if (seenKeys.has(k)) return false;
      seenKeys.add(k);
      return true;
    });
    const todayStr = getLocalDateStr();
    const now = new Date();
    const empCodes = Array.from(new Set(logs.map((d) => d.employeeCode).filter(Boolean)));
    const userDocs = empCodes.length
      ? await User.find({ employeeCode: { $in: empCodes } }).select('employeeCode role').lean()
      : [];
    const roleByCode = new Map(userDocs.map((u) => [u.employeeCode, u.role]));

    const enriched = logs.map((doc) => {
      const obj = doc.toObject();
      const applicantRole = roleByCode.get(obj.employeeCode) || 'employee';
      if (obj.date === todayStr && obj.currentState !== 'SHIFT_ENDED') {
        const calc = recalculateAttendanceMetrics(obj, policy, { now });
        const isClockedIn = ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'].includes(calc.currentState);
        return {
          ...obj,
          applicantRole,
          isClockedIn,
          currentState: calc.currentState,
          totalHours: calc.totalHours,
          secondsElapsed: calc.secondsElapsed,
          netWorkMinutes: calc.netWorkMinutes,
          lunchMinutes: calc.lunchMinutes,
          quickExitMinutes: calc.quickExitMinutes,
          officialDutyMinutes: calc.officialDutyMinutes,
          excessBreakMinutes: calc.excessBreakMinutes,
        };
      }
      const isClockedIn = ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'].includes(obj.currentState);
      return { ...obj, applicantRole, isClockedIn };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly & live attendance summary metrics for KPIs
// @route   GET /api/attendance/summary
// @access  Private
const getAttendanceSummary = async (req, res, next) => {
  try {
    const policy = await getOrCreatePolicy();
    const now = new Date();
    const todayStr = getLocalDateStr(now);
    const currentMonthPrefix = todayStr.slice(0, 7); // YYYY-MM

    const query = { date: { $regex: `^${req.query.month || currentMonthPrefix}` } };
    if (req.user && req.user.role === 'employee') {
      query.employeeCode = req.user.employeeCode;
    } else {
      if (req.branchFilter) {
        query.branchId = req.branchFilter;
      }
      if (req.query.employeeCode) {
        query.employeeCode = String(req.query.employeeCode).trim().toUpperCase();
      }
    }

    await markMissedPastRecords(
      req.user && req.user.role === 'employee'
        ? { employeeCode: req.user.employeeCode }
        : req.branchFilter
        ? { branchId: req.branchFilter }
        : {}
    );

    const rawDocs = await Attendance.find(query).sort({ date: -1, createdAt: -1 });
    const seenSummaryKeys = new Set();
    const docs = rawDocs.filter((doc) => {
      const k = `${doc.employeeCode}__${doc.date}`;
      if (seenSummaryKeys.has(k)) return false;
      seenSummaryKeys.add(k);
      return true;
    });
    let presentDays = 0;
    let onTimeDays = 0;
    let lateMarksCount = 0;
    let halfDaysCount = 0;
    let absentDays = 0;
    let missedOutDays = 0;
    let pendingRegularizations = 0;
    let graceUsedCount = 0;
    let totalNetMins = 0;
    let overtimeMinsTotal = 0;

    for (const doc of docs) {
      const calc = doc.date === todayStr && doc.currentState !== 'SHIFT_ENDED'
        ? recalculateAttendanceMetrics(doc.toObject(), policy, { now })
        : doc;

      if (doc.regularization && doc.regularization.status === 'Pending') {
        pendingRegularizations += 1;
      }
      if (doc.graceUsed) graceUsedCount += 1;

      if (doc.status === 'Missed Out') {
        missedOutDays += 1;
      } else if (doc.status === 'Absent') {
        absentDays += 1;
      } else if (doc.status === 'Half Day') {
        halfDaysCount += 1;
        presentDays += 0.5;
        if (doc.latePenaltyHalfDay) lateMarksCount += 1;
      } else if (['On Time', 'Late Mark', 'Holiday Work', 'Regularized'].includes(doc.status)) {
        presentDays += 1;
        if (doc.status === 'On Time' || doc.status === 'Regularized') onTimeDays += 1;
        if (doc.status === 'Late Mark') lateMarksCount += 1;
      }

      totalNetMins += Number(calc.netWorkMinutes || Math.round((calc.secondsElapsed || 0) / 60));
      overtimeMinsTotal += Number(calc.overtimeMinutes || 0);
    }

    const totalRecords = docs.length;
    const avgMins = totalRecords > 0 ? Math.round(totalNetMins / totalRecords) : 0;
    const scorePct = totalRecords > 0 ? Math.min(100, Math.round((presentDays / totalRecords) * 1000) / 10) : 100.0;
    const perHalfDay = policy.lateMarksPerHalfDay || 3;
    const remainderLate = lateMarksCount % perHalfDay;

    res.status(200).json({
      success: true,
      data: {
        month: req.query.month || currentMonthPrefix,
        totalLoggedDays: totalRecords,
        presentDays,
        onTimeDays,
        lateMarksCount,
        halfDaysCount,
        absentDays,
        missedOutDays,
        pendingRegularizations,
        graceUsedCount,
        avgWorkHoursFormatted: totalRecords > 0 ? formatDurationHHMM(avgMins) : '00h 00m',
        avgWorkMinutes: avgMins,
        attendanceScorePct: scorePct,
        overtimeHoursFormatted: formatDurationHHMM(overtimeMinsTotal),
        lateMarksPerHalfDay: perHalfDay,
        lateCycleUsed: remainderLate,
        nextLateTriggersHalfDay: lateMarksCount > 0 && remainderLate === perHalfDay - 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's today punch state, break breakdown & policy
// @route   GET /api/attendance/today
// @access  Private
const getTodayStatus = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStr = getLocalDateStr(now);
    const policy = await getOrCreatePolicy();

    await markMissedPastRecords({ employeeCode: req.user.employeeCode });

    const attendance = await Attendance.findOne({
      employeeCode: req.user.employeeCode,
      date: todayStr,
    });

    const dayContext = await resolveDayContext(req.user.employeeCode, req.user.branchId, todayStr);
    const monthPrefix = todayStr.slice(0, 7);
    const priorLateCount = await getMonthPriorLateCount(req.user.employeeCode, monthPrefix, todayStr);
    const branch = await Branch.findOne({ branchId: req.user.branchId }).select('coordinates name').lean();
    const workMode = req.user.workMode || 'On-Site';

    if (!attendance) {
      return res.status(200).json({
        success: true,
        isClockedIn: false,
        currentState: 'NOT_STARTED',
        monthlyLateCount: priorLateCount,
        workMode,
        branchCoordinates: branch?.coordinates || null,
        dayContext,
        policy: {
          ...policy.toObject(),
          shiftStartFormatted: to12Hour(policy.shiftStartTime),
          shiftEndFormatted: to12Hour(policy.shiftEndTime),
        },
        data: null,
      });
    }

    const calc = recalculateAttendanceMetrics(attendance.toObject(), policy, {
      now,
      priorLateCount,
    });

    const isClockedIn = ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'].includes(calc.currentState);

    res.status(200).json({
      success: true,
      isClockedIn,
      currentState: calc.currentState,
      monthlyLateCount: priorLateCount,
      workMode,
      branchCoordinates: branch?.coordinates || null,
      dayContext,
      policy: {
        ...policy.toObject(),
        shiftStartFormatted: to12Hour(policy.shiftStartTime),
        shiftEndFormatted: to12Hour(policy.shiftEndTime),
      },
      data: {
        ...attendance.toObject(),
        ...calc,
        isClockedIn,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Core shared punch execution engine (used by both Web/GPS Portal & Hardware Biometric Webhook)
const executePunchForUser = async ({
  user,
  action = 'BIOMETRIC_SCAN',
  deviceType = 'Web Portal',
  note = '',
  forceEarlyExit = false,
  punchDate = new Date(),
  gateLocation = '',
}) => {
  if (user?.status === 'Inactive' || user?.status === 'Terminated') {
    const err = new Error('Account deactivated. Attendance punches are disabled.');
    err.statusCode = 403;
    throw err;
  }
  const now = punchDate instanceof Date && !isNaN(punchDate.getTime()) ? punchDate : new Date();
  const todayStr = getLocalDateStr(now);
  const nowTime = formatTime12(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const effectiveLocation = gateLocation || user.branchName;
  const policy = await getOrCreatePolicy();

  let attendance = await Attendance.findOne({
    employeeCode: user.employeeCode,
    date: todayStr,
  }).sort({ createdAt: -1 });

  const monthPrefix = todayStr.slice(0, 7);
  const priorLateCount = await getMonthPriorLateCount(user.employeeCode, monthPrefix, todayStr);
  const dayContext = await resolveDayContext(user.employeeCode, user.branchId, todayStr);

  if (dayContext.isHolidayToday && !attendance) {
    return {
      httpStatus: 403,
      body: {
        success: false,
        holidayBlocked: true,
        holidayName: dayContext.holidayName,
        message: `Today is an official Holiday (${dayContext.holidayName}). Attendance punch is closed — enjoy your paid day off!`,
      },
    };
  }

  // =========================================================================
  // CASE 1: FIRST PUNCH IN OF THE DAY
  // =========================================================================
  if (!attendance) {
    if (action !== 'WORK_IN' && action !== 'BIOMETRIC_SCAN') {
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: 'Please record your Shift Check-In before taking breaks or punching out.',
        },
      };
    }

    if (dayContext.leaveContext === 'Full Day Leave') {
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: `You have an Approved Full-Day Leave (${dayContext.activeLeave?.leaveType}) active today. Contact HR to revoke leave before checking in.`,
        },
      };
    }

    const shiftStartMins = parseTimeToMinutes(policy.shiftStartTime) ?? 9 * 60 + 30;
    const earliestMins = shiftStartMins - (policy.earliestPunchInMinsBefore ?? 120);
    const maxLateMins = shiftStartMins + (policy.maxLateCutoffMinutes ?? 300);

    if (nowMins < earliestMins) {
      const openHr = `${String(Math.floor(earliestMins / 60)).padStart(2, '0')}:${String(earliestMins % 60).padStart(2, '0')}`;
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: `Punch-In window is not open yet. Check-in starts ${policy.earliestPunchInMinsBefore} mins before shift (${to12Hour(openHr)}).`,
        },
      };
    }

    if (
      dayContext.leaveContext !== 'Half Day - First Half' &&
      dayContext.leaveContext !== 'Holiday Working' &&
      dayContext.leaveContext !== 'Week-Off Working' &&
      nowMins > maxLateMins
    ) {
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: 'Latest check-in cutoff for today has passed. Please submit an Attendance Regularization request.',
        },
      };
    }

    attendance = new Attendance({
      userId: user._id,
      employeeCode: user.employeeCode,
      name: user.name,
      avatar: user.avatar,
      department: user.department,
      branchId: user.branchId,
      branchName: user.branchName,
      date: todayStr,
      firstIn: nowTime,
      lastOut: 'Active on Duty',
      shiftStart: to12Hour(policy.shiftStartTime),
      shiftEnd: to12Hour(policy.shiftEndTime),
      leaveContext: dayContext.leaveContext,
      currentState: 'WORKING',
      deviceType,
      punchLogs: [
        {
          time: nowTime,
          type: 'IN',
          category: 'WORK_IN',
          note: note || (dayContext.isHolidayToday ? `${dayContext.holidayName} Duty` : 'Shift Check-In'),
          device: deviceType,
          location: effectiveLocation,
          timestamp: now,
        },
      ],
    });

    const calc = recalculateAttendanceMetrics(attendance.toObject(), policy, { now, priorLateCount });
    Object.assign(attendance, calc);
    await attendance.save();

    let msg = `Punch In at ${nowTime}: On Time!`;
    if (calc.graceUsed) {
      msg = `Punch In at ${nowTime}: Marked On Time (within ${policy.graceMinutes}m grace window).`;
    } else if (calc.latePenaltyHalfDay) {
      msg = `Punch In at ${nowTime}: 3rd Monthly Late Mark (${calc.lateMins}m late) — Half Day triggered per policy.`;
    } else if (calc.status === 'Late Mark') {
      const usedInCycle = calc.cumulativeLateCount % (policy.lateMarksPerHalfDay || 3);
      msg = `Punch In at ${nowTime}: Late Mark (${calc.lateMins}m late • ${usedInCycle}/${policy.lateMarksPerHalfDay} in monthly cycle).`;
    } else if (calc.status === 'Half Day') {
      msg = `Punch In at ${nowTime}: Arrived after ${policy.lateMarkCutoffMinutes}m cutoff — Marked Half Day.`;
    } else if (calc.status === 'Holiday Work') {
      msg = `Punch In at ${nowTime}: ${dayContext.holidayName} Working recorded.`;
    }

    return {
      httpStatus: 200,
      body: {
        success: true,
        message: msg,
        isClockedIn: true,
        currentState: 'WORKING',
        data: { ...attendance.toObject(), isClockedIn: true },
      },
    };
  }

  // =========================================================================
  // CASE 2: SUBSEQUENT PUNCHES (Breaks, Courier/Quick Exit, Official Duty, Resume, End Shift)
  // =========================================================================
  const logs = attendance.punchLogs || [];
  const lastLog = logs[logs.length - 1];

  if (lastLog && lastLog.timestamp) {
    const diffSecs = Math.floor((now.getTime() - new Date(lastLog.timestamp).getTime()) / 1000);
    if (action === 'BIOMETRIC_SCAN' && diffSecs >= 0 && diffSecs < (policy.duplicateScanCooldownSeconds ?? 180)) {
      const waitLeft = (policy.duplicateScanCooldownSeconds ?? 180) - diffSecs;
      return {
        httpStatus: 400,
        body: {
          success: false,
          ignoredDuplicate: true,
          message: `Duplicate scan ignored (${waitLeft}s anti-double-tap cooldown active). Use Quick Exit button on portal if stepping out intentionally.`,
        },
      };
    }
    if (action !== 'BIOMETRIC_SCAN' && !forceEarlyExit && diffSecs >= 0 && diffSecs < 10) {
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: 'Please wait a few seconds before recording another punch event.',
        },
      };
    }
  }

  const currentCalc = recalculateAttendanceMetrics(attendance.toObject(), policy, { now, priorLateCount });
  const state = currentCalc.currentState;

  let resolvedAction = action;
  if (action === 'BIOMETRIC_SCAN') {
    if (state === 'WORKING') {
      resolvedAction = nowMins >= 12 * 60 + 15 && nowMins <= 15 * 60 ? 'LUNCH_OUT' : 'QUICK_OUT';
    } else if (state === 'ON_LUNCH') {
      resolvedAction = 'LUNCH_IN';
    } else if (state === 'ON_QUICK_BREAK') {
      resolvedAction = 'QUICK_IN';
    } else if (state === 'ON_OFFICIAL_DUTY') {
      resolvedAction = 'OFFICIAL_IN';
    } else if (state === 'SHIFT_ENDED') {
      resolvedAction = 'RESUME_IN';
    }
  }

  let successMsg = '';

  if (['LUNCH_OUT', 'QUICK_OUT', 'OFFICIAL_OUT', 'WORK_OUT'].includes(resolvedAction)) {
    if (state !== 'WORKING') {
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: 'You are not currently clocked in at work. Resume work first before starting another exit.',
        },
      };
    }

    if (resolvedAction === 'WORK_OUT') {
      const spanMins = currentCalc.grossMinutes;
      if (spanMins < (policy.minStayBeforeEndDayMinutes ?? 30) && !forceEarlyExit) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            message: `Minimum ${policy.minStayBeforeEndDayMinutes} mins stay required before Final Shift Punch Out. For stepping out briefly, use Lunch or Quick Gate Exit.`,
          },
        };
      }

      const fullDayMins = Math.round((policy.fullDayMinHours ?? 8) * 60);
      if (
        attendance.leaveContext === 'None' &&
        currentCalc.netWorkMinutes < fullDayMins &&
        !forceEarlyExit
      ) {
        return {
          httpStatus: 200,
          body: {
            success: false,
            requiresConfirmation: true,
            netWorkMinutes: currentCalc.netWorkMinutes,
            requiredMinutes: fullDayMins,
            message: `You have logged ${formatDurationHHMM(currentCalc.netWorkMinutes)} out of ${policy.fullDayMinHours}h required. Ending shift now will mark Half Day / Short Hours.`,
          },
        };
      }
    }

    const defaultNotes = {
      LUNCH_OUT: 'Lunch Break Started',
      QUICK_OUT: 'Quick Gate Exit (Courier / Errand)',
      OFFICIAL_OUT: 'Official Out-Duty / Client Task',
      WORK_OUT: 'Shift Completed / Final Punch Out',
    };

    attendance.punchLogs.push({
      time: nowTime,
      type: 'OUT',
      category: resolvedAction,
      note: note || defaultNotes[resolvedAction],
      device: deviceType,
      location: effectiveLocation,
      timestamp: now,
    });

    const lastOutLabels = {
      LUNCH_OUT: 'On Lunch Break',
      QUICK_OUT: 'Quick Exit (Courier/Gate)',
      OFFICIAL_OUT: 'Official Out-Duty',
      WORK_OUT: nowTime,
    };
    attendance.lastOut = lastOutLabels[resolvedAction];

    const updatedCalc = recalculateAttendanceMetrics(attendance.toObject(), policy, {
      now,
      priorLateCount,
      isShiftEndedOverride: resolvedAction === 'WORK_OUT',
    });
    Object.assign(attendance, updatedCalc);
    await attendance.save();

    if (resolvedAction === 'LUNCH_OUT') {
      successMsg = `Lunch Break started at ${nowTime} (${policy.lunchAllowanceMinutes}m paid allowance).`;
    } else if (resolvedAction === 'QUICK_OUT') {
      successMsg = `Quick Gate Exit (Courier/Errand) logged at ${nowTime} (${policy.quickExitAllowanceMinutes}m paid).`;
    } else if (resolvedAction === 'OFFICIAL_OUT') {
      successMsg = `Official Out-Duty logged at ${nowTime} (100% counted as working hours).`;
    } else {
      successMsg = `Shift Ended at ${nowTime} • Net Work: ${updatedCalc.totalHours} • Status: ${updatedCalc.status}`;
    }

    return {
      httpStatus: 200,
      body: {
        success: true,
        message: successMsg,
        isClockedIn: resolvedAction !== 'WORK_OUT',
        currentState: updatedCalc.currentState,
        data: { ...attendance.toObject(), isClockedIn: resolvedAction !== 'WORK_OUT' },
      },
    };
  }

  if (['LUNCH_IN', 'QUICK_IN', 'OFFICIAL_IN', 'RESUME_IN', 'WORK_IN'].includes(resolvedAction)) {
    if (state === 'WORKING') {
      return {
        httpStatus: 400,
        body: {
          success: false,
          message: 'You are already clocked in and actively working.',
        },
      };
    }

    let finalInCat = resolvedAction;
    if (state === 'ON_LUNCH') finalInCat = 'LUNCH_IN';
    else if (state === 'ON_QUICK_BREAK') finalInCat = 'QUICK_IN';
    else if (state === 'ON_OFFICIAL_DUTY') finalInCat = 'OFFICIAL_IN';
    else finalInCat = 'RESUME_IN';

    const inNotes = {
      LUNCH_IN: 'Returned from Lunch Break',
      QUICK_IN: 'Returned from Quick Gate Exit / Courier',
      OFFICIAL_IN: 'Returned from Official Duty',
      RESUME_IN: 'Shift Re-opened / Back on Duty',
    };

    attendance.punchLogs.push({
      time: nowTime,
      type: 'IN',
      category: finalInCat,
      note: note || inNotes[finalInCat],
      device: deviceType,
      location: effectiveLocation,
      timestamp: now,
    });

    attendance.lastOut = 'Active on Duty';
    const updatedCalc = recalculateAttendanceMetrics(attendance.toObject(), policy, { now, priorLateCount });
    Object.assign(attendance, updatedCalc);
    await attendance.save();

    if (updatedCalc.excessBreakMinutes > 0 && (finalInCat === 'LUNCH_IN' || finalInCat === 'QUICK_IN')) {
      successMsg = `Resumed Work at ${nowTime}. Note: ${updatedCalc.excessBreakMinutes}m excess break exceeded paid limit.`;
    } else {
      successMsg = `Welcome back to work at ${nowTime}!`;
    }

    return {
      httpStatus: 200,
      body: {
        success: true,
        message: successMsg,
        isClockedIn: true,
        currentState: 'WORKING',
        data: { ...attendance.toObject(), isClockedIn: true },
      },
    };
  }

  return {
    httpStatus: 400,
    body: {
      success: false,
      message: `Unsupported punch action: ${action}`,
    },
  };
};

// @desc    Full Workflow Punch Engine (Work In, Lunch Out/In, Quick Gate/Courier Out/In, Official Out/In, Final Work Out)
// @route   POST /api/attendance/punch
// @access  Private
const punchToggle = async (req, res, next) => {
  try {
    const {
      action = 'BIOMETRIC_SCAN',
      deviceType = 'Web Portal',
      note = '',
      forceEarlyExit = false,
      latitude,
      longitude,
      faceDescriptor,
      faceSnapshotBase64,
      fingerprintVerified = false,
    } = req.body || {};

    const activePolicy = await getOrCreatePolicy();
    const bioPolicy = activePolicy?.biometricPolicy || {};
    const isMobileDevice = deviceType === 'Mobile GPS Punch' || deviceType === 'Mobile App';
    // Security: NEVER trust client-supplied 'Biometric Gate' on user-facing /punch endpoint;
    // real hardware terminals MUST authenticate via /api/attendance/biometric-webhook with Device API Key.
    const isBiometricHardware = false;
    const faceUser = await User.findById(req.user._id).select('+faceDescriptor').lean();
    const userFaceDesc = faceUser?.faceDescriptor || [];
    const hasEnrolledFace = Array.isArray(userFaceDesc) && userFaceDesc.length >= 64;

    if (!isBiometricHardware) {
      const needsFace =
        (isMobileDevice && bioPolicy.requireFaceForMobilePunch !== false) ||
        (!isMobileDevice && bioPolicy.requireFaceForWebPunch !== false);

      if (needsFace) {
        if (!hasEnrolledFace) {
          return res.status(400).json({
            success: false,
            faceEnrollmentRequired: true,
            message: 'Face ID not enrolled yet! Register your face first before punching.',
          });
        }

        let liveDesc = null;
        if (Array.isArray(faceDescriptor) && faceDescriptor.length >= 64) {
          liveDesc = faceDescriptor;
        } else if (typeof faceSnapshotBase64 === 'string' && faceSnapshotBase64.length > 30) {
          const extracted = await extractDescriptorFromBase64(faceSnapshotBase64);
          if (!extracted.detected || !Array.isArray(extracted.descriptor)) {
            return res.status(400).json({
              success: false,
              noFaceDetected: true,
              message: 'No human face detected in camera! Point the camera directly at your face in good lighting.',
            });
          }
          liveDesc = extracted.descriptor;
        } else {
          return res.status(400).json({
            success: false,
            faceRequired: true,
            message: 'AI Face Scan required! Please scan your face to verify identity before punching.',
          });
        }

        const check = verifyFaceDescriptor(
          userFaceDesc,
          liveDesc,
          Math.min(0.48, Number(bioPolicy.faceMatchThreshold || 0.48))
        );
        if (!check.matched) {
          return res.status(403).json({
            success: false,
            faceMismatch: true,
            confidencePct: check.confidencePct,
            message: `Face Scan Mismatch (${check.confidencePct}% match)! Your face does not match the enrolled employee profile.`,
          });
        }
      }
    }

    const workMode = req.user.workMode || 'On-Site';
    let gateLocation = req.user.branchName;

    // Security: Official Out-Duty is the only user-initiated punch action that bypasses office radius.
    const skipGeofence = action === 'OFFICIAL_OUT';

    if (!skipGeofence) {
      if (workMode === 'WFH') {
        const hasCoords = latitude !== undefined && longitude !== undefined && !isNaN(Number(latitude)) && !isNaN(Number(longitude));
        gateLocation = hasCoords
          ? `${req.user.branchName} (WFH • GPS ${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)})`
          : `${req.user.branchName} (WFH Remote)`;
      } else {
        const branch = await Branch.findOne({ branchId: req.user.branchId }).lean();
        const policy = await getOrCreatePolicy();
        const targetLat = branch?.coordinates?.latitude;
        const targetLng = branch?.coordinates?.longitude;
        const allowedRadius = Number(branch?.coordinates?.radiusMeters || policy.gpsRadiusMeters || 150);

        if (targetLat !== undefined && targetLat !== null && targetLng !== undefined && targetLng !== null) {
          const latNum = Number(latitude);
          const lngNum = Number(longitude);
          if (latitude === undefined || longitude === undefined || isNaN(latNum) || isNaN(lngNum)) {
            return res.status(400).json({
              success: false,
              geofenceBlocked: true,
              message: `Location permission required! Allow GPS access in your browser to punch from Web Portal (${allowedRadius}m radius around ${req.user.branchName}).`,
            });
          }

          const distMeters = calculateDistanceMeters(latNum, lngNum, targetLat, targetLng);
          const distLabel = distMeters >= 1000 ? `${(distMeters / 1000).toFixed(2)} km` : `${distMeters}m`;

          if (distMeters > allowedRadius) {
            if (workMode === 'Hybrid') {
              gateLocation = `${req.user.branchName} (Hybrid Remote • ${distLabel} from office)`;
            } else {
              return res.status(400).json({
                success: false,
                geofenceBlocked: true,
                distanceMeters: distMeters,
                allowedRadius,
                message: `Punch Declined: You are ${distLabel} away from ${req.user.branchName} (allowed range: ${allowedRadius}m). Move inside office premises, use Physical Biometric Gate, or ask HR for WFH mode.`,
              });
            }
          } else {
            gateLocation = `${req.user.branchName} (GPS Verified • ${distMeters}m from gate)`;
          }
        }
      }
    }

    const result = await executePunchForUser({
      user: req.user,
      action,
      deviceType,
      note,
      forceEarlyExit,
      punchDate: new Date(),
      gateLocation,
    });

    return res.status(result.httpStatus).json(result.body);
  } catch (error) {
    next(error);
  }
};

// @desc    Employee submits Attendance Regularization request (existing record OR missed date)
// @route   POST /api/attendance/:id/regularize  OR  POST /api/attendance/regularize
// @access  Private
const submitRegularization = async (req, res, next) => {
  try {
    const {
      requestType = 'Late Mark Waiver',
      requestedFirstIn = '',
      requestedLastOut = '',
      reason = '',
      date,
    } = req.body || {};

    if (!reason || String(reason).trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid justification (at least 5 characters).',
      });
    }

    let attendance = null;
    if (req.params.id) {
      attendance = await Attendance.findById(req.params.id);
    } else if (date) {
      attendance = await Attendance.findOne({ employeeCode: req.user.employeeCode, date });
      if (!attendance) {
        const policy = await getOrCreatePolicy();
        attendance = await Attendance.create({
          userId: req.user._id,
          employeeCode: req.user.employeeCode,
          name: req.user.name,
          avatar: req.user.avatar,
          department: req.user.department,
          branchId: req.user.branchId,
          branchName: req.user.branchName,
          date,
          firstIn: '--',
          lastOut: 'Missed Punch-Out',
          shiftStart: to12Hour(policy.shiftStartTime),
          shiftEnd: to12Hour(policy.shiftEndTime),
          currentState: 'MISSED_OUT',
          status: 'Missed Out',
          statusBadge: getStatusBadge('Missed Out'),
          deviceType: 'Web Portal',
        });
      }
    }

    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance record not found.' });
    }

    if (attendance.employeeCode !== req.user.employeeCode) {
      return res.status(403).json({ success: false, message: 'Not authorized to regularize another employee.' });
    }

    const cleanReqIn = String(requestedFirstIn || '').trim();
    const cleanReqOut = String(requestedLastOut || '').trim();
    const isMeaningful = (v) => v && v !== '--' && v !== 'Missed Punch-Out' && v !== 'Active on Duty';
    attendance.regularization = {
      status: 'Pending',
      requestType,
      requestedFirstIn: isMeaningful(cleanReqIn) ? cleanReqIn : String(attendance.firstIn || '--').trim(),
      requestedLastOut: isMeaningful(cleanReqOut) ? cleanReqOut : String(attendance.lastOut || '--').trim(),
      reason: String(reason).trim(),
      requestedAt: new Date(),
      reviewedBy: '',
      reviewRemarks: '',
    };

    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Regularization request sent to Branch Admin / HR for approval!',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin Approves / Rejects Regularization OR Direct Admin Adjustment
// @route   PUT /api/attendance/:id/regularize-review
// @access  Private (Super Admin & Branch Admin)
const reviewRegularization = async (req, res, next) => {
  try {
    const {
      decision = 'Approved',
      adjustedFirstIn,
      adjustedLastOut,
      overrideStatus = 'Regularized',
      reviewRemarks = '',
    } = req.body || {};

    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance record not found.' });
    }

    if (
      String(attendance.userId || attendance.employeeId || '') === String(req.user._id || req.user.id) ||
      attendance.employeeCode === req.user.employeeCode
    ) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: You cannot review your own attendance regularization.',
      });
    }

    const applicant = await User.findOne(
      attendance.userId || attendance.employeeId
        ? { _id: attendance.userId || attendance.employeeId }
        : { employeeCode: attendance.employeeCode }
    )
      .select('role')
      .lean();
    if (applicant?.role === 'branch_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Only Super Admin can review a Branch Admin regularization request.',
      });
    }

    if (req.user.role === 'branch_admin' && attendance.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot review attendance outside your branch.' });
    }

    const policy = await getOrCreatePolicy();
    const reviewer = (req.user && req.user.name) || 'Admin';

    if (decision === 'Rejected') {
      attendance.regularization = {
        ...(attendance.regularization || {}),
        status: 'Rejected',
        reviewedBy: reviewer,
        reviewRemarks: String(reviewRemarks || 'Request declined by HR/Admin').trim(),
        reviewedAt: new Date(),
      };
      await attendance.save();

      return res.status(200).json({
        success: true,
        message: `Regularization request rejected for ${attendance.name}.`,
        data: attendance,
      });
    }

    // Approved / Direct Admin Regularization (preserve real timestamps unless Admin explicitly overrides)
    const isStillActiveShift = ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'].includes(
      attendance.currentState
    );
    const finalFirstIn = String(
      adjustedFirstIn || attendance.firstIn || attendance.regularization?.requestedFirstIn || to12Hour(policy.shiftStartTime)
    ).trim();
    const rawLastOut = String(
      adjustedLastOut || attendance.lastOut || attendance.regularization?.requestedLastOut || to12Hour(policy.shiftEndTime)
    ).trim();

    let finalLastOut = String(attendance.lastOut || rawLastOut || 'Active on Duty').trim();

    if (
      isStillActiveShift &&
      (!adjustedLastOut || rawLastOut === 'Active on Duty' || rawLastOut === 'Missed Punch-Out')
    ) {
      // Late Mark Waiver while employee is still on active shift: waive late penalty without ending their shift
      attendance.firstIn = finalFirstIn;
      attendance.lateMins = 0;
      attendance.graceUsed = false;
      attendance.latePenaltyHalfDay = false;
      attendance.status = overrideStatus || 'Regularized';
      attendance.statusBadge = getStatusBadge(attendance.status);
    } else {
      finalLastOut =
        rawLastOut === 'Active on Duty' || rawLastOut === 'Missed Punch-Out' || !rawLastOut || rawLastOut === '--'
          ? to12Hour(policy.shiftEndTime)
          : rawLastOut;

      const inMins = parseTimeToMinutes(finalFirstIn);
      const outMins = parseTimeToMinutes(finalLastOut);
      let netMins = attendance.netWorkMinutes || 0;

      if (inMins !== null && outMins !== null && outMins > inMins) {
        const gross = outMins - inMins;
        const isBreakFix =
          attendance.regularization?.requestType === 'Break Excess / Time Fix' ||
          overrideStatus === 'Regularized' ||
          overrideStatus === 'On Time';
        const lunchDeduct = isBreakFix ? 0 : Number(attendance.excessBreakMinutes || 0);
        if (isBreakFix) {
          attendance.excessBreakMinutes = 0;
        }
        netMins = Math.max(0, gross - lunchDeduct);
      }

      attendance.firstIn = finalFirstIn;
      attendance.lastOut = finalLastOut;
      attendance.currentState = 'SHIFT_ENDED';
      attendance.netWorkMinutes = netMins;
      attendance.secondsElapsed = netMins * 60;
      attendance.totalHours = formatDurationHHMM(netMins);
      attendance.lateMins = 0;
      attendance.graceUsed = false;
      attendance.latePenaltyHalfDay = false;
      attendance.status = overrideStatus || 'Regularized';
      attendance.statusBadge = getStatusBadge(attendance.status);
    }

    attendance.regularization = {
      ...(attendance.regularization || {}),
      status: 'Approved',
      requestType: attendance.regularization?.requestType || 'Late Mark Waiver',
      requestedFirstIn: attendance.firstIn,
      requestedLastOut: attendance.lastOut,
      reason: attendance.regularization?.reason || reviewRemarks || 'Admin Regularized',
      reviewedBy: reviewer,
      reviewRemarks: String(reviewRemarks || 'Verified & Approved').trim(),
      reviewedAt: new Date(),
    };

    await attendance.save();

    res.status(200).json({
      success: true,
      message: `Attendance regularized for ${attendance.name} (${finalFirstIn} - ${finalLastOut}).`,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Super Admin bulk shift-end / punch-out all currently active staff cleanly
// @route   POST /api/attendance/force-punch-out-all
// @access  Private (Super Admin)
const forcePunchOutAllActive = async (req, res, next) => {
  try {
    const policy = await getOrCreatePolicy();
    const now = new Date();
    const todayStr = getLocalDateStr(now);
    const outLabel = formatTime12(now);
    const branchId = req.body?.branchId;

    const query = {
      date: todayStr,
      currentState: { $in: ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'] },
    };
    if (branchId && branchId !== 'all') {
      query.branchId = branchId;
    }

    const activeRecords = await Attendance.find(query);
    let closedCount = 0;

    for (const doc of activeRecords) {
      if (!Array.isArray(doc.punchLogs)) doc.punchLogs = [];
      const lastLog = doc.punchLogs[doc.punchLogs.length - 1];
      if (lastLog && lastLog.type !== 'WORK_OUT') {
        doc.punchLogs.push({
          type: 'WORK_OUT',
          timestamp: now,
          timeLabel: outLabel,
          deviceType: 'Admin Force-Out',
          note: 'Closed via Admin Force Punch-Out',
        });
      }

      const calc = recalculateAttendanceMetrics(doc, policy, { now });
      doc.lastOut = outLabel;
      doc.currentState = 'SHIFT_ENDED';
      doc.isClockedIn = false;
      doc.netWorkMinutes = calc.netWorkMinutes;
      doc.secondsElapsed = calc.netWorkMinutes * 60;
      doc.totalHours = calc.totalHours;
      doc.lunchMinutes = calc.lunchMinutes;
      doc.quickExitMinutes = calc.quickExitMinutes;
      doc.officialDutyMinutes = calc.officialDutyMinutes;
      doc.excessBreakMinutes = calc.excessBreakMinutes;

      if (doc.status !== 'On Time' && doc.status !== 'Late Mark' && doc.status !== 'Regularized') {
        doc.status = calc.status || doc.status;
        doc.statusBadge = getStatusBadge(doc.status);
      }

      await doc.save();
      closedCount += 1;
    }

    res.status(200).json({
      success: true,
      count: closedCount,
      message:
        closedCount > 0
          ? `Successfully punched out ${closedCount} active employee(s) at ${outLabel}.`
          : 'No active clocked-in employees found for today.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPolicy,
  updatePolicy,
  getPunchLogs,
  getAttendanceSummary,
  punchToggle,
  executePunchForUser,
  getTodayStatus,
  submitRegularization,
  reviewRegularization,
  forcePunchOutAllActive,
};
