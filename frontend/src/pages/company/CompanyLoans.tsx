import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAppSelector } from '../../store';
import {
  useGetLoansQuery,
  useUpdateLoanStatusMutation,
  useApplyLoanMutation,
  useGetAttendancePolicyQuery,
  useGetDepartmentsQuery,
  useGetEmployeesQuery,
} from '../../store/api/apiSlice';
import { validateName, validateAmount, validateEmployeeCode } from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import DateRangePicker from '../../components/DateRangePicker';
import EmployeeSearchSelect from '../../components/EmployeeSearchSelect';

interface LoanRecord {
  id: string;
  shortCode?: string;
  name: string;
  avatar: string;
  employeeCode: string;
  department: string;
  branchId: string;
  branchName: string;
  loanType: string;
  principalAmount: number;
  interestRateAnnualPct?: number;
  totalPayable?: number;
  monthlyEMI: number;
  tenureMonths: number;
  monthsPaid: number;
  disbursedDate: string;
  createdAt?: string;
  status: 'Active' | 'Pending' | 'Settled' | 'Rejected';
  autoPayrollDeduct: boolean;
  notes: string;
}

const CompanyLoans: React.FC = () => {
  const { showToast } = useToast();
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const { data: apiData, isLoading: isLoadingLoans, refetch: refetchLoans } = useGetLoansQuery();
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: departmentsApi } = useGetDepartmentsQuery();
  const { data: employeesApi } = useGetEmployeesQuery(
    activeBranchId === 'all' ? undefined : { branchId: activeBranchId }
  );
  const loanEmployeesList: any[] = employeesApi?.data || [];
  const [updateLoanStatusApi] = useUpdateLoanStatusMutation();
  const [applyLoanApi, { isLoading: isDisbursingLoan }] = useApplyLoanMutation();

  const loanPolicy = useMemo(() => {
    const lp = policyData?.data?.loanPolicy || {};
    return {
      minAmount: Number(lp.minAmount ?? 5000),
      maxAmount: Number(lp.maxAmount ?? 150000),
      maxTenureMonths: Number(lp.maxTenureMonths ?? 12),
      interestRateAnnualPct: Number(lp.interestRateAnnualPct ?? 0),
      loanCategories:
        Array.isArray(lp.loanCategories) && lp.loanCategories.length > 0
          ? lp.loanCategories
          : ['Salary Advance', 'Medical / Emergency', 'Home Assistance', 'Higher Education', 'Festival / Family'],
    };
  }, [policyData]);

  const departmentOptions: string[] = useMemo(() => {
    const names = (departmentsApi?.data || []).map((d: any) => String(d.name || '').trim()).filter(Boolean);
    return names.length > 0 ? names : ['Engineering', 'Sales & Marketing', 'Operations', 'HR & Talent', 'Finance & Accounts'];
  }, [departmentsApi]);

  const [localLoans, setLocalLoans] = useState<LoanRecord[]>([]);

  // Synchronize live loans from MongoDB Atlas
  const loans: LoanRecord[] = useMemo(() => {
    if (apiData && apiData.data) {
      return apiData.data.map((l: any) => {
        const rawId = String(l._id || l.id || l.loanId || '');
        const shortCode = l.loanCode || `LN-${rawId.slice(-4).toUpperCase()}`;
        return {
          id: rawId,
          shortCode,
          name: l.name,
        avatar: l.avatar || '/assets/img/modern-ai-image/user-1.jpg',
        employeeCode: l.employeeCode,
        department: l.department,
        branchId: l.branchId,
        branchName: l.branchName,
        loanType: l.loanType,
        principalAmount: l.principalAmount,
        interestRateAnnualPct: Number(l.interestRateAnnualPct ?? 0),
        totalPayable: Number(l.totalPayable ?? l.principalAmount),
        monthlyEMI: l.monthlyEMI,
        tenureMonths: l.tenureMonths,
        monthsPaid: l.monthsPaid || 0,
        disbursedDate: l.disbursedDate || 'Active',
        createdAt: l.createdAt,
        status: l.status,
        autoPayrollDeduct: l.autoPayrollDeduct!== undefined ? l.autoPayrollDeduct : true,
        notes: l.notes || '',
      };
      });
    }
    return localLoans;
  }, [apiData, localLoans]);

  const allCategoryOptions: string[] = useMemo(() => {
    const fromLoans = loans.map((l) => l.loanType).filter(Boolean);
    return Array.from(new Set([...loanPolicy.loanCategories, ...fromLoans]));
  }, [loanPolicy.loanCategories, loans]);

  const adminTenureOptions: number[] = useMemo(() => {
    const base = [1, 2, 3, 6, 9, 10, 12, 18, 24, 36].filter((m) => m <= loanPolicy.maxTenureMonths);
    return base.length > 0 ? base : [Math.max(1, loanPolicy.maxTenureMonths)];
  }, [loanPolicy.maxTenureMonths]);

  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState<'ALL' | 'Active' | 'Pending' | 'Settled'>(
    searchParams.get('filter') === 'pending' ? 'Pending' : 'ALL'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    if (searchParams.get('filter') === 'pending') {
      setSelectedStatusTab('Pending');
    }
  }, [searchParams]);

  // Disburse Modal State
  const [isDisburseModalOpen, setIsDisburseModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [newLoan, setNewLoan] = useState({
    name: '',
    employeeCode: '',
    department: 'Engineering',
    loanType: 'Salary Advance',
    principalAmount: 30000,
    tenureMonths: 6,
    notes: '',
  });

  useEffect(() => {
    setNewLoan((prev) => ({
      ...prev,
      department: departmentOptions.includes(prev.department) ? prev.department : departmentOptions[0],
      loanType: loanPolicy.loanCategories.includes(prev.loanType) ? prev.loanType : loanPolicy.loanCategories[0],
      tenureMonths: adminTenureOptions.includes(prev.tenureMonths) ? prev.tenureMonths : adminTenureOptions[0],
    }));
  }, [departmentOptions, loanPolicy.loanCategories, adminTenureOptions]);

  // Repayment Ledger Modal State
  const [selectedLoanForLedger, setSelectedLoanForLedger] = useState<LoanRecord | null>(null);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });

  // Branch/date/category/search scoped loans (independent of active status tab so tab counts always match)
  const scopedLoans = useMemo(() => {
    return loans.filter((loan) => {
      if (activeBranchId !== 'all' && loan.branchId !== activeBranchId) {
        return false;
      }
      const rawDate = loan.disbursedDate && loan.disbursedDate !== 'Pending' ? loan.disbursedDate : '';
      const parsedDate = rawDate ? dayjs(rawDate) : null;
      const d = parsedDate && parsedDate.isValid() ? parsedDate.format('YYYY-MM-DD') : '';
      const bypassDateForPending = loan.status === 'Pending';
      if (!bypassDateForPending) {
        if (dateRange.start && d && d < dateRange.start) return false;
        if (dateRange.end && d && d > dateRange.end) return false;
      }
      if (selectedCategory !== 'ALL' && loan.loanType !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = loan.name.toLowerCase().includes(q);
        const matchCode = loan.employeeCode.toLowerCase().includes(q);
        const matchId = loan.id.toLowerCase().includes(q);
        const matchDept = loan.department.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchId && !matchDept) return false;
      }
      return true;
    });
  }, [loans, activeBranchId, selectedCategory, dateRange, searchQuery]);

  // Filtered Loans (sorted latest/current first)
  const filteredLoans = useMemo(() => {
    return scopedLoans
      .filter((loan) => selectedStatusTab === 'ALL' || loan.status === selectedStatusTab)
      .sort((a, b) => {
        if (a.status === 'Pending' && b.status !== 'Pending') return -1;
        if (a.status !== 'Pending' && b.status === 'Pending') return 1;
        const ta = new Date(a.createdAt || a.disbursedDate || 0).getTime() || 0;
        const tb = new Date(b.createdAt || b.disbursedDate || 0).getTime() || 0;
        return tb - ta;
      });
  }, [scopedLoans, selectedStatusTab]);

  // Aggregate Metrics (synced with branch & active date/table filters)
  const metrics = useMemo(() => {
    const branchLoans = filteredLoans;
    const totalDisbursed = branchLoans.reduce((sum, l) => sum + (l.status === 'Active' || l.status === 'Settled' ? l.principalAmount : 0), 0);
    const monthlyEMI = branchLoans.filter((l) => l.status === 'Active').reduce((sum, l) => sum + l.monthlyEMI, 0);
    const activeCount = branchLoans.filter((l) => l.status === 'Active').length;
    const pendingCount = branchLoans.filter((l) => l.status === 'Pending').length;
    const pendingTotal = branchLoans.filter((l) => l.status === 'Pending').reduce((sum, l) => sum + l.principalAmount, 0);

    return { totalDisbursed, monthlyEMI, activeCount, pendingCount, pendingTotal };
  }, [filteredLoans]);

  const handleApproveLoan = async (id: string) => {
    try {
      await updateLoanStatusApi({ id, status: 'Active' }).unwrap();
      await refetchLoans();
      setLocalLoans((prev) =>
        prev.map((l) => (l.id === id ? {...l, status: 'Active', disbursedDate: 'Today' } : l))
      );
      showToast('Loan / Salary Advance sanctioned & activated!', 'success', 'Loan Approved');
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to approve loan request.', 'error', 'Action Failed');
    }
  };

  const handleRejectLoan = async (id: string) => {
    try {
      await updateLoanStatusApi({ id, status: 'Rejected' }).unwrap();
      await refetchLoans();
      setLocalLoans((prev) =>
        prev.map((l) => (l.id === id ? {...l, status: 'Rejected' } : l))
      );
      showToast('Loan request rejected.', 'info', 'Loan Rejected');
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to reject loan request.', 'error', 'Action Failed');
    }
  };

  const handleToggleAutoDeduct = async (loan: LoanRecord) => {
    const nextVal = !loan.autoPayrollDeduct;
    try {
      await updateLoanStatusApi({ id: loan.id, autoPayrollDeduct: nextVal }).unwrap();
      await refetchLoans();
      showToast(
        `Auto-payroll EMI deduction ${nextVal ? 'enabled' : 'paused'} for ${loan.name}.`,
        'info',
        'Auto-Payroll Updated'
      );
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to update auto-payroll setting.', 'error');
    }
  };

  const handleCreateLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    const nameErr = validateName(newLoan.name, 'Employee name');
    if (!nameErr.isValid) errors.name = nameErr.message;

    const codeErr = validateEmployeeCode(newLoan.employeeCode, true);
    if (!codeErr.isValid) errors.employeeCode = codeErr.message;

    const amtErr = validateAmount(newLoan.principalAmount, 'Principal amount', loanPolicy.minAmount, loanPolicy.maxAmount);
    if (!amtErr.isValid) errors.principalAmount = amtErr.message;

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast('Please fix validation errors before disbursing.', 'error');
      return;
    }
    setFormErrors({});

    const branchIdTarget = activeBranchId === 'all' ? 'mum_01' : activeBranchId;
    const branchNameTarget = activeBranchId === 'all' ? 'Mumbai Head Office' : activeBranch.name;

    try {
      await applyLoanApi({
        name: newLoan.name.trim(),
        employeeCode: newLoan.employeeCode.trim().toUpperCase(),
        department: newLoan.department,
        branchId: branchIdTarget,
        branchName: branchNameTarget,
        loanType: newLoan.loanType,
        principalAmount: Number(newLoan.principalAmount),
        tenureMonths: Number(newLoan.tenureMonths),
        notes: newLoan.notes.trim() || 'Direct HR sanctioned advance',
        status: 'Active',
      }).unwrap();

      await refetchLoans();
      setIsDisburseModalOpen(false);
      setNewLoan({
        name: '',
        employeeCode: '',
        department: 'Engineering',
        loanType: 'Salary Advance',
        principalAmount: 30000,
        tenureMonths: 6,
        notes: '',
      });
      showToast(`₹${Number(newLoan.principalAmount).toLocaleString('en-IN')} loan sanctioned & saved!`, 'success', 'Loan Disbursed');
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to disburse loan.', 'error', 'Disbursal Failed');
    }
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4">
      {/* Page Title & Actions */}
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #EC4899, #BE185D)', width: 44, height: 44 }}
          >
            <i className="bi bi-cash-coin fs-4"></i>
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-body">Loans &amp; Salary Advances</h4>
            <p className="text-secondary small mb-0">
              Employee EMI schedule, salary advances &amp; automated payroll recovery ledger
            </p>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0">
          <DateRangePicker
            defaultAll
            value={dateRange}
            onApply={(s, e) =>
              setDateRange({
                start: s ? s.format('YYYY-MM-DD') : '',
                end: e ? e.format('YYYY-MM-DD') : '',
              })
            }
          />
          <button
            type="button"
            className="btn d-flex align-items-center gap-2 shadow-sm rounded-3 px-3 py-2 fw-bold text-white"
            style={{
              background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
              border: 'none',
              boxShadow: '0 4px 14px rgba(236, 72, 153, 0.35)'
            }}
            onClick={() => setIsDisburseModalOpen(true)}
          >
            <i className="bi bi-plus-circle-fill fs-6"></i>
            <span>Disburse Loan / Advance</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="row g-3 mb-4 align-items-stretch">
        {/* Total Disbursed */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm worksync-kpi-card">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Total Disbursed
              </span>
              <div className="rounded-3 p-2 bg-pink-subtle text-pink">
                <i className="bi bi-wallet2 fs-5"></i>
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">₹{(metrics.totalDisbursed / 100000).toFixed(2)}&nbsp;L</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-pink-subtle text-pink px-2 py-0.5 small strict-nowrap">
                {loanPolicy.interestRateAnnualPct === 0 ? '0% Interest Policy' : `${loanPolicy.interestRateAnnualPct}% p.a. Rate`}
              </span>
              <span className="text-secondary small strict-nowrap">Active Portfolio</span>
            </div>
          </div>
        </div>

        {/* Monthly EMI Recovered */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Monthly Recovered EMI
              </span>
              <div className="rounded-3 p-2 bg-success-subtle text-success">
                <i className="bi bi-arrow-repeat fs-5"></i>
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">₹{metrics.monthlyEMI.toLocaleString('en-IN')}</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-success-subtle text-success px-2 py-0.5 small strict-nowrap">
                {scopedLoans.filter((l) => l.status === 'Active' && l.autoPayrollDeduct).length} Auto-Deducted
              </span>
              <span className="text-secondary small strict-nowrap">Salary Cycle</span>
            </div>
          </div>
        </div>

        {/* Active Loan Accounts */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Active Accounts
              </span>
              <div className="rounded-3 p-2 bg-purple-subtle text-purple">
                <i className="bi bi-people-fill fs-5"></i>
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">{metrics.activeCount}&nbsp;Staff</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-purple-subtle text-purple px-2 py-0.5 small strict-nowrap">
                EMI Auto-Deduct On
              </span>
              <span className="text-secondary small strict-nowrap">Good Standing</span>
            </div>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Pending Requests
              </span>
              <div className="rounded-3 p-2 bg-amber-subtle text-amber">
                <i className="bi bi-hourglass-split fs-5"></i>
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">{metrics.pendingCount}&nbsp;Staff</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-amber-subtle text-amber px-2 py-0.5 small strict-nowrap">
                ₹{(metrics.pendingTotal / 100000).toFixed(2)}&nbsp;L Total
              </span>
              <span className="text-secondary small strict-nowrap">Action Needed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Loan Registry Card */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm mb-4">
        <div className="p-3 p-md-4 border-bottom">
          <div className="row g-3 align-items-center justify-content-between">
            {/* Filter Tabs */}
            <div className="col-12 col-lg-auto">
              <div className="d-flex align-items-center gap-1 bg-body-tertiary p-1 rounded-3">
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${selectedStatusTab === 'ALL' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={selectedStatusTab === 'ALL' ? { background: 'linear-gradient(135deg, #EC4899, #BE185D)', border: 'none' } : {}}
                  onClick={() => setSelectedStatusTab('ALL')}
                >
                  All Records ({scopedLoans.length})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${selectedStatusTab === 'Active' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={selectedStatusTab === 'Active' ? { background: 'linear-gradient(135deg, #10B981, #059669)', border: 'none' } : {}}
                  onClick={() => setSelectedStatusTab('Active')}
                >
                  Active EMIs ({scopedLoans.filter((l) => l.status === 'Active').length})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold position-relative ${selectedStatusTab === 'Pending' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={selectedStatusTab === 'Pending' ? { background: 'linear-gradient(135deg, #F59E0B, #D97706)', border: 'none' } : {}}
                  onClick={() => setSelectedStatusTab('Pending')}
                >
                  Pending Requests
                  {metrics.pendingCount > 0 && (
                    <span className="badge rounded-pill bg-danger ms-1 px-1.5 py-0.5 small">{metrics.pendingCount}</span>
                  )}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${selectedStatusTab === 'Settled' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={selectedStatusTab === 'Settled' ? { background: 'linear-gradient(135deg, #6B7280, #4B5563)', border: 'none' } : {}}
                  onClick={() => setSelectedStatusTab('Settled')}
                >
                  Settled
                </button>
              </div>
            </div>

            {/* Category Dropdown & Search */}
            <div className="col-12 col-lg-auto d-flex align-items-center gap-2">
              <select
                className="form-select form-select-sm rounded-3 shadow-none"
                style={{ width: '190px' }}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {allCategoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="input-group input-group-sm rounded-3" style={{ minWidth: '220px' }}>
                <span className="input-group-text bg-body border-end-0">
                  <i className="bi bi-search text-secondary"></i>
                </span>
                <input
                  type="search"
                  className="form-control bg-body border-start-0 shadow-none"
                  placeholder="Search staff, code, loan ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Loan Registry Table */}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 text-nowrap ws-table-centered">
            <thead className="bg-body-secondary text-secondary small">
              <tr>
                <th className="ps-4 py-3">Loan ID &amp; Type</th>
                <th className="py-3">Employee Details</th>
                <th className="py-3">Branch</th>
                <th className="py-3 text-end">Principal</th>
                <th className="py-3 text-end">Monthly EMI</th>
                <th className="py-3">Tenure Progress</th>
                <th className="py-3 text-center">Auto-Payroll</th>
                <th className="py-3 text-center">Status</th>
                <th className="pe-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingLoans ? (
                <tr>
                  <td colSpan={9} className="p-0 border-0">
                    <SectionLoader message="Loading loan & advance ledger..." minHeight="200px" />
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-inbox fs-1 d-block mb-2 text-muted"></i>
                      <div className="fw-semibold mb-1">No loan or advance records found matching your filters.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => {
                  const progressPct = Math.round((loan.monthsPaid / loan.tenureMonths) * 100);
                  const remainingBalance = loan.principalAmount - (loan.monthsPaid * loan.monthlyEMI);

                  return (
                    <tr key={loan.id}>
                      {/* Loan ID & Type */}
                      <td className="ps-4">
                        <div className="fw-bold text-body small font-monospace strict-nowrap" title={loan.id}>
                          {loan.shortCode || `LN-${String(loan.id).slice(-4).toUpperCase()}`}
                        </div>
                        <span className="badge rounded-pill bg-body-secondary text-secondary small py-0.5 px-2 strict-nowrap">
                          {loan.loanType}
                        </span>
                      </td>

                      {/* Employee Details */}
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={loan.avatar}
                            alt=""
                            className="rounded-circle object-fit-cover border"
                            style={{ width: '36px', height: '36px' }}
                          />
                          <div>
                            <div className="fw-semibold text-body small strict-nowrap">{loan.name}</div>
                            <span className="text-secondary small strict-nowrap" style={{ fontSize: '11px' }}>
                              {loan.employeeCode}&nbsp;&bull;&nbsp;{loan.department}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Branch */}
                      <td>
                        <span className="text-secondary small strict-nowrap">{loan.branchName}</span>
                      </td>

                      {/* Principal Amount */}
                      <td className="text-end">
                        <span className="fw-bold text-body small strict-nowrap">
                          ₹{loan.principalAmount.toLocaleString('en-IN')}
                        </span>
                        <div className="text-secondary small" style={{ fontSize: '10.5px' }}>
                          Bal: ₹{Math.max(0, remainingBalance).toLocaleString('en-IN')}
                        </div>
                      </td>

                      {/* Monthly EMI */}
                      <td className="text-end">
                        <span className="fw-bold text-pink small strict-nowrap">
                          ₹{loan.monthlyEMI.toLocaleString('en-IN')}
                        </span>
                        <div className="text-secondary small" style={{ fontSize: '10.5px' }}>per month</div>
                      </td>

                      {/* Tenure Progress Bar */}
                      <td style={{ minWidth: '150px' }}>
                        <div className="d-flex align-items-center justify-content-between small text-secondary mb-1">
                          <span style={{ fontSize: '11px' }}>{loan.monthsPaid} of {loan.tenureMonths} Mos</span>
                          <span className="fw-semibold" style={{ fontSize: '11px' }}>{progressPct}%</span>
                        </div>
                        <div className="progress rounded-pill" style={{ height: '6px' }}>
                          <div
                            className={`progress-bar rounded-pill ${progressPct === 100 ? 'bg-success' : 'bg-pink'}`}
                            role="progressbar"
                            style={{ width: `${progressPct}%` }}
                            aria-valuenow={progressPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          ></div>
                        </div>
                      </td>

                      {/* Auto-Payroll Toggle */}
                      <td className="text-center">
                        <div className="form-check form-switch d-inline-block">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            checked={loan.autoPayrollDeduct}
                            onChange={() => handleToggleAutoDeduct(loan)}
                            title={loan.autoPayrollDeduct ? 'Auto EMI deduction enabled' : 'Auto deduction paused'}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="text-center">
                        {loan.status === 'Active' && (
                          <span className="badge rounded-pill bg-success-subtle text-success small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-check-circle-fill me-1"></i>Active EMI
                          </span>
                        )}
                        {loan.status === 'Pending' && (
                          <span className="badge rounded-pill bg-amber-subtle text-amber small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-clock-history me-1"></i>Pending Review
                          </span>
                        )}
                        {loan.status === 'Settled' && (
                          <span className="badge rounded-pill bg-secondary-subtle text-secondary small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-patch-check-fill me-1"></i>Settled
                          </span>
                        )}
                        {loan.status === 'Rejected' && (
                          <span className="badge rounded-pill bg-danger-subtle text-danger small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-x-circle me-1"></i>Rejected
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="pe-4 text-end">
                        {loan.status === 'Pending' ? (
                          <div className="d-flex align-items-center justify-content-end gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success px-2 py-1 rounded-2"
                              title="Approve Loan & Disburse"
                              onClick={() => handleApproveLoan(loan.id)}
                            >
                              <i className="bi bi-check-lg"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger px-2 py-1 rounded-2"
                              title="Reject Application"
                              onClick={() => handleRejectLoan(loan.id)}
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary px-2.5 py-1 rounded-2 strict-nowrap"
                            onClick={() => setSelectedLoanForLedger(loan)}
                          >
                            <i className="bi bi-journal-text me-1"></i>Schedule
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disburse Loan Modal */}
      {isDisburseModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal">
              {/* Header */}
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #EC4899, #BE185D)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-cash-coin fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Sanction &amp; Disburse Loan</h5>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      Configure principal amount, tenure, monthly EMI &amp; automated payroll deduction
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsDisburseModalOpen(false)}
                ></button>
              </div>

              <form onSubmit={handleCreateLoan} noValidate>
                <div className="modal-body">
                  {Object.keys(formErrors).length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                      <span>Please correct the errors marked in red below.</span>
                    </div>
                  )}

                  {/* Section 1: Beneficiary Employee */}
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-person-vcard text-primary"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        1. Employee Information
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">Search &amp; Pick Employee (Name or EMP ID)</label>
                        <EmployeeSearchSelect
                          employees={loanEmployeesList}
                          value={newLoan.employeeCode}
                          placeholder="Type employee name or EMP-XXXX to auto-fill..."
                          onChange={(emp) => {
                            if (emp) {
                              setNewLoan({
                                ...newLoan,
                                name: emp.name,
                                employeeCode: emp.employeeCode,
                                department: emp.department || newLoan.department,
                              });
                              setFormErrors({ ...formErrors, name: '', employeeCode: '' });
                            } else {
                              setNewLoan({ ...newLoan, name: '', employeeCode: '' });
                            }
                          }}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Employee Name *</label>
                        <input
                          type="text"
                          className={`form-control bg-body-tertiary ${formErrors.name ? 'is-invalid' : ''}`}
                          placeholder="Auto-filled from search above"
                          required
                          readOnly
                          disabled={Boolean(newLoan.employeeCode)}
                          value={newLoan.name}
                          onChange={(e) => {
                            setNewLoan({...newLoan, name: e.target.value });
                            if (formErrors.name) setFormErrors({...formErrors, name: '' });
                          }}
                        />
                        {formErrors.name && <div className="invalid-feedback fw-semibold">{formErrors.name}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Employee Code *</label>
                        <input
                          type="text"
                          className={`form-control bg-body-tertiary ${formErrors.employeeCode ? 'is-invalid' : ''}`}
                          placeholder="Auto-filled from search above"
                          required
                          readOnly
                          disabled={Boolean(newLoan.employeeCode)}
                          value={newLoan.employeeCode}
                          onChange={(e) => {
                            setNewLoan({...newLoan, employeeCode: e.target.value });
                            if (formErrors.employeeCode) setFormErrors({...formErrors, employeeCode: '' });
                          }}
                        />
                        {formErrors.employeeCode && <div className="invalid-feedback fw-semibold">{formErrors.employeeCode}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Department</label>
                        <select
                          className="form-select bg-body-tertiary"
                          disabled={Boolean(newLoan.employeeCode)}
                          value={newLoan.department}
                          onChange={(e) => setNewLoan({...newLoan, department: e.target.value })}
                        >
                          {departmentOptions.map((deptName) => (
                            <option key={deptName} value={deptName}>
                              {deptName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Loan Category *</label>
                        <select
                          className="form-select"
                          value={newLoan.loanType}
                          onChange={(e) => setNewLoan({...newLoan, loanType: e.target.value })}
                        >
                          {loanPolicy.loanCategories.map((cat: string) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Loan Terms & EMI Calculation */}
                  <div className="modal-section-card mb-0">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-calculator text-success"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        2. Financial Terms &amp; Repayment Tenure
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Principal Amount (₹) *</label>
                        <div className="input-group">
                          <span className="input-group-text">₹</span>
                          <input
                            type="number"
                            className={`form-control ${formErrors.principalAmount ? 'is-invalid' : ''}`}
                            min={loanPolicy.minAmount}
                            max={loanPolicy.maxAmount}
                            step={500}
                            required
                            value={newLoan.principalAmount}
                            onChange={(e) => {
                              setNewLoan({...newLoan, principalAmount: (e.target.value === '' ? ('' as any) : Number(e.target.value)) });
                              if (formErrors.principalAmount) setFormErrors({...formErrors, principalAmount: '' });
                            }}
                          />
                        </div>
                        {formErrors.principalAmount && <small className="text-danger fw-semibold d-block mt-1">{formErrors.principalAmount}</small>}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">Tenure (Repayment Period) *</label>
                        <select
                          className="form-select"
                          value={newLoan.tenureMonths}
                          onChange={(e) => setNewLoan({...newLoan, tenureMonths: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        >
                          {adminTenureOptions.map((mo) => (
                            <option key={mo} value={mo}>
                              {mo === 1 ? '1 Month (Full Deduction Next Cycle)' : `${mo} Months`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-12">
                        <div className="p-3 bg-body-tertiary rounded-3 border d-flex align-items-center justify-content-between">
                          <div>
                            <div className="small fw-semibold text-secondary" style={{ fontSize: '11px' }}>Automated Monthly Salary Deduction:</div>
                            <h4 className="fw-bold mb-0 text-pink">
                              ₹{Math.round(
                                (newLoan.principalAmount +
                                  Math.round((newLoan.principalAmount * loanPolicy.interestRateAnnualPct * ((newLoan.tenureMonths || 1) / 12)) / 100)) /
                                  (newLoan.tenureMonths || 1)
                              ).toLocaleString('en-IN')}&nbsp;/&nbsp;mo
                            </h4>
                          </div>
                          <span className={`badge rounded-pill px-2.5 py-1 small ${
                            loanPolicy.interestRateAnnualPct === 0 ? 'bg-success-subtle text-success' : 'bg-info-subtle text-info'
                          }`}>
                            {loanPolicy.interestRateAnnualPct === 0
                              ? '0% Interest Corporate Benefit'
                              : `${loanPolicy.interestRateAnnualPct}% p.a. Interest Applied`}
                          </span>
                        </div>
                      </div>

                      <div className="col-12">
                        <label className="form-label">Purpose / Notes</label>
                        <textarea
                          className="form-control"
                          rows={2}
                          placeholder="Reason for advance or loan approval..."
                          value={newLoan.notes}
                          onChange={(e) => setNewLoan({...newLoan, notes: e.target.value })}
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setIsDisburseModalOpen(false)}
                    disabled={isDisbursingLoan}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    style={{ background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)' }}
                    disabled={isDisbursingLoan}
                  >
                    {isDisbursingLoan ? (
                      <ButtonSpinner label="Disbursing..." />
                    ) : (
                      <>
                        <i className="bi bi-check2-circle fs-6"></i>
                        <span>Sanction &amp; Disburse Amount</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Repayment Schedule Ledger Modal */}
      {selectedLoanForLedger && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal">
              {/* Header */}
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #EC4899, #BE185D)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-journal-text fs-5"></i>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="modal-title fw-bold mb-0 text-body">
                        Repayment Ledger &bull; {selectedLoanForLedger.shortCode || `LN-${String(selectedLoanForLedger.id).slice(-4).toUpperCase()}`}
                      </h5>
                      <span className="badge rounded-pill bg-pink-subtle text-pink small px-2 py-0.5">
                        {selectedLoanForLedger.loanType}
                      </span>
                    </div>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      {selectedLoanForLedger.name} ({selectedLoanForLedger.employeeCode}) &bull; ₹{selectedLoanForLedger.principalAmount.toLocaleString('en-IN')} Principal
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setSelectedLoanForLedger(null)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <span className="small text-secondary d-block" style={{ fontSize: '11px' }}>Principal</span>
                      <strong className="text-body">₹{selectedLoanForLedger.principalAmount.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <span className="small text-secondary d-block" style={{ fontSize: '11px' }}>Monthly EMI</span>
                      <strong className="text-pink">₹{selectedLoanForLedger.monthlyEMI.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <span className="small text-secondary d-block" style={{ fontSize: '11px' }}>Remaining Due</span>
                      <strong className="text-success">
                        ₹{Math.max(0, selectedLoanForLedger.principalAmount - (selectedLoanForLedger.monthsPaid * selectedLoanForLedger.monthlyEMI)).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                </div>

                <h6 className="fw-bold mb-2">Month-by-Month Payroll Deduction Schedule</h6>
                <div className="table-responsive border rounded-3">
                  <table className="table table-sm table-hover align-middle mb-0 text-nowrap ws-table-centered">
                    <thead className="bg-body-secondary small">
                      <tr>
                        <th className="ps-3 py-2">Installment #</th>
                        <th className="py-2 text-center">Deduction Month</th>
                        <th className="py-2 text-center">Amount</th>
                        <th className="py-2 text-center">Auto-Payroll Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: selectedLoanForLedger.tenureMonths }).map((_, idx) => {
                        const isPaid = idx < selectedLoanForLedger.monthsPaid;
                        const isCurrent = idx === selectedLoanForLedger.monthsPaid;
                        const totalPay = selectedLoanForLedger.totalPayable || selectedLoanForLedger.principalAmount;
                        const baseEmi = selectedLoanForLedger.monthlyEMI;
                        const isLast = idx === selectedLoanForLedger.tenureMonths - 1;
                        const emiAmount = isLast
                          ? Math.max(0, totalPay - baseEmi * (selectedLoanForLedger.tenureMonths - 1))
                          : baseEmi;
                        const baseDate = selectedLoanForLedger.createdAt
                          ? new Date(selectedLoanForLedger.createdAt)
                          : new Date();
                        const cycleDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + idx + 1, 1);
                        const monthLabel = cycleDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

                        return (
                          <tr key={idx} className={isCurrent ? 'table-warning' : ''}>
                            <td className="ps-3 py-2 fw-semibold">EMI #{idx + 1}</td>
                            <td className="py-2 text-center">{monthLabel}</td>
                            <td className="py-2 text-center fw-bold">₹{emiAmount.toLocaleString('en-IN')}</td>
                            <td className="py-2 text-center">
                              {isPaid ? (
                                <span className="badge rounded-pill bg-success-subtle text-success small px-2 py-0.5">
                                  <i className="bi bi-check-lg me-1"></i>Deducted
                                </span>
                              ) : isCurrent ? (
                                <span className="badge rounded-pill bg-primary-subtle text-primary small px-2 py-0.5">
                                  Scheduled Next Cycle ({monthLabel})
                                </span>
                              ) : (
                                <span className="badge rounded-pill bg-secondary-subtle text-secondary small px-2 py-0.5">
                                  Upcoming
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="modal-footer d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => setSelectedLoanForLedger(null)}
                >
                  Close Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyLoans;

