import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppSelector } from '../../store';
import {
  useGetPunchLogsQuery,
  useGetAttendancePolicyQuery,
  useReviewRegularizationMutation,
  useGetEmployeesQuery,
  useGetLeavesQuery,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import { TableRowsSkeleton, KpiRowSkeleton } from '../../components/Skeleton';
import { useFilterShimmer } from '../../hooks/useFilterShimmer';
import ExportTimesheetModal from '../../components/ExportTimesheetModal';
import { validateRequiredText, formatDateDDMMYY } from '../../utils/validators';
import DateRangePicker from '../../components/DateRangePicker';
import Icon3D from '../../components/Icon3D';

interface PunchRecord {
  id: string;
  name: string;
  avatar: string;
  employeeCode: string;
  department: string;
  branchId: string;
  branchName: string;
  date: string;
  firstIn: string;
  lastOut: string;
  totalHours: string;
  lunchMinutes: number;
  quickExitMinutes: number;
  officialDutyMinutes: number;
  excessBreakMinutes: number;
  status: string;
  statusBadge: string;
  lateMins: number;
  deviceType: string;
  regularization?: {
    status: 'None' | 'Pending' | 'Approved' | 'Rejected';
    requestType?: string;
    requestedFirstIn?: string;
    requestedLastOut?: string;
    reason?: string;
    reviewRemarks?: string;
    reviewedBy?: string;
  };
  applicantRole?: string;
  isSynthetic?: boolean;
}

const CompanyUserRoles: React.FC = () => {
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const { data: apiData, isLoading: isLoadingLogs, isFetching: isFetchingLogs, refetch: refetchLogs } = useGetPunchLogsQuery({ branchId: activeBranchId });
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: employeesApiData } = useGetEmployeesQuery(activeBranchId === 'all' ? undefined : { branchId: activeBranchId });
  const { data: leavesApiData } = useGetLeavesQuery();
  const [reviewRegularizationApi, { isLoading: isReviewing }] = useReviewRegularizationMutation();
  const { showToast } = useToast();

  const policy = policyData?.data || {
    shiftStartFormatted: '09:30 AM',
    shiftEndFormatted: '06:30 PM',
    graceMinutes: 15,
    lunchAllowanceMinutes: 45,
    quickExitAllowanceMinutes: 15,
    lateMarksPerHalfDay: 3,
  };

  // Live punch logs from MongoDB Atlas (zero hardcoded dummy records)
  const punchLogs: PunchRecord[] = useMemo(() => {
    if (!apiData?.data) return [];
    return apiData.data.map((p: any) => ({
      id: p._id || p.id,
      name: p.name,
      avatar: p.avatar || '/assets/img/modern-ai-image/user-1.jpg',
      employeeCode: p.employeeCode,
      department: p.department,
      branchId: p.branchId,
      branchName: String(p.branchName || '').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim(),
      date: p.date || '',
      firstIn: p.firstIn || '--',
      lastOut: p.lastOut || '--',
      totalHours: p.totalHours || '00h 00m',
      lunchMinutes: p.lunchMinutes || 0,
      quickExitMinutes: p.quickExitMinutes || 0,
      officialDutyMinutes: p.officialDutyMinutes || 0,
      excessBreakMinutes: p.excessBreakMinutes || 0,
      status: p.status || 'On Time',
      statusBadge: p.statusBadge || 'bg-success-subtle text-success',
      lateMins: p.lateMins || 0,
      deviceType: p.deviceType || 'Web Portal',
      regularization: p.regularization,
      applicantRole: p.applicantRole || 'employee',
    }));
  }, [apiData]);

  const [searchParams] = useSearchParams();
  const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const [statusFilter, setStatusFilter] = useState('all');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [regFilter, setRegFilter] = useState(searchParams.get('filter') === 'pending' ? 'Pending' : 'all');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: todayIso, end: todayIso });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (searchParams.get('filter') === 'pending') {
      setRegFilter('Pending');
    }
  }, [searchParams]);

  // Branch Scoped Punch Logs & Live DB Metrics (including On Leave & Absent staff on single-day view)
  const branchScopedLogs = useMemo(() => {
    const matched = punchLogs.filter((p) => {
      if (activeBranchId !== 'all' && p.branchId !== activeBranchId) return false;
      const d = String(p.date || '').slice(0, 10);
      if (dateRange.start && d < dateRange.start) return false;
      if (dateRange.end && d > dateRange.end) return false;
      return true;
    });

    // When viewing a single day (e.g. Today), include branch employees who are On Leave or Absent
    if (dateRange.start && dateRange.start === dateRange.end) {
      const targetDate = dateRange.start;
      const punchedCodes = new Set(matched.map((m) => m.employeeCode));
      const allEmps: any[] = (employeesApiData?.data || []).filter((e: any) => {
        if (e.role === 'super_admin') return false;
        if (['Inactive', 'Terminated'].includes(e.status)) return false;
        if (activeBranchId !== 'all' && e.branchId !== activeBranchId) return false;
        return true;
      });
      const approvedLeaves: any[] = (leavesApiData?.data || []).filter((l: any) => {
        const s = String(l.startDate || '').slice(0, 10);
        const e = String(l.endDate || l.startDate || '').slice(0, 10);
        return l.status === 'Approved' && s && s <= targetDate && e >= targetDate;
      });
      const leaveByCode = new Map(approvedLeaves.map((l) => [l.employeeCode, l]));
      const isSunday = new Date(`${targetDate}T00:00:00`).getDay() === 0;

      for (const emp of allEmps) {
        if (punchedCodes.has(emp.employeeCode)) continue;
        const lv = leaveByCode.get(emp.employeeCode);
        if (lv) {
          matched.push({
            id: `leave_${emp.employeeCode}_${targetDate}`,
            isSynthetic: true,
            name: emp.name,
            avatar: emp.avatar || '/assets/img/modern-ai-image/user-1.jpg',
            employeeCode: emp.employeeCode,
            department: emp.department || 'General',
            branchId: emp.branchId,
            branchName: emp.branchName || activeBranch?.name || '',
            date: targetDate,
            firstIn: '--',
            lastOut: '--',
            totalHours: '--',
            lunchMinutes: 0,
            quickExitMinutes: 0,
            officialDutyMinutes: 0,
            excessBreakMinutes: 0,
            status: 'On Leave',
            statusBadge: 'bg-info-subtle text-info',
            lateMins: 0,
            deviceType: lv.leaveType || 'Approved Leave',
            applicantRole: emp.role || 'employee',
          });
        } else if (!isSunday) {
          matched.push({
            id: `absent_${emp.employeeCode}_${targetDate}`,
            isSynthetic: true,
            name: emp.name,
            avatar: emp.avatar || '/assets/img/modern-ai-image/user-1.jpg',
            employeeCode: emp.employeeCode,
            department: emp.department || 'General',
            branchId: emp.branchId,
            branchName: emp.branchName || activeBranch?.name || '',
            date: targetDate,
            firstIn: '--',
            lastOut: '--',
            totalHours: '00h 00m',
            lunchMinutes: 0,
            quickExitMinutes: 0,
            officialDutyMinutes: 0,
            excessBreakMinutes: 0,
            status: 'Absent',
            statusBadge: 'bg-danger-subtle text-danger',
            lateMins: 0,
            deviceType: 'No Punch',
            applicantRole: emp.role || 'employee',
          });
        }
      }
    }

    return matched;
  }, [punchLogs, activeBranchId, dateRange, employeesApiData, leavesApiData, activeBranch?.name]);

  const metrics = useMemo(() => {
    const isSingleDay = Boolean(dateRange.start && dateRange.start === dateRange.end);
    const totalStaff = isSingleDay
      ? branchScopedLogs.length
      : new Set(branchScopedLogs.map((p) => String(p.employeeCode || p.name))).size;
    const presentLogs = branchScopedLogs.filter((p) =>
      ['On Time', 'Late Mark', 'Half Day', 'Regularized', 'Holiday Work'].includes(p.status)
    );
    const presentToday = isSingleDay
      ? presentLogs.length
      : new Set(presentLogs.map((p) => String(p.employeeCode || p.name))).size;
    const lateMarks = branchScopedLogs.filter((p) => p.status === 'Late Mark' || p.lateMins > 0).length;
    const canReviewRow = (p: PunchRecord) => {
      if (currentUser?.employeeCode && p.employeeCode === currentUser.employeeCode) return false;
      if (currentUser?.role === 'branch_admin' && p.applicantRole === 'branch_admin') return false;
      return true;
    };
    // Count Pending regularizations across ALL dates in branch (so yesterday/past requests never hide)
    const pendingRegCount = punchLogs.filter(
      (p) =>
        (activeBranchId === 'all' || p.branchId === activeBranchId) &&
        p.regularization?.status === 'Pending' &&
        canReviewRow(p)
    ).length;
    const missingOrHalf = branchScopedLogs.filter((p) =>
      ['Absent', 'Missed Out', 'Half Day'].includes(p.status)
    ).length;
    const presentPct = totalStaff > 0 ? ((presentToday / totalStaff) * 100).toFixed(1) : '0.0';

    return {
      totalStaff,
      presentToday,
      presentPct,
      lateMarks,
      pendingRegCount,
      missingOrHalf,
    };
  }, [branchScopedLogs, punchLogs, activeBranchId, currentUser?.employeeCode, currentUser?.role]);

  // Regularize / Review Modal
  const [selectedRecord, setSelectedRecord] = useState<PunchRecord | null>(null);
  const [viewRecord, setViewRecord] = useState<PunchRecord | null>(null);
  const [regularizeReason, setRegularizeReason] = useState('');
  const [adjustedInTime, setAdjustedInTime] = useState('09:30 AM');
  const [adjustedOutTime, setAdjustedOutTime] = useState('06:30 PM');
  const [overrideStatus, setOverrideStatus] = useState('Regularized');
  const [regularizeError, setRegularizeError] = useState('');
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const isAttendanceShimmer = useFilterShimmer([statusFilter, deviceFilter, regFilter, searchQuery, dateRange.start, dateRange.end, activeBranchId]);

  const openRegularizeModal = (log: PunchRecord) => {
    setSelectedRecord(log);
    setAdjustedInTime(log.firstIn || '--');
    setAdjustedOutTime(log.lastOut || '--');
    setOverrideStatus('Regularized');
    setRegularizeReason('');
    setRegularizeError('');
  };

  const filteredLogs = useMemo(() => {
    // When filtering Pending regularizations, show across ALL dates so past-date requests are immediately visible
    const sourceLogs =
      regFilter === 'Pending'
        ? punchLogs.filter(
            (p) =>
              (activeBranchId === 'all' || p.branchId === activeBranchId) &&
              p.regularization?.status === 'Pending'
          )
        : branchScopedLogs;

    return sourceLogs.filter((log) => {
      if (statusFilter!== 'all' && log.status!== statusFilter) return false;
      if (deviceFilter!== 'all' && log.deviceType!== deviceFilter) return false;
      if (regFilter === 'Pending' && log.regularization?.status!== 'Pending') return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          log.name.toLowerCase().includes(query) ||
          log.employeeCode.toLowerCase().includes(query) ||
          log.department.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [branchScopedLogs, punchLogs, activeBranchId, statusFilter, deviceFilter, regFilter, searchQuery]);

  const handleReviewAction = async (decision: 'Approved' | 'Rejected') => {
    if (!selectedRecord) return;
    const reasonCheck = validateRequiredText(regularizeReason, 'Admin Remarks / Justification', 4, 250);
    if (!reasonCheck.isValid) {
      setRegularizeError(reasonCheck.message);
      showToast(reasonCheck.message, 'warning');
      return;
    }

    try {
      const res = await reviewRegularizationApi({
        id: selectedRecord.id,
        decision,
        ...(decision === 'Approved'
          ? {
              adjustedFirstIn: adjustedInTime.trim(),
              adjustedLastOut: adjustedOutTime.trim(),
              overrideStatus,
            }
          : {}),
        reviewRemarks: regularizeReason.trim(),
      }).unwrap();
      setSelectedRecord(null);
      setRegularizeReason('');
      showToast(res?.message || `Regularization ${decision.toLowerCase()} for ${selectedRecord.name}.`, decision === 'Approved' ? 'success' : 'info');
      void refetchLogs();
    } catch (err: any) {
      const msg = err?.data?.message || 'Unable to save regularization review.';
      setRegularizeError(msg);
      showToast(msg, 'error');
    }
  };

  const cleanBranchTitle = String(activeBranch.name || '').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim();

  return (
    <div className="container-fluid py-3 px-2 px-md-4">
      {/* 1. Top Header */}
      <div className="row align-items-center justify-content-between g-3 mb-4">
        <div className="col-12 col-md-auto">
          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
            <span className="badge rounded-pill bg-theme-1-subtle text-theme-1 border px-3 py-1">
              <i className="bi bi-clock-history me-1"></i>
              {cleanBranchTitle || activeBranch.name}
            </span>
            <span className="text-secondary small">
              &bull; Shift: {policy.shiftStartFormatted}&ndash;{policy.shiftEndFormatted} ({policy.graceMinutes}m Grace &bull; {policy.lunchAllowanceMinutes}m Lunch)
            </span>
          </div>
          <h3 className="mb-0 fw-bold">Daily Attendance &amp; Regularization Queue</h3>
          <p className="text-secondary small mb-0">
            Live biometric punch logs, lunch/courier gate breaks, late cycle tracking, and HR regularization approvals
          </p>
        </div>

        {/* Action Buttons + Top Dashboard DateRangePicker */}
        <div className="col-12 col-md-auto d-flex flex-wrap align-items-center gap-2">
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
            className="btn btn-outline-success btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-2 fw-semibold shadow-sm"
            onClick={() => setExportModalOpen(true)}
          >
            <i className="bi bi-file-earmark-excel-fill text-success"></i>
            <span>Export Timesheet</span>
          </button>
          <button
            type="button"
            className="btn btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-2 shadow-sm text-white fw-semibold"
            style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              border: 'none',
            }}
            onClick={() => {
              refetchLogs();
              showToast('Biometric Gateway synced with system live stream!', 'success', 'Sync Complete');
            }}
          >
            <i className="bi bi-arrow-repeat"></i>
            <span>Refresh Live Feed</span>
          </button>
        </div>
      </div>

      {/* Pending Regularization Banner Alert */}
      {metrics.pendingRegCount > 0 && (
        <div className="alert alert-warning rounded-4 border-0 shadow-sm d-flex align-items-center justify-content-between gap-2 mb-4 py-2.5 px-3 flex-wrap">
          <div className="d-flex align-items-center gap-2 small">
            <i className="bi bi-bell-fill text-warning fs-5"></i>
            <span>
              <strong>{metrics.pendingRegCount} Regularization Request(s)</strong> pending approval from staff (Missed Punch / Late Waiver / Courier Duty).
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-warning text-dark fw-bold rounded-pill px-3"
            onClick={() => setRegFilter(regFilter === 'Pending' ? 'all' : 'Pending')}
          >
            {regFilter === 'Pending' ? 'Show All Records' : `Review Pending (${metrics.pendingRegCount})`}
          </button>
        </div>
      )}

      {/* 2. KPI Metrics Bar */}
      {isLoadingLogs || isFetchingLogs || isAttendanceShimmer ? (
        <KpiRowSkeleton count={4} />
      ) : (
      <div className="row g-3 g-xl-4 mb-4 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Active / Present
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">
                  {metrics.presentToday} <small className="fs-6 fw-normal text-success">({metrics.presentPct}%)</small>
                </h2>
              </div>
              <div className="kpi-icon-avatar bg-success-subtle rounded-3 flex-shrink-0">
                <Icon3D name="check" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-success-subtle text-success small px-2">On Duty</span>
              <span className="text-secondary small" style={{ fontSize: '11.5px' }}>
                Total: {metrics.totalStaff} Logs
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Late Marks
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{metrics.lateMarks} Logs</h2>
              </div>
              <div className="kpi-icon-avatar bg-warning-subtle rounded-3 flex-shrink-0">
                <Icon3D name="clock" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-warning-subtle text-warning small px-2">
                {metrics.lateMarks > 0 ? 'Grace Exceeded' : 'On Schedule'}
              </span>
              <span className="text-secondary small" style={{ fontSize: '11.5px' }}>
                {policy.lateMarksPerHalfDay} Lates = Half Day
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Pending Approvals
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{metrics.pendingRegCount} Requests</h2>
              </div>
              <div className="kpi-icon-avatar bg-info-subtle rounded-3 flex-shrink-0">
                <Icon3D name="clipboard" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-info-subtle text-info small px-2">Regularization</span>
              <span className="text-secondary small" style={{ fontSize: '11.5px' }}>
                {metrics.pendingRegCount > 0 ? 'Needs HR Review' : 'All Cleared'}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Half Day / Missed
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{metrics.missingOrHalf} Flags</h2>
              </div>
              <div className="kpi-icon-avatar bg-danger-subtle rounded-3 flex-shrink-0">
                <Icon3D name="warning" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-danger-subtle text-danger small px-2">
                {metrics.missingOrHalf > 0 ? 'Audit Needed' : 'Clean Roster'}
              </span>
              <span className="text-secondary small" style={{ fontSize: '11.5px' }}>Short / Missed Outs</span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 3. Filters Bar */}
      <div className="card adminuiux-card glass-card p-3 rounded-4 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary border-end-0">
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control bg-body-tertiary border-start-0 ps-0 shadow-none"
                placeholder="Search employee name, code, or dept..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="col-4 col-md-2">
            <select className="form-select bg-body-tertiary shadow-none" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="On Time">On Time</option>
              <option value="Late Mark">Late Mark</option>
              <option value="Half Day">Half Day</option>
              <option value="Missed Out">Missed Out</option>
              <option value="Regularized">Regularized</option>
              <option value="On Leave">On Leave</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <div className="col-4 col-md-2">
            <select className="form-select bg-body-tertiary shadow-none" value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)}>
              <option value="all">All Devices</option>
              <option value="Biometric Gate">Biometric Gate</option>
              <option value="Mobile GPS Punch">Mobile GPS Punch</option>
              <option value="Web Portal">Web Portal</option>
            </select>
          </div>

          <div className="col-4 col-md-2">
            <select className="form-select bg-body-tertiary shadow-none" value={regFilter} onChange={(e) => setRegFilter(e.target.value)}>
              <option value="all">All Requests</option>
              <option value="Pending">Pending Approval ({metrics.pendingRegCount})</option>
            </select>
          </div>

          <div className="col-12 col-md-2 text-md-end d-flex align-items-center justify-content-between justify-content-md-end gap-2 text-nowrap">
            <span className="small text-secondary">
              <strong>{filteredLogs.length}</strong> Records
            </span>
            {(searchQuery || statusFilter!== 'all' || deviceFilter!== 'all' || regFilter!== 'all' || dateRange.start !== todayIso || dateRange.end !== todayIso) && (
              <button
                type="button"
                className="btn btn-sm btn-link text-theme-1 p-0 text-decoration-none"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setDeviceFilter('all');
                  setRegFilter('all');
                  setDateRange({ start: todayIso, end: todayIso });
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Table */}
      <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 ws-table-centered">
            <thead>
              <tr className="border-bottom text-secondary small strict-nowrap">
                <th scope="col">Staff Member</th>
                <th scope="col">Date &amp; Branch</th>
                <th scope="col">In / Out</th>
                <th scope="col">Net Work</th>
                <th scope="col">Lunch / Courier</th>
                <th scope="col">Status</th>
                <th scope="col">Regularization</th>
                <th scope="col" className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingLogs || isFetchingLogs || isAttendanceShimmer ? (
                <TableRowsSkeleton rows={5} cols={8} />
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-clock-history fs-3 d-block mb-2 text-muted"></i>
                      <div className="fw-semibold">No attendance records found for these filters.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="strict-nowrap">
                    <td>
                      <div className="d-flex align-items-center gap-2.5">
                        <img
                          src={log.avatar}
                          alt=""
                          className="rounded-circle object-fit-cover border flex-shrink-0"
                          style={{ width: '36px', height: '36px' }}
                        />
                        <div>
                          <div className="fw-bold small text-body">{log.name}</div>
                          <span className="text-secondary small" style={{ fontSize: '11px' }}>
                            {log.employeeCode} &bull; {log.department}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="fw-semibold small text-body">{log.date ? formatDateDDMMYY(log.date) : 'Today'}</div>
                      <span className="text-secondary small" style={{ fontSize: '11px' }}>{log.branchName}</span>
                    </td>

                    <td>
                      <div className="small text-body fw-semibold tabular-nums">
                        <i className="bi bi-box-arrow-in-right text-success me-1"></i>
                        {log.firstIn}
                      </div>
                      <div className="small text-secondary tabular-nums" style={{ fontSize: '11px' }}>
                        Out: {log.lastOut}
                      </div>
                    </td>

                    <td>
                      <span className="badge bg-body-tertiary text-body border tabular-nums px-2.5 py-1 small">
                        {log.totalHours}
                      </span>
                    </td>

                    <td className="small text-secondary">
                      <div>L: {log.lunchMinutes}m &bull; Q: {log.quickExitMinutes}m</div>
                      {log.excessBreakMinutes > 0 && (
                        <small className="text-danger fw-semibold">-{log.excessBreakMinutes}m excess</small>
                      )}
                    </td>

                    <td>
                      <span className={`badge rounded-pill px-2.5 py-1 small ${log.statusBadge}`}>
                        {log.status} {log.lateMins > 0 ? `(${log.lateMins}m)` : ''}
                      </span>
                    </td>

                    <td>
                      {log.regularization && log.regularization.status!== 'None' ? (
                        <div>
                          <span
                            className={`badge rounded-pill px-2.5 py-0.5 small ${
                              log.regularization.status === 'Pending'
                                ? 'bg-warning-subtle text-warning'
                                : log.regularization.status === 'Approved'
                                ? 'bg-success-subtle text-success'
                                : 'bg-danger-subtle text-danger'
                            }`}
                          >
                            {log.regularization.status}
                          </span>
                          {log.regularization.requestType && (
                            <div className="text-secondary mt-0.5" style={{ fontSize: '10.5px' }}>
                              {log.regularization.requestType}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-secondary small">&mdash;</span>
                      )}
                    </td>

                    <td className="text-end">
                      {(() => {
                        const isSelfRow = Boolean(currentUser?.employeeCode && log.employeeCode === currentUser.employeeCode);
                        const isBlockedForBranchAdmin =
                          currentUser?.role === 'branch_admin' && log.applicantRole === 'branch_admin';
                        const regStatus = log.regularization?.status;
                        if (regStatus === 'Approved' || regStatus === 'Rejected') {
                          return (
                            <button
                              type="button"
                              className={`btn btn-sm rounded-2 px-2.5 py-1 small fw-semibold ${
                                regStatus === 'Approved' ? 'btn-outline-success' : 'btn-outline-danger'
                              }`}
                              onClick={() => setViewRecord(log)}
                            >
                              <i className="bi bi-chat-left-text me-1"></i>
                              View Remark
                            </button>
                          );
                        }
                        if (log.isSynthetic) {
                          return (
                            <span className="badge rounded-pill bg-body-tertiary text-secondary border px-2.5 py-1 small">
                              {log.status === 'On Leave' ? 'On Leave' : 'Not Punched'}
                            </span>
                          );
                        }
                        if (isSelfRow || isBlockedForBranchAdmin) {
                          return (
                            <span className="badge rounded-pill bg-secondary-subtle text-secondary px-2.5 py-1 small">
                              {regStatus === 'Pending' ? 'Awaiting Super Admin' : 'Super Admin Only'}
                            </span>
                          );
                        }
                        return (
                          <button
                            type="button"
                            className={`btn btn-sm rounded-2 px-2.5 py-1 small ${
                              regStatus === 'Pending'
                                ? 'btn-warning text-dark fw-bold'
                                : 'btn-outline-primary'
                            }`}
                            onClick={() => openRegularizeModal(log)}
                          >
                            <i className="bi bi-pencil-square me-1"></i>
                            {regStatus === 'Pending' ? 'Review Request' : 'Adjust / Fix'}
                          </button>
                        );
                      })()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Admin Regularize / Review Modal */}
      {selectedRecord && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '540px' }}>
            <div className="modal-content worksync-modal">
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-clock-history fs-5"></i>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="modal-title fw-bold mb-0 text-body">Attendance Regularization Review</h5>
                      <span className="badge rounded-pill bg-warning-subtle text-warning small px-2 py-0.5 fw-bold">
                        {selectedRecord.employeeCode}
                      </span>
                    </div>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      {selectedRecord.name} &bull; {formatDateDDMMYY(selectedRecord.date)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => { setSelectedRecord(null); setRegularizeError(''); }}
                ></button>
              </div>

              <div className="modal-body">
                {selectedRecord.regularization?.status === 'Pending' && (
                  <div className="alert alert-info py-2 px-3 small rounded-3 mb-3">
                    <strong>Employee Request ({selectedRecord.regularization.requestType}):</strong>{' '}
                    {selectedRecord.regularization.reason}
                  </div>
                )}

                {regularizeError && (
                  <div className="alert alert-danger py-2 px-3 small rounded-3 d-flex align-items-center gap-2 mb-3">
                    <i className="bi bi-exclamation-circle-fill"></i>
                    <span>{regularizeError}</span>
                  </div>
                )}

                <div className="modal-section-card mb-3">
                  <div className="row g-3 align-items-end">
                    <div className="col-12 col-sm-3">
                      <label className="form-label text-nowrap">In-Time (Locked)</label>
                      <input
                        type="text"
                        className="form-control bg-body-tertiary text-secondary"
                        value={adjustedInTime}
                        readOnly
                      />
                    </div>
                    <div className="col-12 col-sm-4">
                      <label className="form-label text-nowrap">Out-Time (Locked)</label>
                      <input
                        type="text"
                        className="form-control bg-body-tertiary text-secondary"
                        value={adjustedOutTime}
                        readOnly
                      />
                    </div>
                    <div className="col-12 col-sm-5">
                      <label className="form-label text-nowrap">Final Status</label>
                      <select
                        className="form-select"
                        style={{ paddingRight: '2.25rem', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}
                        value={overrideStatus}
                        onChange={(e) => setOverrideStatus(e.target.value)}
                      >
                        <option value="Regularized">Regularized (No Deduction)</option>
                        <option value="On Time">On Time</option>
                        <option value="Half Day">Half Day</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </div>
                  </div>
                  <small className="text-secondary d-block mt-2" style={{ fontSize: '11.5px' }}>
                    <i className="bi bi-shield-check text-success me-1"></i>
                    Date &amp; recorded punch timings are locked. Choose <strong>Final Status</strong> and add your remarks below — monthly attendance &amp; salary calculate directly from it.
                  </small>
                </div>

                <div className="modal-section-card mb-0">
                  <label className="form-label">HR / Admin Remarks *</label>
                  <textarea
                    className={`form-control ${regularizeError.toLowerCase().includes('remarks') ? 'is-invalid' : ''}`}
                    rows={3}
                    placeholder="e.g. Verified client courier receipt / Approved Missed Out waiver"
                    value={regularizeReason}
                    onChange={(e) => { setRegularizeReason(e.target.value); setRegularizeError(''); }}
                  />
                </div>
              </div>

              <div className="modal-footer d-flex align-items-center justify-content-between gap-2">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => { setSelectedRecord(null); setRegularizeError(''); }}
                  disabled={isReviewing}
                >
                  Cancel
                </button>
                <div className="d-flex align-items-center gap-2">
                  {selectedRecord.regularization?.status === 'Pending' && (
                    <button
                      type="button"
                      className="btn btn-outline-danger rounded-3 px-3 fw-semibold"
                      disabled={isReviewing}
                      onClick={() => handleReviewAction('Rejected')}
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    disabled={isReviewing}
                    onClick={() => handleReviewAction('Approved')}
                  >
                    {isReviewing ? <ButtonSpinner label="Saving..." /> : (
                      <>
                        <i className="bi bi-check-lg fs-6"></i>
                        <span>Approve &amp; Save</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Export Attendance Timesheet Modal */}
      {/* 6. Admin View Reviewed Regularization Details Modal */}
      {viewRecord && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '520px' }}>
            <div className="modal-content worksync-modal">
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <h5 className="modal-title fw-bold mb-0 text-body">Regularization Details</h5>
                    <span
                      className={`badge rounded-pill px-2.5 py-1 small fw-semibold ${
                        viewRecord.regularization?.status === 'Approved'
                          ? 'bg-success-subtle text-success'
                          : 'bg-danger-subtle text-danger'
                      }`}
                    >
                      {viewRecord.regularization?.status}
                    </span>
                  </div>
                  <p className="text-secondary small mb-0 mt-0.5" style={{ fontSize: '12px' }}>
                    {viewRecord.name} ({viewRecord.employeeCode}) &bull; {formatDateDDMMYY(viewRecord.date)} &bull;{' '}
                    {viewRecord.regularization?.requestType || 'Regularization'}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setViewRecord(null)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-2 mb-3">
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <div className="text-secondary" style={{ fontSize: '11px' }}>Recorded In</div>
                      <div className="fw-bold text-body small">{viewRecord.firstIn}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <div className="text-secondary" style={{ fontSize: '11px' }}>Recorded Out</div>
                      <div className="fw-bold text-body small">{viewRecord.lastOut}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                      <div className="text-secondary" style={{ fontSize: '11px' }}>Final Status</div>
                      <div className="fw-bold text-body small">{viewRecord.status}</div>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary text-uppercase mb-1">
                    Employee Justification
                  </label>
                  <div className="p-3 rounded-3 bg-body-tertiary border text-body small" style={{ whiteSpace: 'pre-wrap' }}>
                    {viewRecord.regularization?.reason || 'No justification recorded.'}
                  </div>
                </div>

                <div>
                  <label className="form-label small fw-bold text-secondary text-uppercase mb-1">
                    HR / Admin Remark
                  </label>
                  <div
                    className={`p-3 rounded-3 border small ${
                      viewRecord.regularization?.status === 'Rejected'
                        ? 'bg-danger-subtle border-danger-subtle text-danger'
                        : 'bg-success-subtle border-success-subtle text-body'
                    }`}
                    style={{ whiteSpace: 'pre-wrap' }}
                  >
                    <div>
                      {viewRecord.regularization?.reviewRemarks ||
                        (viewRecord.regularization?.status === 'Rejected'
                          ? 'Request rejected by HR/Admin.'
                          : 'Verified & Approved')}
                    </div>
                    {viewRecord.regularization?.reviewedBy && (
                      <div className="text-secondary mt-2 fw-semibold" style={{ fontSize: '11.5px' }}>
                        Reviewed by: {viewRecord.regularization.reviewedBy}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => setViewRecord(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ExportTimesheetModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        allRows={punchLogs
          .filter((l) => activeBranchId === 'all' || l.branchId === activeBranchId)
          .map((l) => ({
          employeeCode: l.employeeCode,
          employeeName: l.name,
          branchName: l.branchName,
          date: l.date,
          firstIn: l.firstIn,
          lastOut: l.lastOut,
          hours: l.totalHours,
          lunchMinutes: l.lunchMinutes,
          quickExitMinutes: l.quickExitMinutes,
          excessBreakMinutes: l.excessBreakMinutes,
          status: l.status,
          terminal: l.deviceType,
          regStatus: l.regularization?.status || 'None',
        }))}
        defaultMonth={new Date().toISOString().slice(0, 7)}
        titlePrefix="WORKSYNC ENTERPRISE HRMS — BRANCH ATTENDANCE SHEET"
        subtitleBuilder={(m) =>
          `Branch Scope: ${activeBranch.name} | Shift Policy: ${policy.shiftStartFormatted} - ${policy.shiftEndFormatted} | Month: ${m}`
        }
        fileNamePrefix={`Attendance_${activeBranch.code || 'ALL'}`}
        includeEmployeeCols
        summaryStats={[
          { label: 'Total Records', value: String(metrics.totalStaff) },
          { label: 'Present / Late', value: `${metrics.presentToday} (${metrics.presentPct}%)` },
          { label: 'Late Marks', value: String(metrics.lateMarks) },
          { label: 'Pending Regs', value: String(metrics.pendingRegCount) },
        ]}
        onExported={(msg) => showToast(msg, 'success', 'Excel Ready')}
      />
    </div>
  );
};

export default CompanyUserRoles;
