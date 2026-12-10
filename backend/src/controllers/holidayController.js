const Holiday = require('../models/Holiday');
const Branch = require('../models/Branch');

function buildDateParts(isoDateStr) {
  const parsed = new Date(`${isoDateStr}T00:00:00`);
  if (isNaN(parsed.getTime())) return null;
  const date = parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const day = parsed.toLocaleDateString('en-US', { weekday: 'long' });
  const month = parsed.toLocaleDateString('en-US', { month: 'long' });
  const monthShort = parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const year = parsed.getFullYear();
  return { date, day, month, monthShort, year };
}

// @desc    Get corporate holiday calendar
// @route   GET /api/holidays
// @access  Public / Private
const getHolidays = async (req, res, next) => {
  try {
    const query = {};

    if (req.query.type && req.query.type !== 'ALL') {
      query.type = req.query.type;
    }

    if (req.query.branchId && req.query.branchId !== 'all') {
      query.branchId = { $in: ['all', req.query.branchId] };
    }

    if (req.query.includeAll !== 'true') {
      if (req.query.onlyConfirmed === 'true') {
        query.approvalStatus = { $in: ['Confirmed', null] };
      } else {
        query.approvalStatus = { $ne: 'Cancelled' };
      }
    }

    const holidays = await Holiday.find(query).sort({ isoDate: 1, holidayId: 1 }).lean();

    res.status(200).json({
      success: true,
      count: holidays.length,
      data: holidays,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a custom holiday
// @route   POST /api/holidays
// @access  Private (super_admin, branch_admin)
const createHoliday = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can add holidays.' });
    }

    const { name, isoDate, type, branchId, approvalStatus } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Holiday name is required.' });
    }
    if (!isoDate) {
      return res.status(400).json({ success: false, message: 'Holiday date is required.' });
    }

    const parts = buildDateParts(isoDate);
    if (!parts) {
      return res.status(400).json({ success: false, message: 'Invalid holiday date format.' });
    }

    const resolvedBranchId =
      req.user.role === 'branch_admin' ? req.user.branchId : branchId || 'all';

    let branchesLabel = 'All National Branches';
    if (resolvedBranchId !== 'all') {
      const bDoc = await Branch.findOne({ branchId: resolvedBranchId }).select('name').lean();
      branchesLabel = bDoc?.name ? bDoc.name.replace(/^\?+\s*/, '') : resolvedBranchId;
    }

    const holiday = await Holiday.create({
      holidayId: `hol_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: String(name).trim(),
      isoDate,
      date: parts.date,
      day: parts.day,
      month: parts.month,
      monthShort: parts.monthShort,
      year: parts.year,
      type: type || 'Gazetted National',
      branchId: resolvedBranchId,
      branches: branchesLabel,
      approvalStatus: ['Confirmed', 'Pending_Review'].includes(approvalStatus) ? approvalStatus : 'Confirmed',
      confirmedBy: approvalStatus === 'Pending_Review' ? '' : (req.user?.name || 'Admin'),
      confirmedAt: approvalStatus === 'Pending_Review' ? null : new Date(),
    });

    res.status(201).json({
      success: true,
      message: `Holiday "${holiday.name}" (${holiday.date}) added to calendar!`,
      data: holiday,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a holiday
// @route   PUT /api/holidays/:id
// @access  Private (super_admin, branch_admin)
const updateHoliday = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can update holidays.' });
    }

    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) {
      return res.status(404).json({ success: false, message: 'Holiday not found.' });
    }

    if (req.user.role === 'branch_admin' && holiday.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only edit holidays scoped to their own branch.',
      });
    }

    const { name, isoDate, type, branchId, approvalStatus } = req.body || {};
    if (name !== undefined && String(name).trim()) holiday.name = String(name).trim();
    if (type !== undefined) holiday.type = type;

    if (isoDate) {
      const parts = buildDateParts(isoDate);
      if (!parts) {
        return res.status(400).json({ success: false, message: 'Invalid holiday date format.' });
      }
      holiday.isoDate = isoDate;
      holiday.date = parts.date;
      holiday.day = parts.day;
      holiday.month = parts.month;
      holiday.monthShort = parts.monthShort;
      holiday.year = parts.year;
    }

    if (req.user.role === 'super_admin' && branchId !== undefined) {
      holiday.branchId = branchId || 'all';
      if (holiday.branchId === 'all') {
        holiday.branches = 'All National Branches';
      } else {
        const bDoc = await Branch.findOne({ branchId: holiday.branchId }).select('name').lean();
        holiday.branches = bDoc?.name ? bDoc.name.replace(/^\?+\s*/, '') : holiday.branchId;
      }
    }

    await holiday.save();

    res.status(200).json({
      success: true,
      message: `Holiday "${holiday.name}" updated!`,
      data: holiday,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a holiday
// @route   DELETE /api/holidays/:id
// @access  Private (super_admin, branch_admin)
const deleteHoliday = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can delete holidays.' });
    }

    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) {
      return res.status(404).json({ success: false, message: 'Holiday not found.' });
    }

    if (req.user.role === 'branch_admin' && holiday.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only delete holidays scoped to their own branch.',
      });
    }

    await holiday.deleteOne();

    res.status(200).json({
      success: true,
      message: `Holiday "${holiday.name}" removed.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm or cancel an upcoming holiday (7-day advance prompt)
// @route   PATCH /api/holidays/:id/confirm
// @access  Private (super_admin, branch_admin)
const confirmHoliday = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can confirm or cancel holidays.' });
    }

    const { decision } = req.body || {};
    if (!['Confirmed', 'Cancelled'].includes(decision)) {
      return res.status(400).json({ success: false, message: 'Decision must be Confirmed or Cancelled.' });
    }

    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) {
      return res.status(404).json({ success: false, message: 'Holiday not found.' });
    }

    if (req.user.role === 'branch_admin' && holiday.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only confirm or cancel holidays scoped to their own branch.',
      });
    }

    holiday.approvalStatus = decision;
    holiday.confirmedBy = req.user?.name || 'Admin';
    holiday.confirmedAt = new Date();
    await holiday.save();

    res.status(200).json({
      success: true,
      message:
        decision === 'Confirmed'
          ? `Holiday "${holiday.name}" (${holiday.date}) confirmed & activated!`
          : `Holiday "${holiday.name}" (${holiday.date}) cancelled — marked as Working Day.`,
      data: holiday,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHolidays, createHoliday, updateHoliday, deleteHoliday, confirmHoliday };
