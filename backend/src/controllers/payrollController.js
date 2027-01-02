const Payroll = require('../models/Payroll');
const User = require('../models/User');
const Loan = require('../models/Loan');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Holiday = require('../models/Holiday');
const AttendancePolicy = require('../models/AttendancePolicy');
const {
  getCurrentCycleMonth,
  parseCycleMonth,
  extractPayrollPolicy,
  calculateEmployeePayrollForCycle,
} = require('../utils/payrollCalculator');

/**
 * Reconcile Attendance, Leaves, Holidays, Joining Proration & Loan EMI into Payroll records
 * for the requested cycleMonth. Skips Paid records; only overwrites Processing/On Hold when forceRecalculate=true.
 */
const reconcileCyclePayroll = async (cycleMonthStr, userFilter = {}, { forceRecalculate = false } = {}) => {
  const cycleMeta = parseCycleMonth(cycleMonthStr || getCurrentCycleMonth());
  const users = await User.find(userFilter).select('-password').lean();
  if (!users.length) return { cycleMonth: cycleMeta.cycleMonth, createdCount: 0, updatedCount: 0 };

  const codes = users.map((u) => u.employeeCode).filter(Boolean);
  const existingDocs = await Payroll.find({
    employeeCode: { $in: codes },
    cycleMonth: cycleMeta.cycleMonth,
  });

  const existingMap = new Map(existingDocs.map((e) => [e.employeeCode, e]));
  const targets = forceRecalculate
    ? users.filter((u) => u.employeeCode && existingMap.get(u.employeeCode)?.paymentStatus !== 'Paid')
    : users.filter(
        (u) =>
          u.employeeCode &&
          !existingMap.has(u.employeeCode) &&
          !['Inactive', 'Terminated'].includes(u.status)
      );

  if (!targets.length) {
    return { cycleMonth: cycleMeta.cycleMonth, createdCount: 0, updatedCount: 0 };
  }

  const targetCodes = targets.map((u) => u.employeeCode);
  const [policyDoc, attDocs, approvedLeaves, holidays, activeLoans] = await Promise.all([
    AttendancePolicy.findOne({ branchId: 'all' }).lean(),
    Attendance.find({
      employeeCode: { $in: targetCodes },
      date: { $regex: `^${cycleMeta.monthPrefix}` },
    }).lean(),
    Leave.find({
      employeeCode: { $in: targetCodes },
      status: 'Approved',
    }).lean(),
    Holiday.find({
      approvalStatus: { $in: ['Confirmed', null] },
      $or: [
        { year: cycleMeta.year, monthShort: cycleMeta.monthShort },
        { isoDate: { $regex: `^${cycleMeta.monthPrefix}` } },
      ],
    }).lean(),
    Loan.find({
      employeeCode: { $in: targetCodes },
      status: 'Active',
      autoPayrollDeduct: { $ne: false },
    }).lean(),
  ]);

  const pp = extractPayrollPolicy(policyDoc);
  const attByEmp = new Map();
  for (const doc of attDocs) {
    if (!attByEmp.has(doc.employeeCode)) attByEmp.set(doc.employeeCode, []);
    attByEmp.get(doc.employeeCode).push(doc);
  }
  const leavesByEmp = new Map();
  for (const lv of approvedLeaves) {
    if (!leavesByEmp.has(lv.employeeCode)) leavesByEmp.set(lv.employeeCode, []);
    leavesByEmp.get(lv.employeeCode).push(lv);
  }
  // Sum EMIs across all active auto-deduct loans per employee (fixes dropping 2nd+ active loan)
  const loanMap = new Map();
  for (const l of activeLoans) {
    const prev = loanMap.get(l.employeeCode);
    if (!prev) {
      loanMap.set(l.employeeCode, { ...l, monthlyEMI: Number(l.monthlyEMI || 0) });
    } else {
      prev.monthlyEMI = Number(prev.monthlyEMI || 0) + Number(l.monthlyEMI || 0);
    }
  }

  const docsToInsert = [];
  let updatedCount = 0;

  for (const u of targets) {
    const existingPayroll = existingMap.get(u.employeeCode) || null;
    const calc = calculateEmployeePayrollForCycle({
      user: u,
      cycleMeta,
      policyDoc,
      attendanceDocs: attByEmp.get(u.employeeCode) || [],
      approvedLeaves: leavesByEmp.get(u.employeeCode) || [],
      holidays,
      activeLoan: loanMap.get(u.employeeCode) || null,
      existingPayroll,
    });

    if (existingPayroll) {
      Object.assign(existingPayroll, {
        ...calc,
        designation: u.designation || existingPayroll.designation,
        department: u.department || existingPayroll.department,
        branchId: u.branchId || existingPayroll.branchId,
        branchName: u.branchName || existingPayroll.branchName,
        bankAccountMasked: u.bankDetails?.accountMasked || existingPayroll.bankAccountMasked || 'Bank Not Linked',
      });
      await existingPayroll.save();
      updatedCount += 1;
    } else {
      const initialStatus = pp.holdNoticePeriodSalaries && u.status === 'On Notice' ? 'On Hold' : 'Processing';
      docsToInsert.push({
        payrollId: `PAY-${Date.now().toString().slice(-4)}-${Math.floor(100 + Math.random() * 900)}`,
        userId: u._id,
        employeeCode: u.employeeCode,
        name: u.name,
        avatar: u.avatar || '',
        designation: u.designation || 'Specialist',
        department: u.department || 'Engineering',
        branchId: u.branchId || 'del_01',
        branchName: u.branchName || 'Regional Office',
        cycleMonth: cycleMeta.cycleMonth,
        ...calc,
        paymentStatus: initialStatus,
        bankAccountMasked: u.bankDetails?.accountMasked || 'Bank Not Linked',
      });
    }
  }

  if (docsToInsert.length > 0) {
    await Payroll.insertMany(docsToInsert, { ordered: false }).catch(() => {});
  }

  return {
    cycleMonth: cycleMeta.cycleMonth,
    createdCount: docsToInsert.length,
    updatedCount,
  };
};

