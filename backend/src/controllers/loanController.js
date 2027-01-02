const Loan = require('../models/Loan');
const User = require('../models/User');
const AttendancePolicy = require('../models/AttendancePolicy');

const getActiveLoanPolicy = async () => {
  const policyDoc = await AttendancePolicy.findOne({ branchId: 'all' }).lean();
  const lp = policyDoc?.loanPolicy || {};
  return {
    enabled: lp.enabled !== undefined ? Boolean(lp.enabled) : true,
    minAmount: Number(lp.minAmount ?? 5000),
    maxAmount: Number(lp.maxAmount ?? 150000),
    maxSalaryMultiplier: Number(lp.maxSalaryMultiplier ?? 3),
    maxTenureMonths: Number(lp.maxTenureMonths ?? 12),
    allowedTenures:
      Array.isArray(lp.allowedTenures) && lp.allowedTenures.length > 0
        ? lp.allowedTenures.map(Number)
        : [3, 6, 9, 12],
    interestRateAnnualPct: Number(lp.interestRateAnnualPct ?? 0),
    minServiceMonths: Number(lp.minServiceMonths ?? 0),
    allowMultipleActiveLoans: Boolean(lp.allowMultipleActiveLoans),
    autoDeductPayrollDefault:
      lp.autoDeductPayrollDefault !== undefined ? Boolean(lp.autoDeductPayrollDefault) : true,
    loanCategories:
      Array.isArray(lp.loanCategories) && lp.loanCategories.length > 0
        ? lp.loanCategories
        : ['Salary Advance', 'Medical / Emergency', 'Home Assistance', 'Higher Education', 'Festival / Family'],
  };
};

const getServiceMonthsFromDate = (dateStr) => {
  if (!dateStr) return 999;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return 999;
  const now = new Date();
  return Math.max(
    0,
    (now.getFullYear() - parsed.getFullYear()) * 12 + (now.getMonth() - parsed.getMonth())
  );
};

