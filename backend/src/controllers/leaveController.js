const Leave = require('../models/Leave');
const User = require('../models/User');
const AttendancePolicy = require('../models/AttendancePolicy');
const Holiday = require('../models/Holiday');

const MONTH_SHORTS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const isWeeklyOffDate = (jsDate, weeklyOffRule = 'SUNDAY_ONLY') => {
  const dow = jsDate.getDay();
  if (dow === 0) return true;
  if (dow === 6) {
    if (weeklyOffRule === 'SAT_SUN') return true;
    if (weeklyOffRule === 'ALT_SAT_SUN') {
      const nth = Math.ceil(jsDate.getDate() / 7);
      return nth === 2 || nth === 4;
    }
  }
  return false;
};

const computeWorkingLeaveDays = async ({ startDate, endDate, branchId }) => {
  const policyDoc = await AttendancePolicy.findOne({ branchId: 'all' }).select('payrollPolicy.weeklyOffRule').lean();
  const weeklyOffRule = policyDoc?.payrollPolicy?.weeklyOffRule || 'SUNDAY_ONLY';

  const holidays = await Holiday.find({
    approvalStatus: { $in: ['Confirmed', null] },
    $or: [{ branchId: 'all' }, ...(branchId ? [{ branchId }] : [])],
  }).lean();

  const holidaySet = new Set();
  for (const h of holidays) {
    if (h.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(h.isoDate).trim())) {
      holidaySet.add(String(h.isoDate).trim());
      continue;
    }
    const mIdx = MONTH_SHORTS.indexOf(String(h.monthShort || '').toUpperCase());
    const dayNum = Number(h.date);
    if (h.year && mIdx >= 0 && Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31) {
      holidaySet.add(`${h.year}-${String(mIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`);
    }
  }

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate || startDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return { workingDays: 0, totalCalendarDays: 0, excludedDays: 0, invalidRange: true };
  }

  let workingDays = 0;
  let totalCalendarDays = 0;
  let excludedDays = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    totalCalendarDays += 1;
    const yyyy = cursor.getFullYear();
    const mm = String(cursor.getMonth() + 1).padStart(2, '0');
    const dd = String(cursor.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    if (isWeeklyOffDate(cursor, weeklyOffRule) || holidaySet.has(iso)) {
      excludedDays += 1;
    } else {
      workingDays += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return { workingDays, totalCalendarDays, excludedDays, invalidRange: false };
};

const getActiveLeavePolicy = async () => {
  const policyDoc = await AttendancePolicy.findOne({ branchId: 'all' }).lean();
  const lp = policyDoc?.leavePolicy || {};
  return {
    earnedPL: Number(lp.earnedPL ?? 12),
    casualCL: Number(lp.casualCL ?? 4),
    sickSL: Number(lp.sickSL ?? 3),
    compOffDefault: Number(lp.compOffDefault ?? 0),
    maternityPaternityDays: Number(lp.maternityPaternityDays ?? 84),
    maxConsecutiveDays: Number(lp.maxConsecutiveDays ?? 15),
    allowHalfDay: lp.allowHalfDay !== undefined ? Boolean(lp.allowHalfDay) : true,
    allowNegativeBalance: Boolean(lp.allowNegativeBalance),
    carryForwardEnabled: lp.carryForwardEnabled !== undefined ? Boolean(lp.carryForwardEnabled) : true,
    maxCarryForwardDays: Number(lp.maxCarryForwardDays ?? 6),
    leaveCategories:
      Array.isArray(lp.leaveCategories) && lp.leaveCategories.length > 0
        ? lp.leaveCategories
        : ['Casual Leave (CL)', 'Sick Leave (SL)', 'Earned Leave (PL)', 'Comp Off', 'Maternity/Paternity'],
  };
};

const normalizeLeaveType = (rawType) => {
  const trimmed = String(rawType || 'Casual Leave (CL)').trim();
  if (trimmed.toLowerCase() === 'compensatory off') return 'Comp Off';
  return trimmed;
};

// @desc    Get leave requests (Scoped by role: employee sees own, admin sees branch/all)
// @route   GET /api/leaves
// @access  Private
const getLeaves = async (req, res, next) => {
  try {
    const query = {};

    if (req.user.role === 'employee') {
      query.$or = [
        { employeeCode: req.user.employeeCode },
        { handoverCode: req.user.employeeCode },
      ];
    } else if (req.branchFilter) {
      query.branchId = req.branchFilter;
    }

    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    if (req.query.leaveType && req.query.leaveType !== 'all') {
      query.leaveType = req.query.leaveType;
    }

    const leaves = await Leave.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leaves.length,
      data: leaves,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for Time Off / Leave (Employee or Admin on behalf)
// @route   POST /api/leaves
// @access  Private
const applyLeave = async (req, res, next) => {
  try {
    const { startDate, endDate, days, reason, handoverCode, employeeName, employeeCode, department, branchId, branchName } = req.body;
    const leaveType = normalizeLeaveType(req.body.leaveType);
    const leavePolicy = await getActiveLeavePolicy();

    let user = await User.findById(req.user._id);
    const isAdmin = req.user.role === 'super_admin' || req.user.role === 'branch_admin';

    // If Admin submits leave on behalf of an employee, resolve target employee from DB if possible
    let targetUser = user;
    if (isAdmin && (employeeCode || employeeName)) {
      const matched = employeeCode
        ? await User.findOne({ employeeCode: String(employeeCode).trim().toUpperCase() })
        : await User.findOne({ name: new RegExp(`^${String(employeeName).trim()}$`, 'i') });
      if (matched) {
        targetUser = matched;
      }
    }

    const effectiveBranchId =
      req.user.role === 'branch_admin'
        ? req.user.branchId
        : (isAdmin && branchId && targetUser._id.equals(user._id) ? branchId : targetUser.branchId);

    const dayCalc = await computeWorkingLeaveDays({
      startDate,
      endDate: endDate || startDate,
      branchId: effectiveBranchId,
    });

    if (dayCalc.invalidRange) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid start and end date.',
      });
    }

    if (dayCalc.workingDays === 0) {
      return res.status(400).json({
        success: false,
        message: 'Selected date is a Weekly Off / Company Holiday, leave not required.',
      });
    }

    const sIso = String(startDate || '').slice(0, 10);
    const eIso = String(endDate || startDate || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sIso) || !/^\d{4}-\d{2}-\d{2}$/.test(eIso) || eIso < sIso) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid start and end dates in YYYY-MM-DD format.',
      });
    }

    // Prevent overlapping or duplicate Pending/Approved leave requests for the same employee
    const overlapping = await Leave.findOne({
      employeeCode: targetUser.employeeCode,
      status: { $in: ['Pending', 'Approved'] },
      startDate: { $lte: eIso },
      endDate: { $gte: sIso },
    }).lean();
    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: `Overlapping leave request already exists (${overlapping.startDate} to ${overlapping.endDate} • ${overlapping.status}).`,
      });
    }

    const isHalfDayReq = Number(days) === 0.5 && sIso === eIso;
    const requestedDays = isHalfDayReq ? 0.5 : dayCalc.workingDays;

    if (!leavePolicy.allowHalfDay && requestedDays % 1 !== 0) {
      return res.status(400).json({
        success: false,
        message: 'Half-day leave requests are disabled in current company Leave Policy.',
      });
    }

    if (leavePolicy.maxConsecutiveDays > 0 && requestedDays > leavePolicy.maxConsecutiveDays) {
      return res.status(400).json({
        success: false,
        message: `Leave Policy limit exceeded: maximum ${leavePolicy.maxConsecutiveDays} consecutive days permitted per request.`,
      });
    }

    // Balance guard against target employee's leaveQuotas unless negative balance is allowed or type is Special/LWP
    const q = targetUser?.leaveQuotas || {
      earnedPL: leavePolicy.earnedPL,
      casualCL: leavePolicy.casualCL,
      sickSL: leavePolicy.sickSL,
      compOff: leavePolicy.compOffDefault,
    };
    const ltLower = leaveType.toLowerCase();
    const isUnpaidOrSpecial =
      ltLower.includes('lwp') ||
      ltLower.includes('unpaid') ||
      ltLower.includes('loss of pay') ||
      ltLower.includes('maternity') ||
      ltLower.includes('paternity') ||
      ltLower.includes('bereavement') ||
      ltLower.includes('marriage');

    if (!leavePolicy.allowNegativeBalance && !isUnpaidOrSpecial) {
      let availableBucket = null;
      if (ltLower.includes('casual') || ltLower.includes('(cl)')) {
        availableBucket = Number(q.casualCL ?? 0);
      } else if (ltLower.includes('sick') || ltLower.includes('(sl)')) {
        availableBucket = Number(q.sickSL ?? 0);
      } else if (ltLower.includes('earned') || ltLower.includes('(pl)') || ltLower.includes('privilege')) {
        availableBucket = Number(q.earnedPL ?? 0);
      } else if (ltLower.includes('comp')) {
        availableBucket = Number(q.compOff ?? 0);
      }

      if (availableBucket !== null && requestedDays > availableBucket) {
        return res.status(400).json({
          success: false,
          message: `Insufficient ${leaveType} balance: ${availableBucket} day(s) remaining, but ${requestedDays} day(s) requested.`,
        });
      }
    }

    // Calculate badge color
    let typeBadge = 'bg-primary-subtle text-primary';
    if (ltLower.includes('casual')) typeBadge = 'bg-primary-subtle text-primary';
    else if (ltLower.includes('sick')) typeBadge = 'bg-danger-subtle text-danger';
    else if (ltLower.includes('earned')) typeBadge = 'bg-info-subtle text-info';
    else if (ltLower.includes('comp')) typeBadge = 'bg-purple-subtle text-purple';
    else typeBadge = 'bg-warning-subtle text-warning';

    const resolvedName = (isAdmin && employeeName && targetUser._id.equals(user._id)) ? employeeName.trim() : targetUser.name;
    const resolvedCode = (isAdmin && employeeCode && targetUser._id.equals(user._id))
      ? String(employeeCode).trim().toUpperCase()
      : (isAdmin && employeeName && targetUser._id.equals(user._id))
      ? `EMP-${Math.floor(1000 + Math.random() * 8999)}`
      : targetUser.employeeCode;
    const resolvedBranchId = req.user.role === 'branch_admin'
      ? req.user.branchId
      : (isAdmin && branchId && targetUser._id.equals(user._id) ? branchId : targetUser.branchId);
    const resolvedBranchName = req.user.role === 'branch_admin'
      ? req.user.branchName
      : (isAdmin && branchName && targetUser._id.equals(user._id) ? branchName : targetUser.branchName);

    const policyTotalAnnual =
      leavePolicy.earnedPL + leavePolicy.casualCL + leavePolicy.sickSL;
    const currentRemaining = targetUser.leaveQuotas
      ? Number(q.earnedPL ?? 0) + Number(q.casualCL ?? 0) + Number(q.sickSL ?? 0)
      : policyTotalAnnual;

    let resolvedHandoverCode = '';
    let resolvedHandoverName = '';
    let resolvedHandoverStatus = 'None';
    if (handoverCode && String(handoverCode).trim()) {
      const cleanHandoverCode = String(handoverCode).trim().toUpperCase();
      if (cleanHandoverCode === targetUser.employeeCode) {
        return res.status(400).json({
          success: false,
          message: 'You cannot assign work handover to yourself.',
        });
      }
      const colleague = await User.findOne({ employeeCode: cleanHandoverCode }).select('employeeCode name').lean();
      if (!colleague) {
        return res.status(404).json({
          success: false,
          message: 'Selected handover colleague was not found.',
        });
      }
      resolvedHandoverCode = colleague.employeeCode;
      resolvedHandoverName = colleague.name;
      resolvedHandoverStatus = 'Pending';
    }

    const newLeave = await Leave.create({
      userId: targetUser._id,
      employeeCode: resolvedCode,
      name: resolvedName,
      avatar: targetUser.avatar,
      department: (isAdmin && department && targetUser._id.equals(user._id)) ? department : targetUser.department,
      branchId: resolvedBranchId,
      branchName: resolvedBranchName,
      leaveType,
      typeBadge,
      startDate,
      endDate: endDate || startDate,
      days: requestedDays,
      reason,
      handoverCode: resolvedHandoverCode,
      handoverName: resolvedHandoverName,
      handoverStatus: resolvedHandoverStatus,
      remainingQuota: currentRemaining,
      totalQuota: policyTotalAnnual || 19,
      status: 'Pending',
      appliedOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    });

    res.status(201).json({
      success: true,
      message: `Time-off request submitted successfully for ${resolvedName}.`,
      data: newLeave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or Reject leave request
// @route   PUT /api/leaves/:id/status
// @access  Private (Super Admin & Branch Admin)
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status, reviewRemarks } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Approved or Rejected' });
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    // Self-approval is strictly prohibited (schema stores owner in userId)
    const ownerUserId = leave.userId || leave.employeeId;
    if (String(ownerUserId) === String(req.user._id || req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: You cannot approve or reject your own leave request.',
      });
    }

    // Branch Admin leave requests can ONLY be approved/rejected by Super Admin
    const applicant = await User.findById(ownerUserId).select('role').lean();
    if (applicant?.role === 'branch_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Only Super Admin can approve or reject a Branch Admin leave request.',
      });
    }

    // Branch Admin can only approve leaves in their branch
    if (req.user.role === 'branch_admin' && leave.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: You can only approve leaves for your assigned branch',
      });
    }

    const previousStatus = leave.status;
    if (previousStatus === status) {
      return res.status(200).json({
        success: true,
        message: `Leave request is already ${status}.`,
        data: leave,
      });
    }

    // Atomic status transition guard to prevent double-click race deducting/refunding twice
    const updatedLeave = await Leave.findOneAndUpdate(
      { _id: leave._id, status: previousStatus },
      {
        $set: {
          status,
          reviewedBy: req.user.name,
          reviewRemarks: reviewRemarks || '',
        },
      },
      { new: true }
    );
    if (!updatedLeave) {
      return res.status(409).json({
        success: false,
        message: 'Leave status was updated concurrently. Please refresh and try again.',
      });
    }

    const adjustQuota = async (direction) => {
      const emp = await User.findOne({ employeeCode: updatedLeave.employeeCode });
      if (!emp || !emp.leaveQuotas) return;
      const ltLower = (updatedLeave.leaveType || '').toLowerCase();
      const delta = Number(updatedLeave.days || 1) * direction;
      if (ltLower.includes('casual') || ltLower.includes('(cl)')) {
        emp.leaveQuotas.casualCL = Math.max(0, Number(emp.leaveQuotas.casualCL || 0) + delta);
      } else if (ltLower.includes('sick') || ltLower.includes('(sl)')) {
        emp.leaveQuotas.sickSL = Math.max(0, Number(emp.leaveQuotas.sickSL || 0) + delta);
      } else if (ltLower.includes('earned') || ltLower.includes('(pl)') || ltLower.includes('privilege')) {
        emp.leaveQuotas.earnedPL = Math.max(0, Number(emp.leaveQuotas.earnedPL || 0) + delta);
      } else if (ltLower.includes('comp')) {
        emp.leaveQuotas.compOff = Math.max(0, Number(emp.leaveQuotas.compOff || 0) + delta);
      }
      emp.leaveQuotas.totalQuota = Math.max(
        0,
        Number(emp.leaveQuotas.earnedPL || 0) +
          Number(emp.leaveQuotas.casualCL || 0) +
          Number(emp.leaveQuotas.sickSL || 0)
      );
      await emp.save();
      updatedLeave.remainingQuota = emp.leaveQuotas.totalQuota;
      await updatedLeave.save();
    };

    // Deduct on approval, refund if an Approved leave is later Rejected
    if (status === 'Approved' && previousStatus !== 'Approved') {
      await adjustQuota(-1);
    } else if (previousStatus === 'Approved' && status === 'Rejected') {
      await adjustQuota(+1);
    }

    res.status(200).json({
      success: true,
      message: `Leave request has been ${status.toLowerCase()} successfully`,
      data: updatedLeave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee leave quotas & company leave policy
// @route   GET /api/leaves/balance
// @access  Private
const getLeaveBalance = async (req, res, next) => {
  try {
    const leavePolicy = await getActiveLeavePolicy();
    const isAdmin = req.user.role === 'super_admin' || req.user.role === 'branch_admin';

    let user = await User.findById(req.user._id);
    if (isAdmin && req.query.employeeCode) {
      const lookup = await User.findOne({
        employeeCode: String(req.query.employeeCode).trim().toUpperCase(),
      });
      if (lookup) user = lookup;
    }

    const q = user?.leaveQuotas || {
      earnedPL: leavePolicy.earnedPL,
      casualCL: leavePolicy.casualCL,
      sickSL: leavePolicy.sickSL,
      compOff: leavePolicy.compOffDefault,
    };
    const earnedPL = Number(q.earnedPL ?? 0);
    const casualCL = Number(q.casualCL ?? 0);
    const sickSL = Number(q.sickSL ?? 0);
    const compOff = Number(q.compOff ?? 0);

    const approvedLeaves = await Leave.find({
      employeeCode: user.employeeCode,
      status: 'Approved',
    }).lean();

    let availedPL = 0;
    let availedCL = 0;
    let availedSL = 0;
    for (const lv of approvedLeaves) {
      const days = Number(lv.days || 1);
      const t = (lv.leaveType || '').toLowerCase();
      if (t.includes('casual') || t.includes('(cl)')) availedCL += days;
      else if (t.includes('sick') || t.includes('(sl)')) availedSL += days;
      else if (t.includes('earned') || t.includes('(pl)')) availedPL += days;
    }

    const allocatedPL = leavePolicy.earnedPL;
    const allocatedCL = leavePolicy.casualCL;
    const allocatedSL = leavePolicy.sickSL;
    const totalRemaining = earnedPL + casualCL + sickSL;
    const annualDefaultTotal = allocatedPL + allocatedCL + allocatedSL;

    res.status(200).json({
      success: true,
      data: {
        earnedPL,
        casualCL,
        sickSL,
        compOff,
        availedPL,
        availedCL,
        availedSL,
        allocatedPL,
        allocatedCL,
        allocatedSL,
        totalRemaining,
        annualDefaultTotal,
        policy: leavePolicy,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Sync updated company Leave Policy annual quotas across all active staff balances
// @route   POST /api/leaves/sync-quotas
// @access  Private (Super Admin)
const syncLeaveQuotas = async (req, res, next) => {
  try {
    const leavePolicy = await getActiveLeavePolicy();
    const users = await User.find({});
    const approvedLeaves = await Leave.find({ status: 'Approved' }).lean();

    const availedByEmp = new Map();
    for (const lv of approvedLeaves) {
      const code = lv.employeeCode;
      if (!code) continue;
      if (!availedByEmp.has(code)) availedByEmp.set(code, { pl: 0, cl: 0, sl: 0 });
      const bucket = availedByEmp.get(code);
      const days = Number(lv.days || 1);
      const t = (lv.leaveType || '').toLowerCase();
      if (t.includes('casual') || t.includes('(cl)')) bucket.cl += days;
      else if (t.includes('sick') || t.includes('(sl)')) bucket.sl += days;
      else if (t.includes('earned') || t.includes('(pl)')) bucket.pl += days;
    }

    let updatedCount = 0;
    for (const u of users) {
      const availed = availedByEmp.get(u.employeeCode) || { pl: 0, cl: 0, sl: 0 };
      const nextPL = Math.max(0, leavePolicy.earnedPL - availed.pl);
      const nextCL = Math.max(0, leavePolicy.casualCL - availed.cl);
      const nextSL = Math.max(0, leavePolicy.sickSL - availed.sl);
      const nextTotal = nextPL + nextCL + nextSL;

      u.leaveQuotas = {
        earnedPL: nextPL,
        casualCL: nextCL,
        sickSL: nextSL,
        compOff: Number(u.leaveQuotas?.compOff ?? leavePolicy.compOffDefault ?? 0),
        totalQuota: nextTotal,
      };
      await u.save();
      updatedCount += 1;
    }

    res.status(200).json({
      success: true,
      updatedCount,
      message: `Synced annual leave quotas (${leavePolicy.earnedPL} PL / ${leavePolicy.casualCL} CL / ${leavePolicy.sickSL} SL) across ${updatedCount} employee account(s).`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Handover Colleague Accepts or Declines work handover assignment (strictly scoped to assigned colleague)
// @route   PUT /api/leaves/:id/handover
// @access  Private
const respondHandover = async (req, res, next) => {
  try {
    const { decision } = req.body || {};
    if (!['Accepted', 'Declined'].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: 'Decision must be Accepted or Declined.',
      });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    if (!leave.handoverCode || leave.handoverCode !== req.user.employeeCode) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Only the assigned handover colleague can respond to this handover.',
      });
    }

    leave.handoverStatus = decision;
    leave.handoverRespondedAt = new Date();
    await leave.save();

    res.status(200).json({
      success: true,
      message:
        decision === 'Accepted'
          ? `Handover accepted! ${leave.name}'s active tasks are now visible in your My Tasks.`
          : `Handover declined for ${leave.name}.`,
      data: leave,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaves, applyLeave, updateLeaveStatus, respondHandover, getLeaveBalance, syncLeaveQuotas };

