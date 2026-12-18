const STATUS_BADGE_MAP = {
  'On Time': 'bg-success-subtle text-success',
  'Late Mark': 'bg-warning-subtle text-warning',
  'Half Day': 'bg-danger-subtle text-danger',
  'On Leave': 'bg-info-subtle text-info',
  'Absent': 'bg-danger-subtle text-danger',
  'Missed Out': 'bg-danger-subtle text-danger',
  'Holiday Work': 'bg-purple-subtle text-purple',
  'Regularized': 'bg-primary-subtle text-primary',
};

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Return local YYYY-MM-DD date string to match local office hours accurately.
 */
const getLocalDateStr = (d = new Date()) => {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

/**
 * Format 24h HH:mm string to 12h "09:30 AM" display format.
 */
const to12Hour = (hhmm = '09:30') => {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '09:30 AM';
  const [hRaw, mRaw] = hhmm.split(':');
  let h = parseInt(hRaw, 10);
  const m = parseInt(mRaw, 10) || 0;
  if (isNaN(h)) return '09:30 AM';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${pad2(h)}:${pad2(m)} ${ampm}`;
};

/**
 * Format Date object to "09:30 AM".
 */
const formatTime12 = (d = new Date()) => {
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${pad2(h)}:${pad2(m)} ${ampm}`;
};

/**
 * Parse "09:30 AM" or "09:30" or "18:30" into minutes since 00:00 (0..1439).
 */
const parseTimeToMinutes = (timeStr) => {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim().toUpperCase();
  const match12 = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const period = match12[3];
    if (h === 12) h = period === 'AM' ? 0 : 12;
    else if (period === 'PM') h += 12;
    return h * 60 + m;
  }
  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const h = parseInt(match24[1], 10);
    const m = parseInt(match24[2], 10);
    return h * 60 + m;
  }
  return null;
};

