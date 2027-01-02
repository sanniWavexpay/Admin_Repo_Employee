import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../store';
import {
  useGetTodayStatusQuery,
  useGetAttendanceSummaryQuery,
  useGetAttendancePolicyQuery,
  useGetCurrentUserQuery,
  useEnrollEmployeeFaceMutation,
  usePunchToggleMutation,
  useGetLeaveBalanceQuery,
  useGetLoansQuery,
  useGetTasksQuery,
  useGetHolidaysQuery,
  useGetMyPayslipsQuery,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { formatDateDDMMYY } from '../../utils/validators';
import { ButtonSpinner } from '../../components/ThemeLoader';
import PunchOutReasonModal from '../../components/PunchOutReasonModal';
import LiveShiftTimerHUD from '../../components/LiveShiftTimerHUD';
import { SciFiFaceScannerModal } from '../../components/SciFiFaceScannerModal';
import { getCurrentCoordinates } from '../../utils/geolocation';

const EmployeeDashboard: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === (currentUser?.branchId || activeBranchId)) || branches[0];

  // Live RTK Query hooks connected to MongoDB Atlas
  const { data: attendanceData, refetch: refetchAttendance } = useGetTodayStatusQuery();
  const { data: summaryData, refetch: refetchSummary } = useGetAttendanceSummaryQuery(
    currentUser?.employeeCode ? { employeeCode: currentUser.employeeCode } : undefined
  );
  const { data: policyApiData } = useGetAttendancePolicyQuery();
  const { data: meApiData, refetch: refetchMe } = useGetCurrentUserQuery();
  const [enrollFaceApi] = useEnrollEmployeeFaceMutation();
  const [punchToggleApi, { isLoading: isPunching }] = usePunchToggleMutation();
  const [faceModal, setFaceModal] = useState<{
    open: boolean;
    mode: 'enroll' | 'verify';
    pendingPunch?: { action: string; forceEarlyExit: boolean; note: string };
  }>({ open: false, mode: 'verify' });

  const hasEnrolledFace =
    Array.isArray(meApiData?.data?.faceDescriptor) && meApiData.data.faceDescriptor.length >= 64;
  const { data: leaveBalanceData } = useGetLeaveBalanceQuery();
  const { data: loansData } = useGetLoansQuery();
  const { data: tasksData } = useGetTasksQuery();
  const { data: holidaysData } = useGetHolidaysQuery({
    branchId: currentUser?.branchId || activeBranchId || 'all',
    onlyConfirmed: 'true',
  });
  const { data: payslipsData } = useGetMyPayslipsQuery();
  const latestPayslip = payslipsData?.data?.[0] || null;

  // Real-time punch & work hours state strictly synced from MongoDB Atlas
  const [currentState, setCurrentState] = useState<string>('NOT_STARTED');
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [punchTime, setPunchTime] = useState('Not Punched');
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [currentClock, setCurrentClock] = useState('');
  const [punchOutModalOpen, setPunchOutModalOpen] = useState(false);
  const [geofenceAlert, setGeofenceAlert] = useState('');
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const punchLockRef = React.useRef(false);

  const policy = attendanceData?.policy || {
    shiftStartFormatted: '09:30 AM',
    shiftEndFormatted: '06:30 PM',
    lunchAllowanceMinutes: 45,
    quickExitAllowanceMinutes: 15,
    fullDayMinHours: 8,
  };
  const todayAtt = attendanceData?.data || null;
  const attSummary = summaryData?.data || null;

  // Sync today's attendance from backend
  useEffect(() => {
    const serverState = attendanceData?.currentState || 'NOT_STARTED';
    setCurrentState(serverState);
    setIsClockedIn(Boolean(attendanceData?.isClockedIn));
    if (attendanceData && attendanceData.data) {
      const att = attendanceData.data;
      setPunchTime(att.firstIn || 'Not Punched');
      setSecondsElapsed(typeof att.secondsElapsed === 'number' ? att.secondsElapsed : 0);
    } else {
      setPunchTime('Not Punched');
      setSecondsElapsed(0);
    }
  }, [attendanceData]);

  // Live real-time clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentClock(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live logged hours timer ONLY while active WORKING
  useEffect(() => {
    if (currentState!== 'WORKING') return;
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentState]);

  const handlePunchToggle = async (
    action: string = 'BIOMETRIC_SCAN',
    forceEarlyExit = false,
    note = '',
    faceDescriptor?: number[]
  ) => {
    const bioPolicy = policyApiData?.data?.biometricPolicy || {};
    const requireWebFace = bioPolicy.requireFaceForWebPunch !== false;
    if (requireWebFace && !faceDescriptor) {
      setFaceModal({
        open: true,
        mode: hasEnrolledFace ? 'verify' : 'enroll',
        pendingPunch: { action, forceEarlyExit, note },
      });
      return;
    }

    if (punchLockRef.current || isPunching || isLocatingGps) return;
    punchLockRef.current = true;
    setGeofenceAlert('');
    const workMode = attendanceData?.workMode || 'On-Site';
    let coords: { latitude?: number; longitude?: number } = {};

    try {
      if (action !== 'OFFICIAL_OUT') {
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
        deviceType: 'Web Portal',
        forceEarlyExit,
        note,
        faceDescriptor,
        ...coords,
      }).unwrap();
      if (res?.requiresConfirmation) {
        const proceed = window.confirm(`${res.message}\n\nClick OK to end shift now, or Cancel to stay clocked in.`);
        if (proceed) {
          punchLockRef.current = false;
          await handlePunchToggle('WORK_OUT', true, note, faceDescriptor);
        }
        return;
      }
      await Promise.all([refetchAttendance(), refetchSummary()]);
      showToast(res?.message || 'Attendance punch synced with system!', 'success', 'Attendance Updated');
    } catch (err: any) {
      const errMsg = err?.data?.message || 'Unable to sync punch with server. Please check connection.';
      if (err?.data?.geofenceBlocked) {
        setGeofenceAlert(errMsg);
      }
      showToast(errMsg, 'error', err?.data?.geofenceBlocked ? 'Location Out of Range' : 'Punch Blocked');
    } finally {
      setIsLocatingGps(false);
      punchLockRef.current = false;
    }
  };

  // Live leave balance directly from MongoDB
  const leaveQuota = useMemo(() => {
    const d = leaveBalanceData?.data;
    if (d) {
      const earnedPL = Number(d.earnedPL ?? 0);
      const casualCL = Number(d.casualCL ?? 0);
      const sickSL = Number(d.sickSL ?? 0);
      return {
        earnedPL,
        casualCL,
        sickSL,
        totalRemaining: Number(d.totalRemaining ?? (earnedPL + casualCL + sickSL)),
        annualDefaultTotal: Number(d.annualDefaultTotal ?? 19),
      };
    }
    return {
      earnedPL: 0,
      casualCL: 0,
      sickSL: 0,
      totalRemaining: 0,
      annualDefaultTotal: 19,
    };
  }, [leaveBalanceData]);

  // Live active loan strictly for the logged-in user (even for Branch Admin self-service)
  const activeLoan = useMemo(() => {
    if (!loansData?.data || !currentUser?.employeeCode) return null;
    return (
      loansData.data.find(
        (l: any) => l.employeeCode === currentUser.employeeCode && l.status === 'Active'
      ) || null
    );
  }, [loansData, currentUser?.employeeCode]);

  // Live tasks strictly for the logged-in user (even for Branch Admin self-service)
  const tasksList = useMemo(() => {
    if (!tasksData?.data || !currentUser?.employeeCode) return [];
    return tasksData.data
      .filter((t: any) => t.employeeCode === currentUser.employeeCode)
      .slice(0, 3);
  }, [tasksData, currentUser?.employeeCode]);

  // Upcoming live holidays from MongoDB Atlas (past dates filtered out, nearest first, 15-day highlight)
  const holidaysList = useMemo(() => {
    const raw = holidaysData?.data || [];
    if (!Array.isArray(raw) || raw.length === 0) return [];

    const monthMap: Record<string, number> = {
      JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
      JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
    };
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

    const parsed = raw
      .map((h: any) => {
        let dateNum = String(h.date || '15').trim();
        if (dateNum.includes(' ')) dateNum = dateNum.split(' ')[0];

        let mShort = (h.monthShort || '').trim().toUpperCase();
        if (!mShort && h.month) {
          mShort = h.month.trim().split(' ')[0].substring(0, 3).toUpperCase();
        }
        if (!mShort) mShort = 'HOL';

        let ts: number | null = null;
        if (h.isoDate && /^\d{4}-\d{2}-\d{2}/.test(String(h.isoDate))) {
          const [y, m, d] = String(h.isoDate).slice(0, 10).split('-').map(Number);
          ts = new Date(y, m - 1, d).getTime();
        } else if (monthMap[mShort] !== undefined) {
          const y = Number(h.year) || today.getFullYear();
          const d = Number(dateNum) || 1;
          ts = new Date(y, monthMap[mShort], d).getTime();
        }

        const daysLeft = ts !== null ? Math.round((ts - todayStart) / 86400000) : 999;

        return {
          id: h._id || h.holidayId || h.id,
          name: h.name || 'Company Holiday',
          dateNum: String(dateNum).padStart(2, '0'),
          day: h.day || 'Scheduled',
          monthShort: mShort,
          type: h.type || 'Gazetted National',
          ts: ts ?? Number.MAX_SAFE_INTEGER,
          daysLeft,
        };
      })
      .filter((h) => h.daysLeft >= 0)
      .sort((a, b) => a.ts - b.ts);

    const within15Days = parsed.filter((h) => h.daysLeft <= 15);
    return within15Days.length > 0 ? within15Days : parsed.slice(0, 3);
  }, [holidaysData]);

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* Top Welcome Banner Card (High-Contrast Gradient Hero) */}
      <div className="row mb-3">
        <div className="col-12">
          <div
            className="p-4 p-md-5 rounded-4 shadow-sm position-relative overflow-hidden text-white"
            style={{
              background: 'linear-gradient(135deg, #4338CA 0%, #6D28D9 50%, #7E22CE 100%)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <div className="position-absolute top-0 end-0 p-3 opacity-25 text-white pe-none d-none d-md-block">
              <i className="bi bi-clock-history" style={{ fontSize: '9rem', lineHeight: '1' }}></i>
            </div>

            <div className="row align-items-center position-relative z-index-2">
              <div className="col-12 col-md-7 mb-3 mb-md-0">
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                  <span
                    className="badge rounded-pill px-3 py-1.5 shadow-sm fw-bold d-inline-flex align-items-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.18)',
                      backdropFilter: 'blur(8px)',
                      WebkitBackdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255, 255, 255, 0.35)',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  >
                    <i className="bi bi-geo-alt-fill text-warning"></i>
                    <span>{activeBranch.name.replace(/^\?+\s*/, '')} ({activeBranch.city})</span>
                  </span>
                  <span
                    className="badge rounded-pill px-3 py-1.5 shadow-sm fw-semibold d-inline-flex align-items-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.12)',
                      backdropFilter: 'blur(8px)',
                      WebkitBackdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  >
                    <i className="bi bi-clock-history opacity-75"></i>
                    <span>Shift: {policy.shiftStartFormatted} &ndash; {policy.shiftEndFormatted}</span>
                  </span>
                </div>
                <h2 className="text-white fw-bold mb-1">
                  Welcome back, {currentUser?.name || 'Rahul Sharma'}! 👋
                </h2>
                <p className="text-white-50 mb-0 small">
                  {currentUser?.designation || 'Staff Software Specialist'} &bull; {currentUser?.department || 'Engineering'} &bull; <strong className="text-white">{currentUser?.employeeCode || 'EMP-1027'}</strong>
                </p>
                {!hasEnrolledFace && (
                  <button
                    type="button"
                    onClick={() => setFaceModal({ open: true, mode: 'enroll' })}
                    className="btn btn-sm btn-warning rounded-pill px-3 py-1.5 fw-bold mt-3 d-inline-flex align-items-center gap-2 shadow-sm"
                  >
                    <i className="bi bi-person-bounding-box"></i>
                    <span>Enroll Face ID Now</span>
                  </button>
                )}
              </div>

              {/* Digital Clock & Date Widget */}
              <div className="col-12 col-md-5 text-md-end">
                <div
                  className="d-inline-block text-start p-3 rounded-4 shadow-sm"
                  style={{
                    background: 'rgba(0, 0, 0, 0.35)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between gap-4 mb-1">
                    <span className="small text-white-50 fw-semibold">Current Local Time</span>
                    <span className="live-dot-pulse"></span>
                  </div>
                  <h3 className="text-white fw-bold tabular-nums mb-0" style={{ letterSpacing: '0.5px' }}>
                    {currentClock || '09:30:00 AM'}
                  </h3>
                  <p className="text-white-50 small mb-0 mt-1">
                    <i className="bi bi-calendar-check me-1"></i>
                    {formatDateDDMMYY(new Date())}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Holiday Spotlight Banner (Today or Next Upcoming National/Regional Holiday) */}
      {(() => {
        const list: any[] = Array.isArray(holidaysData?.data) ? holidaysData.data : [];
        if (list.length === 0) return null;
        const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const todayHol = list.find((h) => h.isoDate === todayIso);
        const upcomingHol =
          todayHol ||
          list.find((h) => String(h.isoDate || '').slice(0, 10) >= todayIso);
        if (!upcomingHol) return null;
        const isToday = Boolean(todayHol);
        const isNational = upcomingHol.branchId === 'all' || !upcomingHol.branchId;
        return (
          <div
            className="rounded-4 p-3 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-3 shadow-sm"
            style={{
              background: isToday
                ? 'linear-gradient(135deg, #059669 0%, #0D9488 100%)'
                : 'linear-gradient(135deg, rgba(13, 148, 136, 0.12) 0%, rgba(37, 99, 235, 0.10) 100%)',
              border: isToday ? 'none' : '1px solid rgba(13, 148, 136, 0.28)',
              color: isToday ? '#FFFFFF' : 'inherit',
            }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: 44,
                  height: 44,
                  background: isToday ? 'rgba(255,255,255,0.2)' : '#0D9488',
                  color: '#FFFFFF',
                }}
              >
                <i className={`bi ${isToday ? 'bi-stars' : 'bi-calendar2-event'} fs-5`}></i>
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className={`badge rounded-pill ${isToday ? 'bg-white text-success' : 'bg-success-subtle text-success'} fw-bold`} style={{ fontSize: '10.5px' }}>
                    {isToday ? 'TODAY HOLIDAY' : 'UPCOMING HOLIDAY'}
                  </span>
                  <span className={`badge rounded-pill ${isToday ? 'bg-dark bg-opacity-25 text-white' : 'bg-primary-subtle text-primary'} fw-semibold`} style={{ fontSize: '10.5px' }}>
                    {isNational ? 'Pan-India (All Branches)' : upcomingHol.branches || activeBranch?.name}
                  </span>
                </div>
                <h6 className={`fw-bold mb-0 mt-1 ${isToday ? 'text-white' : 'text-body'}`}>
                  {upcomingHol.name} &bull; {upcomingHol.date} ({upcomingHol.day})
                </h6>
              </div>
            </div>
            <Link
              to="/portal/holidays"
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${isToday ? 'btn-light text-success' : 'btn-outline-primary'}`}
            >
              View Calendar <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>
        );
      })()}

      {/* Main Grid: Punch Card + Key Metrics */}
      <div className="row g-3 mb-4 align-items-stretch">
        {/* Card 1: Interactive Live Punch Clock */}
        <div className="col-12 col-lg-5 d-flex flex-column">
          <div className="card adminuiux-card glass-card h-100 p-4 rounded-4 shadow-sm border-0 d-flex flex-column justify-content-between">
            {/* Header: Clean No-Wrap Layout with Balanced Badges */}
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <h5 className="fw-bold mb-0 text-body d-flex align-items-center gap-2 text-nowrap">
                <i className="bi bi-stopwatch text-primary fs-5"></i>
                <span>Today's Attendance</span>
              </h5>
              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                <Link to="/portal/attendance" className="text-primary small fw-semibold text-decoration-none text-nowrap">
                  Timesheet &rarr;
                </Link>
                <span className={`badge rounded-pill px-2.5 py-1 fw-bold text-nowrap flex-shrink-0 ${
                  currentState === 'WORKING'
                    ? 'bg-success-subtle text-success border border-success-subtle'
                    : currentState === 'ON_LUNCH' || currentState === 'ON_QUICK_BREAK'
                    ? 'bg-warning-subtle text-warning border border-warning-subtle'
                    : currentState === 'SHIFT_ENDED'
                    ? 'bg-purple-subtle text-purple border'
                    : 'bg-danger-subtle text-danger border border-danger-subtle'
                }`} style={{ fontSize: '11px', letterSpacing: '0.4px' }}>
                  <span className={`status-dot me-1.5 ${
                    currentState === 'WORKING' ? 'bg-success' : currentState === 'ON_LUNCH' || currentState === 'ON_QUICK_BREAK' ? 'bg-warning' : 'bg-danger'
                  }`}></span>
                  {currentState === 'WORKING'
                    ? 'ON DUTY'
                    : currentState === 'ON_LUNCH'
                    ? 'ON LUNCH'
                    : currentState === 'ON_QUICK_BREAK'
                    ? 'COURIER/QUICK'
                    : currentState === 'ON_OFFICIAL_DUTY'
                    ? 'OUT DUTY'
                    : currentState === 'SHIFT_ENDED'
                    ? 'SHIFT ENDED'
                    : 'NOT STARTED'}
                </span>
              </div>
            </div>

            {/* Animated Live Shift HUD & Counter */}
            <div className="text-center py-1 my-auto">
              <LiveShiftTimerHUD
                secondsElapsed={secondsElapsed}
                targetHours={policy.fullDayMinHours || 8}
                currentState={currentState}
                currentClock={currentClock}
                firstIn={punchTime}
                shiftEndFormatted={policy.shiftEndFormatted}
                compact
              />

              {geofenceAlert && (
                <div className="alert alert-danger rounded-3 py-2 px-3 small text-start mb-2 border-0 shadow-sm d-flex align-items-start gap-2">
                  <i className="bi bi-geo-alt-fill text-danger flex-shrink-0 mt-0.5"></i>
                  <span>{geofenceAlert}</span>
                </div>
              )}

              {/* Approved Leave / Holiday Guard Notice */}
              {attendanceData?.dayContext?.leaveContext === 'Full Day Leave' && (
                <div className="alert alert-warning rounded-3 py-2 px-3 small text-start mb-2.5 border-0 shadow-sm d-flex align-items-center gap-2">
                  <i className="bi bi-calendar-x-fill text-warning flex-shrink-0"></i>
                  <span>
                    <strong>Approved Leave Active:</strong> {attendanceData.dayContext.activeLeave?.leaveType || 'Leave'} is active today. Revoke leave via HR to punch in.
                  </span>
                </div>
              )}
              {attendanceData?.dayContext?.isHolidayToday && (
                <div className="alert alert-info rounded-3 py-2 px-3 small text-start mb-2.5 border-0 shadow-sm d-flex align-items-center gap-2">
                  <i className="bi bi-calendar2-event-fill text-info flex-shrink-0"></i>
                  <span>
                    <strong>{attendanceData.dayContext.holidayName}:</strong> Attendance punch is closed today (Paid Day Off).
                  </span>
                </div>
              )}

              {/* Smart State-Driven Punch Buttons */}
              {currentState === 'NOT_STARTED' ? (
                <button
                  className="btn btn-lg w-100 py-3 rounded-3 fw-bold text-white shadow-sm mt-1 transition-all d-flex align-items-center justify-content-center gap-2 btn-punch-in"
                  onClick={() => handlePunchToggle('WORK_IN')}
                  disabled={
                    isPunching ||
                    Boolean(attendanceData?.dayContext?.isHolidayToday) ||
                    attendanceData?.dayContext?.leaveContext === 'Full Day Leave'
                  }
                >
                  {isPunching ? (
                    <ButtonSpinner label="Clocking In..." />
                  ) : (
                    <>
                      <i
                        className={`bi ${
                          attendanceData?.dayContext?.isHolidayToday ||
                          attendanceData?.dayContext?.leaveContext === 'Full Day Leave'
                            ? 'bi-lock-fill'
                            : 'bi-box-arrow-in-right'
                        } fs-5`}
                      ></i>
                      <span>
                        {attendanceData?.dayContext?.isHolidayToday
                          ? 'Holiday / Weekly Off — Punch Closed'
                          : attendanceData?.dayContext?.leaveContext === 'Full Day Leave'
                          ? 'Approved Leave — Punch Closed'
                          : 'Punch In / Start Work'}
                      </span>
                    </>
                  )}
                </button>
              ) : currentState === 'WORKING' ? (
                <div className="row g-2 mt-1">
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
                      className="btn w-100 py-2.5 rounded-3 fw-bold text-white shadow-sm transition-all d-flex align-items-center justify-content-center gap-1.5 btn-punch-out"
                      onClick={() => handlePunchToggle('WORK_OUT')}
                      disabled={isPunching}
                    >
                      {isPunching ? (
                        <ButtonSpinner label="Ending..." />
                      ) : (
                        <>
                          <i className="bi bi-box-arrow-right"></i>
                          <span>End Shift</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : currentState === 'SHIFT_ENDED' ? (
                <button
                  className="btn btn-outline-primary w-100 py-2.5 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  onClick={() => handlePunchToggle('RESUME_IN')}
                  disabled={isPunching}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  <span>Re-open Shift</span>
                </button>
              ) : (
                <button
                  className="btn btn-lg w-100 py-3 rounded-3 fw-bold text-white shadow-sm mt-1 transition-all d-flex align-items-center justify-content-center gap-2 btn-primary"
                  onClick={() => handlePunchToggle('RESUME_IN')}
                  disabled={isPunching}
                >
                  {isPunching ? (
                    <ButtonSpinner label="Resuming..." />
                  ) : (
                    <>
                      <i className="bi bi-play-circle-fill fs-5"></i>
                      <span>Resume Work (Gate In)</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Bottom 3 Shift Metrics */}
            <div className="border-top pt-3 mt-3">
              <div className="row text-center small">
                <div className="col-4 border-end">
                  <span className="d-block text-secondary fw-semibold" style={{ fontSize: '11px' }}>Shift Starts</span>
                  <strong className="text-body fw-bold">{policy.shiftStartFormatted}</strong>
                </div>
                <div className="col-4 border-end">
                  <span className="d-block text-secondary fw-semibold" style={{ fontSize: '11px' }}>Punch Status</span>
                  <strong className={`fw-bold ${todayAtt?.status === 'Late Mark' ? 'text-warning' : todayAtt?.status === 'Half Day' ? 'text-danger' : 'text-success'}`}>
                    {todayAtt?.status || 'Pending'}
                  </strong>
                </div>
                <div className="col-4">
                  <span className="d-block text-secondary fw-semibold" style={{ fontSize: '11px' }}>Requirement</span>
                  <strong className="text-body fw-bold">{String(policy.fullDayMinHours || 8).padStart(2, '0')}h 00m</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: 2x2 Grid of Balanced Equal-Height Cards */}
        <div className="col-12 col-lg-7 d-flex flex-column">
          <div className="row g-3 h-100">
            {/* Row 1 Card 1: Leave Balance Card */}
            <div className="col-12 col-md-6 d-flex flex-column">
              <div className="card adminuiux-card glass-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between" style={{ minHeight: '210px' }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <h6 className="fw-bold mb-0 text-body d-flex align-items-center gap-2 text-nowrap">
                    <i className="bi bi-airplane-engines text-warning fs-5"></i>
                    <span>Leave Balance</span>
                  </h6>
                  <Link to="/portal/leaves" className="text-primary small fw-semibold text-decoration-none text-nowrap">
                    Apply Leave &rarr;
                  </Link>
                </div>

                {/* 3 Quota Boxes: Clean text without awkward truncations */}
                <div className="row g-2 text-center my-2">
                  <div className="col-4">
                    <div className="p-2 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center align-items-center" style={{ height: '76px', minHeight: '76px' }}>
                      <h4 className="fw-bold text-success mb-1 lh-1">{leaveQuota.earnedPL}</h4>
                      <span className="text-secondary fw-semibold text-nowrap" style={{ fontSize: '11px' }}>Earned PL</span>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center align-items-center" style={{ height: '76px', minHeight: '76px' }}>
                      <h4 className="fw-bold text-primary mb-1 lh-1">{leaveQuota.casualCL}</h4>
                      <span className="text-secondary fw-semibold text-nowrap" style={{ fontSize: '11px' }}>Casual CL</span>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center align-items-center" style={{ height: '76px', minHeight: '76px' }}>
                      <h4 className="fw-bold text-warning mb-1 lh-1">{leaveQuota.sickSL}</h4>
                      <span className="text-secondary fw-semibold text-nowrap" style={{ fontSize: '11px' }}>Sick SL</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="progress mt-2 bg-body-secondary" style={{ height: '6px' }}>
                    <div
                      className="progress-bar bg-warning"
                      role="progressbar"
                      style={{ width: `${Math.min(100, Math.round((leaveQuota.totalRemaining / (leaveQuota.annualDefaultTotal || 19)) * 100))}%` }}
                    ></div>
                  </div>
                  <p className="text-secondary small mt-2 mb-0" style={{ fontSize: '11.5px' }}>
                    <strong className="text-body fw-bold">{leaveQuota.totalRemaining} total days</strong> remaining for calendar year {new Date().getFullYear()}.
                  </p>
                </div>
              </div>
            </div>

            {/* Row 1 Card 2: Loan & Advance Card (Strict Equal Height with Leave Balance) */}
            <div className="col-12 col-md-6 d-flex flex-column">
              <div className="card adminuiux-card glass-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between" style={{ minHeight: '210px' }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <h6 className="fw-bold mb-0 text-body d-flex align-items-center gap-2 text-nowrap">
                    <i className="bi bi-cash-coin text-pink fs-5"></i>
                    <span>Loans &amp; Advances</span>
                  </h6>
                  <Link to="/portal/loans" className="badge bg-pink-subtle text-pink fw-bold text-decoration-none">
                    {activeLoan ? 'Active EMI \u2192' : 'Apply \u2192'}
                  </Link>
                </div>

                {activeLoan ? (
                  <div className="my-auto">
                    <p className="text-secondary small mb-1 fw-semibold">{activeLoan.loanType || 'Company Loan'}</p>
                    <h4 className="text-body fw-bold mb-2 font-monospace">
                      ₹{((activeLoan.monthsPaid || 0) * (activeLoan.monthlyEMI || 0)).toLocaleString('en-IN')}{' '}
                      <small className="text-secondary fs-6 fw-normal font-sans-serif">/ ₹{(activeLoan.principalAmount || 0).toLocaleString('en-IN')}</small>
                    </h4>
                    <div className="progress mb-2 bg-body-secondary" style={{ height: '6px' }}>
                      <div
                        className="progress-bar bg-danger"
                        role="progressbar"
                        style={{ width: `${Math.round(((activeLoan.monthsPaid || 0) / (activeLoan.tenureMonths || 1)) * 100)}%` }}
                      ></div>
                    </div>

                    <div className="row g-2 text-center mt-2">
                      <div className="col-6">
                        <div className="p-2 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center align-items-center" style={{ height: '68px', minHeight: '68px' }}>
                          <h5 className="fw-bold text-danger mb-0 lh-1">
                            ₹{(activeLoan.monthlyEMI || 0).toLocaleString('en-IN')}
                          </h5>
                          <span className="text-secondary fw-semibold mt-1" style={{ fontSize: '11px' }}>Monthly EMI</span>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="p-2 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center align-items-center" style={{ height: '68px', minHeight: '68px' }}>
                          <h5 className="fw-bold text-primary mb-0 lh-1">
                            {Math.max(0, (activeLoan.tenureMonths || 0) - (activeLoan.monthsPaid || 0))} Mos
                          </h5>
                          <span className="text-secondary fw-semibold mt-1" style={{ fontSize: '11px' }}>Remaining</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 text-center py-2">
                    <div className="avatar avatar-44 rounded-circle bg-pink-subtle text-pink mb-2 d-flex align-items-center justify-content-center">
                      <i className="bi bi-wallet2 fs-5"></i>
                    </div>
                    <p className="text-secondary small mb-2.5">No active salary advances or loans.</p>
                    <Link to="/portal/loans" className="btn btn-sm btn-outline-primary rounded-pill px-3.5 fw-semibold shadow-sm">
                      Apply for 0% Advance
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Row 2 Card 1: Attendance Score Card (Strict Equal Height with Payslip) */}
            <div className="col-12 col-md-6 d-flex flex-column">
              <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-row align-items-center gap-3" style={{ minHeight: '108px' }}>
                <div className="rounded-circle p-2.5 d-flex align-items-center justify-content-center flex-shrink-0 bg-success-subtle text-success" style={{ width: 48, height: 48 }}>
                  <i className="bi bi-shield-check fs-3"></i>
                </div>
                <div className="min-w-0">
                  <h3 className="fw-bold text-body mb-0 tabular-nums lh-1">
                    {attSummary ? `${attSummary.attendanceScorePct}%` : '100%'}
                  </h3>
                  <p className="text-secondary small mb-0 fw-semibold text-truncate mt-1" style={{ fontSize: '12px' }}>Monthly Attendance Score</p>
                  <span className={`small fw-semibold text-truncate d-block ${(attSummary?.lateMarksCount || 0) > 0 ? 'text-warning' : 'text-success'}`} style={{ fontSize: '11px' }}>
                    {attSummary?.lateMarksCount || 0} / {attSummary?.lateMarksPerHalfDay || 3} Late Marks this month
                  </span>
                </div>
              </div>
            </div>

            {/* Row 2 Card 2: Latest Payslip Card (Strict Equal Height with Attendance Score) */}
            <div className="col-12 col-md-6 d-flex flex-column">
              <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-row align-items-center justify-content-between gap-2" style={{ minHeight: '108px' }}>
                <div className="min-w-0">
                  <h6 className="fw-bold text-body mb-0 text-truncate" style={{ fontSize: '13.5px' }}>
                    {latestPayslip ? `${latestPayslip.cycleMonth} Payslip` : 'No Payslip Yet'}
                  </h6>
                  <p className="text-secondary small mb-1 fw-semibold text-truncate" style={{ fontSize: '11.5px' }}>
                    {latestPayslip
                      ? latestPayslip.paymentStatus === 'Paid' && latestPayslip.paymentDate
                        ? `Disbursed on ${latestPayslip.paymentDate}`
                        : `Status: ${latestPayslip.paymentStatus || 'Processing'}`
                      : 'Payroll pending'}
                  </p>
                  {latestPayslip && (
                    <span className="badge bg-success-subtle text-success fw-bold px-2.5 py-0.5" style={{ fontSize: '10.5px' }}>
                      Net: ₹{Number(latestPayslip.netPayable || 0).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <Link
                  to="/portal/payslips"
                  className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1.5 fw-semibold text-decoration-none flex-shrink-0 d-inline-flex align-items-center gap-1.5 shadow-sm"
                  style={{ fontSize: '12px' }}
                >
                  <i className="bi bi-file-earmark-pdf"></i>
                  <span>Payslips</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION: Assigned Tasks & Upcoming Holidays with STRICT Equal Heights */}
      <div className="row g-3 mb-4 align-items-stretch">
        {/* Left Column: Assigned Tasks Table */}
        <div className="col-12 col-lg-8 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3.5 flex-wrap gap-2">
                <h5 className="fw-bold text-body mb-0 d-flex align-items-center gap-2.5">
                  <i className="bi bi-kanban text-primary fs-5"></i>
                  <span>My Assigned Tasks</span>
                </h5>
                <Link to="/portal/tasks" className="badge bg-purple-subtle text-purple fw-bold text-decoration-none px-2.5 py-1">
                  View All Tasks &rarr;
                </Link>
              </div>

              <div className="table-responsive worksync-scroll-list">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr className="border-bottom text-secondary small fw-bold text-uppercase">
                      <th scope="col" style={{ minWidth: '180px' }}>Task Description</th>
                      <th scope="col" className="text-center" style={{ width: '110px' }}>Priority</th>
                      <th scope="col" className="text-center" style={{ width: '120px' }}>Deadline</th>
                      <th scope="col" className="text-center" style={{ width: '120px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasksList.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-secondary py-4 small">
                          <div className="d-flex align-items-center justify-content-center gap-2">
                            <i className="bi bi-check2-circle text-success fs-6"></i>
                            <span>No assigned tasks pending. You're all caught up!</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      tasksList.map((task: any) => (
                        <tr key={task.id || task._id} className="border-bottom">
                          <td>
                            <div className="fw-semibold text-body text-truncate" style={{ maxWidth: '240px' }}>{task.title}</div>
                            <small className="text-secondary">{task.project || 'WorkSync Core'}</small>
                          </td>
                          <td className="text-center">
                            <span className={`badge fw-bold ${
                              task.priority === 'Urgent' ? 'bg-danger-subtle text-danger' :
                              task.priority === 'Medium' ? 'bg-warning-subtle text-warning' :
                              'bg-success-subtle text-success'
                            }`} style={{ fontSize: '11px' }}>
                              {task.priority || 'Normal'}
                            </span>
                          </td>
                          <td className="text-secondary small font-monospace text-center">{task.deadline || 'Pending'}</td>
                          <td className="text-center">
                            <span className={`badge fw-bold ${
                              task.status === 'Completed' ? 'bg-success-subtle text-success' :
                              task.status === 'In Progress' ? 'bg-warning-subtle text-warning' :
                              'bg-primary-subtle text-primary'
                            }`} style={{ fontSize: '11px' }}>
                              {task.status || 'Assigned'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-top mt-3 d-flex align-items-center justify-content-between text-secondary small">
              <span>Showing {tasksList.length} active deliverables</span>
              {/* <Link to="/portal/tasks" className="text-primary fw-semibold text-decoration-none">
                Open Task Board &rarr;
              </Link> */}
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming Company Holidays */}
        <div className="col-12 col-lg-4 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3.5 flex-wrap gap-2">
                <h5 className="fw-bold text-body mb-0 d-flex align-items-center gap-2.5">
                  <i className="bi bi-calendar-event-fill text-danger fs-5"></i>
                  <span>Upcoming Holidays</span>
                </h5>
                <Link to="/portal/holidays" className="text-primary small fw-semibold text-decoration-none">
                  View All &rarr;
                </Link>
              </div>

              <ul className="mt-2 list-unstyled mb-0 d-flex flex-column gap-2.5 worksync-scroll-list">
                {holidaysList.length === 0 ? (
                  <li className="text-center text-secondary py-4 small">
                    <i className="bi bi-calendar-check me-1"></i>No upcoming holidays scheduled.
                  </li>
                ) : (
                  holidaysList.map((holiday: any) => (
                  <li
                    key={holiday.id}
                    className="d-flex align-items-center gap-3 p-3 rounded-4 bg-body-tertiary border transition-all"
                    style={{ minHeight: '74px' }}
                  >
                    {/* Fixed Square 52x52 Date Badge */}
                    <div
                      className="rounded-3 d-flex flex-column align-items-center justify-content-center text-white flex-shrink-0 shadow-sm"
                      style={{
                        background: 'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)',
                        width: '52px',
                        height: '52px',
                        minWidth: '52px',
                      }}
                    >
                      <span className="fw-bold fs-4 text-white lh-1 font-monospace" style={{ letterSpacing: '-0.5px' }}>
                        {holiday.dateNum}
                      </span>
                      <span className="text-white fw-bold text-uppercase" style={{ fontSize: '9.5px', letterSpacing: '0.6px', marginTop: '2px', opacity: 0.9 }}>
                        {holiday.monthShort}
                      </span>
                    </div>

                    {/* Clean 2-Line Text */}
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h6 className="fw-bold text-body text-truncate mb-0" style={{ fontSize: '13.5px' }}>
                          {holiday.name}
                        </h6>
                        {holiday.daysLeft <= 15 && (
                          <span
                            className={`badge rounded-pill px-2 py-0.5 flex-shrink-0 fw-semibold ${
                              holiday.daysLeft === 0
                                ? 'bg-success-subtle text-success'
                                : 'bg-warning-subtle text-warning'
                            }`}
                            style={{ fontSize: '10px' }}
                          >
                            {holiday.daysLeft === 0
                              ? 'Today!'
                              : holiday.daysLeft === 1
                              ? 'Tomorrow'
                              : `In ${holiday.daysLeft}d`}
                          </span>
                        )}
                      </div>
                      <div className="text-secondary small d-flex align-items-center gap-2 text-truncate" style={{ fontSize: '11.5px' }}>
                        <span className="fw-semibold text-primary">{holiday.day}</span>
                        <span className="text-muted opacity-50">&bull;</span>
                        <span className="badge rounded-pill bg-body-secondary text-secondary border px-2 py-0.5 fw-semibold" style={{ fontSize: '10px' }}>
                          {holiday.type}
                        </span>
                      </div>
                    </div>
                  </li>
                  ))
                )}
              </ul>
            </div>

            <div className="pt-3 border-top mt-3 d-flex align-items-center justify-content-between text-secondary small">
              <span className="d-flex align-items-center gap-1.5">
                <i className="bi bi-geo-alt-fill text-warning"></i>
                <span className="text-truncate">{activeBranch.city} Calendar</span>
              </span>
              <Link to="/portal/holidays" className="text-primary fw-semibold text-decoration-none">
                Full {new Date().getFullYear()} List &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>

      <PunchOutReasonModal
        isOpen={punchOutModalOpen}
        onClose={() => setPunchOutModalOpen(false)}
        isPunching={isPunching}
        lunchAllowanceMinutes={policy.lunchAllowanceMinutes}
        quickExitAllowanceMinutes={policy.quickExitAllowanceMinutes}
        onSelect={async (action, note) => {
          setPunchOutModalOpen(false);
          await handlePunchToggle(action, false, note || '');
        }}
      />

      <SciFiFaceScannerModal
        open={faceModal.open}
        mode={faceModal.mode}
        title={faceModal.mode === 'enroll' ? 'Enroll Employee Face ID' : 'Attendance Face Verification'}
        subtitle={
          faceModal.mode === 'enroll'
            ? 'Register your Face ID for Web & Mobile Attendance punches'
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
              await handlePunchToggle(pending.action, pending.forceEarlyExit, pending.note, faceDescriptor);
            }
          } else if (faceModal.pendingPunch) {
            const { action, forceEarlyExit, note } = faceModal.pendingPunch;
            setFaceModal({ open: false, mode: 'verify' });
            await handlePunchToggle(action, forceEarlyExit, note, faceDescriptor);
          }
        }}
      />

      {/* Embedded CSS for Interactive Transitions & Buttons */}
      <style>{`
       .live-dot-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10B981;
          display: inline-block;
          box-shadow: 0 0 10px #10B981;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.7; }
          100% { transform: scale(0.95); opacity: 1; }
        }

       .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          display: inline-block;
        }

       .btn-punch-out {
          background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
          border: none;
        }
       .btn-punch-out:hover {
          background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%);
          box-shadow: 0 8px 24px rgba(239, 68, 68, 0.45);
          transform: translateY(-2px);
        }

       .btn-punch-in {
          background: linear-gradient(135deg, #10B981 0%, #059669 100%);
          border: none;
        }
       .btn-punch-in:hover {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          box-shadow: 0 8px 24px rgba(16, 185, 129, 0.45);
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};

export default EmployeeDashboard;
