import React, { useState, useEffect, useMemo } from 'react';
import { ExcelTimesheetRow, exportTimesheetExcel, exportTimesheetCSV } from '../utils/excelExport';

interface ExportTimesheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  allRows: ExcelTimesheetRow[];
  defaultMonth: string;
  titlePrefix: string;
  subtitleBuilder: (month: string) => string;
  fileNamePrefix: string;
  summaryStats?: { label: string; value: string }[];
  includeEmployeeCols?: boolean;
  onExported?: (msg: string) => void;
}

/**
 * Transparent Export Options Modal allowing users to pick Month, Status Filter,
 * and File Format (.xls Styled Excel vs .csv) with live record count preview before download.
 */
const ExportTimesheetModal: React.FC<ExportTimesheetModalProps> = ({
  isOpen,
  onClose,
  allRows,
  defaultMonth,
  titlePrefix,
  subtitleBuilder,
  fileNamePrefix,
  summaryStats,
  includeEmployeeCols = false,
  onExported,
}) => {
  const [month, setMonth] = useState(defaultMonth);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [format, setFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMonth(defaultMonth);
      setStatusFilter('ALL');
      setFormat('xlsx');
    }
  }, [isOpen, defaultMonth]);

  const matchingRows = useMemo(() => {
    return allRows.filter((r) => {
      const matchMonth =!month || String(r.date || '').startsWith(month);
      const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchMonth && matchStatus;
    });
  }, [allRows, month, statusFilter]);

  if (!isOpen) return null;

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingRows.length === 0) return;

    setIsExporting(true);
    try {
      const baseName = `${fileNamePrefix}_${month || 'ALL'}`;
      if (format === 'xlsx') {
        await exportTimesheetExcel(matchingRows, {
          title: `${titlePrefix} (${month || 'ALL'})`,
          subtitle: subtitleBuilder(month || 'All Months'),
          fileName: `${baseName}.xlsx`,
          summaryStats,
          includeEmployeeCols,
        });
        onExported?.(`Styled Excel (.xlsx) exported (${matchingRows.length} records for ${month || 'All'}).`);
      } else {
        exportTimesheetCSV(matchingRows, `${baseName}.csv`, includeEmployeeCols);
        onExported?.(`CSV file exported (${matchingRows.length} records for ${month || 'All'}).`);
      }
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '460px' }}>
        <div className="modal-content worksync-modal">
          <div className="modal-header">
            <div>
              <h5 className="modal-title fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-file-earmark-excel-fill text-success"></i>
                <span>Export Attendance Timesheet</span>
              </h5>
              <small className="text-secondary">Choose month, status filter, and report format</small>
            </div>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <form onSubmit={handleDownload}>
            <div className="modal-body d-flex flex-column gap-3">
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label">Select Month *</label>
                  <input
                    type="month"
                    className="form-control"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Status Filter</label>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="On Time">On Time</option>
                    <option value="Late Mark">Late Mark</option>
                    <option value="Half Day">Half Day</option>
                    <option value="Missed Out">Missed Out</option>
                    <option value="Regularized">Regularized</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Export Format</label>
                <div className="row g-2">
                  <div className="col-6">
                    <button
                      type="button"
                      className={`btn w-100 p-2.5 rounded-3 border text-start ${
                        format === 'xlsx' ? 'border-success bg-success-subtle text-success fw-bold' : 'bg-body-tertiary text-body'
                      }`}
                      onClick={() => setFormat('xlsx')}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-file-earmark-excel fs-5"></i>
                        <div>
                          <div className="small">Styled Excel (.xlsx)</div>
                          <span style={{ fontSize: '10px' }} className="opacity-75">Native Excel, Banner &amp; Colors</span>
                        </div>
                      </div>
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      className={`btn w-100 p-2.5 rounded-3 border text-start ${
                        format === 'csv' ? 'border-primary bg-primary-subtle text-primary fw-bold' : 'bg-body-tertiary text-body'
                      }`}
                      onClick={() => setFormat('csv')}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-filetype-csv fs-5"></i>
                        <div>
                          <div className="small">Plain CSV (.csv)</div>
                          <span style={{ fontSize: '10px' }} className="opacity-75">Raw Payroll Import</span>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Preview Banner */}
              <div className={`p-3 rounded-3 border small d-flex align-items-center justify-content-between ${
                matchingRows.length > 0 ? 'bg-success-subtle bg-opacity-10 border-success-subtle' : 'bg-warning-subtle bg-opacity-10 border-warning-subtle'
              }`}>
                <span className="fw-semibold text-body">
                  {matchingRows.length > 0
                    ? `${matchingRows.length} attendance record(s) ready for ${month}`
                    : `No records found for ${month} (${statusFilter})`}
                </span>
                <span className="badge bg-body text-body border font-monospace">{format.toUpperCase()}</span>
              </div>
            </div>

            <div className="modal-footer d-flex justify-content-between">
              <button type="button" className="btn btn-modal-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-modal-primary d-inline-flex align-items-center gap-1.5"
                disabled={matchingRows.length === 0 || isExporting}
              >
                <i className="bi bi-download"></i>
                <span>{isExporting ? 'Generating...' : `Download ${format === 'xlsx' ? 'Excel (.xlsx)' : 'CSV'}`}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ExportTimesheetModal;