const formatDurationHHMM = (totalMinutes = 0) => {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${pad2(h)}h ${pad2(m)}m`;
};

const getStatusBadge = (status) => {
  return STATUS_BADGE_MAP[status] || 'bg-secondary-subtle text-secondary';
};

/**
 * Evaluate arrival status based on firstIn minutes vs shift policy and monthly prior late count.
 */
const evaluateArrival = (firstInStr, policy, priorLateCount = 0, leaveContext = 'None') => {
  const shiftStartMins = parseTimeToMinutes(policy.shiftStartTime) ?? 9 * 60 + 30;
  const firstInMins = parseTimeToMinutes(firstInStr);
  if (firstInMins === null) {
    return { status: 'On Time', lateMins: 0, graceUsed: false, latePenaltyHalfDay: false };
  }

  // Holiday / Week-off working has no late penalty
  if (leaveContext === 'Holiday Working' || leaveContext === 'Week-Off Working') {
    return { status: 'Holiday Work', lateMins: 0, graceUsed: false, latePenaltyHalfDay: false };
  }

  // Half-Day approved leave shifts allowance automatically
  if (leaveContext === 'Half Day - First Half' || leaveContext === 'Half Day - Second Half') {
    return { status: 'Half Day', lateMins: 0, graceUsed: false, latePenaltyHalfDay: false };
  }

  const diff = Math.max(0, firstInMins - shiftStartMins);
  if (diff <= (policy.graceMinutes ?? 15)) {
    return {
      status: 'On Time',
      lateMins: 0,
      graceUsed: diff > 0,
      latePenaltyHalfDay: false,
    };
  }

  if (diff <= (policy.lateMarkCutoffMinutes ?? 90)) {
    const perHalfDay = policy.lateMarksPerHalfDay || 3;
    const isNthLatePenalty = (priorLateCount + 1) % perHalfDay === 0;
    return {
      status: isNthLatePenalty ? 'Half Day' : 'Late Mark',
      lateMins: diff,
      graceUsed: false,
      latePenaltyHalfDay: isNthLatePenalty,
    };
  }

  // Beyond 90 mins late (e.g. after 11:00 AM) -> Direct Half Day
  return {
    status: 'Half Day',
    lateMins: diff,
    graceUsed: false,
    latePenaltyHalfDay: false,
  };
};

/**
 * Compute gross span, desk work time, lunch, quick/courier breaks, official duty, excess breaks,
 * overtime, and live secondsElapsed from punchLogs + policy.
 */
const recalculateAttendanceMetrics = (record, policy, options = {}) => {
  const { now = new Date(), priorLateCount = 0, isShiftEndedOverride = false } = options;
  const logs = Array.isArray(record.punchLogs) ? record.punchLogs : [];
  const todayStr = getLocalDateStr(now);
  const isToday = record.date === todayStr;

  const getLogMinutes = (log) => {
    if (log && log.time) {
      const m = parseTimeToMinutes(log.time);
      if (m !== null) return m;
    }
    if (log && log.timestamp) {
      const d = new Date(log.timestamp);
      return d.getHours() * 60 + d.getMinutes();
    }
    return 0;
  };

  let rawWorkMinutes = 0;
  let lunchMinutes = 0;
  let quickExitMinutes = 0;
  let officialDutyMinutes = 0;

  let activeWorkStartMins = null;
  let activeBreakStartMins = null;
  let activeBreakCategory = null; // 'LUNCH' | 'QUICK' | 'OFFICIAL'

  const nowMins = isToday ? now.getHours() * 60 + now.getMinutes() : null;

  for (let i = 0; i < logs.length; i++) {
    const log = logs[i];
    const mins = getLogMinutes(log);
    const cat = log.category || (log.type === 'IN' ? 'WORK_IN' : 'WORK_OUT');

    if (log.type === 'IN') {
      // Closing a break interval if one was open
      if (activeBreakStartMins !== null) {
        const gap = Math.max(0, mins - activeBreakStartMins);
        if (cat === 'LUNCH_IN' || activeBreakCategory === 'LUNCH') {
          lunchMinutes += gap;
        } else if (cat === 'OFFICIAL_IN' || activeBreakCategory === 'OFFICIAL') {
          officialDutyMinutes += gap;
        } else if (cat === 'QUICK_IN' || activeBreakCategory === 'QUICK') {
          quickExitMinutes += gap;
        } else {
          // Auto-classify untagged biometric break
          if (gap <= (policy.quickExitAllowanceMinutes ?? 15) + 5) {
            quickExitMinutes += gap;
          } else {
            lunchMinutes += gap;
          }
        }
        activeBreakStartMins = null;
        activeBreakCategory = null;
      }
      if (activeWorkStartMins === null) {
        activeWorkStartMins = mins;
      }
    } else {
      // Type === 'OUT'
      if (activeWorkStartMins !== null) {
        rawWorkMinutes += Math.max(0, mins - activeWorkStartMins);
        activeWorkStartMins = null;
      }
      if (cat === 'LUNCH_OUT') {
        activeBreakStartMins = mins;
        activeBreakCategory = 'LUNCH';
      } else if (cat === 'QUICK_OUT') {
        activeBreakStartMins = mins;
        activeBreakCategory = 'QUICK';
      } else if (cat === 'OFFICIAL_OUT') {
        activeBreakStartMins = mins;
        activeBreakCategory = 'OFFICIAL';
      } else if (cat === 'BIOMETRIC_SCAN' && i < logs.length - 1) {
        // Biometric intermediate scan before next IN
        activeBreakStartMins = mins;
        activeBreakCategory = 'AUTO';
      } else {
        // Final WORK_OUT
        activeBreakStartMins = null;
        activeBreakCategory = null;
      }
    }
  }

  // Live ongoing session duration (if today & still active)
  if (isToday && nowMins !== null) {
    if (activeWorkStartMins !== null) {
      rawWorkMinutes += Math.max(0, nowMins - activeWorkStartMins);
    } else if (activeBreakStartMins !== null) {
      const liveBreak = Math.max(0, nowMins - activeBreakStartMins);
      if (activeBreakCategory === 'LUNCH') lunchMinutes += liveBreak;
      else if (activeBreakCategory === 'OFFICIAL') officialDutyMinutes += liveBreak;
      else if (activeBreakCategory === 'QUICK') quickExitMinutes += liveBreak;
    }
  }

  const firstLogMins = logs.length > 0 ? getLogMinutes(logs[0]) : parseTimeToMinutes(record.firstIn);
  const lastLog = logs.length > 0 ? logs[logs.length - 1] : null;
  const lastEndMins =
    lastLog && lastLog.type === 'OUT'
      ? getLogMinutes(lastLog)
      : isToday && nowMins !== null
      ? nowMins
      : parseTimeToMinutes(record.lastOut) ?? firstLogMins;

  const grossMinutes = firstLogMins !== null && lastEndMins !== null ? Math.max(0, lastEndMins - firstLogMins) : 0;

  const lunchAllow = policy.lunchAllowanceMinutes ?? 45;
  const quickAllow = policy.quickExitAllowanceMinutes ?? 15;
  const paidLunchMinutes = Math.min(lunchMinutes, lunchAllow);
  const paidQuickMinutes = Math.min(quickExitMinutes, quickAllow);
  const excessLunch = Math.max(0, lunchMinutes - lunchAllow);
  const excessQuick = Math.max(0, quickExitMinutes - quickAllow);
  const excessBreakMinutes = excessLunch + excessQuick;

  // rawWorkMinutes already excludes lunch & quick breaks; add paid allowances without double-deducting excess
  const netWorkMinutes = Math.max(
    0,
    rawWorkMinutes + officialDutyMinutes + paidLunchMinutes + paidQuickMinutes
  );
  const fullDayMins = Math.round((policy.fullDayMinHours ?? 8) * 60);
  const halfDayMins = Math.round((policy.halfDayMinHours ?? 4) * 60);

  const overtimeMinutes = Math.max(0, netWorkMinutes - (fullDayMins + 60));

  // Determine currentState
  let currentState = record.currentState || 'NOT_STARTED';
  if (logs.length > 0) {
    if (lastLog.type === 'IN') {
      currentState = isToday ? 'WORKING' : 'MISSED_OUT';
    } else if (lastLog.category === 'LUNCH_OUT') {
      currentState = isToday ? 'ON_LUNCH' : 'MISSED_OUT';
    } else if (lastLog.category === 'QUICK_OUT') {
      currentState = isToday ? 'ON_QUICK_BREAK' : 'MISSED_OUT';
    } else if (lastLog.category === 'OFFICIAL_OUT') {
      currentState = isToday ? 'ON_OFFICIAL_DUTY' : 'MISSED_OUT';
    } else {
      currentState = 'SHIFT_ENDED';
    }
  }

  // Evaluate status
  const arrival = evaluateArrival(record.firstIn, policy, priorLateCount, record.leaveContext);
  let status = arrival.status;

  if (record.regularization && record.regularization.status === 'Approved') {
    status = record.status === 'Regularized' || record.status === 'On Time' ? record.status : 'Regularized';
  } else if (currentState === 'MISSED_OUT') {
    status = 'Missed Out';
  } else if (currentState === 'SHIFT_ENDED' || isShiftEndedOverride) {
    const shiftEndMins = parseTimeToMinutes(policy.shiftEndTime || '18:00');
    const stayedTillShiftEnd =
      lastEndMins !== null &&
      shiftEndMins !== null &&
      lastEndMins >= shiftEndMins &&
      excessBreakMinutes === 0;

    if (record.leaveContext === 'Holiday Working' || record.leaveContext === 'Week-Off Working') {
      status = 'Holiday Work';
    } else if (record.leaveContext === 'Half Day - First Half' || record.leaveContext === 'Half Day - Second Half') {
      status = netWorkMinutes >= halfDayMins ? 'Half Day' : 'Absent';
    } else if (grossMinutes < halfDayMins) {
      status = 'Absent';
    } else if (netWorkMinutes < halfDayMins || (netWorkMinutes < fullDayMins && !stayedTillShiftEnd)) {
      status = 'Half Day';
    } else {
      status = arrival.status;
    }
  }

  const secondsElapsed = Math.max(0, netWorkMinutes * 60);

  return {
    grossMinutes,
    netWorkMinutes,
    lunchMinutes,
    quickExitMinutes,
    officialDutyMinutes,
    excessBreakMinutes,
    overtimeMinutes,
    secondsElapsed,
    totalHours: formatDurationHHMM(netWorkMinutes),
    graceUsed: arrival.graceUsed,
    lateMins: arrival.lateMins,
    latePenaltyHalfDay: arrival.latePenaltyHalfDay,
    cumulativeLateCount: arrival.lateMins > 0 ? priorLateCount + 1 : priorLateCount,
    currentState,
    status,
    statusBadge: getStatusBadge(status),
  };
};

/**
 * Calculate Haversine distance in meters between two GPS coordinates.
 */
const calculateDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

module.exports = {
  getLocalDateStr,
  to12Hour,
  formatTime12,
  parseTimeToMinutes,
  formatDurationHHMM,
  getStatusBadge,
  evaluateArrival,
  recalculateAttendanceMetrics,
  calculateDistanceMeters,
};

