import React from 'react';

interface PageLoaderProps {
  message?: string;
}

/**
 * Full-screen AdminUIUX theme pageloader (uses .pageloader & .loader1 theme classes)
 */
export const PageLoader: React.FC<PageLoaderProps> = ({ message = 'Loading WorkSync Workspace...' }) => {
  return (
    <div className="pageloader d-flex flex-column align-items-center justify-content-center">
      <div className="loader1 mb-3"></div>
      <div className="d-flex align-items-center gap-2 mt-2">
        <div className="loaderplus"></div>
        <span className="fw-bold text-body small" style={{ letterSpacing: '0.4px' }}>
          {message}
        </span>
      </div>
    </div>
  );
};

interface SectionLoaderProps {
  message?: string;
  minHeight?: string;
}

/**
 * Clean inline card/section loader using native theme .loader1 spinner
 */
export const SectionLoader: React.FC<SectionLoaderProps> = ({
  message = 'Synchronizing live records from database...',
  minHeight = '220px',
}) => {
  return (
    <div
      className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm d-flex flex-column align-items-center justify-content-center p-4 my-2"
      style={{ minHeight }}
    >
      <div className="loader1 mb-3"></div>
      <p className="text-secondary small fw-semibold mb-0">{message}</p>
    </div>
  );
};

interface ButtonSpinnerProps {
  label?: string;
}

/**
 * Clean inline spinner for async form submit / action buttons
 */
export const ButtonSpinner: React.FC<ButtonSpinnerProps> = ({ label = 'Saving...' }) => {
  return (
    <span className="d-inline-flex align-items-center gap-2">
      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
      <span>{label}</span>
    </span>
  );
};