// @desc    Get all loans / advances
// @route   GET /api/loans
// @access  Private
const getLoans = async (req, res, next) => {
  try {
    const query = {};

    if (req.user.role === 'employee') {
      query.employeeCode = req.user.employeeCode;
    } else if (req.branchFilter) {
      query.branchId = req.branchFilter;
    }

    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    const loans = await Loan.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: loans.length,
      data: loans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply / Sanction salary advance or loan
// @route   POST /api/loans
// @access  Private
const applyLoan = async (req, res, next) => {
  try {
    const {
      loanType,
      principalAmount,
      tenureMonths,
      notes,
      name,
      employeeName,
      employeeCode,
      department,
      branchId,
      branchName,
      status,
      autoPayrollDeduct,
    } = req.body;

    const loanPolicy = await getActiveLoanPolicy();
    const isAdmin = req.user.role === 'super_admin' || req.user.role === 'branch_admin';

    if (!isAdmin && !loanPolicy.enabled) {
      return res.status(403).json({
        success: false,
        message: 'Employee self-service loan & advance applications are currently paused by HR policy.',
      });
    }

    const principal = Number(principalAmount);
    const tenure = Number(tenureMonths) || loanPolicy.allowedTenures[0] || 6;

    const requestedName = name || employeeName;
    let targetUser = req.user;

    if (isAdmin && (employeeCode || requestedName)) {
      const matched = employeeCode
        ? await User.findOne({ employeeCode: String(employeeCode).trim().toUpperCase() })
        : await User.findOne({ name: new RegExp(`^${String(requestedName).trim()}$`, 'i') });
      if (matched) {
        targetUser = matched;
      }
    }

    if (targetUser?.status === 'Inactive' || targetUser?.status === 'Terminated') {
      return res.status(403).json({
        success: false,
        message: 'Inactive or deactivated employees cannot apply for or receive a loan. Reactivate the account first.',
      });
    }

    // Dynamic policy validations (Admin direct sanction may exceed salary multiplier up to company maxAmount)
    if (!Number.isFinite(principal) || principal < loanPolicy.minAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum loan / advance amount per company policy is ₹${loanPolicy.minAmount.toLocaleString('en-IN')}.`,
      });
    }

    if (!isAdmin && loanPolicy.maxSalaryMultiplier > 0 && Number(targetUser?.salary) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Employees with ₹0 configured salary are not eligible for salary-linked loans.',
      });
    }

    const salaryCap =
      loanPolicy.maxSalaryMultiplier > 0 && Number(targetUser?.salary) > 0
        ? Math.round(Number(targetUser.salary) * loanPolicy.maxSalaryMultiplier)
        : loanPolicy.maxAmount;
    const effectiveMaxAmount = isAdmin
      ? loanPolicy.maxAmount
      : Math.min(loanPolicy.maxAmount, salaryCap);

    if (principal > effectiveMaxAmount) {
      return res.status(400).json({
        success: false,
        message: `Maximum eligible loan amount is ₹${effectiveMaxAmount.toLocaleString('en-IN')}${
          !isAdmin && salaryCap < loanPolicy.maxAmount
            ? ` (${loanPolicy.maxSalaryMultiplier}x gross monthly salary limit)`
            : ''
        }.`,
      });
    }

    if (!Number.isInteger(tenure) || tenure < 1 || tenure > loanPolicy.maxTenureMonths) {
      return res.status(400).json({
        success: false,
        message: `Repayment tenure must be a whole number between 1 and ${loanPolicy.maxTenureMonths} months.`,
      });
    }

    if (!isAdmin && loanPolicy.minServiceMonths > 0) {
      const tenureWorked = getServiceMonthsFromDate(targetUser?.joiningDate);
      if (tenureWorked < loanPolicy.minServiceMonths) {
        return res.status(400).json({
          success: false,
          message: `Eligibility requirement: minimum ${loanPolicy.minServiceMonths} month(s) of service required before applying (current: ${tenureWorked} mo).`,
        });
      }
    }

    const ratePct = Math.max(0, Number(loanPolicy.interestRateAnnualPct || 0));
    const interestAmount = Math.round((principal * ratePct * (tenure / 12)) / 100);
    const totalPayable = principal + interestAmount;
    const monthlyEMI = Math.round(totalPayable / tenure);

    const resolvedName = (isAdmin && requestedName && targetUser._id.equals(req.user._id)) ? requestedName.trim() : targetUser.name;
    const resolvedCode = (isAdmin && employeeCode && targetUser._id.equals(req.user._id))
      ? String(employeeCode).trim().toUpperCase()
      : targetUser.employeeCode;
    const resolvedDept = (isAdmin && department && targetUser._id.equals(req.user._id)) ? department : targetUser.department;
    const resolvedBranchId = req.user.role === 'branch_admin'
      ? req.user.branchId
      : (isAdmin && branchId && targetUser._id.equals(req.user._id) ? branchId : targetUser.branchId);
    const resolvedBranchName = req.user.role === 'branch_admin'
      ? req.user.branchName
      : (isAdmin && branchName && targetUser._id.equals(req.user._id) ? branchName : targetUser.branchName);

    // Enforce single active/pending loan rule unless policy allows concurrent loans
    if (!loanPolicy.allowMultipleActiveLoans) {
      const existingOpenLoan = await Loan.findOne({
        employeeCode: resolvedCode,
        status: { $in: ['Pending', 'Active'] },
      });
      if (existingOpenLoan) {
        const msg =
          existingOpenLoan.status === 'Pending'
            ? `You already have a pending loan application (${existingOpenLoan.loanId}). Please wait for Admin approval or rejection before applying again.`
            : `You already have an active loan (${existingOpenLoan.loanId}) with ongoing EMIs. Settle it before applying for a new advance.`;
        return res.status(400).json({
          success: false,
          message: msg,
        });
      }
    }

    const finalStatus = isAdmin && status === 'Active' ? 'Active' : 'Pending';

    const newLoan = await Loan.create({
      userId: targetUser._id,
      employeeCode: resolvedCode,
      name: resolvedName,
      avatar: targetUser.avatar,
      department: resolvedDept,
      branchId: resolvedBranchId,
      branchName: resolvedBranchName,
      loanType: String(loanType || loanPolicy.loanCategories[0] || 'Salary Advance').trim(),
      principalAmount: principal,
      interestRateAnnualPct: ratePct,
      totalPayable,
      monthlyEMI,
      tenureMonths: tenure,
      monthsPaid: 0,
      status: finalStatus,
      ...(finalStatus === 'Active' ? {
        approvedBy: req.user.name,
        disbursedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      } : {}),
      autoPayrollDeduct:
        typeof autoPayrollDeduct === 'boolean'
          ? autoPayrollDeduct
          : loanPolicy.autoDeductPayrollDefault,
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: finalStatus === 'Active'
        ? `Salary advance sanctioned & disbursed for ${resolvedName}`
        : 'Salary advance application submitted for payroll approval',
      data: newLoan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve, Reject, Settle, or toggle Auto-Payroll on loan
// @route   PUT /api/loans/:id/status
// @access  Private (Super Admin & Branch Admin)
const updateLoanStatus = async (req, res, next) => {
  try {
    const { status, autoPayrollDeduct, disbursementMode, utrNumber, disbursementNote } = req.body;

    if (status !== undefined && !['Active', 'Rejected', 'Settled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const loan = await Loan.findById(req.params.id);

    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan application not found' });
    }

    // Self-approval is strictly prohibited (schema stores owner in userId)
    const ownerUserId = loan.userId || loan.employeeId;
    if (String(ownerUserId) === String(req.user._id || req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: You cannot approve or reject your own loan request.',
      });
    }

    // Branch Admin loan requests can ONLY be approved/rejected by Super Admin
    const applicant = await User.findById(ownerUserId).select('role status').lean();
    if (applicant?.role === 'branch_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Only Super Admin can approve or reject a Branch Admin loan request.',
      });
    }

    // Branch Admin can only manage loans in their branch
    if (req.user.role === 'branch_admin' && loan.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: You can only manage loans for your assigned branch',
      });
    }

    // Strict state machine validation (prevent resurrecting Rejected/Settled loans)
    if (status && status !== loan.status) {
      const allowedTransitions = {
        Pending: ['Active', 'Rejected'],
        Active: ['Settled'],
        Rejected: [],
        Settled: [],
      };
      const allowed = allowedTransitions[loan.status] || [];
      if (!allowed.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid loan status transition: cannot move from "${loan.status}" to "${status}".`,
        });
      }
      if (status === 'Active' && applicant && ['Inactive', 'Terminated'].includes(applicant.status)) {
        return res.status(403).json({
          success: false,
          message: 'Cannot activate a loan for an Inactive or Terminated employee.',
        });
      }
    }

    if (typeof autoPayrollDeduct === 'boolean') {
      const targetStatus = status || loan.status;
      if (['Rejected', 'Settled'].includes(targetStatus)) {
        loan.autoPayrollDeduct = false;
      } else {
        loan.autoPayrollDeduct = autoPayrollDeduct;
      }
    }

    if (status) {
      loan.status = status;
      loan.approvedBy = req.user.name;

      if (status === 'Rejected' || status === 'Settled') {
        loan.autoPayrollDeduct = false;
      }

      if (status === 'Active') {
        if (!loan.disbursedDate) {
          loan.disbursedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        }
        if (disbursementMode !== undefined) {
          const allowedModes = ['NEFT', 'IMPS', 'UPI', 'Cash', 'Cheque', ''];
          if (!allowedModes.includes(String(disbursementMode))) {
            return res.status(400).json({ success: false, message: 'Invalid disbursement payment mode' });
          }
          loan.disbursementMode = String(disbursementMode);
        }
        if (utrNumber !== undefined) {
          loan.utrNumber = String(utrNumber).trim();
        }
        if (disbursementNote !== undefined) {
          loan.disbursementNote = String(disbursementNote).trim();
        }
      }
    }

    await loan.save();

    res.status(200).json({
      success: true,
      message: status
        ? `Loan application marked as ${status}`
        : `Auto-payroll deduction ${loan.autoPayrollDeduct ? 'enabled' : 'paused'} for ${loan.loanId}`,
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLoans, applyLoan, updateLoanStatus };

