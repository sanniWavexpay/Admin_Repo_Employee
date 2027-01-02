import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetTodayStatusQuery,
  useGetAttendanceSummaryQuery,
  usePunchToggleMutation,
  useGetPunchLogsQuery,
  useSubmitRegularizationMutation,
  useGetAttendancePolicyQuery,
  useGetCurrentUserQuery,
  useEnrollEmployeeFaceMutation,
  useGetHolidaysQuery,
  useGetLeavesQuery,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SciFiFaceScannerModal } from '../../components/SciFiFaceScannerModal';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import PunchOutReasonModal from '../../components/PunchOutReasonModal';
import LiveShiftTimerHUD from '../../components/LiveShiftTimerHUD';
import { getCurrentCoordinates } from '../../utils/geolocation';
import ExportTimesheetModal from '../../components/ExportTimesheetModal';
import { validateRequiredText, formatDateDDMMYY } from '../../utils/validators';

interface PunchLogEntry {
  time: string;
  type: 'IN' | 'OUT';
  category?: string;
  note?: string;
  device?: string;
  location?: string;
}

interface TimesheetRow {
  id: string;
  date: string;
  firstIn: string;
  lastOut: string;
  hours: string;
  shift: string;
  status: string;
  statusBadge: string;
  lateMins: number;
  terminal: string;
  lunchMinutes: number;
  quickExitMinutes: number;
  officialDutyMinutes: number;
  excessBreakMinutes: number;
  regularization?: {
    status: string;
    requestType?: string;
    reason?: string;
    reviewRemarks?: string;
    reviewedBy?: string;
  };
  isSynthetic?: boolean;
  punchLogs: PunchLogEntry[];
}

const formatDayName = (isoDate: string) => {
  const d = new Date(`${isoDate}T00:00:00`);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { weekday: 'long' });
};

const formatDisplayDate = (isoDate: string) => {
  return formatDateDDMMYY(isoDate);
};

const getLocalTodayYYYYMM = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const STATE_BADGE_MAP: Record<string, { label: string; badgeClass: string }> = {
  NOT_STARTED: { label: 'NOT CLOCKED IN', badgeClass: 'bg-secondary-subtle text-secondary' },
  WORKING: { label: 'ON DUTY • WORKING', badgeClass: 'bg-success-subtle text-success' },
  ON_LUNCH: { label: 'ON LUNCH BREAK', badgeClass: 'bg-warning-subtle text-warning' },
  ON_QUICK_BREAK: { label: 'QUICK EXIT / COURIER', badgeClass: 'bg-info-subtle text-info' },
  ON_OFFICIAL_DUTY: { label: 'OFFICIAL OUT-DUTY', badgeClass: 'bg-primary-subtle text-primary' },
  SHIFT_ENDED: { label: 'SHIFT ENDED', badgeClass: 'bg-purple-subtle text-purple' },
  MISSED_OUT: { label: 'MISSED PUNCH-OUT', badgeClass: 'bg-danger-subtle text-danger' },
};