// Backwards-compatible helper used across endpoints
const ensureCurrentMonthPayroll = async (userFilter = {}, cycleMonth = null) => {
  return reconcileCyclePayroll(cycleMonth || getCurrentCycleMonth(), userFilter, { forceRecalculate: false });
};

// @desc    Get monthly payroll ledger & KPI summary
// @route   GET /api/payroll
// @access  Private
const getPayrollLedger = async (req, res, next) => {
  try {
    const userFilter = {};
    if (req.user.role === 'employee') {
      userFilter.employeeCode = req.user.employeeCode;
    } else if (req.branchFilter) {
      userFilter.branchId = req.branchFilter;
    }

    const requestedCycle =
      req.query.cycleMonth && req.query.cycleMonth !== 'ALL' ? req.query.cycleMonth : getCurrentCycleMonth();
    await ensureCurrentMonthPayroll(userFilter, requestedCycle);

    const query = {};
    if (req.user.role === 'employee') {
      query.employeeCode = req.user.employeeCode;
    } else if (req.branchFilter) {
      query.branchId = req.branchFilter;
    }

    if (req.query.cycleMonth && req.query.cycleMonth !== 'ALL') {
      query.cycleMonth = req.query.cycleMonth;
    }

    if (req.query.paymentStatus && req.query.paymentStatus !== 'all') {
      query.paymentStatus = req.query.paymentStatus;
    }

    const records = await Payroll.find(query).sort({ createdAt: -1 });

    // Compute metrics
    const totalGross = records.reduce(
      (acc, r) => acc + (r.basicSalary + r.hraAllowance + r.specialAllowance + (r.overtimePay || 0) + (r.manualBonus || 0)),
      0
    );
    const totalDisbursed = records.filter((r) => r.paymentStatus === 'Paid').reduce((acc, r) => acc + r.netPayable, 0);
    const totalTaxes = records.reduce((acc, r) => acc + (r.pfDeduction + r.tdsDeduction), 0);
    const totalLoanRecovered = records.reduce((acc, r) => acc + r.loanEmiDeduction, 0);
    const totalLopDeduction = records.reduce((acc, r) => acc + (r.lopDeduction || 0) + (r.manualDeduction || 0), 0);

    res.status(200).json({
      success: true,
      count: records.length,
      metrics: {
        totalGross,
        totalDisbursed,
        totalTaxes,
        totalLoanRecovered,
        totalLopDeduction,
        paidCount: records.filter((r) => r.paymentStatus === 'Paid').length,
        processingCount: records.filter((r) => r.paymentStatus === 'Processing').length,
        onHoldCount: records.filter((r) => r.paymentStatus === 'On Hold').length,
      },
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Force recalculate all Processing/On Hold salaries from live Attendance, Leaves & LOP rules
// @route   POST /api/payroll/recalculate
// @access  Private (Super Admin & Branch Admin)
const recalculatePayrollCycle = async (req, res, next) => {
  try {
    const userFilter = {};
    if (req.branchFilter) {
      userFilter.branchId = req.branchFilter;
    } else if (req.user?.role === 'super_admin' && req.body?.branchId && req.body.branchId !== 'all') {
      userFilter.branchId = String(req.body.branchId);
    }
    const targetMonth = req.body?.cycleMonth && req.body.cycleMonth !== 'ALL' ? req.body.cycleMonth : getCurrentCycleMonth();
    const result = await reconcileCyclePayroll(targetMonth, userFilter, { forceRecalculate: true });

    res.status(200).json({
      success: true,
      message: `Synced attendance & LOP rules for ${result.cycleMonth}: ${result.updatedCount} updated, ${result.createdCount} generated (Paid records untouched).`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Override LOP days, Bonus/Deduction, or toggle On Hold status on a non-Paid payroll row
// @route   PUT /api/payroll/:id/adjust
// @access  Private (Super Admin & Branch Admin)
const adjustPayrollRecord = async (req, res, next) => {
  try {
    const record = await Payroll.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Payroll record not found' });
    }
    if (req.user.role === 'branch_admin' && record.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Cannot modify payroll outside your assigned branch',
      });
    }
    if (record.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit or hold an already Paid salary record.',
      });
    }

    const { paymentStatus, manualLopOverride, manualBonus, manualDeduction, adjustmentReason } = req.body || {};

    if (paymentStatus !== undefined) {
      if (!['Processing', 'On Hold'].includes(paymentStatus)) {
        return res.status(400).json({ success: false, message: 'Status override must be Processing or On Hold.' });
      }
      record.paymentStatus = paymentStatus;
    }
    if (manualLopOverride !== undefined) {
      if (manualLopOverride === null || manualLopOverride === '') {
        record.manualLopOverride = null;
      } else {
        const parsedLop = Number(manualLopOverride);
        if (!Number.isFinite(parsedLop) || parsedLop < 0) {
          return res.status(400).json({ success: false, message: 'Manual LOP override must be a valid non-negative number.' });
        }
        record.manualLopOverride = parsedLop;
      }
    }
    if (manualBonus !== undefined) {
      record.manualBonus = Math.max(0, Number(manualBonus) || 0);
    }
    if (manualDeduction !== undefined) {
      record.manualDeduction = Math.max(0, Number(manualDeduction) || 0);
    }
    if (adjustmentReason !== undefined) {
      record.adjustmentReason = String(adjustmentReason || '').trim();
    }

    const cycleMeta = parseCycleMonth(record.cycleMonth);
    const [user, policyDoc, attDocs, approvedLeaves, holidays, activeLoan] = await Promise.all([
      User.findOne({ employeeCode: record.employeeCode }).select('-password').lean(),
      AttendancePolicy.findOne({ branchId: 'all' }).lean(),
      Attendance.find({ employeeCode: record.employeeCode, date: { $regex: `^${cycleMeta.monthPrefix}` } }).lean(),
      Leave.find({ employeeCode: record.employeeCode, status: 'Approved' }).lean(),
      Holiday.find({
        $or: [
          { year: cycleMeta.year, monthShort: cycleMeta.monthShort },
          { isoDate: { $regex: `^${cycleMeta.monthPrefix}` } },
        ],
      }).lean(),
      Loan.findOne({ employeeCode: record.employeeCode, status: 'Active', autoPayrollDeduct: { $ne: false } }).lean(),
    ]);

    if (user) {
      const calc = calculateEmployeePayrollForCycle({
        user,
        cycleMeta,
        policyDoc,
        attendanceDocs: attDocs,
        approvedLeaves,
        holidays,
        activeLoan,
        existingPayroll: record,
      });
      Object.assign(record, calc);
    }

    await record.save();

    res.status(200).json({
      success: true,
      message: `Payroll updated for ${record.name} (${record.paymentStatus} • Net ₹${record.netPayable.toLocaleString('en-IN')}).`,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Bank Bulk NEFT/IMPS Payout Sheet data (full bankDetails for Processing payrolls)
// @route   GET /api/payroll/bank-payout-sheet
// @access  Private (Super Admin & Branch Admin)
const getBankPayoutSheet = async (req, res, next) => {
  try {
    const query = { paymentStatus: 'Processing' };
    if (req.branchFilter) {
      query.branchId = req.branchFilter;
    }
    if (req.query.cycleMonth && req.query.cycleMonth !== 'ALL') {
      query.cycleMonth = req.query.cycleMonth;
    }

    const pendingPayrolls = await Payroll.find(query).sort({ name: 1 }).lean();
    const codes = pendingPayrolls.map((p) => p.employeeCode).filter(Boolean);
    const users = await User.find({ employeeCode: { $in: codes } })
      .select('employeeCode email bankDetails')
      .lean();
    const userMap = new Map(users.map((u) => [u.employeeCode, u]));

    let readyCount = 0;
    let missingBankCount = 0;
    let totalAmount = 0;
    let readyAmount = 0;

    const rows = pendingPayrolls.map((p, idx) => {
      const u = userMap.get(p.employeeCode);
      const bd = u?.bankDetails || {};
      const accountNumber = String(bd.accountNumber || '').trim();
      const ifscCode = String(bd.ifscCode || '').trim().toUpperCase();
      const bankName = String(bd.bankName || '').trim();
      const amount = Number(p.netPayable || 0);
      const isBankReady = Boolean(accountNumber && ifscCode);

      if (isBankReady && amount > 0) {
        readyCount += 1;
        readyAmount += amount;
      } else {
        missingBankCount += 1;
      }
      totalAmount += amount;

      return {
        srNo: idx + 1,
        payrollId: p._id,
        employeeCode: p.employeeCode,
        beneficiaryName: p.name,
        email: u?.email || '',
        department: p.department,
        branchName: p.branchName,
        bankName: bankName || 'Not Linked',
        accountNumber: accountNumber || '',
        accountMasked: p.bankAccountMasked || bd.accountMasked || 'Bank Not Linked',
        ifscCode: ifscCode || '',
        paymentMode: Number(p.netPayable || 0) <= 200000 ? 'NEFT / IMPS' : 'NEFT / RTGS',
        amount: Number(p.netPayable || 0),
        narration: `Salary ${p.cycleMonth} - ${p.employeeCode}`,
        cycleMonth: p.cycleMonth,
        isBankReady,
      };
    });

    res.status(200).json({
      success: true,
      count: rows.length,
      readyCount,
      missingBankCount,
      totalAmount,
      readyAmount,
      rows,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Disburse Salary Batch (Bank Bulk Sheet UTR confirmation OR Direct Payout Gateway)
// @route   POST /api/payroll/disburse
// @access  Private (Super Admin & Branch Admin)
const disburseBatch = async (req, res, next) => {
  try {
    const {
      cycleMonth,
      branchId,
      paymentMode = 'BANK_SHEET',
      utrNumber = '',
      forceEarlyDisburse = false,
    } = req.body || {};

    const query = { paymentStatus: 'Processing' };
    if (req.branchFilter) {
      query.branchId = req.branchFilter;
    } else if (req.user?.role === 'super_admin' && branchId && branchId !== 'all') {
      query.branchId = String(branchId);
    }
    if (cycleMonth && cycleMonth !== 'ALL') {
      query.cycleMonth = cycleMonth;
    }

    const pendingPayrolls = await Payroll.find(query).lean();
    if (!pendingPayrolls.length) {
      return res.status(400).json({
        success: false,
        message: 'No pending (Processing) salaries found for this cycle/branch.',
      });
    }

    // Month-end guard: block disbursing ongoing/future payroll cycles before month-end
    const todayIst = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const uniqueCycles = [...new Set(pendingPayrolls.map((p) => p.cycleMonth).filter(Boolean))];
    const unfinishedCycles = uniqueCycles
      .map((cm) => parseCycleMonth(cm))
      .filter((meta) => meta.monthEndStr > todayIst);

    if (unfinishedCycles.length > 0) {
      const first = unfinishedCycles[0];
      if (req.user.role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          earlyDisburseBlocked: true,
          message: `Cannot disburse ${first.cycleMonth} payroll before month-end (${first.monthEndStr}). Remaining days' attendance/LOP are not final yet. Only Super Admin can override early disbursement.`,
        });
      }
      if (!forceEarlyDisburse) {
        return res.status(400).json({
          success: false,
          earlyDisburseBlocked: true,
          requiresEarlyOverride: true,
          message: `${first.cycleMonth} has not ended yet (ends on ${first.monthEndStr}). Confirm early disbursement override as Super Admin to proceed.`,
        });
      }
    }

    const todayDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    let batchRef = String(utrNumber || '').trim() || `NEFT-BATCH-${Date.now()}`;

    // Always filter strictly to Bank-Ready & Net > 0 employees (for both BANK_SHEET and PAYOUT_GATEWAY modes)
    const users = await User.find({
      employeeCode: { $in: pendingPayrolls.map((p) => p.employeeCode) },
    })
      .select('employeeCode bankDetails')
      .lean();
    const userMap = new Map(users.map((u) => [u.employeeCode, u]));

    const validPayrolls = pendingPayrolls.filter((p) => {
      const bd = userMap.get(p.employeeCode)?.bankDetails;
      const acct = String(bd?.accountNumber || '').trim();
      const ifsc = String(bd?.ifscCode || '').trim();
      return Boolean(acct && ifsc && Number(p.netPayable || 0) > 0);
    });
    const skippedMissingBank = pendingPayrolls.length - validPayrolls.length;

    if (!validPayrolls.length) {
      return res.status(400).json({
        success: false,
        message: 'None of the pending employees are eligible (need Bank Account + IFSC and Net Pay > ₹0). Please update employee bank details first.',
      });
    }

    const targetIds = validPayrolls.map((p) => p._id);

    if (paymentMode === 'PAYOUT_GATEWAY') {
      const policy = await AttendancePolicy.findOne({ branchId: 'all' }).select('+payoutGateway.keySecret').lean();
      const gw = policy?.payoutGateway || {};
      if (!gw.provider || gw.provider === 'none') {
        return res.status(400).json({
          success: false,
          message: 'Payout Gateway is not enabled. Configure RazorpayX or Cashfree in Security & Settings -> Payout Gateway.',
        });
      }
      if (!gw.keyId || !gw.keySecret) {
        return res.status(400).json({
          success: false,
          message: `Please enter ${gw.provider === 'razorpayx' ? 'RazorpayX' : 'Cashfree'} API Key ID & Secret in Settings first.`,
        });
      }

      const prefix = gw.provider === 'razorpayx' ? 'RZP_PAYOUT' : 'CF_PAYOUT';
      batchRef = `${prefix}_${(gw.mode || 'sandbox').toUpperCase()}_${Date.now()}`;
    }

    // Atomically claim each Processing row so concurrent calls can NEVER double-advance EMIs/leaves or overwrite On Hold rows
    const paidPayrolls = [];
    for (const candidate of pendingPayrolls.filter((p) => targetIds.some((tid) => String(tid) === String(p._id)))) {
      const claimed = await Payroll.findOneAndUpdate(
        { _id: candidate._id, paymentStatus: 'Processing' },
        {
          $set: {
            paymentStatus: 'Paid',
            paymentDate: todayDate,
            neftBatchRef: batchRef,
          },
        },
        { new: true }
      );
      if (claimed) paidPayrolls.push(claimed);
    }

    const result = { modifiedCount: paidPayrolls.length };

    // Advance active loan EMIs (only when auto-deduct enabled & full EMI recovered) and apply auto half-day CL/PL offset once
    for (const pr of paidPayrolls) {
      if (pr.loanEmiDeduction > 0) {
        const activeLoan = await Loan.findOne({
          employeeCode: pr.employeeCode,
          status: 'Active',
          autoPayrollDeduct: { $ne: false },
        });
        if (activeLoan && Number(pr.loanEmiDeduction) >= Math.round(Number(activeLoan.monthlyEMI || 0))) {
          activeLoan.monthsPaid = Number(activeLoan.monthsPaid || 0) + 1;
          if (activeLoan.monthsPaid >= Number(activeLoan.tenureMonths || 1)) {
            activeLoan.status = 'Settled';
            activeLoan.autoPayrollDeduct = false;
          }
          await activeLoan.save();
        }
      }

      if (pr.halfDayLeaveOffsetDays > 0 && !pr.halfDayLeaveSyncedToBalance) {
        const claimOffset = await Payroll.findOneAndUpdate(
          { _id: pr._id, halfDayLeaveSyncedToBalance: { $ne: true } },
          { $set: { halfDayLeaveSyncedToBalance: true } }
        );
        if (claimOffset) {
          const emp = await User.findOne({ employeeCode: pr.employeeCode });
          if (emp && emp.leaveQuotas) {
            let rem = Number(pr.halfDayLeaveOffsetDays || 0);
            const clAvail = Math.max(0, Number(emp.leaveQuotas.casualCL || 0));
            const deductCl = Math.min(rem, clAvail);
            emp.leaveQuotas.casualCL = Math.max(0, clAvail - deductCl);
            rem -= deductCl;
            if (rem > 0) {
              const plAvail = Math.max(0, Number(emp.leaveQuotas.earnedPL || 0));
              const deductPl = Math.min(rem, plAvail);
              emp.leaveQuotas.earnedPL = Math.max(0, plAvail - deductPl);
            }
            emp.leaveQuotas.totalQuota = Math.max(
              0,
              Number(emp.leaveQuotas.earnedPL || 0) +
                Number(emp.leaveQuotas.casualCL || 0) +
                Number(emp.leaveQuotas.sickSL || 0)
            );
            await emp.save();
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message:
        skippedMissingBank > 0
          ? `Disbursed ${result.modifiedCount} salaries (${batchRef}). Skipped ${skippedMissingBank} employee(s) with unlinked bank accounts.`
          : `Batch salary disbursed for ${result.modifiedCount} employee(s) • Ref: ${batchRef}`,
      batchRef,
      modifiedCount: result.modifiedCount,
      skippedMissingBank,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee payslips history
// @route   GET /api/payroll/my-payslips
// @access  Private (Employee)
const getMyPayslips = async (req, res, next) => {
  try {
    await ensureCurrentMonthPayroll({ employeeCode: req.user.employeeCode });
    // Employees only receive official payslips once salary batch is Paid / Disbursed
    const payslips = await Payroll.find({
      employeeCode: req.user.employeeCode,
      paymentStatus: 'Paid',
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payslips.length,
      data: payslips,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPayrollLedger,
  recalculatePayrollCycle,
  adjustPayrollRecord,
  getBankPayoutSheet,
  disburseBatch,
  getMyPayslips,
};
