import React from 'react';

interface LiveShiftTimerHUDProps {
  secondsElapsed: number;
  targetHours?: number;
  currentState: string;
  currentClock?: string;
  firstIn?: string;
  shiftEndFormatted?: string;
  compact?: boolean;
}

const formatHMS = (sec: number) => {
  const safe = Math.max(0, Math.floor(sec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return {
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0'),
  };
};

const STATE_THEME_MAP: Record<
  string,
  { c1: string; c2: string; glow: string; label: string; badge: string }
> = {
  WORKING: {
    c1: '#10B981',
    c2: '#6366F1',
    glow: 'rgba(16, 185, 129, 0.42)',
    label: 'LIVE TELEMETRY ACTIVE',
    badge: 'bg-success-subtle text-success',
  },
  ON_LUNCH: {
    c1: '#F59E0B',
    c2: '#F97316',
    glow: 'rgba(245, 158, 11, 0.38)',
    label: 'LUNCH BREAK PAUSED',
    badge: 'bg-warning-subtle text-warning',
  },
  ON_QUICK_BREAK: {
    c1: '#06B6D4',
    c2: '#3B82F6',
    glow: 'rgba(6, 182, 212, 0.38)',
    label: 'COURIER / QUICK EXIT',
    badge: 'bg-info-subtle text-info',
  },
  ON_OFFICIAL_DUTY: {
    c1: '#3B82F6',
    c2: '#8B5CF6',
    glow: 'rgba(59, 130, 246, 0.42)',
    label: 'OFFICIAL OUT-DUTY',
    badge: 'bg-primary-subtle text-primary',
  },
  SHIFT_ENDED: {
    c1: '#8B5CF6',
    c2: '#EC4899',
    glow: 'rgba(139, 92, 246, 0.32)',
    label: 'SHIFT COMPLETED',
    badge: 'bg-purple-subtle text-purple',
  },
  NOT_STARTED: {
    c1: '#64748B',
    c2: '#94A3B8',
    glow: 'rgba(100, 116, 139, 0.18)',
    label: 'READY TO PUNCH IN',
    badge: 'bg-secondary-subtle text-secondary',
  },
};

const TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

/**
 * Futuristic animated circular SVG HUD displaying dual orbital rings,
 * gradient progress arc, live telemetry wave bars, and remaining shift countdown.
 */
const parse12HourToSecondsOfDay = (val?: string): number | null => {
  if (!val) return null;
  const m = String(val).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const mer = m[3].toUpperCase();
  if (mer === 'PM' && hh !== 12) hh += 12;
  if (mer === 'AM' && hh === 12) hh = 0;
  return (hh * 60 + mm) * 60;
};

const LiveShiftTimerHUD: React.FC<LiveShiftTimerHUDProps> = ({
  secondsElapsed,
  targetHours = 8,
  currentState,
  currentClock,
  firstIn,
  shiftEndFormatted,
  compact = false,
}) => {
  const theme = STATE_THEME_MAP[currentState] || STATE_THEME_MAP.NOT_STARTED;
  const targetSecs = Math.max(1, targetHours * 3600);
  const progressRatio = Math.min(1, Math.max(0, secondsElapsed / targetSecs));
  const progressPct = Math.round(progressRatio * 100);
  const isActive = currentState === 'WORKING' || currentState === 'ON_OFFICIAL_DUTY';

  const size = compact ? 186 : 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = compact ? 74 : 88;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);
  const gradId = `hudGrad-${compact ? 'c' : 'f'}-${currentState}`;

  const tipAngle = (progressRatio * 360 - 90) * (Math.PI / 180);
  const tipX = cx + radius * Math.cos(tipAngle);
  const tipY = cy + radius * Math.sin(tipAngle);

  const { h, m, s } = formatHMS(secondsElapsed);
  const shiftEndSecsOfDay = parse12HourToSecondsOfDay(shiftEndFormatted);
  const nowDate = new Date();
  const nowSecsOfDay = nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
  const remainingSecs =
    currentState === 'SHIFT_ENDED'
      ? 0
      : shiftEndSecsOfDay !== null
      ? Math.max(0, shiftEndSecsOfDay - nowSecsOfDay)
      : Math.max(0, targetSecs - secondsElapsed);
  const remH = Math.floor(remainingSecs / 3600);
  const remM = Math.floor((remainingSecs % 3600) / 60);

  return (
    <div className="worksync-timer-hud d-flex flex-column align-items-center justify-content-center my-2">
      <div
        className={`position-relative d-flex align-items-center justify-content-center ${isActive ? 'is-live' : ''}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          ['--hud-glow' as any]: theme.glow,
        }}
      >
        {/* Ambient radial aura */}
        <div
          className={`position-absolute rounded-circle ${isActive ? 'worksync-aura-pulse' : ''}`}
          style={{
            width: `${radius * 1.85}px`,
            height: `${radius * 1.85}px`,
            background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />

        {/* Outer clockwise dashed orbit */}
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className={`position-absolute top-0 start-0 ${isActive ? 'worksync-orbit-spin' : ''}`}
          style={{ pointerEvents: 'none' }}
        >
          <circle
            cx={cx}
            cy={cy}
            r={radius + 12}
            fill="none"
            stroke={theme.c1}
            strokeOpacity="0.28"
            strokeWidth="1.4"
            strokeDasharray="4 8"
          />
        </svg>

        {/* Counter-rotating inner scanner arc */}
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className={`position-absolute top-0 start-0 ${isActive ? 'worksync-orbit-spin-rev' : ''}`}
          style={{ pointerEvents: 'none' }}
        >
          <circle
            cx={cx}
            cy={cy}
            r={radius - 11}
            fill="none"
            stroke={theme.c2}
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="24 46"
            strokeLinecap="round"
          />
          {TICKS.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const r1 = radius - 7;
            const r2 = radius - 4;
            return (
              <line
                key={deg}
                x1={cx + r1 * Math.cos(rad)}
                y1={cy + r1 * Math.sin(rad)}
                x2={cx + r2 * Math.cos(rad)}
                y2={cy + r2 * Math.sin(rad)}
                stroke={theme.c1}
                strokeOpacity={deg % 90 === 0 ? '0.55' : '0.2'}
                strokeWidth={deg % 90 === 0 ? '1.6' : '1'}
              />
            );
          })}
        </svg>

        {/* Main Gradient Progress Ring */}
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ zIndex: 1 }}>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.c1} />
              <stop offset="100%" stopColor={theme.c2} />
            </linearGradient>
          </defs>

          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-body-secondary opacity-25"
            strokeWidth={compact ? 8 : 10}
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={compact ? 8 : 10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{
              transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)',
              filter: `drop-shadow(0 0 7px ${theme.glow})`,
            }}
          />

          {/* Glowing tip orb */}
          {progressRatio > 0.01 && (
            <circle
              cx={tipX}
              cy={tipY}
              r={compact ? 5 : 5.5}
              fill="#FFFFFF"
              stroke={theme.c1}
              strokeWidth="2.5"
              style={{ filter: `drop-shadow(0 0 6px ${theme.c1})` }}
            />
          )}
        </svg>

        {/* Center Glass Dial */}
        <div
          className="position-absolute rounded-circle d-flex flex-column align-items-center justify-content-center text-center px-2 shadow-sm border border-opacity-10"
          style={{
            width: `${radius * 1.56}px`,
            height: `${radius * 1.56}px`,
            background: 'var(--bs-tertiary-bg)',
            backdropFilter: 'blur(8px)',
            zIndex: 2,
          }}
        >
          <span
            className={`badge rounded-pill px-2 py-0.5 mb-1 fw-bold d-inline-flex align-items-center gap-1 ${theme.badge}`}
            style={{ fontSize: '9px', letterSpacing: '0.45px' }}
          >
            {isActive ? (
              <span className="worksync-wave-bars">
                <i style={{ background: theme.c1 }}></i>
                <i style={{ background: theme.c2 }}></i>
                <i style={{ background: theme.c1 }}></i>
              </span>
            ) : (
              <span className="worksync-hud-dot" style={{ background: theme.c1 }}></span>
            )}
            <span>{progressPct}% &bull; {targetHours}H</span>
          </span>

          <div
            className="fw-bold text-body font-monospace tabular-nums lh-1"
            style={{ fontSize: compact ? '1.28rem' : '1.52rem', letterSpacing: '-0.6px' }}
          >
            {h}:{m}:<span style={{ color: theme.c1 }}>{s}</span>
          </div>

          <span className="text-secondary fw-semibold mt-1" style={{ fontSize: '10px' }}>
            {currentClock || 'Live Sync'}
          </span>
        </div>
      </div>

      {/* Shimmer Shift Progress Strip */}
      <div className="w-100 mt-2" style={{ maxWidth: '250px' }}>
        <div className="progress bg-body-secondary rounded-pill overflow-hidden" style={{ height: '5px' }}>
          <div
            className={`progress-bar rounded-pill ${isActive ? 'worksync-shimmer-bar' : ''}`}
            style={{
              width: `${Math.max(4, progressPct)}%`,
              background: `linear-gradient(90deg, ${theme.c1}, ${theme.c2})`,
              transition: 'width 0.75s ease',
            }}
          />
        </div>
        <div className="d-flex align-items-center justify-content-between mt-1.5" style={{ fontSize: '11px' }}>
          <span className="text-secondary">
            In: <strong className="text-body">{firstIn || 'Pending'}</strong>
          </span>
          <span className="fw-semibold" style={{ color: theme.c1 }}>
            {currentState === 'SHIFT_ENDED'
              ? 'Shift Ended'
              : remainingSecs > 0
              ? `${remH}h ${String(remM).padStart(2, '0')}m left`
              : 'Shift Complete'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default LiveShiftTimerHUD;
