import React, { useState, useEffect } from 'react';
import { ButtonSpinner } from './ThemeLoader';

interface PunchOutReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (action: 'LUNCH_OUT' | 'QUICK_OUT' | 'OFFICIAL_OUT', note?: string) => Promise<void> | void;
  isPunching: boolean;
  lunchAllowanceMinutes: number;
  quickExitAllowanceMinutes: number;
}

/**
 * Compact modal shown when a clocked-in employee clicks "Step Out / Break"
 * so they can choose Lunch, Quick Gate/Courier, or Official Out-Duty without accidentally ending their shift.
 */
const PunchOutReasonModal: React.FC<PunchOutReasonModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  isPunching,
  lunchAllowanceMinutes,
  quickExitAllowanceMinutes,
}) => {
  const [showOfficialNote, setShowOfficialNote] = useState(false);
  const [dutyNote, setDutyNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setShowOfficialNote(false);
      setDutyNote('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOfficialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dutyNote.trim()) return;
    await onSelect('OFFICIAL_OUT', dutyNote.trim());
  };

  return (
    <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '430px' }}>
        <div className="modal-content worksync-modal">
          <div className="modal-header">
            <div>
              <h5 className="modal-title fw-bold mb-0">Step Out / Break Purpose</h5>
              <small className="text-secondary">Choose Lunch, Quick Gate/Courier, or Official Out-Duty</small>
            </div>
            <button type="button" className="btn-close" onClick={onClose} disabled={isPunching}></button>
          </div>

          <div className="modal-body d-flex flex-column gap-2.5">
            <button
              type="button"
              className="btn text-start p-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between gap-2"
              onClick={() => onSelect('LUNCH_OUT')}
              disabled={isPunching}
            >
              <div className="d-flex align-items-center gap-2.5">
                <span className="kpi-icon-avatar bg-warning-subtle text-warning rounded-3" style={{ width: 38, height: 38 }}>
                  <i className="bi bi-cup-hot fs-5"></i>
                </span>
                <div>
                  <div className="fw-bold text-body small">Lunch Break</div>
                  <small className="text-secondary">{lunchAllowanceMinutes} mins paid allowance</small>
                </div>
              </div>
              <i className="bi bi-chevron-right text-secondary"></i>
            </button>

            <button
              type="button"
              className="btn text-start p-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between gap-2"
              onClick={() => onSelect('QUICK_OUT')}
              disabled={isPunching}
            >
              <div className="d-flex align-items-center gap-2.5">
                <span className="kpi-icon-avatar bg-info-subtle text-info rounded-3" style={{ width: 38, height: 38 }}>
                  <i className="bi bi-box-seam fs-5"></i>
                </span>
                <div>
                  <div className="fw-bold text-body small">Quick Gate / Courier Exit</div>
                  <small className="text-secondary">{quickExitAllowanceMinutes} mins paid short break</small>
                </div>
              </div>
              <i className="bi bi-chevron-right text-secondary"></i>
            </button>

            <div className="rounded-3 border bg-body-tertiary p-3">
              <button
                type="button"
                className="btn p-0 border-0 w-100 text-start d-flex align-items-center justify-content-between gap-2 bg-transparent"
                onClick={() => setShowOfficialNote((prev) =>!prev)}
                disabled={isPunching}
              >
                <div className="d-flex align-items-center gap-2.5">
                  <span className="kpi-icon-avatar bg-primary-subtle text-primary rounded-3" style={{ width: 38, height: 38 }}>
                    <i className="bi bi-briefcase fs-5"></i>
                  </span>
                  <div>
                    <div className="fw-bold text-body small">Official Out-Duty</div>
                    <small className="text-secondary">100% counted as active work hours</small>
                  </div>
                </div>
                <i className={`bi bi-chevron-${showOfficialNote ? 'up' : 'down'} text-secondary`}></i>
              </button>

              {showOfficialNote && (
                <form onSubmit={handleOfficialSubmit} className="mt-2.5 pt-2.5 border-top d-flex flex-column gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Client visit / Bank / Courier dispatch *"
                    value={dutyNote}
                    onChange={(e) => setDutyNote(e.target.value)}
                    required
                    autoFocus
                  />
                  <button type="submit" className="btn btn-sm btn-primary fw-semibold" disabled={isPunching ||!dutyNote.trim()}>
                    {isPunching ? <ButtonSpinner label="Logging..." /> : 'Confirm Official Out-Duty'}
                  </button>
                </form>
              )}
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-modal-secondary w-100" onClick={onClose} disabled={isPunching}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PunchOutReasonModal;