const EmployeeAttendance: React.FC = () => {
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === (currentUser?.branchId || activeBranchId)) || branches[0];

  const { showToast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState(getLocalTodayYYYYMM());
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deviceType, setDeviceType] = useState<'Web Portal' | 'Mobile GPS Punch' | 'Biometric Gate'>('Web Portal');

  // Dynamic MongoDB Queries
  const { data: todayStatusData, isLoading: isLoadingToday, refetch: refetchToday } = useGetTodayStatusQuery(undefined, { pollingInterval: 15000 });
  const { data: summaryApiData, refetch: refetchSummary } = useGetAttendanceSummaryQuery(
    { month: selectedMonth, employeeCode: currentUser?.employeeCode },
    { skip: !currentUser?.employeeCode, pollingInterval: 30000 }
  );
  const { data: logsApiData, isLoading: isLoadingLogs, refetch: refetchLogs } = useGetPunchLogsQuery(
    { branchId: currentUser?.branchId, employeeCode: currentUser?.employeeCode },
    { skip: !currentUser?.employeeCode, pollingInterval: 30000 }
  );
  const [punchToggleApi, { isLoading: isPunching }] = usePunchToggleMutation();
  const punchLockRef = useRef(false);
  const [submitRegApi, { isLoading: isSubmittingReg }] = useSubmitRegularizationMutation();
  const { data: policyApiData } = useGetAttendancePolicyQuery();
  const { data: meApiData, refetch: refetchMe } = useGetCurrentUserQuery();
  const { data: holidaysApiData } = useGetHolidaysQuery({ onlyConfirmed: 'true' });
  const { data: leavesApiData } = useGetLeavesQuery();
  const [enrollFaceApi] = useEnrollEmployeeFaceMutation();

  const [faceModal, setFaceModal] = useState<{
    open: boolean;
    mode: 'enroll' | 'verify';
    pendingPunch?: { action: string; extra: { note?: string; forceEarlyExit?: boolean } };
  }>({ open: false, mode: 'verify' });

  const [currentClock, setCurrentClock] = useState('');
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Action Modals: Punch Out Selector / Official Duty Note / Early Exit Confirm / Regularization Request
  const [punchOutModalOpen, setPunchOutModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [geofenceAlert, setGeofenceAlert] = useState('');
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [dutyModalOpen, setDutyModalOpen] = useState(false);
  const [dutyNote, setDutyNote] = useState('');
  const [earlyConfirmData, setEarlyConfirmData] = useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const [regModal, setRegModal] = useState<{ open: boolean; row: TimesheetRow | null }>({ open: false, row: null });
  const [viewRegModal, setViewRegModal] = useState<{ open: boolean; row: TimesheetRow | null }>({ open: false, row: null });
  const [regForm, setRegForm] = useState({
    date: new Date().toISOString().split('T')[0],
    requestType: 'Late Mark Waiver',
    requestedFirstIn: '09:30 AM',
    requestedLastOut: '06:30 PM',
    reason: '',
  });
  const [regError, setRegError] = useState('');

  const policy = todayStatusData?.policy || {
    shiftStartFormatted: '09:30 AM',
    shiftEndFormatted: '06:30 PM',
    graceMinutes: 15,
    lateMarkCutoffMinutes: 90,
    lateMarksPerHalfDay: 3,
    lunchAllowanceMinutes: 45,
    quickExitAllowanceMinutes: 15,
    fullDayMinHours: 8,
    halfDayMinHours: 4,
  };

  const todayRecord = todayStatusData?.data || null;
  const currentState: string = todayStatusData?.currentState || 'NOT_STARTED';
  const dayContext = todayStatusData?.dayContext;
  const monthlyLateCount: number = todayStatusData?.monthlyLateCount ?? 0;

  useEffect(() => {
    if (todayRecord && typeof todayRecord.secondsElapsed === 'number') {
      setSecondsElapsed(todayRecord.secondsElapsed);
    } else {
      setSecondsElapsed(0);
    }
  }, [todayRecord]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentClock(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentState!== 'WORKING') return;
    const t = setInterval(() => setSecondsElapsed((prev) => prev + 1), 1000);
    return () => clearInterval(t);
  }, [currentState]);

  const formatHMS = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  };

  const refreshAll = async () => {
    await Promise.all([refetchToday(), refetchSummary(), refetchLogs()]);
  };

  const triggerPunchAction = async (
    action: string,
    extra: { note?: string; forceEarlyExit?: boolean; faceDescriptor?: number[] } = {}
  ) => {
    const bioPolicy = policyApiData?.data?.biometricPolicy || {};
    const requireWebFace = bioPolicy.requireFaceForWebPunch !== false;
    const hasEnrolledFace = Array.isArray(meApiData?.data?.faceDescriptor) && meApiData.data.faceDescriptor.length >= 64;

    if (deviceType !== 'Biometric Gate' && requireWebFace && !extra.faceDescriptor) {
      setFaceModal({
        open: true,
        mode: hasEnrolledFace ? 'verify' : 'enroll',
        pendingPunch: { action, extra },
      });
      return;
    }

    if (punchLockRef.current || isPunching || isLocatingGps) return;
    punchLockRef.current = true;
    setGeofenceAlert('');
    const workMode = todayStatusData?.workMode || 'On-Site';
    let coords: { latitude?: number; longitude?: number } = {};

    try {
      if (deviceType !== 'Biometric Gate' && action !== 'OFFICIAL_OUT') {
        setIsLocatingGps(true);
        try {
          coords = await getCurrentCoordinates();
        } catch (geoErr: any) {
          if (workMode !== 'WFH') {
            const msg = geoErr?.message || 'Location permission required to punch from Web Portal.';
            setGeofenceAlert(msg);
            showToast(msg, 'error', 'Location Required');
            return;
          }
        } finally {
          setIsLocatingGps(false);
        }
      }

      const res = await punchToggleApi({
        action,
        deviceType,
        note: extra.note,
        forceEarlyExit: extra.forceEarlyExit,
        faceDescriptor: extra.faceDescriptor,
        ...coords,
      }).unwrap();

      if (res?.requiresConfirmation) {
        setEarlyConfirmData({ open: true, message: res.message });
        return;
      }

      await refreshAll();
      showToast(res.message || 'Attendance punch recorded!', 'success', 'Attendance Synced');
    } catch (err: any) {
      const errMsg = err?.data?.message || 'Unable to record punch.';
      if (err?.data?.geofenceBlocked) {
        setGeofenceAlert(errMsg);
      }
      showToast(errMsg, 'error', err?.data?.geofenceBlocked ? 'Location Out of Range' : 'Punch Blocked');
    } finally {
      setIsLocatingGps(false);
      punchLockRef.current = false;
    }
  };

  const handleOpenRegularization = (row: TimesheetRow | null) => {
    if (row) {
      const typeDefault =
        row.status === 'Missed Out'
          ? 'Missed Punch-Out'
          : row.status === 'Late Mark'
          ? 'Late Mark Waiver'
          : row.status === 'Half Day'
          ? 'Short Hours Waiver'
          : 'Official Duty / Courier';
      setRegForm({
        date: row.date,
        requestType: typeDefault,
        requestedFirstIn: row.firstIn || '--',
        requestedLastOut: row.lastOut || '--',
        reason: '',
      });
    } else {
      setRegForm({
        date: new Date().toISOString().split('T')[0],
        requestType: 'Missed Punch-Out',
        requestedFirstIn: '--',
        requestedLastOut: 'Missed Punch-Out',
        reason: '',
      });
    }
    setRegError('');
    setRegModal({ open: true, row });
  };

  const handleRegularizationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const reasonCheck = validateRequiredText(regForm.reason, 'Justification', 5, 250);
    if (!reasonCheck.isValid) {
      setRegError(reasonCheck.message);
      showToast(reasonCheck.message, 'warning', 'Invalid Reason');
      return;
    }

    try {
      const res = await submitRegApi({
        id: regModal.row?.isSynthetic ? undefined : regModal.row?.id,
        date: regForm.date,
        requestType: regForm.requestType,
        requestedFirstIn: regForm.requestedFirstIn,
        requestedLastOut: regForm.requestedLastOut,
        reason: regForm.reason.trim(),
      }).unwrap();
      await refreshAll();
      setRegModal({ open: false, row: null });
      showToast(res?.message || 'Regularization request submitted!', 'success', 'Request Sent');
    } catch (err: any) {
      const msg = err?.data?.message || 'Failed to submit regularization request.';
      setRegError(msg);
      showToast(msg, 'error');
    }
  };

  const logsList: TimesheetRow[] = useMemo(() => {
    const rawLogs = Array.isArray(logsApiData?.data) ? logsApiData.data : [];
    const byDate = new Map<string, TimesheetRow>();
    for (const p of rawLogs) {
      if (selectedMonth && !String(p.date || '').startsWith(selectedMonth)) continue;
      if (!p.date) continue;
      byDate.set(p.date, {
        id: p._id || p.id,
        date: p.date,
        firstIn: p.firstIn || '--',
        lastOut: p.lastOut || '--',
        hours: p.totalHours || '00h 00m',
        shift: `${p.shiftStart || policy.shiftStartFormatted} - ${p.shiftEnd || policy.shiftEndFormatted}`,
        status: p.status || 'On Time',
        statusBadge: p.statusBadge || 'bg-secondary-subtle text-secondary',
        lateMins: p.lateMins || 0,
        terminal: p.deviceType || 'Web Portal',
        lunchMinutes: p.lunchMinutes || 0,
        quickExitMinutes: p.quickExitMinutes || 0,
        officialDutyMinutes: p.officialDutyMinutes || 0,
        excessBreakMinutes: p.excessBreakMinutes || 0,
        regularization: p.regularization,
        punchLogs: Array.isArray(p.punchLogs) ? p.punchLogs : [],
      });
    }

    if (!selectedMonth || !/^\d{4}-\d{2}$/.test(selectedMonth)) {
      return Array.from(byDate.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
    }

    const [yrStr, moStr] = selectedMonth.split('-');
    const year = Number(yrStr);
    const monthIdx = Number(moStr) - 1;
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const currentMonthIso = todayIso.slice(0, 7);
    const maxDay =
      selectedMonth === currentMonthIso
        ? Math.min(daysInMonth, Number(todayIso.slice(8, 10)))
        : selectedMonth > currentMonthIso
        ? 0
        : daysInMonth;

    const holidayMap = new Map<string, string>();
    const monthShorts = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    for (const h of Array.isArray(holidaysApiData?.data) ? holidaysApiData.data : []) {
      if (h.approvalStatus && h.approvalStatus !== 'Confirmed') continue;
      if (h.branchId && h.branchId !== 'all' && h.branchId !== currentUser?.branchId) continue;
      if (h.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(h.isoDate).trim())) {
        holidayMap.set(String(h.isoDate).trim(), h.name || 'Company Holiday');
      } else {
        const mIdx = monthShorts.indexOf(String(h.monthShort || '').toUpperCase());
        const dNum = Number(h.date);
        if (h.year && mIdx >= 0 && Number.isFinite(dNum) && dNum >= 1 && dNum <= 31) {
          holidayMap.set(
            `${h.year}-${String(mIdx + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`,
            h.name || 'Company Holiday'
          );
        }
      }
    }

    const approvedLeaves = (Array.isArray(leavesApiData?.data) ? leavesApiData.data : []).filter(
      (l: any) =>
        (!currentUser?.employeeCode || l.employeeCode === currentUser.employeeCode) &&
        l.status === 'Approved'
    );

    const weeklyOffRule = policyApiData?.data?.payrollPolicy?.weeklyOffRule || 'SUNDAY_ONLY';
    const isWeekOff = (jsDate: Date) => {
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

    const result: TimesheetRow[] = [];
    for (let day = maxDay; day >= 1; day--) {
      const dateStr = `${yrStr}-${moStr}-${String(day).padStart(2, '0')}`;
      const existing = byDate.get(dateStr);
      if (existing) {
        result.push(existing);
        continue;
      }

      const holName = holidayMap.get(dateStr);
      if (holName) {
        result.push({
          id: `holiday_${dateStr}`,
          isSynthetic: true,
          date: dateStr,
          firstIn: '--',
          lastOut: '--',
          hours: '--',
          shift: `${policy.shiftStartFormatted} - ${policy.shiftEndFormatted}`,
          status: 'Holiday',
          statusBadge: 'bg-success-subtle text-success',
          lateMins: 0,
          terminal: holName,
          lunchMinutes: 0,
          quickExitMinutes: 0,
          officialDutyMinutes: 0,
          excessBreakMinutes: 0,
          punchLogs: [],
        });
        continue;
      }

      const jsDate = new Date(`${dateStr}T00:00:00`);
      if (isWeekOff(jsDate)) {
        result.push({
          id: `weekoff_${dateStr}`,
          isSynthetic: true,
          date: dateStr,
          firstIn: '--',
          lastOut: '--',
          hours: '--',
          shift: `${policy.shiftStartFormatted} - ${policy.shiftEndFormatted}`,
          status: 'Weekly Off',
          statusBadge: 'bg-secondary-subtle text-secondary',
          lateMins: 0,
          terminal: 'Sunday Weekly Off',
          lunchMinutes: 0,
          quickExitMinutes: 0,
          officialDutyMinutes: 0,
          excessBreakMinutes: 0,
          punchLogs: [],
        });
        continue;
      }

      const lv = approvedLeaves.find(
        (l: any) => l.startDate <= dateStr && (l.endDate || l.startDate) >= dateStr
      );
      if (lv) {
        result.push({
          id: `leave_${dateStr}`,
          isSynthetic: true,
          date: dateStr,
          firstIn: '--',
          lastOut: '--',
          hours: '--',
          shift: `${policy.shiftStartFormatted} - ${policy.shiftEndFormatted}`,
          status: 'On Leave',
          statusBadge: 'bg-info-subtle text-info',
          lateMins: 0,
          terminal: lv.leaveType || 'Approved Leave',
          lunchMinutes: 0,
          quickExitMinutes: 0,
          officialDutyMinutes: 0,
          excessBreakMinutes: 0,
          punchLogs: [],
        });
        continue;
      }

      if (dateStr < todayIso) {
        result.push({
          id: `absent_${dateStr}`,
          isSynthetic: true,
          date: dateStr,
          firstIn: '--',
          lastOut: '--',
          hours: '00h 00m',
          shift: `${policy.shiftStartFormatted} - ${policy.shiftEndFormatted}`,
          status: 'Absent',
          statusBadge: 'bg-danger-subtle text-danger',
          lateMins: 0,
          terminal: 'No Punch Recorded',
          lunchMinutes: 0,
          quickExitMinutes: 0,
          officialDutyMinutes: 0,
          excessBreakMinutes: 0,
          punchLogs: [],
        });
      }
    }

    return result;
  }, [
    logsApiData,
    selectedMonth,
    policy.shiftStartFormatted,
    policy.shiftEndFormatted,
    holidaysApiData,
    leavesApiData,
    policyApiData,
    currentUser?.branchId,
    currentUser?.employeeCode,
  ]);

  const filteredLogs = useMemo(() => {
    return logsList.filter((row) => (statusFilter === 'ALL' ? true : row.status === statusFilter));
  }, [logsList, statusFilter]);

  const summary = summaryApiData?.data || {
    presentDays: 0,
    totalLoggedDays: 0,
    avgWorkHoursFormatted: '00h 00m',
    lateMarksCount: monthlyLateCount,
    lateMarksPerHalfDay: policy.lateMarksPerHalfDay || 3,
    attendanceScorePct: 100,
    lateCycleUsed: 0,
    nextLateTriggersHalfDay: false,
  };

  const stateMeta = STATE_BADGE_MAP[currentState] || STATE_BADGE_MAP.NOT_STARTED;
  const cleanBranchName = String(activeBranch.name || 'Corporate HQ').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim();

  const handleOpenExport = () => {
    setExportModalOpen(true);
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* Header Bar */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)', width: 44, height: 44 }}
          >
            <i className="bi bi-clock-history fs-4"></i>
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h4 className="fw-bold mb-0 text-body">Live Punch Clock &amp; Daily Timesheet</h4>
              <span className="badge rounded-pill bg-success-subtle text-success small px-2.5 py-0.5 fw-bold">
                <i className="bi bi-broadcast me-1"></i>Live Rule Engine
              </span>
            </div>
            <p className="text-secondary small mb-0 mt-0.5">
              Shift: <strong>{policy.shiftStartFormatted} &ndash; {policy.shiftEndFormatted}</strong> &bull; {policy.graceMinutes}m Grace &bull; {policy.lunchAllowanceMinutes}m Lunch &bull; {policy.quickExitAllowanceMinutes}m Quick/Courier
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0 flex-wrap">
          {currentUser?.role !== 'super_admin' && (
            <button
              type="button"
              disabled={isPunching || faceModal.open}
              className="btn d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-bold text-white shadow-sm"
              style={{
                background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)',
                border: 'none',
              }}
              onClick={() => setFaceModal({ open: true, mode: 'enroll' })}
            >
              <i className="bi bi-person-bounding-box"></i>
              <span>
                {Array.isArray(meApiData?.data?.faceDescriptor) && meApiData.data.faceDescriptor.length >= 64
                  ? 'Update Face ID'
                  : 'Enroll Face ID'}
              </span>
            </button>
          )}
          {currentUser?.role !== 'super_admin' && (
            <button
              type="button"
              className="btn btn-outline-primary d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold shadow-sm"
              onClick={() => handleOpenRegularization(null)}
            >
              <i className="bi bi-pencil-square"></i>
              <span>Request Regularization</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-outline-success d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold shadow-sm"
            onClick={handleOpenExport}
          >
            <i className="bi bi-file-earmark-excel-fill text-success fs-6"></i>
            <span>Export Timesheet</span>
          </button>
        </div>
      </div>

      {/* Holiday / Leave / Penalty Notice Banner */}
      {(dayContext?.isHolidayToday || dayContext?.leaveContext === 'Full Day Leave' || summary.nextLateTriggersHalfDay) && (
        <div className="alert alert-warning rounded-4 border-0 shadow-sm d-flex align-items-center gap-2.5 mb-3 py-2.5 px-3 small">
          <i className="bi bi-info-circle-fill fs-5 text-warning flex-shrink-0"></i>
          <div>
            {dayContext?.leaveContext === 'Full Day Leave' && (
              <div><strong>Approved Leave Active Today:</strong> Normal check-in is disabled while leave is active.</div>
            )}
            {dayContext?.isHolidayToday && (
              <div><strong>{dayContext.holidayName}:</strong> Attendance punch is closed today (Paid Weekly Off / Holiday).</div>
            )}
            {summary.nextLateTriggersHalfDay && (
              <div><strong>Late Mark Warning:</strong> You have {summary.lateCycleUsed} of {summary.lateMarksPerHalfDay} late marks in the current cycle. Next late arrival will trigger a Half Day!</div>
            )}
          </div>
        </div>
      )}

      {/* Live Punch Interactive Hero Widget */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
        {isLoadingToday ? (
          <SectionLoader message="Synchronizing punch state & company policy..." minHeight="200px" />
        ) : (
          <div className="row g-4 align-items-start">
            {/* Left Console: Live Clock & Smart State Buttons */}
            <div className="col-12 col-lg-5 border-lg-end">
              <div className="text-center py-2">
                <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap mb-2">
                  <span className="badge rounded-pill bg-primary-subtle text-primary fw-bold px-3 py-1 text-nowrap">
                    <i className="bi bi-geo-alt-fill me-1 text-warning"></i>
                    {cleanBranchName} &bull; {activeBranch.code || 'HQ'}
                  </span>
                  <span className={`badge rounded-pill px-2.5 py-1 fw-bold text-nowrap ${stateMeta.badgeClass}`}>
                    {stateMeta.label}
                  </span>
                  <span className={`badge rounded-pill px-2.5 py-1 fw-bold text-nowrap ${
                    todayStatusData?.workMode === 'WFH'
                      ? 'bg-info-subtle text-info'
                      : todayStatusData?.workMode === 'Hybrid'
                      ? 'bg-purple-subtle text-purple'
                      : 'bg-success-subtle text-success'
                  }`}>
                    <i className={`bi ${todayStatusData?.workMode === 'WFH' ? 'bi-laptop' : 'bi-crosshair'} me-1`}></i>
                    {todayStatusData?.workMode === 'WFH'
                      ? 'WFH Mode'
                      : todayStatusData?.workMode === 'Hybrid'
                      ? 'Hybrid Mode'
                      : `On-Site (${todayStatusData?.branchCoordinates?.radiusMeters || policy.gpsRadiusMeters || 150}m GPS)`}
                  </span>
                  <span className="badge rounded-pill bg-body-tertiary text-body border px-2.5 py-1 fw-semibold text-nowrap">
                    <i className="bi bi-calendar3 me-1 text-success"></i>
                    {formatDateDDMMYY(new Date())}
                  </span>
                </div>

                {geofenceAlert && (
                  <div className="alert alert-danger rounded-3 py-2 px-3 small text-start mb-2 border-0 shadow-sm d-flex align-items-start gap-2">
                    <i className="bi bi-geo-alt-fill text-danger flex-shrink-0 mt-0.5"></i>
                    <span>{geofenceAlert}</span>
                  </div>
                )}

                <LiveShiftTimerHUD
                  secondsElapsed={secondsElapsed}
                  targetHours={policy.fullDayMinHours || 8}
                  currentState={currentState}
                  currentClock={currentClock}
                  firstIn={todayRecord?.firstIn}
                  shiftEndFormatted={policy.shiftEndFormatted}
                />

                {/* Device Selector */}
                <div className="d-flex justify-content-center mb-3">
                  <select
                    className="form-select form-select-sm rounded-pill w-auto px-3 fw-semibold"
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value as any)}
                  >
                    <option value="Web Portal">Device: Web Portal</option>
                    <option value="Biometric Gate">Device: Biometric Gate Card/Finger</option>
                    <option value="Mobile GPS Punch">Device: Mobile GPS ({policy.gpsRadiusMeters || 150}m)</option>
                  </select>
                </div>

                {/* Action Buttons Driven by Current State */}
                {currentState === 'NOT_STARTED' && (
                  <button
                    type="button"
                    className="btn btn-lg w-100 py-3 rounded-3 fw-bold text-white shadow-sm d-flex align-items-center justify-content-center gap-2"
                    style={{
                      background:
                        dayContext?.isHolidayToday || dayContext?.leaveContext === 'Full Day Leave'
                          ? '#94A3B8'
                          : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                      border: 'none',
                    }}
                    onClick={() => triggerPunchAction('WORK_IN')}
                    disabled={isPunching || isLocatingGps || Boolean(dayContext?.isHolidayToday) || dayContext?.leaveContext === 'Full Day Leave'}
                  >
                    {isLocatingGps ? <ButtonSpinner label="Locating GPS..." /> : isPunching ? <ButtonSpinner label="Clocking In..." /> : (
                      <>
                        <i className={`bi ${dayContext?.isHolidayToday || dayContext?.leaveContext === 'Full Day Leave' ? 'bi-lock-fill' : 'bi-box-arrow-in-right'} fs-5`}></i>
                        <span>
                          {dayContext?.isHolidayToday
                            ? 'Holiday / Weekly Off — Punch Closed'
                            : dayContext?.leaveContext === 'Full Day Leave'
                            ? 'Approved Leave — Punch Closed'
                            : 'Punch In / Start Shift'}
                        </span>
                      </>
                    )}
                  </button>
                )}

                {currentState === 'WORKING' && (
                  <div className="row g-2">
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn btn-outline-primary w-100 py-2.5 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-1.5"
                        onClick={() => setPunchOutModalOpen(true)}
                        disabled={isPunching}
                      >
                        <i className="bi bi-cup-hot"></i>
                        <span>Step Out / Break</span>
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn btn-danger w-100 py-2.5 rounded-3 fw-bold text-white shadow-sm d-flex align-items-center justify-content-center gap-1.5"
                        onClick={() => triggerPunchAction('WORK_OUT')}
                        disabled={isPunching || isLocatingGps}
                      >
                        {isLocatingGps ? <ButtonSpinner label="Locating..." /> : isPunching ? <ButtonSpinner label="Ending..." /> : (
                          <>
                            <i className="bi bi-box-arrow-right"></i>
                            <span>End Shift</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {(currentState === 'ON_LUNCH' || currentState === 'ON_QUICK_BREAK' || currentState === 'ON_OFFICIAL_DUTY') && (
                  <button
                    type="button"
                    className="btn btn-lg w-100 py-3 rounded-3 fw-bold text-white shadow-sm d-flex align-items-center justify-content-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)', border: 'none' }}
                    onClick={() => triggerPunchAction('RESUME_IN')}
                    disabled={isPunching}
                  >
                    {isPunching ? <ButtonSpinner label="Resuming..." /> : (
                      <>
                        <i className="bi bi-play-circle-fill fs-5"></i>
                        <span>Resume Work (Gate Check-In)</span>
                      </>
                    )}
                  </button>
                )}

                {currentState === 'SHIFT_ENDED' && (
                  <div className="d-flex flex-column gap-2">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border small text-secondary">
                      Shift Ended at <strong className="text-body">{todayRecord?.lastOut}</strong> &bull; Status:{' '}
                      <strong className="text-body">{todayRecord?.status}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-primary w-100 py-2 rounded-3 fw-semibold small d-flex align-items-center justify-content-center gap-1.5"
                      onClick={() => triggerPunchAction('RESUME_IN')}
                      disabled={isPunching}
                    >
                      <i className="bi bi-arrow-counterclockwise"></i>
                      <span>Re-open Shift (Accidental Punch-Out?)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel: Shift Telemetry Summary + Live Today Gate Punch Timeline */}
            <div className="col-12 col-lg-7 pt-lg-1">
              <div className="row g-2 mb-3">
                <div className="col-6 col-sm-4">
                  <div className="p-2.5 rounded-3 bg-body-tertiary border h-100">
                    <div className="text-secondary" style={{ fontSize: '11px', fontWeight: 600 }}>Shift Window</div>
                    <div className="fw-bold text-body small mt-0.5">{policy.shiftStartFormatted || '09:30 AM'} ({policy.fullDayMinHours || 8}h)</div>
                  </div>
                </div>
                <div className="col-6 col-sm-4">
                  <div className="p-2.5 rounded-3 bg-body-tertiary border h-100">
                    <div className="text-secondary" style={{ fontSize: '11px', fontWeight: 600 }}>Today Check-In</div>
                    <div className="fw-bold text-success small mt-0.5">{todayRecord?.checkIn || todayRecord?.checkInTime || todayRecord?.punchLogs?.[0]?.time || 'Pending'}</div>
                  </div>
                </div>
                <div className="col-12 col-sm-4">
                  <div className="p-2.5 rounded-3 bg-body-tertiary border h-100">
                    <div className="text-secondary" style={{ fontSize: '11px', fontWeight: 600 }}>Grace &amp; Breaks</div>
                    <div className="fw-bold text-primary small mt-0.5">{policy.graceMinutes || 15}m grace • {policy.lunchAllowanceMinutes || 45}m lunch</div>
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold text-body mb-0">
                  Today&apos;s Biometric Gate &amp; Break Logs{' '}
                  <span className="text-secondary fw-normal small">({formatDateDDMMYY(new Date())})</span>
                </h6>
                {todayRecord && (
                  <div className="d-flex align-items-center gap-2 flex-wrap small">
                    <span className="badge bg-warning-subtle text-warning px-2.5 py-1">
                      Lunch: {todayRecord.lunchMinutes || 0}/{policy.lunchAllowanceMinutes}m
                    </span>
                    <span className="badge bg-info-subtle text-info px-2.5 py-1">
                      Quick/Courier: {todayRecord.quickExitMinutes || 0}/{policy.quickExitAllowanceMinutes}m
                    </span>
                    {(todayRecord.officialDutyMinutes || 0) > 0 && (
                      <span className="badge bg-primary-subtle text-primary px-2.5 py-1">
                        Official Duty: {todayRecord.officialDutyMinutes}m
                      </span>
                    )}
                    {(todayRecord.excessBreakMinutes || 0) > 0 && (
                      <span className="badge bg-danger-subtle text-danger px-2.5 py-1">
                        Excess Break: -{todayRecord.excessBreakMinutes}m
                      </span>
                    )}
                  </div>
                )}
              </div>

              {!todayRecord ||!todayRecord.punchLogs || todayRecord.punchLogs.length === 0 ? (
                <div className="p-4 rounded-4 bg-body-tertiary border text-center text-secondary">
                  <i className="bi bi-fingerprint fs-2 d-block mb-2 text-primary"></i>
                  <h6 className="fw-bold text-body mb-1">No Biometric Scans Recorded Today</h6>
                  <p className="small mb-0">
                    Click <strong>Punch In / Start Shift</strong> on the left to log your check-in. Shift starts at{' '}
                    <strong>{policy.shiftStartFormatted}</strong> ({policy.graceMinutes}m grace).
                  </p>
                </div>
              ) : (
                <div className="row g-3 align-items-stretch">
                  {todayRecord.punchLogs.map((entry: PunchLogEntry, idx: number) => (
                    <div key={`${entry.time}-${idx}`} className="col-12 col-sm-6 d-flex flex-column">
                      <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-between" style={{ minHeight: '84px' }}>
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-1.5">
                          <span className="text-secondary small fw-bold text-truncate">
                            {entry.note || (entry.type === 'IN' ? 'Gate Check-In' : 'Gate Exit')}
                          </span>
                          <span
                            className={`badge fw-bold flex-shrink-0 text-nowrap px-2.5 py-0.5 ${
                              entry.type === 'IN' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'
                            }`}
                            style={{ fontSize: '10.5px' }}
                          >
                            {entry.category || entry.type}
                          </span>
                        </div>
                        <div className="d-flex align-items-baseline justify-content-between gap-2">
                          <strong className="text-body fw-bold tabular-nums text-nowrap">{entry.time}</strong>
                          <span className="text-muted small text-truncate" style={{ fontSize: '11px' }}>
                            {entry.device || 'Web Portal'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4 Live Dynamic Attendance Metrics Summary Cards */}
      <div className="row g-3 mb-4 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 rounded-4 border-0 shadow-sm h-100 worksync-kpi-card">
            <span className="text-secondary small text-uppercase fw-bold text-truncate d-block" style={{ fontSize: '11px', letterSpacing: '0.4px' }}>
              Days Worked (This Month)
            </span>
            <div className="my-2">
              <h3 className="fw-bold text-body mb-0 tabular-nums">
                {summary.presentDays} / {summary.totalLoggedDays} Days
              </h3>
            </div>
            <span className="text-success small fw-semibold d-flex align-items-center gap-1.5 text-truncate" style={{ fontSize: '11.5px' }}>
              <i className="bi bi-check-circle-fill"></i>
              <span>{summary.onTimeDays || 0} On-Time Shifts</span>
            </span>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 rounded-4 border-0 shadow-sm h-100 worksync-kpi-card">
            <span className="text-secondary small text-uppercase fw-bold text-truncate d-block" style={{ fontSize: '11px', letterSpacing: '0.4px' }}>
              Avg Effective Work / Day
            </span>
            <div className="my-2">
              <h3 className="fw-bold text-primary mb-0 tabular-nums">{summary.avgWorkHoursFormatted}</h3>
            </div>
            <span className="text-secondary small fw-medium d-flex align-items-center gap-1.5 text-truncate" style={{ fontSize: '11.5px' }}>
              <i className="bi bi-info-circle"></i>
              <span>Target: {policy.fullDayMinHours}h Full &bull; {policy.halfDayMinHours}h Half</span>
            </span>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 rounded-4 border-0 shadow-sm h-100 worksync-kpi-card">
            <span className="text-secondary small text-uppercase fw-bold text-truncate d-block" style={{ fontSize: '11px', letterSpacing: '0.4px' }}>
              Monthly Late Cycle
            </span>
            <div className="my-2">
              <h3 className="fw-bold text-warning mb-0 tabular-nums">
                {summary.lateMarksCount} / {summary.lateMarksPerHalfDay} Lates
              </h3>
            </div>
            <span className="text-secondary small fw-medium d-flex align-items-center gap-1.5 text-truncate" style={{ fontSize: '11.5px' }}>
              <i className="bi bi-exclamation-triangle"></i>
              <span>Every {summary.lateMarksPerHalfDay} Lates = 1 Half Day</span>
            </span>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 rounded-4 border-0 shadow-sm h-100 worksync-kpi-card">
            <span className="text-secondary small text-uppercase fw-bold text-truncate d-block" style={{ fontSize: '11px', letterSpacing: '0.4px' }}>
              Attendance Score
            </span>
            <div className="my-2">
              <h3 className="fw-bold text-success mb-0 tabular-nums">{summary.attendanceScorePct}%</h3>
            </div>
            <span className="text-success small fw-semibold d-flex align-items-center gap-1.5 text-truncate" style={{ fontSize: '11.5px' }}>
              <i className="bi bi-award-fill"></i>
              <span>OT Logged: {summary.overtimeHoursFormatted || '00h 00m'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Timesheet Log Table */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h5 className="fw-bold text-body mb-1">Detailed Daily Attendance Timesheet</h5>
            <p className="text-secondary small mb-0">Live system records for {selectedMonth}</p>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <select
              className="form-select form-select-sm rounded-3 shadow-none fw-semibold"
              style={{ width: '150px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="On Time">On Time</option>
              <option value="Late Mark">Late Mark</option>
              <option value="Half Day">Half Day</option>
              <option value="Missed Out">Missed Out</option>
              <option value="Absent">Absent</option>
              <option value="On Leave">On Leave</option>
              <option value="Holiday">Holiday</option>
              <option value="Weekly Off">Weekly Off</option>
              <option value="Regularized">Regularized</option>
            </select>

            <select
              className="form-select form-select-sm rounded-3 shadow-none fw-semibold"
              style={{ width: '165px' }}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Select Month"
            >
              {Array.from({ length: 12 }, (_, i) => {
                const now = new Date();
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                return (
                  <option key={val} value={val}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 ws-table-centered">
            <thead>
              <tr className="border-bottom text-secondary small fw-bold text-uppercase">
                <th scope="col">Date &amp; Day</th>
                <th scope="col">First In</th>
                <th scope="col">Last Out</th>
                <th scope="col">Net Work Hrs</th>
                <th scope="col">Breaks / Courier</th>
                <th scope="col">Status</th>
                <th scope="col">Regularization</th>
                <th scope="col" className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingLogs ? (
                <tr>
                  <td colSpan={8} className="p-0 border-0">
                    <SectionLoader message="Fetching attendance punch logs..." minHeight="180px" />
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-fingerprint fs-2 d-block mb-2 text-muted"></i>
                      <div className="fw-semibold">No attendance punch records found for {selectedMonth}.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="border-bottom">
                    <td>
                      <div className="fw-semibold text-body">{formatDisplayDate(log.date)}</div>
                      <small className="text-secondary">{formatDayName(log.date)}</small>
                    </td>
                    <td>
                      <strong className="text-body tabular-nums">{log.firstIn}</strong>
                    </td>
                    <td>
                      <span
                        className={`tabular-nums ${
                          log.lastOut === 'Active on Duty'
                            ? 'badge bg-success-subtle text-success fw-bold'
                            : log.lastOut === 'Missed Punch-Out'
                            ? 'badge bg-danger-subtle text-danger fw-bold'
                            : 'text-body'
                        }`}
                      >
                        {log.lastOut}
                      </span>
                    </td>
                    <td>
                      <span className="fw-bold text-body tabular-nums">{log.hours}</span>
                    </td>
                    <td className="small text-secondary">
                      {log.isSynthetic ? (
                        <span className="fw-medium">{log.terminal}</span>
                      ) : (
                        <>
                          <span>Lunch {log.lunchMinutes}m</span> &bull; <span>Quick {log.quickExitMinutes}m</span>
                          {log.excessBreakMinutes > 0 && (
                            <span className="text-danger d-block fw-semibold">-{log.excessBreakMinutes}m excess</span>
                          )}
                        </>
                      )}
                    </td>
                    <td>
                      <span className={`badge rounded-pill fw-bold px-2.5 py-1 ${log.statusBadge}`}>
                        {log.status} {log.lateMins > 0 ? `(${log.lateMins}m)` : ''}
                      </span>
                    </td>
                    <td>
                      {log.regularization && log.regularization.status !== 'None' ? (
                        <div>
                          <span
                            className={`badge rounded-pill px-2.5 py-1 fw-semibold ${
                              log.regularization.status === 'Pending'
                                ? 'bg-warning-subtle text-warning'
                                : log.regularization.status === 'Approved'
                                ? 'bg-success-subtle text-success'
                                : 'bg-danger-subtle text-danger'
                            }`}
                          >
                            {log.regularization.status}
                          </span>
                          {log.regularization.requestType && (
                            <div className="text-secondary mt-1" style={{ fontSize: '11px' }}>
                              {log.regularization.requestType}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted small">&mdash;</span>
                      )}
                    </td>
                    <td className="text-end">
                      {log.regularization && log.regularization.status !== 'None' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary rounded-pill px-2.5 py-1 small fw-semibold"
                          onClick={() => setViewRegModal({ open: true, row: log })}
                        >
                          <i className="bi bi-chat-left-text me-1"></i>View Remark
                        </button>
                      ) : currentUser?.role !== 'super_admin' &&
                        !['On Leave', 'Holiday', 'Weekly Off'].includes(log.status) ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-1 small fw-semibold"
                          onClick={() => handleOpenRegularization(log)}
                        >
                          Regularize
                        </button>
                      ) : (
                        <span className="text-secondary small">&mdash;</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Timesheet Options Modal */}
      <ExportTimesheetModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        allRows={logsList.map((r) => ({
          date: r.date,
          firstIn: r.firstIn,
          lastOut: r.lastOut,
          hours: r.hours,
          lunchMinutes: r.lunchMinutes,
          quickExitMinutes: r.quickExitMinutes,
          excessBreakMinutes: r.excessBreakMinutes,
          status: r.status,
          terminal: r.terminal,
          regStatus: r.regularization?.status || 'None',
        }))}
        defaultMonth={selectedMonth}
        titlePrefix="WORKSYNC ENTERPRISE HRMS — TIMESHEET"
        subtitleBuilder={(m) =>
          `Employee: ${currentUser?.name || 'Staff'} (${currentUser?.employeeCode || 'EMP'}) | Branch: ${cleanBranchName} | Shift: ${policy.shiftStartFormatted} - ${policy.shiftEndFormatted} | Month: ${m}`
        }
        fileNamePrefix={`Timesheet_${currentUser?.employeeCode || 'STAFF'}`}
        summaryStats={[
          { label: 'Present Days', value: `${summary.presentDays} / ${summary.totalLoggedDays}` },
          { label: 'Avg Hours / Day', value: summary.avgWorkHoursFormatted },
          { label: 'Late Marks', value: `${summary.lateMarksCount} / ${summary.lateMarksPerHalfDay}` },
          { label: 'Attendance Score', value: `${summary.attendanceScorePct}%` },
        ]}
        onExported={(msg) => showToast(msg, 'success', 'Export Complete')}
      />

      {/* Punch Out Purpose Selector Modal */}
      <PunchOutReasonModal
        isOpen={punchOutModalOpen}
        onClose={() => setPunchOutModalOpen(false)}
        isPunching={isPunching}
        lunchAllowanceMinutes={policy.lunchAllowanceMinutes}
        quickExitAllowanceMinutes={policy.quickExitAllowanceMinutes}
        onSelect={async (action, note) => {
          setPunchOutModalOpen(false);
          await triggerPunchAction(action, { note });
        }}
      />

      {/* Official Out-Duty Note Modal */}
      {dutyModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <h5 className="modal-title fw-bold mb-0 text-body">Log Official Out-Duty / Field Visit</h5>
                <button type="button" className="btn-close" onClick={() => setDutyModalOpen(false)}></button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDutyModalOpen(false);
                  triggerPunchAction('OFFICIAL_OUT', { note: dutyNote.trim() || 'Official Client / Field Task' });
                }}
              >
                <div className="modal-body">
                  <p className="text-secondary small mb-3">
                    Official Out-Duty counts 100% toward your active work hours (non-deductible break).
                  </p>
                  <label className="form-label">Purpose / Location *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Client verification / Courier dispatch / Bank submission"
                    value={dutyNote}
                    onChange={(e) => setDutyNote(e.target.value)}
                    required
                  />
                </div>
                <div className="modal-footer d-flex justify-content-between">
                  <button type="button" className="btn btn-modal-secondary" onClick={() => setDutyModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-modal-primary" disabled={isPunching}>
                    {isPunching ? <ButtonSpinner label="Logging..." /> : 'Start Official Out-Duty'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Early Exit Confirmation Modal */}
      {earlyConfirmData.open && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <h5 className="modal-title fw-bold mb-0 text-warning">Confirm Early Shift End</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEarlyConfirmData({ open: false, message: '' })}
                ></button>
              </div>
              <div className="modal-body">
                <p className="text-body mb-2 fw-semibold">{earlyConfirmData.message}</p>
                <p className="text-secondary small mb-0">
                  If you are only stepping out for Lunch ({policy.lunchAllowanceMinutes}m) or a Quick Gate/Courier task ({policy.quickExitAllowanceMinutes}m), cancel and choose that option instead.
                </p>
              </div>
              <div className="modal-footer d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => setEarlyConfirmData({ open: false, message: '' })}
                >
                  Stay Clocked In
                </button>
                <button
                  type="button"
                  className="btn btn-danger text-white rounded-3 px-3 fw-bold"
                  disabled={isPunching}
                  onClick={() => {
                    setEarlyConfirmData({ open: false, message: '' });
                    triggerPunchAction('WORK_OUT', { forceEarlyExit: true });
                  }}
                >
                  End Shift Anyway
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee Attendance Regularization Modal */}
      {regModal.open && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold mb-0 text-body">Submit Attendance Regularization</h5>
                  <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                    Request HR / Branch Admin approval to fix punch timings or waive late mark
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRegModal({ open: false, row: null })}
                ></button>
              </div>

              <form onSubmit={handleRegularizationSubmit} noValidate>
                <div className="modal-body">
                  {regError && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">{regError}</div>
                  )}

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label d-flex align-items-center justify-content-between">
                        <span>Attendance Date</span>
                        {Boolean(regModal.row) && (
                          <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '10px' }}>
                            <i className="bi bi-lock-fill me-1"></i>Fixed
                          </span>
                        )}
                      </label>
                      <input
                        type="date"
                        className={`form-control ${regModal.row ? 'bg-body-tertiary text-secondary' : ''}`}
                        value={regForm.date}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setRegForm({...regForm, date: e.target.value })}
                        disabled={Boolean(regModal.row)}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Request Category</label>
                      <select
                        className="form-select"
                        value={regForm.requestType}
                        onChange={(e) => setRegForm({...regForm, requestType: e.target.value })}
                      >
                        <option value="Missed Punch-Out">Missed Punch-Out</option>
                        <option value="Late Mark Waiver">Late Mark Waiver</option>
                        <option value="Official Duty / Courier">Official Duty / Courier</option>
                        <option value="Break Excess / Time Fix">Break Excess / Time Fix</option>
                        <option value="Short Hours Waiver">Short Hours Waiver</option>
                      </select>
                    </div>
                  </div>

                  <div className="row g-3 mb-2">
                    <div className="col-6">
                      <label className="form-label d-flex align-items-center justify-content-between">
                        <span>Recorded In-Time</span>
                        <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '10px' }}>
                          <i className="bi bi-lock-fill me-1"></i>Fixed
                        </span>
                      </label>
                      <input
                        type="text"
                        className="form-control bg-body-tertiary text-secondary"
                        value={regForm.requestedFirstIn}
                        readOnly
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label d-flex align-items-center justify-content-between">
                        <span>Recorded Out-Time</span>
                        <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '10px' }}>
                          <i className="bi bi-lock-fill me-1"></i>Fixed
                        </span>
                      </label>
                      <input
                        type="text"
                        className="form-control bg-body-tertiary text-secondary"
                        value={regForm.requestedLastOut}
                        readOnly
                      />
                    </div>
                  </div>
                  <small className="text-secondary d-block mb-3" style={{ fontSize: '11.5px' }}>
                    <i className="bi bi-info-circle me-1 text-info"></i>
                    Attendance date and recorded punch timings are locked. Select your Request Category and explain your reason in Official Justification below.
                  </small>

                  <div>
                    <label className="form-label">Official Justification *</label>
                    <textarea
                      className={`form-control ${regError ? 'is-invalid' : ''}`}
                      rows={3}
                      placeholder="Explain reason (e.g. Forgot card scan on evening exit, client site visit, courier errand delay)..."
                      value={regForm.reason}
                      onChange={(e) => {
                        setRegForm({...regForm, reason: e.target.value });
                        setRegError('');
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setRegModal({ open: false, row: null })}
                    disabled={isSubmittingReg}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-modal-primary" disabled={isSubmittingReg}>
                    {isSubmittingReg ? <ButtonSpinner label="Submitting..." /> : 'Send for Admin Approval'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Regularization Details & Admin Remark Modal */}
      {viewRegModal.open && viewRegModal.row && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '520px' }}>
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <h5 className="modal-title fw-bold mb-0 text-body">Regularization Details</h5>
                    <span
                      className={`badge rounded-pill px-2.5 py-1 small fw-semibold ${
                        viewRegModal.row.regularization?.status === 'Pending'
                          ? 'bg-warning-subtle text-warning'
                          : viewRegModal.row.regularization?.status === 'Approved'
                          ? 'bg-success-subtle text-success'
                          : 'bg-danger-subtle text-danger'
                      }`}
                    >
                      {viewRegModal.row.regularization?.status}
                    </span>
                  </div>
                  <p className="text-secondary small mb-0 mt-0.5" style={{ fontSize: '12px' }}>
                    {formatDisplayDate(viewRegModal.row.date)} ({formatDayName(viewRegModal.row.date)}) &bull;{' '}
                    {viewRegModal.row.regularization?.requestType || 'Regularization'}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setViewRegModal({ open: false, row: null })}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-2 mb-3">
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <div className="text-secondary" style={{ fontSize: '11px' }}>Recorded In</div>
                      <div className="fw-bold text-body small">{viewRegModal.row.firstIn}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <div className="text-secondary" style={{ fontSize: '11px' }}>Recorded Out</div>
                      <div className="fw-bold text-body small">{viewRegModal.row.lastOut}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <div className="text-secondary" style={{ fontSize: '11px' }}>Attendance Status</div>
                      <div className="fw-bold text-body small">{viewRegModal.row.status}</div>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary text-uppercase mb-1">
                    Your Justification
                  </label>
                  <div className="p-3 rounded-3 bg-body-tertiary border text-body small" style={{ whiteSpace: 'pre-wrap' }}>
                    {viewRegModal.row.regularization?.reason || 'No justification recorded.'}
                  </div>
                </div>

                <div>
                  <label className="form-label small fw-bold text-secondary text-uppercase mb-1">
                    Admin Remark
                  </label>
                  <div
                    className={`p-3 rounded-3 border small ${
                      viewRegModal.row.regularization?.status === 'Rejected'
                        ? 'bg-danger-subtle border-danger-subtle text-danger'
                        : viewRegModal.row.regularization?.status === 'Approved'
                        ? 'bg-success-subtle border-success-subtle text-body'
                        : 'bg-warning-subtle border-warning-subtle text-body'
                    }`}
                    style={{ whiteSpace: 'pre-wrap' }}
                  >
                    {viewRegModal.row.regularization?.reviewRemarks ? (
                      <>
                        <div>{viewRegModal.row.regularization.reviewRemarks}</div>
                        {viewRegModal.row.regularization.reviewedBy && (
                          <div className="text-secondary mt-2 fw-semibold" style={{ fontSize: '11.5px' }}>
                            Reviewed by: {viewRegModal.row.regularization.reviewedBy}
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-secondary">Awaiting review by Branch Admin / Super Admin.</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => setViewRegModal({ open: false, row: null })}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <SciFiFaceScannerModal
        open={faceModal.open}
        mode={faceModal.mode}
        title={faceModal.mode === 'enroll' ? 'Enroll Employee Face ID' : 'Attendance Face Verification'}
        subtitle={
          faceModal.mode === 'enroll'
            ? 'Capture your reference biometric signature for Web & Mobile punches'
            : 'Match your live face to record your attendance punch'
        }
        onClose={() => setFaceModal({ open: false, mode: 'verify' })}
        onSuccess={async ({ faceDescriptor, faceImageUrl }) => {
          if (faceModal.mode === 'enroll') {
            const targetId = currentUser?.id || (meApiData?.data?._id as string);
            if (!targetId) throw new Error('User ID not available');
            await enrollFaceApi({ id: targetId, faceDescriptor, faceImageUrl }).unwrap();
            await refetchMe();
            const pending = faceModal.pendingPunch;
            setFaceModal({ open: false, mode: 'verify' });
            showToast('AI Face ID enrolled & locked to your profile!', 'success', 'Face ID Active');
            if (pending) {
              await triggerPunchAction(pending.action, { ...pending.extra, faceDescriptor });
            }
          } else if (faceModal.pendingPunch) {
            const { action, extra } = faceModal.pendingPunch;
            setFaceModal({ open: false, mode: 'verify' });
            await triggerPunchAction(action, { ...extra, faceDescriptor });
          }
        }}
      />
    </div>
  );
};

export default EmployeeAttendance;
