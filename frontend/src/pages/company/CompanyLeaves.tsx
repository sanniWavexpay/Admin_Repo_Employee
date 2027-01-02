import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppSelector } from '../../store';
import {
  useGetLeavesQuery,
  useUpdateLeaveStatusMutation,
  useApplyLeaveMutation,
  useGetAttendancePolicyQuery,
  useGetEmployeesQuery,
} from '../../store/api/apiSlice';
import { validateName, validateDateRange, validateRequiredText, calculateInclusiveDays, formatDateDDMMYY } from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import { TableRowsSkeleton, KpiRowSkeleton } from '../../components/Skeleton';
import { useFilterShimmer } from '../../hooks/useFilterShimmer';
import DateRangePicker from '../../components/DateRangePicker';
import Icon3D from '../../components/Icon3D';
import CommentTooltip from '../../components/CommentTooltip';

interface LeaveRequest {
  id: string;
  name: string;
  avatar: string;
  employeeCode: string;
  department: string;
  branchId: string;
  branchName: string;
  leaveType: string;
  typeBadge: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  remainingQuota: number;
  totalQuota: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
  handoverCode?: string;
  handoverName?: string;
  handoverStatus?: string;
  createdAt?: string;
  updatedAt?: string;
}

const CompanyLeaves: React.FC = () => {
  const { showToast } = useToast();
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const { data: apiData, isLoading: isLoadingLeaves, isFetching: isFetchingLeaves, refetch: refetchLeaves } = useGetLeavesQuery();
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: employeesApiData } = useGetEmployeesQuery();
  const [empSearchQuery, setEmpSearchQuery] = useState('');
  const [empDropdownOpen, setEmpDropdownOpen] = useState(false);
  const [updateLeaveStatusApi] = useUpdateLeaveStatusMutation();
  const [applyLeaveApi, { isLoading: isSubmittingLeave }] = useApplyLeaveMutation();

  const staffOptions = useMemo(() => {
    const list = Array.isArray(employeesApiData?.data) ? employeesApiData.data : [];
    const scoped =
      activeBranchId === 'all' ? list : list.filter((e: any) => e.branchId === activeBranchId);
    const q = empSearchQuery.trim().toLowerCase();
    if (!q) return scoped.slice(0, 8);
    return scoped
      .filter(
        (e: any) =>
          String(e.name || '').toLowerCase().includes(q) ||
          String(e.employeeCode || '').toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [employeesApiData, activeBranchId, empSearchQuery]);

  const leavePolicy = useMemo(() => {
    const lp = policyData?.data?.leavePolicy || {};
    const rawCats =
      Array.isArray(lp.leaveCategories) && lp.leaveCategories.length > 0
        ? lp.leaveCategories
        : ['Casual Leave (CL)', 'Sick Leave (SL)', 'Earned Leave (PL)', 'Maternity/Paternity'];
    return {
      earnedPL: Number(lp.earnedPL ?? 12),
      casualCL: Number(lp.casualCL ?? 4),
      sickSL: Number(lp.sickSL ?? 3),
      leaveCategories: rawCats.filter((c: string) => c !== 'Comp Off'),
    };
  }, [policyData]);

  const [localLeaves, setLocalLeaves] = useState<LeaveRequest[]>([]);

  // Synchronize live leaves from MongoDB Atlas
  const leaves: LeaveRequest[] = useMemo(() => {
    if (apiData && apiData.data) {
      return apiData.data.map((l: any) => ({
        id: l._id || l.id,
        name: l.name,
        avatar: l.avatar || '/assets/img/modern-ai-image/user-2.jpg',
        employeeCode: l.employeeCode,
        department: l.department,
        branchId: l.branchId,
        branchName: l.branchName,
        leaveType: l.leaveType,
        typeBadge: l.typeBadge || 'bg-primary-subtle text-primary',
        startDate: l.startDate,
        endDate: l.endDate,
        days: l.days,
        reason: l.reason,
        remainingQuota: l.remainingQuota,
        totalQuota: l.totalQuota,
        status: l.status,
        appliedOn: l.appliedOn,
        handoverCode: l.handoverCode || '',
        handoverName: l.handoverName || '',
        handoverStatus: l.handoverStatus || 'None',
        createdAt: l.createdAt || '',
        updatedAt: l.updatedAt || '',
      }));
    }
    return localLeaves;
  }, [apiData, localLeaves]);

  const [searchParams] = useSearchParams();
  const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const [statusFilter, setStatusFilter] = useState(searchParams.get('filter') === 'pending' ? 'Pending' : 'all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: todayIso, end: todayIso });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (searchParams.get('filter') === 'pending') {
      setStatusFilter('Pending');
    }
  }, [searchParams]);

  // Apply Leave Modal
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [newLeave, setNewLeave] = useState({
    employeeName: '',
    leaveType: 'Casual Leave (CL)' as LeaveRequest['leaveType'],
    startDate: '',
    endDate: '',
    days: 1,
    reason: '',
  });

  const toIstIso = (val?: string): string => {
    if (!val) return '';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  };

  const matchesLeaveDateRange = (item: LeaveRequest): boolean => {
    if (!dateRange.start && !dateRange.end) return true;
    const startD = String(item.startDate || '').slice(0, 10);
    const endD = String(item.endDate || item.startDate || '').slice(0, 10);
    const overlapsLeave =
      (!dateRange.start || !endD || endD >= dateRange.start) &&
      (!dateRange.end || !startD || startD <= dateRange.end);
    if (overlapsLeave) return true;

    // Also include requests submitted or actioned (Approved/Rejected) within the selected date range
    const createdIst = toIstIso(item.createdAt);
    const updatedIst = toIstIso(item.updatedAt);
    const inRange = (d: string) =>
      Boolean(d) &&
      (!dateRange.start || d >= dateRange.start) &&
      (!dateRange.end || d <= dateRange.end);
    return inRange(createdIst) || inRange(updatedIst);
  };

  const filteredLeaves = useMemo(() => {
    return leaves
      .filter((item) => {
        if (activeBranchId !== 'all' && item.branchId !== activeBranchId) return false;
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (typeFilter !== 'all' && item.leaveType !== typeFilter) return false;
        // Never hide Pending leave requests (e.g. applied for 2 days later) behind Today's date filter
        const bypassDateForPending = item.status === 'Pending' && (statusFilter === 'all' || statusFilter === 'Pending');
        if (!bypassDateForPending && !matchesLeaveDateRange(item)) {
          return false;
        }

        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          return (
            item.name.toLowerCase().includes(query) ||
            item.employeeCode.toLowerCase().includes(query) ||
            item.department.toLowerCase().includes(query) ||
            item.reason.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'Pending' && b.status !== 'Pending') return -1;
        if (a.status !== 'Pending' && b.status === 'Pending') return 1;
        return String(b.startDate || '').localeCompare(String(a.startDate || ''));
      });
  }, [leaves, activeBranchId, statusFilter, typeFilter, dateRange, searchQuery]);

  const handleAction = async (id: string, action: 'Approved' | 'Rejected') => {
    try {
      await updateLeaveStatusApi({ id, status: action }).unwrap();
      await refetchLeaves();
      setLocalLeaves((prev) =>
        prev.map((item) => (item.id === id ? {...item, status: action } : item))
      );
      showToast(`Leave request marked as ${action}!`, action === 'Approved' ? 'success' : 'info', 'Leave Decision');
    } catch (err: any) {
      const msg = err?.data?.message || `Failed to mark leave as ${action}.`;
      showToast(msg, 'error', 'Action Failed');
    }
  };

  const [applyFormErrors, setApplyFormErrors] = useState<Record<string, string>>({});

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Strict Input & Regex Validations
    const errors: Record<string, string> = {};
    const nameCheck = validateName(newLeave.employeeName, 'Employee Name');
    if (!nameCheck.isValid) errors.employeeName = nameCheck.message;

    const dateCheck = validateDateRange(newLeave.startDate, newLeave.endDate || newLeave.startDate);
    if (!dateCheck.isValid) errors.dates = dateCheck.message;

    const reasonCheck = validateRequiredText(newLeave.reason, 'Reason for Leave', 5, 250);
    if (!reasonCheck.isValid) errors.reason = reasonCheck.message;

    if (Object.keys(errors).length > 0) {
      setApplyFormErrors(errors);
      showToast('Please fix validation errors before submitting.', 'error');
      return;
    }
    setApplyFormErrors({});

    const computedDays = calculateInclusiveDays(newLeave.startDate, newLeave.endDate || newLeave.startDate);
    const branchIdTarget = activeBranchId === 'all' ? 'mum_01' : activeBranchId;

    try {
      await applyLeaveApi({
        employeeName: newLeave.employeeName.trim(),
        leaveType: newLeave.leaveType,
        startDate: newLeave.startDate,
        endDate: newLeave.endDate || newLeave.startDate,
        days: computedDays,
        reason: newLeave.reason.trim(),
        branchId: branchIdTarget,
        branchName: activeBranch.name,
      }).unwrap();

      setIsApplyModalOpen(false);
      void refetchLeaves();
      setNewLeave({
        employeeName: '',
        leaveType: 'Casual Leave (CL)',
        startDate: '',
        endDate: '',
        days: 1,
        reason: '',
      });
      showToast(`Leave application submitted for ${newLeave.employeeName.trim()} (${computedDays} day${computedDays > 1 ? 's' : ''})!`, 'success', 'Leave Recorded');
    } catch (err: any) {
      const msg = err?.data?.message || 'Unable to submit leave. Please verify employee details.';
      showToast(msg, 'error', 'Submission Failed');
    }
  };

  const branchScopedLeaves = useMemo(() => {
    return leaves.filter((l) => {
      if (activeBranchId !== 'all' && l.branchId !== activeBranchId) return false;
      return matchesLeaveDateRange(l);
    });
  }, [leaves, activeBranchId, dateRange]);

  const metrics = useMemo(() => {
    const branchAll = leaves.filter((l) => activeBranchId === 'all' || l.branchId === activeBranchId);
    const pendingCount = branchAll.filter((l) => l.status === 'Pending').length;
    const onLeaveEmployees = new Set(
      branchScopedLeaves
        .filter((l) => l.status === 'Approved')
        .map((l) => String(l.employeeCode || l.name).trim())
    );
    const onLeaveCount = onLeaveEmployees.size;
    const upcomingEmployees = new Set(
      branchAll
        .filter((l) => l.status === 'Approved' && String(l.startDate || '').slice(0, 10) > todayIso)
        .map((l) => String(l.employeeCode || l.name).trim())
    );
    const upcomingCount = upcomingEmployees.size;
    const rejectedCount = branchScopedLeaves.filter((l) => l.status === 'Rejected').length;
    return { pendingCount, onLeaveCount, upcomingCount, rejectedCount };
  }, [branchScopedLeaves, leaves, activeBranchId, todayIso]);

  const isLeaveShimmer = useFilterShimmer([searchQuery, statusFilter, typeFilter, dateRange.start, dateRange.end, activeBranchId]);

  return (
    <div className="container-fluid py-3 px-2 px-md-4">
      {/* 1. Top Header Bar */}
      <div className="row align-items-center justify-content-between g-3 mb-4">
        <div className="col-12 col-md-auto">
          <div className="d-flex align-items-center gap-2 mb-1 strict-nowrap">
            <span className="badge rounded-pill bg-theme-1-subtle text-theme-1 border px-3 py-1 strict-nowrap">
              <i className="bi bi-calendar2-check-fill me-1"></i>
              {activeBranch.name}
            </span>
            <span className="text-secondary small strict-nowrap">&bull; Leave Applications Inbox</span>
          </div>
          <h3 className="mb-0 fw-bold strict-nowrap">Leave Approvals &amp; Quotas</h3>
          <p className="text-secondary small mb-0">
            Review employee time-off requests, annual leave balances, and quota limits
          </p>
        </div>

        {/* Top Dashboard DateRangePicker + Action Button */}
        <div className="col-12 col-md-auto d-flex flex-wrap align-items-center gap-2 strict-nowrap">
          <DateRangePicker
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
            className="btn btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-2 strict-nowrap shadow-sm text-white fw-semibold"
            style={{
              background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
              border: 'none',
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)'
            }}
            onClick={() => setIsApplyModalOpen(true)}
          >
            <i className="bi bi-plus-circle-fill"></i>
            <span>Submit Leave for Employee</span>
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Bar (Strict Equal Height Single Line) */}
      {isLoadingLeaves || isFetchingLeaves || isLeaveShimmer ? (
        <KpiRowSkeleton count={4} />
      ) : (
      <div className="row g-3 g-xl-4 mb-4 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Pending Approvals
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap text-warning">{metrics.pendingCount} Inbox</h2>
              </div>
              <div className="kpi-icon-avatar bg-warning-subtle rounded-3 flex-shrink-0">
                <Icon3D name="inbox" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-warning-subtle text-warning small px-2 strict-nowrap">
                Action Required
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                {metrics.pendingCount > 0 ? 'HOD Decision' : 'All Clear'}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  On Leave
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap text-success">{metrics.onLeaveCount} Staff</h2>
              </div>
              <div className="kpi-icon-avatar bg-success-subtle rounded-3 flex-shrink-0">
                <Icon3D name="check" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-success-subtle text-success small px-2 strict-nowrap">
                Approved &amp; Away
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                Selected Period
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Upcoming Leaves
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap text-primary">{metrics.upcomingCount} Scheduled</h2>
              </div>
              <div className="kpi-icon-avatar bg-primary-subtle rounded-3 flex-shrink-0">
                <Icon3D name="calendar" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-primary-subtle text-primary small px-2 strict-nowrap">
                Future Roster
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                After Today
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Rejected Requests
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap text-danger">{metrics.rejectedCount} Declined</h2>
              </div>
              <div className="kpi-icon-avatar bg-danger-subtle rounded-3 flex-shrink-0">
                <Icon3D name="cross" size={28} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-danger-subtle text-danger small px-2 strict-nowrap">
                Declined
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                Selected Period
              </span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 3. Filter Bar */}
      <div className="card adminuiux-card glass-card p-3 rounded-4 mb-4">
        <div className="row g-2 align-items-center">
          {/* Search Box */}
          <div className="col-12 col-md-5 col-lg-5">
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary border-end-0">
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control bg-body-tertiary border-start-0 ps-0 shadow-none"
                placeholder="Search by employee name, code, or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="btn btn-outline-secondary border-start-0"
                  type="button"
                  onClick={() => setSearchQuery('')}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
          </div>

          {/* Status Filter */}
          <div className="col-6 col-md-3 col-lg-2">
            <select
              className="form-select bg-body-tertiary shadow-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Type Filter */}
          <div className="col-6 col-md-2 col-lg-2">
            <select
              className="form-select bg-body-tertiary shadow-none"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Leave Types</option>
              {leavePolicy.leaveCategories.map((cat: string) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Record Count & Reset */}
          <div className="col-12 col-md-2 col-lg-3 text-md-end d-flex align-items-center justify-content-between justify-content-md-end gap-2 text-nowrap">
            <span className="small text-secondary">
              <strong>{filteredLeaves.length}</strong> Requests
            </span>
            {(searchQuery || statusFilter!== 'all' || typeFilter!== 'all' || dateRange.start !== todayIso || dateRange.end !== todayIso) && (
              <button
                type="button"
                className="btn btn-sm btn-link text-theme-1 p-0 text-decoration-none"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setTypeFilter('all');
                  setDateRange({ start: todayIso, end: todayIso });
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Leave Applications Table */}
      <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 ws-table-centered">
            <thead>
              <tr className="border-bottom text-secondary small strict-nowrap">
                <th scope="col" className="strict-nowrap">Applicant</th>
                <th scope="col" className="strict-nowrap">Leave Type</th>
                <th scope="col" className="strict-nowrap">Duration &amp; Days</th>
                <th scope="col" className="strict-nowrap">Reason Note</th>
                <th scope="col" className="strict-nowrap">Remaining Quota</th>
                <th scope="col" className="strict-nowrap">Status</th>
                <th scope="col" className="strict-nowrap text-end">Review Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingLeaves || isFetchingLeaves || isLeaveShimmer ? (
                <TableRowsSkeleton rows={5} cols={7} />
              ) : filteredLeaves.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-inbox fs-3 d-block mb-2 text-muted"></i>
                      <div className="fw-semibold">No leave requests found for this branch filter.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLeaves.map((lvr) => (
                <tr key={lvr.id} className="strict-nowrap">
                  {/* Applicant */}
                  <td className="strict-nowrap">
                    <div className="d-flex align-items-center gap-2.5 strict-nowrap">
                      <img
                        src={lvr.avatar}
                        alt=""
                        className="rounded-circle object-fit-cover border flex-shrink-0"
                        style={{ width: '36px', height: '36px' }}
                      />
                      <div className="strict-nowrap">
                        <div className="fw-bold small strict-nowrap text-body">{lvr.name}</div>
                        <span className="text-secondary small strict-nowrap" style={{ fontSize: '11px' }}>
                          {lvr.employeeCode} &bull; {lvr.department}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Leave Type */}
                  <td className="strict-nowrap">
                    <span className={`badge rounded-pill px-2.5 py-1 small strict-nowrap ${lvr.typeBadge}`}>
                      {lvr.leaveType}
                    </span>
                  </td>

                  {/* Dates */}
                  <td className="strict-nowrap">
                    <div className="fw-semibold small strict-nowrap text-body">
                      {formatDateDDMMYY(lvr.startDate)} &ndash; {formatDateDDMMYY(lvr.endDate)}
                    </div>
                    <span className="badge bg-body-tertiary text-body border px-2 py-0.5 small strict-nowrap" style={{ fontSize: '10.5px' }}>
                      {lvr.days} Day{lvr.days > 1 ? 's' : ''}
                    </span>
                  </td>

                  {/* Reason */}
                  <td style={{ minWidth: '220px', maxWidth: '300px' }}>
                    <CommentTooltip text={lvr.reason} maxWidth="260px" className="text-secondary small" />
                    {lvr.handoverCode && (() => {
                      const handoverText = `Handover: ${lvr.handoverName || lvr.handoverCode} (${lvr.handoverCode})${lvr.handoverStatus && lvr.handoverStatus !== 'None' ? ` • ${lvr.handoverStatus}` : ''}`;
                      return (
                        <div className="mt-1">
                          <span
                            title={handoverText}
                            className="badge bg-info-subtle text-info border border-info-subtle rounded-pill d-inline-flex align-items-center gap-1"
                            style={{ fontSize: '10.5px', padding: '4px 10px', maxWidth: '100%' }}
                          >
                            <i className="bi bi-arrow-left-right flex-shrink-0"></i>
                            <span className="text-truncate">{handoverText}</span>
                          </span>
                        </div>
                      );
                    })()}
                  </td>

                  {/* Quota */}
                  <td className="strict-nowrap">
                    <div className="small fw-semibold strict-nowrap">
                      {lvr.remainingQuota} / {lvr.totalQuota} Days left
                    </div>
                    <div className="progress mt-1 bg-body-tertiary" style={{ height: '4px', width: '90px' }}>
                      <div
                        className="progress-bar bg-theme-1"
                        role="progressbar"
                        style={{
                          width: `${lvr.totalQuota > 0 ? Math.min(100, Math.max(0, (lvr.remainingQuota / lvr.totalQuota) * 100)) : 0}%`,
                        }}
                      ></div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="strict-nowrap">
                    {lvr.status === 'Pending' && (
                      <span className="badge rounded-pill bg-warning-subtle text-warning px-2.5 py-1 small strict-nowrap">
                        Pending
                      </span>
                    )}
                    {lvr.status === 'Approved' && (
                      <span className="badge rounded-pill bg-success-subtle text-success px-2.5 py-1 small strict-nowrap">
                        <i className="bi bi-check2 me-1"></i>Approved
                      </span>
                    )}
                    {lvr.status === 'Rejected' && (
                      <span className="badge rounded-pill bg-danger-subtle text-danger px-2.5 py-1 small strict-nowrap">
                        Rejected
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="strict-nowrap text-end">
                    {lvr.status === 'Pending' ? (
                      <div className="d-flex align-items-center justify-content-end gap-1.5 strict-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success px-2.5 py-1 rounded-2 small strict-nowrap"
                          onClick={() => handleAction(lvr.id, 'Approved')}
                        >
                          <i className="bi bi-check-lg me-1"></i>Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger px-2.5 py-1 rounded-2 small strict-nowrap"
                          onClick={() => handleAction(lvr.id, 'Rejected')}
                        >
                          <i className="bi bi-x-lg me-1"></i>Reject
                        </button>
                      </div>
                    ) : (
                      <span className="small text-secondary">&bull;&bull;&bull;</span>
                    )}
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Submit Leave Modal */}
      {isApplyModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              {/* Header */}
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #10B981, #059669)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-calendar2-plus fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Apply Leave on Behalf</h5>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      Submit official leave application for staff member
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsApplyModalOpen(false)}
                ></button>
              </div>

              <form onSubmit={handleApplySubmit}>
                <div className="modal-body">
                  {/* Validation Error Alert */}
                  {Object.keys(applyFormErrors).length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-octagon-fill text-danger flex-shrink-0"></i>
                      <div><strong>Please fix the errors below:</strong> All fields must contain valid information.</div>
                    </div>
                  )}

                  {/* Section 1: Staff & Type */}
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-person-badge text-success"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        1. Employee &amp; Leave Category
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6 position-relative">
                        <label className="form-label">Search Employee (Name or ID) *</label>
                        <input
                          type="text"
                          className={`form-control ${applyFormErrors.employeeName ? 'is-invalid' : ''}`}
                          placeholder="Type Name or EMP-XXXX to search..."
                          value={newLeave.employeeName}
                          onFocus={() => {
                            if (empSearchQuery.trim().length > 0) setEmpDropdownOpen(true);
                          }}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEmpSearchQuery(val);
                            setEmpDropdownOpen(val.trim().length > 0);
                            setNewLeave({ ...newLeave, employeeName: val });
                            if (applyFormErrors.employeeName) setApplyFormErrors({ ...applyFormErrors, employeeName: '' });
                          }}
                        />
                        {empDropdownOpen && empSearchQuery.trim().length > 0 && (
                          <div
                            className="position-absolute start-0 end-0 border rounded-3 mt-1 bg-body shadow-lg overflow-auto"
                            style={{ maxHeight: '170px', zIndex: 1055 }}
                          >
                            {staffOptions.length === 0 ? (
                              <div className="px-3 py-2 small text-secondary">No matching employee found</div>
                            ) : (
                              staffOptions.map((emp: any) => (
                                <button
                                  key={emp._id || emp.employeeCode}
                                  type="button"
                                  className="w-100 text-start btn btn-sm btn-link text-decoration-none px-2.5 py-1.5 border-bottom d-flex align-items-center justify-content-between"
                                  onClick={() => {
                                    setNewLeave({ ...newLeave, employeeName: emp.name });
                                    setEmpSearchQuery('');
                                    setEmpDropdownOpen(false);
                                    if (applyFormErrors.employeeName) setApplyFormErrors({ ...applyFormErrors, employeeName: '' });
                                  }}
                                >
                                  <span className="fw-semibold text-body small">{emp.name}</span>
                                  <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '10px' }}>
                                    {emp.employeeCode}
                                  </span>
                                </button>
                              ))
                            )}
                          </div>
                        )}
                        {applyFormErrors.employeeName && <div className="invalid-feedback d-block">{applyFormErrors.employeeName}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Leave Category</label>
                        <select
                          className="form-select"
                          value={newLeave.leaveType}
                          onChange={(e) => setNewLeave({...newLeave, leaveType: e.target.value as any })}
                        >
                          {leavePolicy.leaveCategories.map((cat: string) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Duration & Reason */}
                  <div className="modal-section-card mb-0">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-calendar-range text-primary"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        2. Schedule &amp; Justification
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-6">
                        <label className="form-label">Start Date *</label>
                        <input
                          type="date"
                          className={`form-control ${applyFormErrors.dates ? 'is-invalid' : ''}`}
                          value={newLeave.startDate}
                          onChange={(e) => {
                            setNewLeave({...newLeave, startDate: e.target.value });
                            if (applyFormErrors.dates) setApplyFormErrors({...applyFormErrors, dates: '' });
                          }}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label">End Date</label>
                        <input
                          type="date"
                          className={`form-control ${applyFormErrors.dates ? 'is-invalid' : ''}`}
                          value={newLeave.endDate}
                          onChange={(e) => {
                            setNewLeave({...newLeave, endDate: e.target.value });
                            if (applyFormErrors.dates) setApplyFormErrors({...applyFormErrors, dates: '' });
                          }}
                        />
                      </div>
                      {applyFormErrors.dates && (
                        <div className="col-12">
                          <div className="invalid-feedback d-block">{applyFormErrors.dates}</div>
                        </div>
                      )}
                      <div className="col-12">
                        <label className="form-label">Reason for Leave *</label>
                        <textarea
                          className={`form-control ${applyFormErrors.reason ? 'is-invalid' : ''}`}
                          rows={3}
                          placeholder="Explain official reason for leave (minimum 5 characters)..."
                          value={newLeave.reason}
                          onChange={(e) => {
                            setNewLeave({...newLeave, reason: e.target.value });
                            if (applyFormErrors.reason) setApplyFormErrors({...applyFormErrors, reason: '' });
                          }}
                        ></textarea>
                        {applyFormErrors.reason && <div className="invalid-feedback d-block">{applyFormErrors.reason}</div>}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setIsApplyModalOpen(false)}
                    disabled={isSubmittingLeave}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    disabled={isSubmittingLeave}
                  >
                    {isSubmittingLeave ? (
                      <ButtonSpinner label="Submitting..." />
                    ) : (
                      <>
                        <i className="bi bi-send-check fs-6"></i>
                        <span>Submit Leave Application</span>
                      </>
                    )}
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

export default CompanyLeaves;

