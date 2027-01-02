import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetMyPayslipsQuery,
  useGetAttendancePolicyQuery,
  useGetCurrentUserQuery,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader } from '../../components/ThemeLoader';
import {
  openOfficialPayslipPrint,
  numberToIndianWords,
  type CompanyBranding,
} from '../../utils/payslipPdf';

interface PayslipRecord {
  id: string;
  month: string;
  gross: string;
  basic: string;
  allowances: string;
  pf: string;
  tds: string;
  emi: string;
  netPay: string;
  disbursedOn: string;
  neftRef: string;
}

// Live payslips fetched directly from MongoDB /api/payroll/my-payslips

const EmployeePayslips: React.FC = () => {
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === (currentUser?.branchId || activeBranchId)) || branches[0];

  const { showToast } = useToast();
  const { data: payslipsApiData, isLoading: isLoadingPayslips } = useGetMyPayslipsQuery();
  const { data: policyApiData } = useGetAttendancePolicyQuery();
  const { data: currentUserApiData } = useGetCurrentUserQuery();
  const [selectedSlip, setSelectedSlip] = useState<PayslipRecord | null>(null);

  const branding: CompanyBranding = policyApiData?.data?.branding || {};
  const profileUser = currentUserApiData?.user || currentUser;

  const rawSelectedSlip = useMemo(() => {
    if (!selectedSlip) return null;
    return (payslipsApiData?.data || []).find((p: any) => p._id === selectedSlip.id) || null;
  }, [payslipsApiData, selectedSlip]);

  const handleDownloadOfficialPdf = () => {
    if (!selectedSlip) return;
    const branchLabel = activeBranch.name.replace(/^\?+\s*/, '').trim();
    const ok = openOfficialPayslipPrint(
      {
        cycleMonth: selectedSlip.month,
        disbursedOn: selectedSlip.disbursedOn,
        neftRef: selectedSlip.neftRef,
        basicSalary: Number(rawSelectedSlip?.basicSalary) || 0,
        hraAllowance: Number(rawSelectedSlip?.hraAllowance) || 0,
        specialAllowance: Number(rawSelectedSlip?.specialAllowance) || 0,
        overtimePay: Number(rawSelectedSlip?.overtimePay) || 0,
        manualBonus: Number(rawSelectedSlip?.manualBonus) || 0,
        pfDeduction: Number(rawSelectedSlip?.pfDeduction) || 0,
        tdsDeduction: Number(rawSelectedSlip?.tdsDeduction) || 0,
        loanEmiDeduction: Number(rawSelectedSlip?.loanEmiDeduction) || 0,
        manualDeduction: Number(rawSelectedSlip?.manualDeduction) || 0,
        lopDays: Number(rawSelectedSlip?.lopDays) || 0,
        paidDays: rawSelectedSlip?.paidDays !== undefined ? Number(rawSelectedSlip.paidDays) : undefined,
        basisDays: rawSelectedSlip?.basisDays !== undefined ? Number(rawSelectedSlip.basisDays) : undefined,
        lopDeduction: Number(rawSelectedSlip?.lopDeduction) || 0,
        reconciliationNote: rawSelectedSlip?.reconciliationNote || '',
        netPayable: Number(rawSelectedSlip?.netPayable) || 0,
      },
      {
        name: profileUser?.name || 'Employee',
        employeeCode: profileUser?.employeeCode || '—',
        designation: profileUser?.designation || '—',
        department: profileUser?.department || '—',
        branchName: profileUser?.branchName || branchLabel || '—',
        bankName: profileUser?.bankDetails?.bankName || '',
        accountMasked:
          rawSelectedSlip?.bankAccountMasked ||
          profileUser?.bankDetails?.accountMasked ||
          '',
        ifscCode: profileUser?.bankDetails?.ifscCode || '',
        panNumber: profileUser?.bankDetails?.panNumber || '',
        uanNumber: profileUser?.bankDetails?.uanNumber || '',
        pfNumber: profileUser?.bankDetails?.pfNumber || '',
      },
      branding
    );

    if (!ok) {
      showToast(
        'Popup blocked. Please allow popups for this site to generate your official A4 PDF payslip.',
        'warning'
      );
    }
  };

  const payslipsList: PayslipRecord[] = useMemo(() => {
    if (payslipsApiData && payslipsApiData.data) {
      return payslipsApiData.data.map((p: any) => ({
        id: p._id || p.id,
        month: p.cycleMonth || 'Current Cycle',
        gross: `₹${(Number(p.basicSalary || 0) + Number(p.hraAllowance || 0) + Number(p.specialAllowance || 0) + Number(p.overtimePay || 0) + Number(p.manualBonus || 0)).toLocaleString('en-IN')}`,
        basic: `₹${Number(p.basicSalary || 0).toLocaleString('en-IN')}`,
        allowances: `₹${(Number(p.hraAllowance || 0) + Number(p.specialAllowance || 0)).toLocaleString('en-IN')}`,
        pf: `₹${Number(p.pfDeduction || 0).toLocaleString('en-IN')}`,
        tds: `₹${Number(p.tdsDeduction || 0).toLocaleString('en-IN')}`,
        emi: `₹${Number(p.loanEmiDeduction || 0).toLocaleString('en-IN')}`,
        netPay: `₹${Number(p.netPayable || 0).toLocaleString('en-IN')}`,
        disbursedOn: p.paymentStatus === 'Paid' && p.paymentDate ? p.paymentDate : 'Pending Disbursal',
        neftRef: p.neftBatchRef || (p.paymentStatus === 'Paid' ? 'NEFT-CREDITED' : 'Processing Batch'),
      }));
    }
    return [];
  }, [payslipsApiData]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)', width: 44, height: 44 }}
          >
            <i className="bi bi-file-earmark-pdf-fill fs-4"></i>
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-body">My Salary Payslips &amp; Tax Documents</h4>
            <p className="text-secondary small mb-0">
              Monthly official salary slips, statutory PF &amp; tax deductions archive
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0">
          <button
            type="button"
            className="btn btn-outline-secondary d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold shadow-sm"
            onClick={() => showToast('Generating Annual Tax Computation Sheet (FY 2026-27)...', 'info', 'Form-16 Export')}
          >
            <i className="bi bi-shield-lock text-primary fs-6"></i>
            <span>Download Form-16 Summary</span>
          </button>
        </div>
      </div>

      {/* Payslips Archive Table */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h5 className="fw-bold text-body mb-0">Disbursed Salary Ledger</h5>
            <p className="text-secondary small mb-0">Official salary slips issued by WorkSync Enterprise HRMS</p>
          </div>
          <span className="badge bg-body-tertiary border text-body small px-3 py-1.5 fw-semibold">
            {payslipsList.length} Payslips Available
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 text-nowrap">
            <thead>
              <tr className="border-bottom text-secondary small fw-bold text-uppercase">
                <th scope="col">Salary Month</th>
                <th scope="col">Gross Earnings</th>
                <th scope="col">Total Deductions</th>
                <th scope="col">Net In-Hand Pay</th>
                <th scope="col">Disbursed On</th>
                <th scope="col">NEFT Reference</th>
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingPayslips ? (
                <tr>
                  <td colSpan={7} className="p-0 border-0">
                    <SectionLoader message="Fetching salary payslips from payroll vault..." minHeight="180px" />
                  </td>
                </tr>
              ) : payslipsList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-secondary py-5">
                    <i className="bi bi-file-earmark-x fs-2 d-block mb-2 text-muted"></i>
                    No payslips found for your profile. Official slips will appear here once payroll is processed by HR.
                  </td>
                </tr>
              ) : (
                payslipsList.map((slip) => (
                <tr key={slip.id} className="border-bottom">
                  <td>
                    <div className="fw-bold text-body">{slip.month}</div>
                    <small className="text-secondary">Full-time Monthly</small>
                  </td>
                  <td>
                    <span className="fw-semibold text-body font-monospace">{slip.gross}</span>
                  </td>
                  <td>
                    <span className="text-danger font-monospace small">
                      -({slip.pf} PF + {slip.tds} TDS {slip.emi!== '₹0' ? `+ ${slip.emi} EMI` : ''})
                    </span>
                  </td>
                  <td>
                    <span className="badge bg-success-subtle text-success fs-6 fw-bold font-monospace px-3 py-1.5">
                      {slip.netPay}
                    </span>
                  </td>
                  <td className="text-secondary small">{slip.disbursedOn}</td>
                  <td>
                    <span className="badge rounded-pill bg-body-tertiary border font-monospace text-secondary small">
                      {slip.neftRef}
                    </span>
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold d-inline-flex align-items-center gap-1"
                      onClick={() => setSelectedSlip(slip)}
                    >
                      <i className="bi bi-eye"></i>
                      <span>View Payslip</span>
                    </button>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payslip View Modal */}
      {selectedSlip && (
        <div className="modal show d-block modal-backdrop-blur" tabIndex={-1}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div
              className="modal-content worksync-modal rounded-4 border-0 shadow-lg overflow-hidden"
              style={{ borderTop: `5px solid ${branding.accentColor || '#6366f1'}` }}
            >
              <div className="modal-header border-bottom p-4 align-items-start">
                <div className="d-flex align-items-center gap-3">
                  {branding.logoUrl ? (
                    <img
                      src={branding.logoUrl}
                      alt={branding.companyName || 'Company Logo'}
                      className="rounded-2 object-fit-contain bg-white p-1 border"
                      style={{ maxHeight: 52, maxWidth: 110 }}
                    />
                  ) : (
                    <div
                      className="avatar avatar-40 rounded-3 text-white d-flex align-items-center justify-content-center fw-bold fs-5 flex-shrink-0"
                      style={{ backgroundColor: branding.accentColor || '#6366f1' }}
                    >
                      {(branding.companyName || 'WorkSync')
                       .split(/\s+/)
                       .filter(Boolean)
                       .slice(0, 2)
                       .map((w) => w[0]?.toUpperCase() || '')
                       .join('') || 'WS'}
                    </div>
                  )}
                  <div>
                    <h5 className="modal-title fw-bold text-body mb-0">
                      {branding.companyName || 'WorkSync Enterprise Solutions Pvt. Ltd.'}
                    </h5>
                    <small className="text-secondary d-block">
                      {branding.companyTagline || 'Salary Payslip'} &bull;{' '}
                      <span className="fw-semibold text-body">{selectedSlip.month}</span>
                    </small>
                    {(branding.companyAddress || branding.companyGstin || branding.companyPan) && (
                      <small className="text-secondary d-block mt-1" style={{ fontSize: '0.75rem' }}>
                        {[
                          branding.companyAddress,
                          branding.companyGstin ? `GSTIN: ${branding.companyGstin}` : '',
                          branding.companyPan ? `PAN: ${branding.companyPan}` : '',
                        ]
                         .filter(Boolean)
                         .join(' • ')}
                      </small>
                    )}
                  </div>
                </div>
                <button type="button" className="btn-close" onClick={() => setSelectedSlip(null)}></button>
              </div>

              <div className="modal-body p-4">
                {/* Employee Info Header */}
                <div className="p-3 rounded-3 bg-body-tertiary border mb-4">
                  <div className="row g-3">
                    <div className="col-6 col-md-3">
                      <span className="text-secondary small d-block">Employee Name</span>
                      <strong className="text-body">{profileUser?.name || '—'}</strong>
                    </div>
                    <div className="col-6 col-md-3">
                      <span className="text-secondary small d-block">Employee Code</span>
                      <strong className="text-body font-monospace">{profileUser?.employeeCode || '—'}</strong>
                    </div>
                    <div className="col-6 col-md-3">
                      <span className="text-secondary small d-block">Department</span>
                      <strong className="text-body">{profileUser?.department || '—'}</strong>
                    </div>
                    <div className="col-6 col-md-3">
                      <span className="text-secondary small d-block">Bank NEFT Ref</span>
                      <strong className="text-primary font-monospace small">{selectedSlip.neftRef}</strong>
                    </div>
                    {rawSelectedSlip?.basisDays !== undefined && (
                      <>
                        <div className="col-6 col-md-3">
                          <span className="text-secondary small d-block">Paid Days</span>
                          <strong className="text-success font-monospace">
                            {rawSelectedSlip.paidDays ?? rawSelectedSlip.basisDays} / {rawSelectedSlip.basisDays} Days
                          </strong>
                        </div>
                        <div className="col-6 col-md-3">
                          <span className="text-secondary small d-block">LOP Days</span>
                          <strong className={Number(rawSelectedSlip.lopDays || 0) > 0 ? 'text-danger font-monospace' : 'text-body font-monospace'}>
                            {rawSelectedSlip.lopDays || 0} Days
                          </strong>
                        </div>
                        <div className="col-12 col-md-6">
                          <span className="text-secondary small d-block">Attendance Reconciliation</span>
                          <strong className="text-body small">{rawSelectedSlip.reconciliationNote || 'Standard Attendance'}</strong>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Earnings vs Deductions Table */}
                <div className="row g-4 mb-4">
                  <div className="col-12 col-md-6">
                    <h6 className="fw-bold text-success border-bottom pb-2 mb-3">Earnings (A)</h6>
                    <div className="d-flex justify-content-between py-1 border-bottom small">
                      <span className="text-secondary">Basic Pay:</span>
                      <strong className="text-body font-monospace">{selectedSlip.basic}</strong>
                    </div>
                    <div className="d-flex justify-content-between py-1 border-bottom small">
                      <span className="text-secondary">House Rent Allowance (HRA):</span>
                      <strong className="text-body font-monospace">
                        ₹{(Number(rawSelectedSlip?.hraAllowance) || 0).toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between py-1 border-bottom small">
                      <span className="text-secondary">Special Allowances:</span>
                      <strong className="text-body font-monospace">
                        ₹{(Number(rawSelectedSlip?.specialAllowance) || 0).toLocaleString('en-IN')}
                      </strong>
                    </div>
                    {Number(rawSelectedSlip?.overtimePay || 0) > 0 && (
                      <div className="d-flex justify-content-between py-1 border-bottom small">
                        <span className="text-secondary">Overtime Pay:</span>
                        <strong className="text-success font-monospace">
                          ₹{Number(rawSelectedSlip.overtimePay).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    )}
                    {Number(rawSelectedSlip?.manualBonus || 0) > 0 && (
                      <div className="d-flex justify-content-between py-1 border-bottom small">
                        <span className="text-secondary">Bonus / Incentive:</span>
                        <strong className="text-success font-monospace">
                          ₹{Number(rawSelectedSlip.manualBonus).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    )}
                    <div className="d-flex justify-content-between pt-2 fw-bold text-body">
                      <span>Gross Earnings:</span>
                      <span className="font-monospace text-success">
                        ₹
                        {(
                          (Number(rawSelectedSlip?.basicSalary) || 0) +
                          (Number(rawSelectedSlip?.hraAllowance) || 0) +
                          (Number(rawSelectedSlip?.specialAllowance) || 0) +
                          (Number(rawSelectedSlip?.overtimePay) || 0) +
                          (Number(rawSelectedSlip?.manualBonus) || 0)
                        ).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <h6 className="fw-bold text-danger border-bottom pb-2 mb-3">Deductions (B)</h6>
                    <div className="d-flex justify-content-between py-1 border-bottom small">
                      <span className="text-secondary">Provident Fund (PF):</span>
                      <strong className="text-body font-monospace">{selectedSlip.pf}</strong>
                    </div>
                    <div className="d-flex justify-content-between py-1 border-bottom small">
                      <span className="text-secondary">Income Tax (TDS):</span>
                      <strong className="text-body font-monospace">{selectedSlip.tds}</strong>
                    </div>
                    <div className="d-flex justify-content-between py-1 border-bottom small">
                      <span className="text-secondary">Salary Advance EMI:</span>
                      <strong className="text-body font-monospace">{selectedSlip.emi}</strong>
                    </div>
                    {Number(rawSelectedSlip?.manualDeduction || 0) > 0 && (
                      <div className="d-flex justify-content-between py-1 border-bottom small">
                        <span className="text-secondary">Other Deductions:</span>
                        <strong className="text-danger font-monospace">
                          ₹{Number(rawSelectedSlip.manualDeduction).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    )}
                    <div className="d-flex justify-content-between pt-2 fw-bold text-body">
                      <span>Total Deductions:</span>
                      <span className="font-monospace text-danger">
                        ₹
                        {(
                          (Number(rawSelectedSlip?.pfDeduction) || 0) +
                          (Number(rawSelectedSlip?.tdsDeduction) || 0) +
                          (Number(rawSelectedSlip?.loanEmiDeduction) || 0) +
                          (Number(rawSelectedSlip?.manualDeduction) || 0)
                        ).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Net Pay Highlight */}
                <div className="p-3 rounded-3 bg-success-subtle border border-success-subtle text-center">
                  <span className="text-success small fw-semibold d-block">Net Payable Disbursed via NEFT Transfer</span>
                  <h2 className="fw-bold text-success font-monospace mb-0 mt-1">{selectedSlip.netPay}</h2>
                  <span className="text-success small">
                    {numberToIndianWords(Number(rawSelectedSlip?.netPayable) || 0)}
                  </span>
                </div>
              </div>

              <div className="modal-footer border-top p-3 d-flex justify-content-between">
                <button type="button" className="btn btn-outline-secondary rounded-3 px-4" onClick={() => setSelectedSlip(null)}>
                  Close
                </button>
                <button type="button" className="btn btn-primary rounded-3 px-4 fw-bold" onClick={handleDownloadOfficialPdf}>
                  <i className="bi bi-file-earmark-pdf me-1"></i> Print / Download Official PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePayslips;
