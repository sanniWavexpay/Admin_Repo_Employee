import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAppSelector } from '../store';
import WorkforceAttendanceChart from '../components/charts/WorkforceAttendanceChart';
import DoughnutChart from '../components/charts/DoughnutChart';
import DateRangePicker from '../components/DateRangePicker';
import Icon3D from '../components/Icon3D';
import CommentTooltip from '../components/CommentTooltip';
import { formatDateDDMMYY } from '../utils/validators';
import {
  useGetEmployeesQuery,
  useGetPunchLogsQuery,
  useGetAttendancePolicyQuery,
  useGetLeavesQuery,
  useGetLoansQuery,
  useGetHolidaysQuery,
  useConfirmHolidayMutation,
  useUpdateLeaveStatusMutation,
} from '../store/api/apiSlice';
import { useToast } from '../contexts/ToastContext';
import { PageLoader } from '../components/ThemeLoader';
import { KpiRowSkeleton, TableRowsSkeleton, CardListSkeleton, SkeletonBlock } from '../components/Skeleton';
import { useFilterShimmer } from '../hooks/useFilterShimmer';

interface LeaveApplication {
  id: string;
  employeeName: string;
  avatar: string;
  role: string;
  leaveType: string;
  typeBadgeClass: string;
  duration: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  branchId: string;
}

// Live data loaded from MongoDB via RTK Query hooks below (no hardcoded arrays)

