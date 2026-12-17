import React, { useEffect, useRef, useState } from 'react';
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

/**
 * Plays a pleasant multi-tone attendance reminder melody using Web Audio API.
 */
const playReminderChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 -> E5 -> G5 -> C6
    const start = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start + idx * 0.18);
      gain.gain.setValueAtTime(0.001, start + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.18, start + idx * 0.18 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + idx * 0.18 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start + idx * 0.18);
      osc.stop(start + idx * 0.18 + 0.38);
    });

    // Repeat once after short pause
    notes.forEach((freq, idx) => {
      const offset = 0.95 + idx * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start + offset);
      gain.gain.setValueAtTime(0.001, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.15, start + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start + offset);
      osc.stop(start + offset + 0.38);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2200);
    return true;
  } catch {
    return false;
  }
};

const AttendanceAlarmMonitor: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const shouldMonitor = Boolean(user && user.role !== 'super_admin');

  const { data: todayData } = useGetTodayStatusQuery(undefined, {
    skip: !shouldMonitor,
    pollingInterval: 60000,
  });

  const [alertOpen, setAlertOpen] = useState(false);
  const [slotIndex, setSlotIndex] = useState<number>(0);
  const [mutedToday, setMutedToday] = useState(false);
  const lastNotifiedSlotRef = useRef<string>('');

  const currentState = todayData?.currentState || 'NOT_STARTED';
  const dayContext = todayData?.dayContext;
  const policy = todayData?.policy;

  useEffect(() => {
    if (!shouldMonitor || !todayData) return;

    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const muteKey = `worksync_alarm_mute_${todayIso}_${user?.employeeCode}`;
    if (localStorage.getItem(muteKey) === '1') {
      setMutedToday(true);
      return;
    }

    // Auto-close immediately once user punches in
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

      const currentSlot = Math.floor((nowMins - startMins) / 10);
      const slotKey = `${todayIso}_${user?.employeeCode}_${currentSlot}`;
      if (lastNotifiedSlotRef.current === slotKey || localStorage.getItem(`worksync_alarm_slot_${slotKey}`) === '1') {
        return;
      }

      lastNotifiedSlotRef.current = slotKey;
      localStorage.setItem(`worksync_alarm_slot_${slotKey}`, '1');
      setSlotIndex(currentSlot);
      setAlertOpen(true);
      playReminderChime();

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
  }, [shouldMonitor, todayData, currentState, dayContext, policy, user?.employeeCode]);

  if (!shouldMonitor || mutedToday || !alertOpen) return null;

  const handleMuteToday = () => {
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    localStorage.setItem(`worksync_alarm_mute_${todayIso}_${user?.employeeCode}`, '1');
    setMutedToday(true);
    setAlertOpen(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 2500,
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
              <i className="bi bi-alarm-fill fs-5"></i>
            </div>
            <div>
              <h6 className="fw-bold mb-0 text-white">Attendance Punch-In Reminder</h6>
              <small className="text-white-50">
                Reminder #{slotIndex + 1} (Every 10 mins)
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
          Your shift started at <strong>{policy?.shiftStartFormatted || '10:30 AM'}</strong>, and you haven&apos;t punched in yet. Please clock in to avoid a late mark!
        </p>

        <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-1.5">
            <button
              type="button"
              className="btn btn-sm btn-outline-light rounded-pill px-2.5 fw-semibold"
              onClick={playReminderChime}
              title="Play alarm sound"
            >
              <i className="bi bi-volume-up-fill me-1"></i>Chime
            </button>
            <button
              type="button"
              className="btn btn-sm btn-link text-white text-decoration-none px-2 fw-semibold"
              onClick={handleMuteToday}
            >
              Mute Today
            </button>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light text-dark fw-bold rounded-pill px-3 shadow-sm"
            onClick={() => {
              setAlertOpen(false);
              navigate('/portal/attendance');
            }}
          >
            <i className="bi bi-fingerprint me-1 text-success"></i>Punch In Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceAlarmMonitor;
