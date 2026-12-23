import React, { useState } from 'react';

export type Icon3DName =
  | 'clock'
  | 'stopwatch'
  | 'calendar'
  | 'airplane'
  | 'money'
  | 'wallet'
  | 'bank'
  | 'card'
  | 'chart'
  | 'tasks'
  | 'clipboard'
  | 'team'
  | 'person'
  | 'hourglass'
  | 'check'
  | 'cross'
  | 'warning'
  | 'bell'
  | 'shield'
  | 'lock'
  | 'rocket'
  | 'heart'
  | 'folder'
  | 'building'
  | 'target'
  | 'document'
  | 'inbox'
  | 'gift'
  | 'trophy'
  | 'briefcase'
  | 'cycle'
  | 'receipt';

interface Icon3DMeta {
  url: string;
  fallbackBi: string;
}

const FLUENT_BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets';

const ICON_3D_MAP: Record<Icon3DName, Icon3DMeta> = {
  clock: { url: `${FLUENT_BASE}/Alarm%20clock/3D/alarm_clock_3d.png`, fallbackBi: 'bi-clock-fill' },
  stopwatch: { url: `${FLUENT_BASE}/Stopwatch/3D/stopwatch_3d.png`, fallbackBi: 'bi-stopwatch-fill' },
  calendar: { url: `${FLUENT_BASE}/Calendar/3D/calendar_3d.png`, fallbackBi: 'bi-calendar2-week-fill' },
  airplane: { url: `${FLUENT_BASE}/Airplane/3D/airplane_3d.png`, fallbackBi: 'bi-airplane-fill' },
  money: { url: `${FLUENT_BASE}/Money%20bag/3D/money_bag_3d.png`, fallbackBi: 'bi-cash-stack' },
  wallet: { url: `${FLUENT_BASE}/Purse/3D/purse_3d.png`, fallbackBi: 'bi-wallet-fill' },
  bank: { url: `${FLUENT_BASE}/Bank/3D/bank_3d.png`, fallbackBi: 'bi-bank' },
  card: { url: `${FLUENT_BASE}/Credit%20card/3D/credit_card_3d.png`, fallbackBi: 'bi-credit-card-fill' },
  chart: { url: `${FLUENT_BASE}/Bar%20chart/3D/bar_chart_3d.png`, fallbackBi: 'bi-bar-chart-fill' },
  tasks: { url: `${FLUENT_BASE}/Clipboard/3D/clipboard_3d.png`, fallbackBi: 'bi-kanban-fill' },
  clipboard: { url: `${FLUENT_BASE}/Memo/3D/memo_3d.png`, fallbackBi: 'bi-card-checklist' },
  team: { url: `${FLUENT_BASE}/Busts%20in%20silhouette/3D/busts_in_silhouette_3d.png`, fallbackBi: 'bi-people-fill' },
  person: { url: `${FLUENT_BASE}/Bust%20in%20silhouette/3D/bust_in_silhouette_3d.png`, fallbackBi: 'bi-person-fill' },
  hourglass: { url: `${FLUENT_BASE}/Hourglass%20not%20done/3D/hourglass_not_done_3d.png`, fallbackBi: 'bi-hourglass-split' },
  check: { url: `${FLUENT_BASE}/Check%20mark%20button/3D/check_mark_button_3d.png`, fallbackBi: 'bi-check-circle-fill' },
  cross: { url: `${FLUENT_BASE}/Cross%20mark/3D/cross_mark_3d.png`, fallbackBi: 'bi-x-circle-fill' },
  warning: { url: `${FLUENT_BASE}/Warning/3D/warning_3d.png`, fallbackBi: 'bi-exclamation-triangle-fill' },
  bell: { url: `${FLUENT_BASE}/Bell/3D/bell_3d.png`, fallbackBi: 'bi-bell-fill' },
  shield: { url: `${FLUENT_BASE}/Shield/3D/shield_3d.png`, fallbackBi: 'bi-shield-check' },
  lock: { url: `${FLUENT_BASE}/Locked/3D/locked_3d.png`, fallbackBi: 'bi-lock-fill' },
  rocket: { url: `${FLUENT_BASE}/Rocket/3D/rocket_3d.png`, fallbackBi: 'bi-rocket-takeoff-fill' },
  heart: { url: `${FLUENT_BASE}/Red%20heart/3D/red_heart_3d.png`, fallbackBi: 'bi-heart-pulse-fill' },
  folder: { url: `${FLUENT_BASE}/File%20folder/3D/file_folder_3d.png`, fallbackBi: 'bi-folder-fill' },
  building: { url: `${FLUENT_BASE}/Office%20building/3D/office_building_3d.png`, fallbackBi: 'bi-buildings-fill' },
  target: { url: `${FLUENT_BASE}/Bullseye/3D/bullseye_3d.png`, fallbackBi: 'bi-bullseye' },
  document: { url: `${FLUENT_BASE}/Page%20facing%20up/3D/page_facing_up_3d.png`, fallbackBi: 'bi-file-earmark-text-fill' },
  inbox: { url: `${FLUENT_BASE}/Inbox%20tray/3D/inbox_tray_3d.png`, fallbackBi: 'bi-inbox-fill' },
  gift: { url: `${FLUENT_BASE}/Wrapped%20gift/3D/wrapped_gift_3d.png`, fallbackBi: 'bi-gift-fill' },
  trophy: { url: `${FLUENT_BASE}/Trophy/3D/trophy_3d.png`, fallbackBi: 'bi-trophy-fill' },
  briefcase: { url: `${FLUENT_BASE}/Briefcase/3D/briefcase_3d.png`, fallbackBi: 'bi-briefcase-fill' },
  cycle: { url: `${FLUENT_BASE}/Counterclockwise%20arrows%20button/3D/counterclockwise_arrows_button_3d.png`, fallbackBi: 'bi-arrow-repeat' },
  receipt: { url: `${FLUENT_BASE}/Receipt/3D/receipt_3d.png`, fallbackBi: 'bi-receipt' },
};

interface Icon3DProps {
  name: Icon3DName;
  size?: number;
  className?: string;
  alt?: string;
  animated?: boolean;
}

const Icon3D: React.FC<Icon3DProps> = ({
  name,
  size = 34,
  className = '',
  alt = '',
  animated = true,
}) => {
  const [failed, setFailed] = useState(false);
  const meta = ICON_3D_MAP[name];

  if (failed || !meta) {
    return (
      <i
        className={`bi ${meta?.fallbackBi || 'bi-circle-fill'} ${className}`}
        style={{ fontSize: `${Math.round(size * 0.65)}px`, lineHeight: 1 }}
      />
    );
  }

  return (
    <span
      className={`icon-3d-wrap ${animated ? 'icon-3d-float' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={meta.url}
        alt={alt || name}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 4px 6px rgba(15, 23, 42, 0.18))',
        }}
      />
    </span>
  );
};

export default Icon3D;
