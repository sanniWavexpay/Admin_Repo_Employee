const { getLocalDateStr, parseTimeToMinutes } = require('./attendanceEngine');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_SHORTS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const DEFAULT_PAYROLL_POLICY = {
  autoSyncAttendanceLop: true,
  payDayBasis: 'CALENDAR_DAYS',
  weeklyOffRule: 'SUNDAY_ONLY',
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

function getCurrentCycleMonth(now = new Date()) {
  return `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;
}

function parseCycleMonth(cycleMonthStr) {
  const now = new Date();
  const fallback = {
    year: now.getFullYear(),
    monthIndex: now.getMonth(),
    cycleMonth: getCurrentCycleMonth(now),
  };

  if (!cycleMonthStr || typeof cycleMonthStr !== 'string') {
    const daysInMonth = new Date(fallback.year, fallback.monthIndex + 1, 0).getDate();
    const mm = String(fallback.monthIndex + 1).padStart(2, '0');
    return {
      ...fallback,
      monthPrefix: `${fallback.year}-${mm}`,
      monthShort: MONTH_SHORTS[fallback.monthIndex],
      daysInMonth,
      monthStartStr: `${fallback.year}-${mm}-01`,
      monthEndStr: `${fallback.year}-${mm}-${String(daysInMonth).padStart(2, '0')}`,
    };
  }

  const parts = cycleMonthStr.trim().split(/\s+/);
  const mIdx = MONTH_NAMES.findIndex((m) => m.toLowerCase() === String(parts[0] || '').toLowerCase());
  const yr = Number(parts[1]);
  const year = Number.isFinite(yr) && yr >= 2000 && yr <= 2100 ? yr : fallback.year;
  const monthIndex = mIdx >= 0 ? mIdx : fallback.monthIndex;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const mm = String(monthIndex + 1).padStart(2, '0');

  return {
    year,
    monthIndex,
    cycleMonth: `${MONTH_NAMES[monthIndex]} ${year}`,
    monthPrefix: `${year}-${mm}`,
    monthShort: MONTH_SHORTS[monthIndex],
    daysInMonth,
    monthStartStr: `${year}-${mm}-01`,
    monthEndStr: `${year}-${mm}-${String(daysInMonth).padStart(2, '0')}`,
  };
}

function parseFlexibleDateToIso(input) {
  if (!input) return null;
  const raw = String(input).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return getLocalDateStr(d);
}

function makeIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildHolidayDateSet(holidays, branchId, year, monthIndex) {
  const monthShort = MONTH_SHORTS[monthIndex];
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  const set = new Set();

  for (const h of holidays || []) {
    const applies = !h.branchId || h.branchId === 'all' || h.branchId === branchId;
    if (!applies) continue;

    if (h.isoDate && String(h.isoDate).startsWith(monthPrefix)) {
      set.add(String(h.isoDate).slice(0, 10));
      continue;
    }

    if (Number(h.year) === year && String(h.monthShort || '').toUpperCase() === monthShort) {
      const dd = String(h.date || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(dd)) {
        set.add(dd);
      } else {
        const dayNum = Number(dd);
        if (Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31) {
          set.add(makeIsoDate(year, monthIndex, dayNum));
        }
      }
    }
  }

  return set;
}

function isWeeklyOffDay(jsDate, weeklyOffRule = 'SUNDAY_ONLY') {
  const dow = jsDate.getDay();
  if (dow === 0) return true; // Sunday is always paid weekly off
  if (dow === 6) {
    if (weeklyOffRule === 'SAT_SUN') return true;
    if (weeklyOffRule === 'ALT_SAT_SUN') {
      const nth = Math.ceil(jsDate.getDate() / 7);
      return nth === 2 || nth === 4;
    }
  }
  return false;
}

function isUnpaidLeaveType(leaveType) {
  const t = String(leaveType || '').toLowerCase();
  return t.includes('lwp') || t.includes('unpaid') || t.includes('loss of pay');
}

function getEffectiveShiftHours(policyDoc) {
  const start = parseTimeToMinutes(policyDoc?.shiftStartTime || '09:30');
  const end = parseTimeToMinutes(policyDoc?.shiftEndTime || '18:30');
  let diffMins = end - start;
  if (diffMins <= 0) diffMins += 24 * 60;
  return Math.max(4, Math.min(14, diffMins / 60));
}

function extractPayrollPolicy(policyDoc) {
  const pp = policyDoc?.payrollPolicy || {};
  return {
    autoSyncAttendanceLop: pp.autoSyncAttendanceLop !== undefined ? Boolean(pp.autoSyncAttendanceLop) : true,
    payDayBasis: pp.payDayBasis === 'FIXED_30_DAYS' ? 'FIXED_30_DAYS' : 'CALENDAR_DAYS',
    weeklyOffRule: ['SUNDAY_ONLY', 'SAT_SUN', 'ALT_SAT_SUN'].includes(pp.weeklyOffRule)
      ? pp.weeklyOffRule
      : 'SUNDAY_ONLY',
    autoOffsetHalfDayWithLeave:
      pp.autoOffsetHalfDayWithLeave !== undefined ? Boolean(pp.autoOffsetHalfDayWithLeave) : true,
    missedPunchOutDeduction: ['HALF_DAY', 'FULL_DAY', 'NONE'].includes(pp.missedPunchOutDeduction)
      ? pp.missedPunchOutDeduction
      : 'HALF_DAY',
    missingPunchRule: ['FROM_FIRST_PUNCH', 'STRICT_FULL_MONTH', 'EXPLICIT_ONLY'].includes(pp.missingPunchRule)
      ? pp.missingPunchRule
      : 'FROM_FIRST_PUNCH',
    sandwichRuleEnabled: Boolean(pp.sandwichRuleEnabled),
    overtimePayEnabled: Boolean(pp.overtimePayEnabled),
    overtimeRateMultiplier: Math.max(0.5, Math.min(3.0, Number(pp.overtimeRateMultiplier ?? 1.0))),
    pfRatePct: Math.max(0, Math.min(25, Number(pp.pfRatePct ?? 12))),
    tdsThresholdAmount: Math.max(0, Number(pp.tdsThresholdAmount ?? 60000)),
    tdsRatePct: Math.max(0, Math.min(30, Number(pp.tdsRatePct ?? 5))),
    holdNoticePeriodSalaries:
      pp.holdNoticePeriodSalaries !== undefined ? Boolean(pp.holdNoticePeriodSalaries) : true,
  };
}

/**
 * Reconciles Attendance logs, Approved Leaves, Holidays, Joining Date & Loan EMI
 * for one employee in a specific salary cycle month.
 */
function calculateEmployeePayrollForCycle({
  user,
  cycleMeta,
  policyDoc,
  attendanceDocs = [],
  approvedLeaves = [],
  holidays = [],
  activeLoan = null,
  existingPayroll = null,
  todayStr = getLocalDateStr(),
}) {
  const pp = extractPayrollPolicy(policyDoc);
  const lateMarksPerHalfDay = Math.max(1, Number(policyDoc?.lateMarksPerHalfDay ?? 3));
  const shiftHours = getEffectiveShiftHours(policyDoc);

  const grossConfigured = Math.round(Number(user.salary || 50000));
  const basisDays = pp.payDayBasis === 'FIXED_30_DAYS' ? 30 : cycleMeta.daysInMonth;

  const baseBasic = Math.round(grossConfigured * 0.5);
  const baseHra = Math.round(grossConfigured * 0.3);
  const baseSpecial = Math.max(0, grossConfigured - baseBasic - baseHra);

  // Manual override / bonus / extra deduction preserved across sync
  const manualBonus = Math.max(0, Number(existingPayroll?.manualBonus || 0));
  const manualDeduction = Math.max(0, Number(existingPayroll?.manualDeduction || 0));
  const adjustmentReason = String(existingPayroll?.adjustmentReason || '');
  const hasManualLopOverride =
    existingPayroll &&
    existingPayroll.manualLopOverride !== null &&
    existingPayroll.manualLopOverride !== undefined &&
    existingPayroll.manualLopOverride !== '';

  if (!pp.autoSyncAttendanceLop && !hasManualLopOverride) {
    const pfDeduction = Math.round(baseBasic * (pp.pfRatePct / 100));
    const tdsDeduction =
      grossConfigured > pp.tdsThresholdAmount ? Math.round(grossConfigured * (pp.tdsRatePct / 100)) : 0;
    const rawEmi = activeLoan ? Math.round(Number(activeLoan.monthlyEMI || 0)) : 0;
    const availableAfterStatutory = Math.max(0, grossConfigured + manualBonus - pfDeduction - tdsDeduction - manualDeduction);
    const loanEmiDeduction = Math.min(rawEmi, availableAfterStatutory);
    const netPayable = Math.max(0, availableAfterStatutory - loanEmiDeduction);

    return {
      cycleYearMonth: cycleMeta.monthPrefix,
      monthlyGrossConfigured: grossConfigured,
      basisDays,
      paidDays: basisDays,
      presentDays: 0,
      paidLeaveDays: 0,
      halfDaysCount: 0,
      lateMarksCount: 0,
      missedOutCount: 0,
      uninformedAbsentDays: 0,
      sandwichDays: 0,
      halfDayLeaveOffsetDays: 0,
      lopDays: 0,
      lopDeduction: 0,
      overtimeHours: 0,
      overtimePay: 0,
      manualBonus,
      manualDeduction,
      adjustmentReason,
      basicSalary: baseBasic,
      hraAllowance: baseHra,
      specialAllowance: baseSpecial,
      pfDeduction,
      tdsDeduction,
      loanEmiDeduction,
      netPayable,
      reconciliationNote: 'Auto LOP Sync disabled in Payroll Policy (Flat monthly gross)',
    };
  }

  // Build maps for Attendance & Approved Leaves
  const attByDate = new Map();
  for (const doc of attendanceDocs) {
    if (doc.date) attByDate.set(String(doc.date).slice(0, 10), doc);
  }

  const leaveByDate = new Map();
  for (const lv of approvedLeaves) {
    const s = parseFlexibleDateToIso(lv.startDate);
    const e = parseFlexibleDateToIso(lv.endDate) || s;
    if (!s) continue;
    const startCur = s < cycleMeta.monthStartStr ? cycleMeta.monthStartStr : s;
    const endCur = e > cycleMeta.monthEndStr ? cycleMeta.monthEndStr : e;
    if (startCur > endCur) continue;

    for (let d = 1; d <= cycleMeta.daysInMonth; d++) {
      const dStr = makeIsoDate(cycleMeta.year, cycleMeta.monthIndex, d);
      if (dStr >= startCur && dStr <= endCur) {
        leaveByDate.set(dStr, lv);
      }
    }
  }

  const holidaySet = buildHolidayDateSet(holidays, user.branchId, cycleMeta.year, cycleMeta.monthIndex);

  // Joining date proration inside cycle month
  const joinIso = parseFlexibleDateToIso(user.joiningDate);
  let activeStartDay = 1;
  let preJoiningDays = 0;

  if (joinIso) {
    if (joinIso > cycleMeta.monthEndStr) {
      activeStartDay = cycleMeta.daysInMonth + 1;
      preJoiningDays = basisDays;
    } else if (joinIso >= cycleMeta.monthStartStr && joinIso <= cycleMeta.monthEndStr) {
      const joinDayNum = Number(joinIso.slice(8, 10));
      if (joinDayNum > 1) {
        activeStartDay = joinDayNum;
        preJoiningDays = joinDayNum - 1;
      }
    }
  }

  // Evaluation end date: today for current month, month end for past months
  let evalEndDay = cycleMeta.daysInMonth;
  if (cycleMeta.monthPrefix === todayStr.slice(0, 7)) {
    evalEndDay = Math.min(cycleMeta.daysInMonth, Number(todayStr.slice(8, 10)));
  } else if (cycleMeta.monthStartStr > todayStr) {
    evalEndDay = 0;
  }

  // Baseline first activity date in month for missingPunchRule === 'FROM_FIRST_PUNCH'
  let firstTrackedDateStr = null;
  for (const k of attByDate.keys()) {
    if (k.startsWith(cycleMeta.monthPrefix) && (!firstTrackedDateStr || k < firstTrackedDateStr)) {
      firstTrackedDateStr = k;
    }
  }
  for (const k of leaveByDate.keys()) {
    if (k.startsWith(cycleMeta.monthPrefix) && (!firstTrackedDateStr || k < firstTrackedDateStr)) {
      firstTrackedDateStr = k;
    }
  }

  let presentDays = 0;
  let paidLeaveDays = 0;
  let halfDaysCount = 0;
  let halfDayLossUncovered = 0;
  let lateMarksCount = 0;
  let explicitLatePenaltyHalves = 0;
  let missedOutCount = 0;
  let missedOutLopDays = 0;
  let explicitAbsentDays = 0;
  let unpaidLeaveDays = 0;
  let uninformedAbsentDays = 0;
  let overtimeMinsTotal = 0;

  // Per-day LOP flag for Sandwich Rule evaluation
  const dayState = new Array(cycleMeta.daysInMonth + 1).fill('NONE');

  for (let day = activeStartDay; day <= evalEndDay; day++) {
    const dStr = makeIsoDate(cycleMeta.year, cycleMeta.monthIndex, day);
    const jsDate = new Date(cycleMeta.year, cycleMeta.monthIndex, day);
    const isSunday = isWeeklyOffDay(jsDate, pp.weeklyOffRule || 'SUNDAY_ONLY');
    const isHoliday = holidaySet.has(dStr);

    const att = attByDate.get(dStr);
    const lv = leaveByDate.get(dStr);

    if (att) {
      overtimeMinsTotal += Number(att.overtimeMinutes || 0);
      // Avoid double-deducting when a 3rd late mark sets both latePenaltyHalfDay AND status === 'Half Day'
      if (att.latePenaltyHalfDay && att.status !== 'Half Day') {
        explicitLatePenaltyHalves += 1;
      }

      if (att.status === 'On Time' || att.status === 'Regularized' || att.status === 'Holiday Work') {
        presentDays += 1;
        dayState[day] = 'WORKING_OK';
      } else if (att.status === 'Late Mark') {
        presentDays += 1;
        lateMarksCount += 1;
        dayState[day] = 'WORKING_OK';
      } else if (att.status === 'Half Day') {
        halfDaysCount += 1;
        presentDays += 0.5;
        const coveredByHalfLeave =
          lv && !isUnpaidLeaveType(lv.leaveType)
            ? Number(lv.days || 0) >= 0.5
            : att.leaveContext === 'Half Day - First Half' || att.leaveContext === 'Half Day - Second Half';
        if (coveredByHalfLeave) {
          paidLeaveDays += 0.5;
          dayState[day] = 'WORKING_OK';
        } else {
          halfDayLossUncovered += 0.5;
          dayState[day] = 'HALF_LOP';
        }
      } else if (att.status === 'Missed Out') {
        if (isSunday || isHoliday) {
          dayState[day] = 'WEEKOFF_OR_HOLIDAY';
          continue;
        }
        missedOutCount += 1;
        if (pp.missedPunchOutDeduction === 'FULL_DAY') {
          missedOutLopDays += 1;
          dayState[day] = 'LOP';
        } else if (pp.missedPunchOutDeduction === 'HALF_DAY') {
          missedOutLopDays += 0.5;
          presentDays += 0.5;
          dayState[day] = 'HALF_LOP';
        } else {
          presentDays += 1;
          dayState[day] = 'WORKING_OK';
        }
      } else if (att.status === 'On Leave') {
        if (lv && isUnpaidLeaveType(lv.leaveType)) {
          const dVal = Number(lv.days) === 0.5 ? 0.5 : 1;
          unpaidLeaveDays += dVal;
          dayState[day] = dVal >= 1 ? 'LOP' : 'HALF_LOP';
        } else {
          paidLeaveDays += 1;
          dayState[day] = 'WORKING_OK';
        }
      } else if (att.status === 'Absent') {
        if (lv && !isUnpaidLeaveType(lv.leaveType)) {
          paidLeaveDays += 1;
          dayState[day] = 'WORKING_OK';
        } else {
          explicitAbsentDays += 1;
          dayState[day] = 'LOP';
        }
      }
      continue;
    }

    // No attendance log on this day
    if (isSunday || isHoliday) {
      dayState[day] = 'WEEKOFF_OR_HOLIDAY';
      continue;
    }

    if (lv) {
      const lvWeight = Number(lv.days) === 0.5 ? 0.5 : 1;
      if (isUnpaidLeaveType(lv.leaveType)) {
        unpaidLeaveDays += lvWeight;
        dayState[day] = lvWeight >= 1 ? 'LOP' : 'HALF_LOP';
      } else {
        paidLeaveDays += lvWeight;
        if (lvWeight === 0.5) {
          // Remaining 0.5 of half-day approved leave without punch
          halfDayLossUncovered += 0.5;
          dayState[day] = 'HALF_LOP';
        } else {
          dayState[day] = 'WORKING_OK';
        }
      }
      continue;
    }

    // Past working day before today with ZERO punch and ZERO approved leave
    const isPastDay = dStr < todayStr;
    if (isPastDay && pp.missingPunchRule !== 'EXPLICIT_ONLY') {
      const shouldCountMissing =
        pp.missingPunchRule === 'STRICT_FULL_MONTH' ||
        !firstTrackedDateStr ||
        dStr > firstTrackedDateStr;

      if (shouldCountMissing) {
        uninformedAbsentDays += 1;
        dayState[day] = 'LOP';
        continue;
      }
    }

    dayState[day] = 'WORKING_OK';
  }

  // Late-mark penalty conversion (e.g., every 3rd late mark = 0.5 day)
  const computedLatePenaltyHalves = Math.floor(lateMarksCount / lateMarksPerHalfDay);
  const latePenaltyHalves = Math.max(explicitLatePenaltyHalves, computedLatePenaltyHalves);
  const latePenaltyDays = latePenaltyHalves * 0.5;

  // Sandwich rule check on non-working days (Sundays / Holidays) between two LOP working days
  let sandwichDays = 0;
  if (pp.sandwichRuleEnabled && evalEndDay >= activeStartDay + 2) {
    for (let day = activeStartDay + 1; day < evalEndDay; day++) {
      if (dayState[day] !== 'WEEKOFF_OR_HOLIDAY') continue;

      let prevWorking = day - 1;
      while (prevWorking >= activeStartDay && dayState[prevWorking] === 'WEEKOFF_OR_HOLIDAY') {
        prevWorking--;
      }
      let nextWorking = day + 1;
      while (nextWorking <= evalEndDay && dayState[nextWorking] === 'WEEKOFF_OR_HOLIDAY') {
        nextWorking++;
      }

      if (
        prevWorking >= activeStartDay &&
        nextWorking <= evalEndDay &&
        dayState[prevWorking] === 'LOP' &&
        dayState[nextWorking] === 'LOP'
      ) {
        sandwichDays += 1;
      }
    }
  }

  // Half-Day + Late-Penalty leave offset logic (Answer to 4 Half-Days scenario)
  const totalHalfDayLossPool = halfDayLossUncovered + latePenaltyDays;
  const availPaidLeaveForOffset = Math.max(
    0,
    Number(user.leaveQuotas?.casualCL || 0) + Number(user.leaveQuotas?.earnedPL || 0)
  );
  const halfDayLeaveOffsetDays =
    pp.autoOffsetHalfDayWithLeave && totalHalfDayLossPool > 0
      ? Math.min(totalHalfDayLossPool, Math.floor(availPaidLeaveForOffset * 2) / 2)
      : 0;
  const uncoveredHalfAndLateLopDays = Math.max(0, totalHalfDayLossPool - halfDayLeaveOffsetDays);

  const noActivityCompletedMonth =
    cycleMeta.monthEndStr < todayStr &&
    presentDays === 0 &&
    paidLeaveDays === 0 &&
    missedOutCount === 0 &&
    !firstTrackedDateStr;

  const computedLopDays = noActivityCompletedMonth
    ? basisDays
    : Math.min(
        basisDays,
        Math.round(
          (uninformedAbsentDays +
            explicitAbsentDays +
            unpaidLeaveDays +
            missedOutLopDays +
            uncoveredHalfAndLateLopDays +
            sandwichDays +
            preJoiningDays) *
            2
        ) / 2
      );

  const lopDays = hasManualLopOverride
    ? Math.max(0, Math.min(basisDays, Number(existingPayroll.manualLopOverride)))
    : computedLopDays;

  const paidDays = Math.max(0, Math.round((basisDays - lopDays) * 2) / 2);
  const factor = basisDays > 0 ? paidDays / basisDays : 1;

  const earnedBasic = Math.round(baseBasic * factor);
  const earnedHra = Math.round(baseHra * factor);
  const earnedSpecial = Math.round(baseSpecial * factor);
  const grossEarned = earnedBasic + earnedHra + earnedSpecial;
  const lopDeduction = Math.max(0, grossConfigured - grossEarned);

  // Overtime pay
  const overtimeHours = Math.round((overtimeMinsTotal / 60) * 10) / 10;
  const hourlyRate = basisDays > 0 && shiftHours > 0 ? grossConfigured / (basisDays * shiftHours) : 0;
  const overtimePay =
    pp.overtimePayEnabled && overtimeHours > 0
      ? Math.round(overtimeHours * hourlyRate * pp.overtimeRateMultiplier)
      : 0;

  const totalEarnings = grossEarned + overtimePay + manualBonus;
  const pfDeduction = paidDays > 0 ? Math.round(earnedBasic * (pp.pfRatePct / 100)) : 0;
  const tdsDeduction =
    grossEarned > pp.tdsThresholdAmount ? Math.round(grossEarned * (pp.tdsRatePct / 100)) : 0;

  // Guard against negative net pay on zero/low salary months when loan EMI exists
  const rawEmi = activeLoan ? Math.round(Number(activeLoan.monthlyEMI || 0)) : 0;
  const disposableAfterTax = Math.max(0, totalEarnings - pfDeduction - tdsDeduction - manualDeduction);
  const loanEmiDeduction = paidDays > 0 ? Math.min(rawEmi, disposableAfterTax) : 0;
  const netPayable = Math.max(0, disposableAfterTax - loanEmiDeduction);

  // Human-readable audit note
  const noteParts = [];
  if (noActivityCompletedMonth) {
    noteParts.unshift('0 Attendance & 0 Approved Leaves (Full Month LOP)');
  }
  if (preJoiningDays > 0) noteParts.push(`${preJoiningDays}d Pre-Joining Proration`);
  if (halfDayLeaveOffsetDays > 0) noteParts.push(`${halfDayLeaveOffsetDays}d Half/Late Adjusted via CL/PL`);
  if (uncoveredHalfAndLateLopDays > 0) noteParts.push(`${uncoveredHalfAndLateLopDays}d Half/Late LOP`);
  if (uninformedAbsentDays > 0) noteParts.push(`${uninformedAbsentDays}d Uninformed Absent (LOP)`);
  if (explicitAbsentDays > 0) noteParts.push(`${explicitAbsentDays}d Marked Absent (LOP)`);
  if (unpaidLeaveDays > 0) noteParts.push(`${unpaidLeaveDays}d Unpaid/LWP Leave`);
  if (missedOutLopDays > 0) noteParts.push(`${missedOutLopDays}d Unregularized Missed-Out`);
  if (sandwichDays > 0) noteParts.push(`${sandwichDays}d Sandwich Rule LOP`);
  if (overtimePay > 0) noteParts.push(`+${overtimeHours}h Overtime Pay`);
  if (hasManualLopOverride) noteParts.push(`Manual HR LOP Override (${lopDays}d)`);

  const reconciliationNote =
    noteParts.length > 0 ? noteParts.join(' • ') : 'Full Attendance / Paid Leaves Reconciled';

  return {
    cycleYearMonth: cycleMeta.monthPrefix,
    monthlyGrossConfigured: grossConfigured,
    basisDays,
    paidDays,
    presentDays,
    paidLeaveDays,
    halfDaysCount,
    lateMarksCount,
    missedOutCount,
    uninformedAbsentDays,
    sandwichDays,
    halfDayLeaveOffsetDays,
    lopDays,
    lopDeduction,
    overtimeHours,
    overtimePay,
    manualBonus,
    manualDeduction,
    adjustmentReason,
    basicSalary: earnedBasic,
    hraAllowance: earnedHra,
    specialAllowance: earnedSpecial,
    pfDeduction,
    tdsDeduction,
    loanEmiDeduction,
    netPayable,
    reconciliationNote,
  };
}

module.exports = {
  DEFAULT_PAYROLL_POLICY,
  getCurrentCycleMonth,
  parseCycleMonth,
  extractPayrollPolicy,
  calculateEmployeePayrollForCycle,
};

