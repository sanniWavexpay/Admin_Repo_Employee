import React from 'react';

interface SkeletonBlockProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  className?: string;
  style?: React.CSSProperties;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
  width = '100%',
  height = 14,
  radius = 8,
  className = '',
  style,
}) => (
  <span
    aria-hidden="true"
    className={`ws-skeleton ${className}`}
    style={{
      width,
      height,
      borderRadius: radius,
      display: 'inline-block',
      ...style,
    }}
  />
);

export const KpiCardSkeleton: React.FC = () => (
  <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 border-0 shadow-sm">
    <div className="d-flex align-items-start justify-content-between mb-3">
      <div className="d-flex flex-column gap-2" style={{ width: '65%' }}>
        <SkeletonBlock width="70%" height={11} radius={6} />
        <SkeletonBlock width="52%" height={28} radius={8} />
      </div>
      <SkeletonBlock width={46} height={46} radius={12} className="flex-shrink-0" />
    </div>
    <div className="d-flex align-items-center justify-content-between pt-2 border-top">
      <SkeletonBlock width="38%" height={18} radius={999} />
      <SkeletonBlock width="28%" height={12} radius={6} />
    </div>
  </div>
);

interface KpiRowSkeletonProps {
  count?: number;
}

export const KpiRowSkeleton: React.FC<KpiRowSkeletonProps> = ({ count = 4 }) => (
  <div className="row g-3 g-xl-4 mb-4 align-items-stretch">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
        <KpiCardSkeleton />
      </div>
    ))}
  </div>
);

interface TableRowsSkeletonProps {
  rows?: number;
  cols?: number;
  hasAvatar?: boolean;
}

/**
 * Drop-in <tbody> skeleton rows matching WorkSync table geometry (zero layout shift).
 */
export const TableRowsSkeleton: React.FC<TableRowsSkeletonProps> = ({
  rows = 5,
  cols = 7,
  hasAvatar = true,
}) => (
  <>
    {Array.from({ length: rows }).map((_, rIdx) => (
      <tr key={`sk-row-${rIdx}`} className="ws-skeleton-row">
        {Array.from({ length: cols }).map((__, cIdx) => {
          if (cIdx === 0 && hasAvatar) {
            return (
              <td key={`sk-c-${cIdx}`}>
                <div className="d-flex align-items-center gap-2.5">
                  <SkeletonBlock width={36} height={36} radius="50%" className="flex-shrink-0" />
                  <div className="d-flex flex-column gap-1.5" style={{ width: '130px' }}>
                    <SkeletonBlock width="82%" height={12} radius={6} />
                    <SkeletonBlock width="60%" height={10} radius={6} />
                  </div>
                </div>
              </td>
            );
          }
          if (cIdx === cols - 1) {
            return (
              <td key={`sk-c-${cIdx}`} className="text-end">
                <SkeletonBlock width={72} height={28} radius={8} />
              </td>
            );
          }
          const widths = ['68%', '76%', '58%', '84%', '62%', '72%'];
          return (
            <td key={`sk-c-${cIdx}`}>
              <SkeletonBlock width={widths[(rIdx + cIdx) % widths.length]} height={cIdx === 1 ? 20 : 13} radius={cIdx === 1 ? 999 : 6} />
            </td>
          );
        })}
      </tr>
    ))}
  </>
);

interface CardListSkeletonProps {
  rows?: number;
}

export const CardListSkeleton: React.FC<CardListSkeletonProps> = ({ rows = 4 }) => (
  <div className="d-flex flex-column gap-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="d-flex align-items-center justify-content-between gap-3 py-2 border-bottom border-opacity-50">
        <div className="d-flex align-items-center gap-2.5 flex-grow-1">
          <SkeletonBlock width={36} height={36} radius="50%" className="flex-shrink-0" />
          <div className="d-flex flex-column gap-1.5 flex-grow-1">
            <SkeletonBlock width="45%" height={12} radius={6} />
            <SkeletonBlock width="30%" height={10} radius={6} />
          </div>
        </div>
        <SkeletonBlock width={68} height={20} radius={999} className="flex-shrink-0" />
      </div>
    ))}
  </div>
);

export const ProfileSkeleton: React.FC = () => (
  <div className="container-fluid py-3 px-2 px-md-4">
    <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
      <div className="d-flex align-items-center gap-3">
        <SkeletonBlock width={72} height={72} radius="50%" className="flex-shrink-0" />
        <div className="d-flex flex-column gap-2 flex-grow-1">
          <SkeletonBlock width="240px" height={20} radius={8} />
          <SkeletonBlock width="180px" height={12} radius={6} />
          <SkeletonBlock width="300px" height={12} radius={6} />
        </div>
      </div>
    </div>
    <KpiRowSkeleton count={4} />
  </div>
);
