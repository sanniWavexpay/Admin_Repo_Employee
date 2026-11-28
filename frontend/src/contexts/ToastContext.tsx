import React, { createContext, useContext, useState, useCallback } from 'react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant, title?: string) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};

const VARIANT_CONFIG: Record<
  ToastVariant,
  { icon: string; defaultTitle: string; accent: string; badgeClass: string }
> = {
  success: {
    icon: 'bi-check-circle-fill',
    defaultTitle: 'Success',
    accent: '#10B981',
    badgeClass: 'bg-success-subtle text-success',
  },
  error: {
    icon: 'bi-exclamation-octagon-fill',
    defaultTitle: 'Action Failed',
    accent: '#EF4444',
    badgeClass: 'bg-danger-subtle text-danger',
  },
  warning: {
    icon: 'bi-exclamation-triangle-fill',
    defaultTitle: 'Notice',
    accent: '#F59E0B',
    badgeClass: 'bg-warning-subtle text-warning',
  },
  info: {
    icon: 'bi-info-circle-fill',
    defaultTitle: 'Update',
    accent: '#6366F1',
    badgeClass: 'bg-primary-subtle text-primary',
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id!== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success', title?: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant, title }]);

      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Global Theme Toast Container */}
      <div
        className="toast-container position-fixed top-0 end-0 p-3 p-md-4"
        style={{ zIndex: 10900, maxWidth: '420px', width: '100%' }}
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((toast) => {
          const cfg = VARIANT_CONFIG[toast.variant];
          return (
            <div
              key={toast.id}
              className="toast show border-0 shadow-lg rounded-4 overflow-hidden mb-2.5 glass-card"
              role="alert"
              style={{
                borderLeft: `4px solid ${cfg.accent}`,
                backdropFilter: 'blur(12px)',
              }}
            >
              <div className="toast-body p-3 d-flex align-items-start gap-2.5">
                <div
                  className={`rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 ${cfg.badgeClass}`}
                  style={{ width: 34, height: 34 }}
                >
                  <i className={`bi ${cfg.icon} fs-5`}></i>
                </div>
                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-0.5">
                    <strong className="text-body small fw-bold">{toast.title || cfg.defaultTitle}</strong>
                    <button
                      type="button"
                      className="btn-close btn-sm shadow-none"
                      style={{ fontSize: '10px' }}
                      aria-label="Close"
                      onClick={() => dismissToast(toast.id)}
                    ></button>
                  </div>
                  <p className="mb-0 text-secondary small" style={{ fontSize: '12.5px', lineHeight: 1.4 }}>
                    {toast.message}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