const Dashboard: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  // Today's local date (YYYY-MM-DD) so "Today's Live Punch" never mixes historical dates
  const todayLocalDate = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const [chartRange, setChartRange] = useState<{ start: string; end: string }>({
    start: todayLocalDate,
    end: todayLocalDate,
  });

  // Live MongoDB Atlas RTK Query Hooks
  const { data: employeesData, isLoading: isLoadingEmp } = useGetEmployeesQuery(activeBranchId === 'all' ? undefined : { branchId: activeBranchId });
  const { data: punchLogsData, isLoading: isLoadingPunch } = useGetPunchLogsQuery(
    activeBranchId === 'all'
      ? { date: todayLocalDate }
      : { branchId: activeBranchId, date: todayLocalDate }
  );
  const { data: allPunchLogsData } = useGetPunchLogsQuery(
    activeBranchId === 'all' ? undefined : { branchId: activeBranchId }
  );
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: leavesApiData, refetch: refetchLeaves } = useGetLeavesQuery();
  const { data: loansData } = useGetLoansQuery();
  const { data: holidaysData, refetch: refetchHolidays } = useGetHolidaysQuery({
    branchId: currentUser?.role === 'super_admin' ? activeBranchId : (currentUser?.branchId || activeBranchId || 'all'),
  });
  const [confirmHolidayApi] = useConfirmHolidayMutation();
  const [updateLeaveStatusApi] = useUpdateLeaveStatusMutation();

  const [localLeaves, setLocalLeaves] = useState<LeaveApplication[]>([]);

  const isHQ = activeBranchId === 'mum_01';
  const isBLR = activeBranchId === 'blr_01';
  const isDEL = activeBranchId === 'del_01';
  const isPUN = activeBranchId === 'pun_01';
  const effectiveBranchId = currentUser?.role === 'branch_admin' ? (currentUser?.branchId || activeBranchId) : activeBranchId;
  const isAll = effectiveBranchId === 'all' && currentUser?.role === 'super_admin';

  // Dynamic Headcount calculation strictly from database
  const headcount = useMemo(() => {
    if (employeesData && employeesData.data) {
      if (isAll) return employeesData.data.length;
      return employeesData.data.filter((e: any) => e.branchId === effectiveBranchId).length;
    }
    return 0;
  }, [employeesData, isAll, effectiveBranchId]);

  // Dynamic Punches directly from MongoDB (filtered by selected DateRangePicker)
  const visiblePunches = useMemo(() => {
    const rawLogs: any[] = allPunchLogsData?.data || punchLogsData?.data || [];
    const filtered = rawLogs.filter((p: any) => {
      if (!isAll && p.branchId !== effectiveBranchId) return false;
      const d = String(p.date || '').slice(0, 10);
      if (chartRange.start && d && d < chartRange.start) return false;
      if (chartRange.end && d && d > chartRange.end) return false;
      return true;
    });
    return filtered.slice(0, 30).map((p: any) => {
      const isIn =
        p.isClockedIn === true ||
        ['WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY'].includes(p.currentState) ||
        p.lastOut === 'Active on Duty';
      const isMissed = p.currentState === 'MISSED_OUT' || p.lastOut === 'Missed Punch-Out';
      const displayType = isIn ? 'Checked In' : isMissed ? 'Missed Out' : 'Clocked Out';
      const displayTime = isIn || isMissed
        ? (p.firstIn || '--')
        : ((p.lastOut && p.lastOut !== 'Active on Duty' ? p.lastOut : p.firstIn) || '--');

      return {
        name: p.name,
        date: p.date,
        time: displayTime,
        timeNote: p.lateMins ? `${p.lateMins}m Late` : undefined,
        type: displayType,
        status: p.status || 'On Time',
        badge: p.statusBadge || (p.status === 'Late Mark' ? 'bg-warning-subtle text-warning' : 'bg-success-subtle text-success'),
        avatar: p.avatar || '/assets/img/modern-ai-image/user-1.jpg',
        branchId: p.branchId,
      };
    });
  }, [allPunchLogsData, punchLogsData, isAll, effectiveBranchId, chartRange]);

  // Dynamic Present Count directly from DB (filtered by selected DateRangePicker)
  const presentCount = useMemo(() => {
    const rawLogs: any[] = allPunchLogsData?.data || punchLogsData?.data || [];
    const filtered = rawLogs.filter((p: any) => {
      if (!isAll && p.branchId !== effectiveBranchId) return false;
      const d = String(p.date || '').slice(0, 10);
      if (chartRange.start && d && d < chartRange.start) return false;
      if (chartRange.end && d && d > chartRange.end) return false;
      return ['On Time', 'Late Mark', 'Present', 'Half Day', 'Regularized', 'Holiday Work'].includes(p.status);
    });
    const uniqueEmps = new Set(filtered.map((p: any) => String(p.employeeCode || p.userId || p.name)));
    return uniqueEmps.size;
  }, [allPunchLogsData, punchLogsData, isAll, effectiveBranchId, chartRange]);

  // Dynamic Leaves directly from DB (filtered by branch & DateRangePicker)
  const visibleLeaves = useMemo(() => {
    if (leavesApiData && leavesApiData.data && leavesApiData.data.length > 0) {
      const mapped = leavesApiData.data
        .filter((l: any) => {
          if (!isAll && l.branchId !== effectiveBranchId) return false;
          const s = String(l.startDate || '').slice(0, 10);
          const e = String(l.endDate || l.startDate || '').slice(0, 10);
          if (chartRange.start && e && e < chartRange.start) return false;
          if (chartRange.end && s && s > chartRange.end) return false;
          return true;
        })
        .map((l: any) => ({
          id: l._id || l.id,
          employeeCode: l.employeeCode || '',
          employeeName: l.name,
          avatar: l.avatar || '/assets/img/modern-ai-image/user-2.jpg',
          role: l.department || 'Specialist',
          leaveType: l.leaveType,
          typeBadgeClass: l.typeBadge || 'bg-primary-subtle text-primary',
          duration: `${formatDateDDMMYY(l.startDate)} – ${formatDateDDMMYY(l.endDate)}`,
          days: l.days || 1,
          reason: l.reason,
          status: l.status as LeaveApplication['status'],
          branchId: l.branchId,
        }));
      return mapped;
    }
    return [];
  }, [leavesApiData, isAll, effectiveBranchId, chartRange]);

  const onLeaveCount = useMemo(() => {
    return new Set(
      visibleLeaves
        .filter((l) => l.status === 'Approved')
        .map((l: any) => String(l.employeeCode || l.employeeName).trim())
    ).size;
  }, [visibleLeaves]);
  const pendingLeavesCount = visibleLeaves.filter((l) => l.status === 'Pending').length;

  // Dynamic Loans & Advances strictly from DB (filtered by branch & DateRangePicker)
  const scopedLoans = useMemo(() => {
    const raw: any[] = loansData?.data || [];
    const toIsoDate = (val: any): string => {
      const s = String(val || '').trim();
      if (!s || s === 'Pending') return '';
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
      const dm = s.match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/);
      if (dm) {
        const year = dm[3].length === 2 ? `20${dm[3]}` : dm[3];
        return `${year}-${dm[2]}-${dm[1]}`;
      }
      const parsed = dayjs(s);
      return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
    };
    return raw.filter((l: any) => {
      if (!isAll && l.branchId !== effectiveBranchId) return false;
      const d = toIsoDate(l.disbursedDate) || toIsoDate(l.createdAt);
      if (chartRange.start || chartRange.end) {
        if (!d) return l.status === 'Pending';
        if (chartRange.start && d < chartRange.start) return false;
        if (chartRange.end && d > chartRange.end) return false;
      }
      return true;
    });
  }, [loansData, isAll, effectiveBranchId, chartRange]);

  const loansAmount = useMemo(() => {
    const disbursedLoans = scopedLoans.filter((l: any) => l.status === 'Active' || l.status === 'Settled');
    if (disbursedLoans.length > 0) {
      const total = disbursedLoans.reduce((acc: number, l: any) => acc + (l.principalAmount || 0), 0);
      return `₹${(total / 100000).toFixed(2)} L`;
    }
    return '₹0.00 L';
  }, [scopedLoans]);

  const loansEmiCount = useMemo(() => {
    return scopedLoans.filter((l: any) => l.status === 'Active').length;
  }, [scopedLoans]);

  const loansMonthlyEmi = useMemo(() => {
    const activeLoans = scopedLoans.filter((l: any) => l.status === 'Active');
    if (activeLoans.length === 0) return '₹0 EMI';
    const sum = activeLoans.reduce((acc: number, l: any) => acc + (l.monthlyEMI || 0), 0);
    return `₹${sum.toLocaleString('en-IN')} EMI`;
  }, [scopedLoans]);

  const handleLeaveAction = async (id: string, action: 'Approved' | 'Rejected') => {
    try {
      await updateLeaveStatusApi({ id, status: action }).unwrap();
      await refetchLeaves();
      setLocalLeaves((prev) =>
        prev.map((item) => (item.id === id ? {...item, status: action } : item))
      );
      showToast(`Leave request marked as ${action}!`, action === 'Approved' ? 'success' : 'info', 'Leave Updated');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to update leave status.', 'error', 'Action Failed');
    }
  };

  const isDashboardShimmer = useFilterShimmer([activeBranchId, chartRange.start, chartRange.end]);

  if (isLoadingEmp && isLoadingPunch) {
    return (
      <div className="container-fluid py-3 px-2 px-md-4">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex flex-column gap-2">
            <SkeletonBlock width={260} height={26} radius={8} />
            <SkeletonBlock width={340} height={13} radius={6} />
          </div>
          <SkeletonBlock width={200} height={38} radius={10} />
        </div>
        <KpiRowSkeleton count={4} />
        <div className="row g-3 g-xl-4">
          <div className="col-12 col-xl-8">
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4">
              <SkeletonBlock width={180} height={18} radius={6} className="mb-3" />
              <CardListSkeleton rows={5} />
            </div>
          </div>
          <div className="col-12 col-xl-4">
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4">
              <SkeletonBlock width={160} height={18} radius={6} className="mb-3" />
              <CardListSkeleton rows={5} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3 px-2 px-md-4">
      {/* 1. Header Bar: Dynamic Branch Badge & Greeting */}
      <div className="row align-items-center justify-content-between g-3 mb-4">
        <div className="col-12 col-md-auto">
          <div className="d-flex align-items-center gap-2 mb-1 text-nowrap">
            <span className="badge rounded-pill bg-theme-1-subtle text-theme-1 border px-3 py-1 text-nowrap">
              <i className="bi bi-buildings-fill me-1"></i>
              {activeBranch.name}
            </span>
            <span className="badge rounded-pill bg-body-tertiary text-body border px-2.5 py-1 text-nowrap">
              <i className="bi bi-calendar3 me-1 text-theme-1"></i>
              {formatDateDDMMYY(new Date())}
            </span>
            <span className="text-secondary small text-nowrap">&bull; Real-time Workforce</span>
          </div>
          <h3 className="mb-0 fw-bold text-nowrap">
            Welcome back, <span className="text-theme-1">{currentUser?.name || 'Administrator'}</span>! 👋
          </h3>
          <p className="text-secondary small mb-0">
            Live workforce attendance, pending approvals, and department analytics live
          </p>
        </div>

        {/* Date Filter & Fast Action */}
        <div className="col-12 col-md-auto d-flex flex-wrap align-items-center gap-2 text-nowrap">
          <DateRangePicker
            onApply={(s, e) =>
              setChartRange({
                start: s ? s.format('YYYY-MM-DD') : '',
                end: e ? e.format('YYYY-MM-DD') : '',
              })
            }
          />
        </div>
      </div>

      {/* 7-Day Advance Holiday Confirmation Prompt (Admin / Branch Admin) */}
      {(() => {
        const list: any[] = Array.isArray(holidaysData?.data) ? holidaysData.data : [];
        const todayDate = new Date();
        const todayIso = todayDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const weekLater = new Date(todayDate.getTime() + 7 * 86400000).toLocaleDateString('en-CA', {
          timeZone: 'Asia/Kolkata',
        });
        const pendingUpcoming = list.filter(
          (h) =>
            h.approvalStatus === 'Pending_Review' &&
            h.isoDate &&
            h.isoDate >= todayIso &&
            h.isoDate <= weekLater &&
            (currentUser?.role === 'super_admin' || h.branchId === currentUser?.branchId)
        );
        if (pendingUpcoming.length === 0) return null;
        return (
          <div className="d-flex flex-column gap-2 mb-3">
            {pendingUpcoming.map((h) => (
              <div
                key={h._id || h.id}
                className="alert alert-warning rounded-4 border-0 shadow-sm mb-0 d-flex align-items-center justify-content-between flex-wrap gap-3"
              >
                <div className="d-flex align-items-center gap-2.5">
                  <i className="bi bi-calendar-check-fill fs-4 text-warning"></i>
                  <div>
                    <strong className="d-block">
                      Holiday Confirmation Required: {h.name} ({formatDateDDMMYY(h.isoDate || h.date)})
                    </strong>
                    <span className="small">
                      Within next 7 days ({h.branches || 'Regional'}). Agree to grant holiday or cancel to keep as working day.
                    </span>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
                    onClick={async () => {
                      await confirmHolidayApi({ id: h._id || h.id, decision: 'Confirmed' }).unwrap();
                      await refetchHolidays();
                      showToast(`${h.name} confirmed as Holiday!`, 'success');
                    }}
                  >
                    <i className="bi bi-check-lg me-1"></i>Agree &amp; Confirm
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold"
                    onClick={async () => {
                      await confirmHolidayApi({ id: h._id || h.id, decision: 'Cancelled' }).unwrap();
                      await refetchHolidays();
                      showToast(`${h.name} marked as Working Day.`, 'info');
                    }}
                  >
                    Cancel (Working Day)
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Holiday Spotlight Banner */}
      {(() => {
        const list: any[] = (Array.isArray(holidaysData?.data) ? holidaysData.data : []).filter(
          (h: any) => !h.approvalStatus || h.approvalStatus === 'Confirmed'
        );
        if (list.length === 0) return null;
        const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const todayHol = list.find((h) => h.isoDate === todayIso);
        const upcomingHol =
          todayHol || list.find((h) => h.isoDate && h.isoDate >= todayIso) || list[0];
        if (!upcomingHol) return null;
        const isToday = Boolean(todayHol);
        const isNational = upcomingHol.branchId === 'all' || !upcomingHol.branchId;
        return (
          <div
            className="rounded-4 p-3 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-3 shadow-sm"
            style={{
              background: isToday
                ? 'linear-gradient(135deg, #059669 0%, #0D9488 100%)'
                : 'linear-gradient(135deg, rgba(13, 148, 136, 0.12) 0%, rgba(99, 102, 241, 0.10) 100%)',
              border: isToday ? 'none' : '1px solid rgba(13, 148, 136, 0.25)',
            }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: 42,
                  height: 42,
                  background: isToday ? 'rgba(255,255,255,0.2)' : '#0D9488',
                  color: '#FFFFFF',
                }}
              >
                <i className={`bi ${isToday ? 'bi-stars' : 'bi-calendar2-event'} fs-5`}></i>
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className={`badge rounded-pill ${isToday ? 'bg-white text-success' : 'bg-success-subtle text-success'} fw-bold`} style={{ fontSize: '10.5px' }}>
                    {isToday ? 'TODAY HOLIDAY' : 'UPCOMING HOLIDAY'}
                  </span>
                  <span className={`badge rounded-pill ${isToday ? 'bg-dark bg-opacity-25 text-white' : 'bg-primary-subtle text-primary'} fw-semibold`} style={{ fontSize: '10.5px' }}>
                    {isNational ? 'Pan-India (All Branches)' : upcomingHol.branches || activeBranch.name}
                  </span>
                </div>
                <h6 className={`fw-bold mb-0 mt-1 ${isToday ? 'text-white' : 'text-body'}`}>
                  {upcomingHol.name} &bull; {upcomingHol.date} ({upcomingHol.day})
                </h6>
              </div>
            </div>
            <Link
              to="/portal/holidays"
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${isToday ? 'btn-light text-success' : 'btn-outline-primary'}`}
            >
              Manage Holidays <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>
        );
      })()}

      {/* 2. Four Core Deep-Glass KPI Cards (Equal Height Single-Line Layout) */}
      {isDashboardShimmer ? (
        <KpiRowSkeleton count={4} />
      ) : (
      <div className="row g-3 g-xl-4 mb-4 align-items-stretch">
        {/* Card 1: Total Employees */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Total Employees
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{headcount.toLocaleString()}</h2>
              </div>
              <div className="kpi-icon-avatar bg-theme-1-subtle rounded-3 flex-shrink-0">
                <Icon3D name="team" size={30} />
              </div>
            </div>
            {/* Clean Single Line Footer */}
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-success-subtle text-success small px-2 strict-nowrap">
                <i className="bi bi-arrow-up-right me-1"></i>Live Sync
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                {activeBranch.city} Branch
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Today's Attendance */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Present Today
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">
                  {presentCount.toLocaleString()} <span className="fs-6 fw-normal text-success">({Math.round((presentCount / (headcount || 1)) * 100)}%)</span>
                </h2>
              </div>
              <div className="kpi-icon-avatar bg-success-subtle rounded-3 flex-shrink-0">
                <Icon3D name="clock" size={30} />
              </div>
            </div>
            {/* Clean Single Line Footer */}
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-warning-subtle text-warning small px-2 strict-nowrap">
                <i className="bi bi-clock-history me-1"></i>Biometric Live
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                Shift: {policyData?.data?.shiftStartFormatted || '09:30 AM'}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: On Leave & Approvals */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  On Leave Today
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{onLeaveCount}</h2>
              </div>
              <div className="kpi-icon-avatar bg-warning-subtle rounded-3 flex-shrink-0">
                <Icon3D name="calendar" size={30} />
              </div>
            </div>
            {/* Clean Single Line Footer */}
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-theme-1-subtle text-theme-1 small px-2 strict-nowrap">
                {pendingLeavesCount}&nbsp;Pending
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                Active Quotas
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Loans & EMI Recovery */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Loans &amp; Advances
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{loansAmount}</h2>
              </div>
              <div className="kpi-icon-avatar bg-danger-subtle rounded-3 flex-shrink-0">
                <Icon3D name="money" size={30} />
              </div>
            </div>
            {/* Clean Single Line Footer */}
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-danger-subtle text-danger small px-2 strict-nowrap">
                <i className="bi bi-receipt me-1"></i>{loansMonthlyEmi}
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                {loansEmiCount}&nbsp;Active&nbsp;EMIs
              </span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 3. Analytics Charts: Weekly Attendance Trends + Department Distribution */}
      <div className="row g-3 g-xl-4 mb-4">
        {/* Left: Interactive Workforce Attendance Analytics Chart */}
        <div className="col-12 col-lg-8">
          <div className="card adminuiux-card glass-card p-4 rounded-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 strict-nowrap">
                  <i className="bi bi-graph-up-arrow text-theme-1"></i>
                  Weekly Workforce Attendance Analytics
                </h5>
                <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                  Daily check-in rates, on-time arrivals, and leave status
                </p>
              </div>
            </div>

            {/* High-Precision Interactive Workforce Chart (Live MongoDB Data) */}
            <WorkforceAttendanceChart
              headcount={headcount}
              logs={allPunchLogsData?.data || punchLogsData?.data || []}
              leaves={
                isAll
                  ? leavesApiData?.data || []
                  : (leavesApiData?.data || []).filter((l: any) => l.branchId === activeBranchId)
              }
              startDate={chartRange.start || undefined}
              endDate={chartRange.end || undefined}
              height={240}
            />
          </div>
        </div>

        {/* Right: Department Distribution Donut Chart */}
        <div className="col-12 col-lg-4">
          <div className="card adminuiux-card glass-card p-4 rounded-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="badge rounded-pill bg-theme-1-subtle text-theme-1 small px-2 py-0.5 strict-nowrap" style={{ fontSize: '11px' }}>
                  Live Ratios
                </span>
              </div>
              <h5 className="fw-bold mb-1 d-flex align-items-center gap-2 strict-nowrap">
                <i className="bi bi-pie-chart-fill text-theme-1"></i>
                Department Distribution
              </h5>
              <p className="text-secondary small mb-3" style={{ fontSize: '12px' }}>
                Headcount ratio across core business verticals
              </p>

              {/* Donut Chart (Live Department Distribution across all branch headcount) */}
              {(() => {
                const rawEmps: any[] = employeesData?.data || [];
                const empList: any[] = isAll ? rawEmps : rawEmps.filter((e) => e.branchId === effectiveBranchId);

                const palette = ['#0d6efd', '#6610f2', '#198754', '#ffc107', '#dc3545', '#0dcaf0'];
                const counts: Record<string, number> = {};
                empList.forEach((e) => {
                  const dept = e.department || 'General';
                  counts[dept] = (counts[dept] || 0) + 1;
                });
                const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
                const total = Math.max(1, empList.length);
                const chartLabels = entries.length > 0 ? entries.map(([d]) => d) : ['No Staff'];
                const chartData =
                  entries.length > 0
                    ? entries.map(([, c]) => c)
                    : [0];
                const chartColors = chartLabels.map((_, idx) => palette[idx % palette.length]);

                return (
                  <>
                    <div style={{ height: '175px' }} className="position-relative d-flex align-items-center justify-content-center">
                      <DoughnutChart
                        data={chartData}
                        labels={chartLabels}
                        colors={chartColors}
                        height={175}
                        cutout="72%"
                        tooltipSuffix=" Staff"
                      />
                    </div>
                    <div className="mt-3 pt-3 border-top">
                      <div className="row g-2 small">
                        {entries.slice(0, 6).map(([dept, count], idx) => (
                          <div key={dept} className="col-6 d-flex align-items-center gap-2 strict-nowrap">
                            <span className="legend-dot" style={{ background: palette[idx % palette.length] }}></span>
                            <span className="text-secondary text-truncate">
                              {dept} ({count})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Leave Approvals Hub & Live Punch Stream */}
      <div className="row g-3 g-xl-4">
        {/* Left: Pending Leave Approvals Table */}
        <div className="col-12 col-xl-8">
          <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 h-100">
            <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
              <div className="text-start">
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 text-start">
                  <i className="bi bi-inbox-fill text-warning"></i>
                  <span>Leave Approval Hub</span>
                </h5>
                <p className="text-secondary small mb-0 text-start" style={{ fontSize: '12px' }}>
                  Review and act on employee leave requests (Live)
                </p>
              </div>
              <Link to="/app/company/leaves" className="text-theme-1 small text-decoration-none strict-nowrap flex-shrink-0">
                View All Inbox &rarr;
              </Link>
            </div>

            {/* Responsive Bounded Table */}
            <div className="table-responsive worksync-scroll-list">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr className="border-bottom text-secondary small">
                    <th scope="col" className="strict-nowrap">Employee</th>
                    <th scope="col" className="strict-nowrap">Leave Type</th>
                    <th scope="col" className="strict-nowrap">Duration</th>
                    <th scope="col" className="strict-nowrap">Reason</th>
                    <th scope="col" className="strict-nowrap">Status</th>
                    <th scope="col" className="text-end strict-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {isDashboardShimmer ? (
                    <TableRowsSkeleton rows={4} cols={6} />
                  ) : visibleLeaves.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-secondary py-4 small">
                        <i className="bi bi-inbox me-2"></i>No leave requests recorded for this branch.
                      </td>
                    </tr>
                  ) : (
                    visibleLeaves.map((leave: any) => (
                    <tr key={leave.id} className="strict-nowrap">
                      {/* Employee Avatar & Name */}
                      <td className="strict-nowrap">
                        <div className="d-flex align-items-center gap-2 strict-nowrap">
                          <img
                            src={leave.avatar}
                            alt=""
                            className="rounded-circle border object-fit-cover flex-shrink-0"
                            style={{ width: '34px', height: '34px' }}
                          />
                          <div className="strict-nowrap">
                            <div className="fw-semibold small strict-nowrap">{leave.employeeName}</div>
                            <span className="text-secondary strict-nowrap" style={{ fontSize: '11px' }}>{leave.role}</span>
                          </div>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td className="strict-nowrap">
                        <span className={`badge rounded-pill px-2.5 py-1 small strict-nowrap ${leave.typeBadgeClass || 'bg-primary-subtle text-primary'}`}>
                          {leave.leaveType}
                        </span>
                      </td>

                      {/* Date Duration */}
                      <td className="strict-nowrap">
                        <span className="small fw-medium strict-nowrap">
                          {leave.duration}&nbsp;({leave.days}&nbsp;Day{leave.days > 1 ? 's' : ''})
                        </span>
                      </td>

                      {/* Reason */}
                      <td style={{ maxWidth: '220px' }}>
                        <CommentTooltip
                          text={leave.reason}
                          maxWidth="210px"
                          className="small text-secondary"
                        />
                      </td>

                      {/* Status */}
                      <td className="strict-nowrap">
                        {leave.status === 'Pending' && (
                          <span className="badge rounded-pill bg-warning-subtle text-warning px-2.5 py-1 strict-nowrap">
                            Pending
                          </span>
                        )}
                        {leave.status === 'Approved' && (
                          <span className="badge rounded-pill bg-success-subtle text-success px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-check2 me-1"></i>Approved
                          </span>
                        )}
                        {leave.status === 'Rejected' && (
                          <span className="badge rounded-pill bg-danger-subtle text-danger px-2.5 py-1 strict-nowrap">
                            Rejected
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="text-end strict-nowrap">
                        {leave.status === 'Pending' ? (
                          <div className="d-flex align-items-center justify-content-end gap-1 strict-nowrap">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success px-2 py-1 rounded-2"
                              onClick={() => handleLeaveAction(leave.id, 'Approved')}
                              title="Approve Leave"
                            >
                              <i className="bi bi-check-lg"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger px-2 py-1 rounded-2"
                              onClick={() => handleLeaveAction(leave.id, 'Rejected')}
                              title="Reject Leave"
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </div>
                        ) : (
                          <span className="text-secondary small">&bull;&bull;&bull;</span>
                        )}
                      </td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Live Today's Punch Feed */}
        <div className="col-12 col-xl-4">
          <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                <div className="text-start">
                  <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 text-start">
                    <i className="bi bi-broadcast text-success"></i>
                    <span>Today's Live Punch</span>
                  </h5>
                  <p className="text-secondary small mb-3 text-start" style={{ fontSize: '12px' }}>
                    Latest employee check-in &amp; check-out events (Live)
                  </p>
                </div>
                <span className="live-dot-pulse flex-shrink-0 mt-1"></span>
              </div>

              {/* Feed items (Bounded Scrollable Container) */}
              <div className="punch-feed-list worksync-scroll-list">
                {isDashboardShimmer ? (
                  <CardListSkeleton rows={5} />
                ) : visiblePunches.length === 0 ? (
                  <div className="text-center text-secondary py-3 small">
                    <i className="bi bi-clock me-1"></i>No biometric logs recorded yet for this branch.
                  </div>
                ) : (
                  visiblePunches.map((punch: any, idx: number) => (
                  <div key={idx} className="d-flex align-items-center justify-content-between gap-2 p-2 mb-2 rounded-3 punch-feed-item border">
                    <div className="d-flex align-items-center gap-2 min-w-0 flex-grow-1">
                      <img
                        src={punch.avatar}
                        alt=""
                        className="rounded-circle object-fit-cover border flex-shrink-0"
                        style={{ width: '32px', height: '32px' }}
                      />
                      <div className="min-w-0 flex-grow-1">
                        <div className="fw-semibold small text-truncate" style={{ fontSize: '12.5px' }}>{punch.name}</div>
                        <span className="text-secondary d-block text-truncate" style={{ fontSize: '11px' }}>{punch.type}&nbsp;&bull;&nbsp;{punch.time}</span>
                      </div>
                    </div>
                    <span className={`badge rounded-pill px-2.5 py-1 small strict-nowrap flex-shrink-0 ${punch.badge}`} style={{ fontSize: '10.5px' }}>
                      {punch.timeNote || punch.status}
                    </span>
                  </div>
                )))}
              </div>
            </div>

            <div className="mt-3 pt-2 border-top text-center strict-nowrap">
              <Link to="/app/company/user-roles" className="text-theme-1 small text-decoration-none strict-nowrap">
                View Full Attendance Sheet &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Custom Micro-Styles */}
      <style>{`
       .kpi-icon-avatar {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
        }

       .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
          flex-shrink: 0;
        }

       .punch-feed-item {
          background: rgba(0, 0, 0, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(8px);
          transition: all 0.2s ease;
        }

        [data-bs-theme="light"].punch-feed-item {
          background: rgba(0, 0, 0, 0.03);
          border: 1px solid rgba(0, 0, 0, 0.06);
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.04);
        }

       .punch-feed-item:hover {
          background: rgba(var(--bs-primary-rgb, 124, 58, 237), 0.12);
          border-color: rgba(var(--bs-primary-rgb, 124, 58, 237), 0.35);
          transform: translateX(3px);
        }

       .live-dot-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #198754;
          display: inline-block;
          box-shadow: 0 0 8px #198754;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.7; }
          100% { transform: scale(0.95); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
