import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store';
import { useGetTodayStatusQuery } from '../store/api/apiSlice';

const parseHHMM = (val?: string): number | null => {
  const parts = String(val || '').split(':');
  if (parts.length !== 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
};

const ALARM_INTERVAL_MINS = 10;

const AttendanceAlarmMonitor: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const shouldMonitor = Boolean(user && user.role !== 'super_admin');

  const { data: todayData } = useGetTodayStatusQuery(undefined, {
    skip: !shouldMonitor,
    pollingInterval: 60000,
  });

  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMode, setAlertMode] = useState<'PUNCH_IN' | 'BREAK_OVERRUN'>('PUNCH_IN');
  const [breakOverrunInfo, setBreakOverrunInfo] = useState<{ label: string; used: number; allow: number } | null>(null);
  const [slotIndex, setSlotIndex] = useState<number>(0);
  const [mutedToday, setMutedToday] = useState(false);
  const lastNotifiedSlotRef = useRef<string>('');

  const currentState = todayData?.currentState || 'NOT_STARTED';
  const dayContext = todayData?.dayContext;
  const policy = todayData?.policy;
  const todayRecord = todayData?.data;

  useEffect(() => {
    if (!shouldMonitor || !todayData) return;

    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const muteKey = `worksync_alarm_mute_${todayIso}_${user?.employeeCode}`;
    if (localStorage.getItem(muteKey) === '1') {
      setMutedToday(true);
      return;
    }

    // Break Overrun Reminder (if stuck on Lunch or Quick Break past allowance)
    if (currentState === 'ON_LUNCH' || currentState === 'ON_QUICK_BREAK') {
      const checkBreakOverrun = () => {
        if (localStorage.getItem(muteKey) === '1') return;
        const isLunch = currentState === 'ON_LUNCH';
        const allow = Number(isLunch ? policy?.lunchAllowanceMinutes ?? 60 : policy?.quickExitAllowanceMinutes ?? 15);
        const used = Number(isLunch ? todayRecord?.lunchMinutes ?? 0 : todayRecord?.quickExitMinutes ?? 0);
        if (used > allow) {
          setAlertMode('BREAK_OVERRUN');
          setBreakOverrunInfo({
            label: isLunch ? 'Lunch Break' : 'Quick / Courier Break',
            used,
            allow,
          });
          setAlertOpen(true);
        } else {
          setAlertOpen(false);
        }
      };
      checkBreakOverrun();
      const bTimer = window.setInterval(checkBreakOverrun, 30000);
      return () => window.clearInterval(bTimer);
    }

    // Auto-close immediately once user punches in or shift ends
    if (currentState !== 'NOT_STARTED' || dayContext?.isHolidayToday || dayContext?.leaveContext === 'Full Day Leave') {
      setAlertOpen(false);
      return;
    }

    const checkWindowAndTrigger = () => {
      if (localStorage.getItem(muteKey) === '1') return;
      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const startMins = parseHHMM(policy?.shiftStartTime || '10:30') ?? 630;
      const windowSpan = Math.max(30, Number(policy?.graceMinutes ?? 30));
      const endMins = startMins + windowSpan;

      if (nowMins < startMins || nowMins > endMins) {
        setAlertOpen(false);
        return;
      }

      const currentSlot = Math.floor((nowMins - startMins) / ALARM_INTERVAL_MINS);
      const slotKey = `${todayIso}_${user?.employeeCode}_${currentSlot}`;
      if (lastNotifiedSlotRef.current === slotKey) {
        return;
      }

      lastNotifiedSlotRef.current = slotKey;
      setAlertMode('PUNCH_IN');
      setSlotIndex(currentSlot);
      setAlertOpen(true);

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification('WorkSync Attendance Reminder', {
            body: `Shift started at ${policy?.shiftStartFormatted || '10:30 AM'}. Please Punch In now!`,
          });
        } catch {}
      }
    };

    checkWindowAndTrigger();
    const timer = window.setInterval(checkWindowAndTrigger, 30000);
    return () => window.clearInterval(timer);
  }, [shouldMonitor, todayData, currentState, dayContext, policy, todayRecord, user?.employeeCode]);

  if (!shouldMonitor || mutedToday || !alertOpen) return null;

  const handleMuteToday = () => {
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    localStorage.setItem(`worksync_alarm_mute_${todayIso}_${user?.employeeCode}`, '1');
    setMutedToday(true);
    setAlertOpen(false);
  };

  return typeof document !== 'undefined'
    ? createPortal(
        <div
          style={{
            position: 'fixed',
            bottom: '84px',
            right: '24px',
            zIndex: 9999,
            maxWidth: '370px',
            width: 'calc(100vw - 32px)',
          }}
        >
          <div
            className="card border-0 shadow-lg rounded-4 p-3 text-white"
            style={{
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            }}
          >
            <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
              <div className="d-flex align-items-center gap-2">
                <div
                  className="rounded-circle bg-white text-warning d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 36, height: 36 }}
                >
                  <i className="bi bi-bell-fill fs-5"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-0 text-white">
                    {alertMode === 'BREAK_OVERRUN'
                      ? `${breakOverrunInfo?.label || 'Break'} Exceeded`
                      : 'Attendance Punch-In Reminder'}
                  </h6>
                  <small className="text-white-50">
                    {alertMode === 'BREAK_OVERRUN'
                      ? `${breakOverrunInfo?.used || 0}m used / ${breakOverrunInfo?.allow || 60}m allowed`
                      : `Reminder #${slotIndex + 1} (Every ${ALARM_INTERVAL_MINS} mins)`}
                  </small>
                </div>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white shadow-none"
                aria-label="Dismiss"
                onClick={() => setAlertOpen(false)}
              />
            </div>

            <p className="small mb-3 text-white">
              {alertMode === 'BREAK_OVERRUN' ? (
                <>
                  You are still marked on <strong>{breakOverrunInfo?.label}</strong>. If you are back at work, please click <strong>Resume Work</strong> on the Punch Clock!
                </>
              ) : (
                <>
                  Your shift started at <strong>{policy?.shiftStartFormatted || '10:30 AM'}</strong>, and you haven&apos;t punched in yet. Please clock in to avoid a late mark!
                </>
              )}
            </p>

            <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
              <button
                type="button"
                className="btn btn-sm btn-link text-white text-decoration-none px-2 fw-semibold"
                onClick={handleMuteToday}
              >
                Mute Today
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light text-dark fw-bold rounded-pill px-3 shadow-sm"
                onClick={() => {
                  setAlertOpen(false);
                  navigate('/portal/attendance');
                }}
              >
                <i className="bi bi-fingerprint me-1 text-success"></i>
                {alertMode === 'BREAK_OVERRUN' ? 'Resume Work Now' : 'Punch In Now'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;
};

export default AttendanceAlarmMonitor;
