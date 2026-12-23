import React, { useState, useMemo, useEffect } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetLoansQuery,
  useApplyLoanMutation,
  useGetAttendancePolicyQuery,
  useGetCurrentUserQuery,
} from '../../store/api/apiSlice';
import { validateAmount } from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';

const EmployeeLoans: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);

  // Live API hooks
  const { data: loansData, isLoading: isLoadingLoans, refetch: refetchLoans } = useGetLoansQuery();
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: meData } = useGetCurrentUserQuery();
  const [applyLoanApi, { isLoading: isApplying }] = useApplyLoanMutation();

  const loanPolicy = useMemo(() => {
    const lp = policyData?.data?.loanPolicy || {};
    const tenures: number[] =
      Array.isArray(lp.allowedTenures) && lp.allowedTenures.length > 0
        ? lp.allowedTenures.map(Number)
        : [3, 6, 9, 12];
    const categories: string[] =
      Array.isArray(lp.loanCategories) && lp.loanCategories.length > 0
        ? lp.loanCategories
        : ['Salary Advance', 'Medical / Emergency', 'Home Assistance', 'Higher Education', 'Festival / Family'];
    return {
      enabled: lp.enabled !== undefined ? Boolean(lp.enabled) : true,
      minAmount: Number(lp.minAmount ?? 5000),
      maxAmount: Number(lp.maxAmount ?? 150000),
      maxSalaryMultiplier: Number(lp.maxSalaryMultiplier ?? 3),
      maxTenureMonths: Number(lp.maxTenureMonths ?? 12),
      allowedTenures: tenures,
      interestRateAnnualPct: Number(lp.interestRateAnnualPct ?? 0),
      minServiceMonths: Number(lp.minServiceMonths ?? 0),
      allowMultipleActiveLoans: Boolean(lp.allowMultipleActiveLoans),
      loanCategories: categories,
    };
  }, [policyData]);

  const employeeSalary = Number(meData?.data?.salary ?? (currentUser as any)?.salary ?? 0);
  const effectiveMaxAmount = useMemo(() => {
    if (loanPolicy.maxSalaryMultiplier > 0 && employeeSalary > 0) {
      return Math.min(loanPolicy.maxAmount, Math.round(employeeSalary * loanPolicy.maxSalaryMultiplier));
    }
    return loanPolicy.maxAmount;
  }, [loanPolicy, employeeSalary]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [applyAmount, setApplyAmount] = useState('30000');
  const [tenure, setTenure] = useState('6');
  const [purpose, setPurpose] = useState('Salary Advance');

  useEffect(() => {
    if (loanPolicy.loanCategories.length > 0 && !loanPolicy.loanCategories.includes(purpose)) {
      setPurpose(loanPolicy.loanCategories[0]);
    }
    if (loanPolicy.allowedTenures.length > 0 && !loanPolicy.allowedTenures.includes(Number(tenure))) {
      setTenure(String(loanPolicy.allowedTenures[0]));
    }
  }, [loanPolicy, purpose, tenure]);

  // Strictly show only the logged-in user's personal loans (even for Branch Admin self-service)
  const myLoans = useMemo(() => {
    const raw = loansData?.data || [];
    if (!currentUser?.employeeCode) return [];
    return raw.filter((l: any) => l.employeeCode === currentUser.employeeCode);
  }, [loansData, currentUser?.employeeCode]);

  const activeLoan = useMemo(() => {
    if (myLoans.length > 0) {
      return (
        myLoans.find((l: any) => l.status === 'Active' || l.status === 'Pending') ||
        myLoans[0]
      );
    }
    return null;
  }, [myLoans]);

  const openLoan = useMemo(() => {
    return myLoans.find((l: any) => l.status === 'Pending' || l.status === 'Active') || null;
  }, [myLoans]);

  const canApplyLoan = loanPolicy.enabled && (loanPolicy.allowMultipleActiveLoans || !openLoan);

  // Dynamic EMI schedule generated only when loan is Active or Settled (never for Pending/Rejected)
  const emiSchedule = useMemo(() => {
    if (!activeLoan || activeLoan.status === 'Rejected' || activeLoan.status === 'Pending') return [];
    const ten = activeLoan.tenureMonths || 6;
    const emi = activeLoan.monthlyEMI || Math.round(activeLoan.principalAmount / ten);
    const totalPay = activeLoan.totalPayable || activeLoan.principalAmount;
    const principalShare = Math.round((activeLoan.principalAmount || 0) / ten);
    const ratePct = Number(activeLoan.interestRateAnnualPct ?? 0);
    const monthsPaid = activeLoan.monthsPaid || 0;
    const start = activeLoan.createdAt ? new Date(activeLoan.createdAt) : new Date();

    return Array.from({ length: ten }).map((_, idx) => {
      const isLast = idx === ten - 1;
      const rowEmi = isLast ? Math.max(0, totalPay - emi * (ten - 1)) : emi;
      const rowPrincipal = isLast
        ? Math.max(0, (activeLoan.principalAmount || 0) - principalShare * (ten - 1))
        : principalShare;
      const interestShare = Math.max(0, rowEmi - rowPrincipal);
      const isPaid = idx < monthsPaid;
      const cycleDate = new Date(start.getFullYear(), start.getMonth() + idx + 1, 1);
      const monthLabel = cycleDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return {
        id: `emi_${idx + 1}`,
        month: monthLabel,
        emiAmount: `₹${rowEmi.toLocaleString('en-IN')}`,
        principal: isPaid
          ? `₹${rowPrincipal.toLocaleString('en-IN')} Paid`
          : `₹${rowPrincipal.toLocaleString('en-IN')} Due`,
        interest: ratePct === 0 ? '₹0 (0% Interest)' : `₹${interestShare.toLocaleString('en-IN')} (${ratePct}% p.a.)`,
        payrollStatus: isPaid ? `Deducted from ${monthLabel} Net Pay` : `Upcoming (${monthLabel})`,
        isPaid,
      };
    });
  }, [activeLoan]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    const amtErr = validateAmount(applyAmount, 'Advance amount', loanPolicy.minAmount, effectiveMaxAmount);
    if (!amtErr.isValid) {
      errors.amount = amtErr.message;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});

    try {
      await applyLoanApi({
        loanType: purpose,
        principalAmount: Number(applyAmount),
        tenureMonths: Number(tenure),
        notes: `Applied by ${currentUser?.name || 'Employee'} for ${purpose}`,
      }).unwrap();

      await refetchLoans();
      setIsModalOpen(false);
      showToast(`Salary Advance request of ₹${Number(applyAmount).toLocaleString('en-IN')} submitted for HR approval!`, 'success', 'Loan Requested');
    } catch (err: any) {
      const msg = err?.data?.message || 'Unable to submit advance application. Please try again.';
      showToast(msg, 'error', 'Application Failed');
    }
  };

  const calculatedTotalInterest = Math.round(
    (Number(applyAmount || 0) * loanPolicy.interestRateAnnualPct * (Number(tenure || 1) / 12)) / 100
  );
  const calculatedMonthlyEmi = Math.round((Number(applyAmount || 0) + calculatedTotalInterest) / Number(tenure || 1));

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #EC4899, #BE185D)', width: 44, height: 44 }}
          >
            <i className="bi bi-cash-stack fs-4"></i>
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-body">Employee Loans &amp; Salary Advances</h4>
            <p className="text-secondary small mb-0">
              {loanPolicy.interestRateAnnualPct === 0 ? 'Zero-interest' : `${loanPolicy.interestRateAnnualPct}% p.a.`} employee assistance program, active EMI repayments &amp; payroll recovery
            </p>
          </div>
        </div>

        {currentUser?.role !== 'super_admin' && (
          <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0">
            <button
              type="button"
              className="btn d-flex align-items-center gap-2 shadow-sm rounded-3 px-3.5 py-2 fw-bold text-white"
              style={{
                background: !canApplyLoan
                  ? '#94A3B8'
                  : 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
                border: 'none',
                boxShadow: !canApplyLoan ? 'none' : '0 4px 14px rgba(236, 72, 153, 0.35)',
                cursor: !canApplyLoan ? 'not-allowed' : 'pointer',
              }}
              disabled={!canApplyLoan}
              title={
                !loanPolicy.enabled
                  ? 'Loan applications are currently paused by HR policy'
                  : !loanPolicy.allowMultipleActiveLoans && openLoan
                  ? `Existing ${openLoan.status} loan (${openLoan.loanId}) in progress`
                  : 'Apply for Salary Advance'
              }
              onClick={() => setIsModalOpen(true)}
            >
              <i className={`bi ${!canApplyLoan ? 'bi-lock-fill' : 'bi-plus-circle-fill'} fs-6`}></i>
              <span>
                {!loanPolicy.enabled
                  ? 'Applications Paused'
                  : !loanPolicy.allowMultipleActiveLoans && openLoan
                  ? openLoan.status === 'Pending'
                    ? 'Pending Loan Review'
                    : 'Active Loan Ongoing'
                  : 'Apply for Salary Advance'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Active Loan & Welfare Eligibility Cards */}
      <div className="row g-3 mb-4 align-items-stretch">
        {/* Active Loan Details Card */}
        <div className="col-12 col-lg-7 d-flex flex-column">
          {isLoadingLoans ? (
            <SectionLoader message="Checking active loans & advances..." minHeight="240px" />
          ) : activeLoan ? (
            <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="d-flex align-items-center gap-2">
                  <div className="rounded-3 p-2 bg-pink-subtle text-pink">
                    <i className="bi bi-hospital fs-5"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-body">{activeLoan.loanType || 'Company Advance'}</h6>
                    <span className="text-secondary small">
                      {activeLoan.status === 'Active' || activeLoan.status === 'Settled' ? 'Sanctioned' : 'Application'} Ref #{activeLoan.loanId || activeLoan.id || 'ADV'} &bull;{' '}
                      {Number(activeLoan.interestRateAnnualPct ?? 0) === 0
                        ? '0% Interest'
                        : `${activeLoan.interestRateAnnualPct}% p.a.`}
                    </span>
                  </div>
                </div>
                <span className={`badge rounded-pill fw-bold px-2.5 py-1 ${
                  activeLoan.status === 'Rejected'
                    ? 'bg-danger-subtle text-danger'
                    : activeLoan.status === 'Pending'
                    ? 'bg-warning-subtle text-warning'
                    : activeLoan.status === 'Settled'
                    ? 'bg-primary-subtle text-primary'
                    : 'bg-success-subtle text-success'
                }`}>
                  {activeLoan.status === 'Pending' ? 'Pending Approval' : activeLoan.status || 'Active'}
                </span>
              </div>

              <div className="row g-3 align-items-baseline mb-2">
                <div className="col-6">
                  <span className="text-secondary small d-block fw-semibold">
                    {activeLoan.status === 'Active' || activeLoan.status === 'Settled' ? 'Sanctioned Principal' : 'Requested Amount'}
                  </span>
                  <h3 className="fw-bold text-body mb-0">₹{(activeLoan.principalAmount || 0).toLocaleString('en-IN')}</h3>
                </div>
                <div className="col-6 text-end">
                  <span className="text-secondary small d-block fw-semibold">
                    {activeLoan.status === 'Rejected'
                      ? 'Sanctioned Balance'
                      : activeLoan.status === 'Pending'
                      ? 'Review Status'
                      : 'Remaining Balance'}
                  </span>
                  <h3 className={`fw-bold mb-0 ${
                    activeLoan.status === 'Rejected'
                      ? 'text-secondary'
                      : activeLoan.status === 'Pending'
                      ? 'text-warning fs-5'
                      : 'text-danger'
                  }`}>
                    {activeLoan.status === 'Rejected'
                      ? '₹0 (Declined)'
                      : activeLoan.status === 'Pending'
                      ? 'Awaiting Admin Review'
                      : `₹${((activeLoan.principalAmount || 0) - ((activeLoan.monthsPaid || 0) * (activeLoan.monthlyEMI || 0))).toLocaleString('en-IN')}`}
                  </h3>
                </div>
              </div>

              {activeLoan.status === 'Rejected' ? (
                <div className="alert alert-danger rounded-3 py-2 px-3 small border-0 my-2">
                  <strong>Application Declined:</strong> No EMI deductions apply. You can submit a new request above.
                </div>
              ) : activeLoan.status === 'Pending' ? (
                <div className="alert alert-warning rounded-3 py-2 px-3 small border-0 my-2">
                  <strong>Pending HR / Admin Review:</strong> EMI schedule will activate once sanctioned.
                </div>
              ) : (
                <>
                  <div className="progress my-2 bg-body-secondary" style={{ height: '8px' }}>
                    <div
                      className="progress-bar bg-success"
                      style={{ width: `${Math.round(((activeLoan.monthsPaid || 0) / (activeLoan.tenureMonths || 1)) * 100)}%` }}
                    ></div>
                  </div>
                  {(activeLoan.disbursementMode || activeLoan.utrNumber || activeLoan.disbursementNote) && (
                    <div className="mt-2.5 p-2.5 rounded-3 bg-success-subtle border border-success-subtle small">
                      <div className="d-flex flex-wrap align-items-center gap-2 text-success fw-semibold">
                        <i className="bi bi-check-circle-fill"></i>
                        <span>Disbursed</span>
                        {activeLoan.disbursementMode && (
                          <span className="badge bg-success text-white rounded-pill px-2 py-0.5">
                            {activeLoan.disbursementMode}
                          </span>
                        )}
                        {activeLoan.utrNumber && (
                          <span className="font-monospace text-body">
                            Ref: <strong>{activeLoan.utrNumber}</strong>
                          </span>
                        )}
                        {activeLoan.disbursedDate && (
                          <span className="text-secondary fw-normal ms-auto">
                            {activeLoan.disbursedDate}
                          </span>
                        )}
                      </div>
                      {activeLoan.disbursementNote && (
                        <div className="text-secondary mt-1">
                          <strong>Remark:</strong> {activeLoan.disbursementNote}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="row g-2 mt-2">
                <div className="col-6">
                  <div className="p-2.5 rounded-3 bg-body-tertiary border text-center h-100 d-flex flex-column justify-content-center align-items-center" style={{ height: '76px' }}>
                    <span className="text-secondary small text-nowrap mb-1 fw-semibold" style={{ fontSize: '11px' }}>Monthly Deduction</span>
                    <strong className="text-body fw-bold" style={{ fontSize: '13.5px' }}>
                      ₹{(activeLoan.monthlyEMI || 0).toLocaleString('en-IN')} / mo
                    </strong>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-2.5 rounded-3 bg-body-tertiary border text-center h-100 d-flex flex-column justify-content-center align-items-center" style={{ height: '76px' }}>
                    <span className="text-secondary small text-nowrap mb-1 fw-semibold" style={{ fontSize: '11px' }}>Recovery Tenure</span>
                    <strong className="text-body fw-bold" style={{ fontSize: '13.5px' }}>
                      {activeLoan.monthsPaid || 0} Paid &bull; {Math.max(0, (activeLoan.tenureMonths || 0) - (activeLoan.monthsPaid || 0))} Remaining
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm h-100 d-flex flex-column align-items-center justify-content-center text-center">
              <div className="rounded-circle p-3 bg-secondary-subtle text-secondary mb-3">
                <i className="bi bi-wallet2 fs-2"></i>
              </div>
              <h6 className="fw-bold text-body mb-1">No Active Salary Advances</h6>
              <p className="text-secondary small mb-3">
                You currently have no open loans or salary advances.{' '}
                {loanPolicy.interestRateAnnualPct === 0
                  ? 'WorkSync provides 0% interest employee welfare advances.'
                  : `Eligible advances are offered at ${loanPolicy.interestRateAnnualPct}% p.a.`}
              </p>
              <button
                className="btn btn-outline-primary btn-sm rounded-3 px-3"
                disabled={!canApplyLoan}
                onClick={() => setIsModalOpen(true)}
              >
                <i className={`bi ${!canApplyLoan ? 'bi-lock' : 'bi-plus-circle'} me-1`}></i>
                {loanPolicy.enabled ? 'Apply for Advance' : 'Applications Paused'}
              </button>
            </div>
          )}
        </div>

        {/* Welfare Program Eligibility Card */}
        <div className="col-12 col-lg-5">
          <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm h-100">
            <h6 className="fw-bold text-body mb-2 d-flex align-items-center gap-2">
              <i className="bi bi-shield-check text-success fs-5"></i>
              <span>
                {loanPolicy.interestRateAnnualPct === 0
                  ? 'Zero-Interest Welfare Policy'
                  : `Employee Loan Policy (${loanPolicy.interestRateAnnualPct}% p.a.)`}
              </span>
            </h6>
            <p className="text-secondary small mb-3" style={{ lineHeight: '1.6' }}>
              {loanPolicy.minServiceMonths > 0
                ? `Eligible WorkSync staff with ${loanPolicy.minServiceMonths}+ months tenure can apply for financial support up to ${loanPolicy.maxTenureMonths} months EMI.`
                : `All active WorkSync employees are eligible to apply for salary advances and loans recovered directly via monthly payroll.`}
            </p>

            <ul className="list-group list-group-flush border-0 mb-3 small">
              <li className="list-group-item bg-transparent px-0 py-1.5 d-flex justify-content-between text-secondary">
                <span>Eligible Loan Range:</span>
                <strong className="text-body">
                  ₹{loanPolicy.minAmount.toLocaleString('en-IN')} &ndash; ₹{effectiveMaxAmount.toLocaleString('en-IN')}
                  {loanPolicy.maxSalaryMultiplier > 0 ? ` (${loanPolicy.maxSalaryMultiplier}x Cap)` : ''}
                </strong>
              </li>
              <li className="list-group-item bg-transparent px-0 py-1.5 d-flex justify-content-between text-secondary">
                <span>Interest Rate:</span>
                <strong className={loanPolicy.interestRateAnnualPct === 0 ? 'text-success fw-bold' : 'text-body fw-bold'}>
                  {loanPolicy.interestRateAnnualPct === 0
                    ? '0% (Employee Benefit)'
                    : `${loanPolicy.interestRateAnnualPct}% p.a.`}
                </strong>
              </li>
              <li className="list-group-item bg-transparent px-0 py-1.5 d-flex justify-content-between text-secondary">
                <span>Allowed EMI Plans:</span>
                <strong className="text-body">
                  {loanPolicy.allowedTenures.join(', ')} Months (Max {loanPolicy.maxTenureMonths})
                </strong>
              </li>
              <li className="list-group-item bg-transparent px-0 py-1.5 d-flex justify-content-between text-secondary">
                <span>Min Service Tenure:</span>
                <strong className="text-body">
                  {loanPolicy.minServiceMonths === 0 ? 'No Waiting Period' : `${loanPolicy.minServiceMonths} Months`}
                </strong>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* EMI Repayment Schedule Ledger */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h5 className="fw-bold text-body mb-0">EMI Repayment Schedule &amp; Payroll Deduction Audit</h5>
            <p className="text-secondary small mb-0">Verified transaction logs debited from monthly salary</p>
          </div>
          <span className="badge bg-body-tertiary border text-body small px-3 py-1.5 fw-semibold">
            {emiSchedule.length} Cycles Planned
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 text-nowrap ws-table-centered">
            <thead>
              <tr className="border-bottom text-secondary small fw-bold text-uppercase">
                <th scope="col">Payment Cycle</th>
                <th scope="col">EMI Amount</th>
                <th scope="col">Principal (Paid / Due)</th>
                <th scope="col">Interest Fee</th>
                <th scope="col">Status</th>
                <th scope="col">Payroll Deduction Remark</th>
              </tr>
            </thead>
            <tbody>
              {emiSchedule.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-wallet2 fs-2 d-block mb-2 text-muted"></i>
                      <div className="fw-semibold">No active EMI deductions scheduled. You currently have zero open loans.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                emiSchedule.map((item) => (
                <tr key={item.id} className="border-bottom">
                  <td>
                    <div className="fw-bold text-body">{item.month}</div>
                  </td>
                  <td>
                    <span className="fw-bold text-body font-monospace">{item.emiAmount}</span>
                  </td>
                  <td className="text-secondary">{item.principal}</td>
                  <td>
                    <span className="badge bg-success-subtle text-success small">{item.interest}</span>
                  </td>
                  <td>
                    {item.isPaid ? (
                      <span className="badge rounded-pill bg-success-subtle text-success fw-bold px-2.5 py-1">
                        <i className="bi bi-check-circle-fill me-1"></i>Deducted
                      </span>
                    ) : (
                      <span className="badge rounded-pill bg-warning-subtle text-warning fw-bold px-2.5 py-1">
                        <i className="bi bi-clock me-1"></i>Upcoming
                      </span>
                    )}
                  </td>
                  <td className="text-secondary small">{item.payrollStatus}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Salary Advance Modal */}
      {isModalOpen && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom p-4">
                <h5 className="modal-title fw-bold text-body d-flex align-items-center gap-2">
                  <i className="bi bi-cash-coin text-pink"></i>
                  Apply for Salary Advance / Loan
                </h5>
                <button type="button" className="btn-close" onClick={() => setIsModalOpen(false)}></button>
              </div>
              <form onSubmit={handleApply} noValidate>
                <div className="modal-body p-4">
                  {Object.keys(formErrors).length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                      <span>
                        Allowed loan limits: ₹{loanPolicy.minAmount.toLocaleString('en-IN')} to ₹{effectiveMaxAmount.toLocaleString('en-IN')}.
                      </span>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-body small">Purpose / Advance Category</label>
                    <select
                      className="form-select rounded-3"
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                    >
                      {loanPolicy.loanCategories.map((cat: string) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold text-body small">Advance Amount (₹)</label>
                      <input
                        type="number"
                        className={`form-control rounded-3 font-monospace fw-bold ${formErrors.amount ? 'is-invalid' : ''}`}
                        required
                        min={loanPolicy.minAmount}
                        max={effectiveMaxAmount}
                        step={500}
                        value={applyAmount}
                        onChange={(e) => {
                          setApplyAmount(e.target.value);
                          if (formErrors.amount) setFormErrors({...formErrors, amount: '' });
                        }}
                      />
                      {formErrors.amount && (
                        <div className="invalid-feedback fw-semibold">{formErrors.amount}</div>
                      )}
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-body small">Repayment Tenure</label>
                      <select
                        className="form-select rounded-3"
                        value={tenure}
                        onChange={(e) => setTenure(e.target.value)}
                      >
                        {loanPolicy.allowedTenures.map((mo: number) => (
                          <option key={mo} value={String(mo)}>
                            {mo} Month{mo > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="p-3 rounded-3 bg-body-tertiary border mb-3">
                    <div className="d-flex justify-content-between text-secondary small mb-1">
                      <span>Calculated Monthly EMI:</span>
                      <strong className="text-body fw-bold">₹{calculatedMonthlyEmi.toLocaleString('en-IN')} / mo</strong>
                    </div>
                    <div className="d-flex justify-content-between text-secondary small">
                      <span>Interest &amp; Processing Fees:</span>
                      <strong className={loanPolicy.interestRateAnnualPct === 0 ? 'text-success fw-bold' : 'text-body fw-bold'}>
                        {loanPolicy.interestRateAnnualPct === 0
                          ? '₹0 (Zero Interest)'
                          : `₹${calculatedTotalInterest.toLocaleString('en-IN')} (${loanPolicy.interestRateAnnualPct}% p.a.)`}
                      </strong>
                    </div>
                  </div>

                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="loanAcknowledge" required defaultChecked />
                    <label className="form-check-label small text-secondary" htmlFor="loanAcknowledge">
                      I agree to the monthly payroll deduction from my net salary disbursal.
                    </label>
                  </div>
                </div>

                <div className="modal-footer border-top p-3 d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-light rounded-3 px-4" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 fw-bold shadow-sm"
                    disabled={isApplying}
                  >
                    {isApplying ? <ButtonSpinner label="Submitting..." /> : 'Submit Loan Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeLoans;
