import React, { useState, useRef } from 'react';

interface CommentTooltipProps {
  text?: string | null;
  maxWidth?: string;
  className?: string;
}

const CommentTooltip: React.FC<CommentTooltipProps> = ({
  text,
  maxWidth = '220px',
  className = 'text-secondary small',
}) => {
  const [pos, setPos] = useState<{ top: number; left: number; showAbove: boolean } | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const clean = String(text || '').trim();

  if (!clean) return <span className="text-muted small">&mdash;</span>;

  const handleEnter = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const showAbove = rect.top > 140;
    const left = Math.min(window.innerWidth - 330, Math.max(12, rect.left));
    setPos({
      top: showAbove ? rect.top - 10 : rect.bottom + 10,
      left,
      showAbove,
    });
  };

  return (
    <>
      <span
        ref={triggerRef}
        className={`text-truncate d-inline-block ${className}`}
        style={{ maxWidth, cursor: 'pointer' }}
        onMouseEnter={handleEnter}
        onMouseLeave={() => setPos(null)}
      >
        {clean}
      </span>

      {pos && (
        <div
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            transform: pos.showAbove ? 'translateY(-100%)' : 'translateY(0)',
            zIndex: 2000,
            maxWidth: '310px',
            pointerEvents: 'none',
          }}
        >
          <div
            className="rounded-3 px-3 py-2 text-white shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
              border: '1px solid rgba(255,255,255,0.12)',
              fontSize: '12px',
              lineHeight: 1.45,
              whiteSpace: 'normal',
              wordBreak: 'break-word',
            }}
          >
            <div className="d-flex align-items-start gap-2">
              <i className="bi bi-chat-quote-fill text-info mt-0.5 flex-shrink-0"></i>
              <span>{clean}</span>
            </div>
          </div>
          {pos.showAbove && (
            <div
              style={{
                width: 0,
                height: 0,
                marginLeft: '18px',
                borderLeft: '7px solid transparent',
                borderRight: '7px solid transparent',
                borderTop: '7px solid #0F172A',
              }}
            />
          )}
        </div>
      )}
    </>
  );
};

export default CommentTooltip;
