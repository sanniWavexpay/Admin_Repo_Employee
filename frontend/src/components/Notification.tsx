import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store';
import {
  useGetLeavesQuery,
  useGetLoansQuery,
  useGetTasksQuery,
  useGetPunchLogsQuery,
  useGetAttendanceSummaryQuery,
} from '../store/api/apiSlice';
import { formatDateDDMMYY } from '../utils/validators';

const formatISTDateTime = (input?: string | Date | null, fallback = ''): string => {
  if (!input) return fallback;
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return fallback;
  const datePart = d.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart} IST`;
};

export interface HRNotification {
  id: string;
  type: 'leave' | 'loan' | 'attendance' | 'task';
  title: string;
  description: string;
  time: string;
  unread: boolean;
  avatar?: string;
  icon: string;
  iconBg: string;
  link: string;
  isApproval?: boolean;
}

const NOTIF_SYNC_EVENT = 'worksync_notif_sync';

const readStorageMap = (key: string): Record<string, boolean> => {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    return {};
  }
};

export function useLiveNotifications() {
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const isEmployee = currentUser?.role === 'employee';
  const isBranchAdmin = currentUser?.role === 'branch_admin';
  const scopedBranchId = isBranchAdmin ? currentUser?.branchId || activeBranchId : activeBranchId;

  const storageSuffix = currentUser?.employeeCode || currentUser?.id || 'guest';
  const readKey = `worksync_notif_read_${storageSuffix}`;
  const dismissedKey = `worksync_notif_dismissed_${storageSuffix}`;

  const [readIds, setReadIds] = useState<Record<string, boolean>>(() => readStorageMap(readKey));
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>(() => readStorageMap(dismissedKey));

  useEffect(() => {
    const syncFromStorage = () => {
      setReadIds(readStorageMap(readKey));
      setDismissedIds(readStorageMap(dismissedKey));
    };
    syncFromStorage();
    window.addEventListener(NOTIF_SYNC_EVENT, syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener(NOTIF_SYNC_EVENT, syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, [readKey, dismissedKey]);

  const { data: leavesData } = useGetLeavesQuery(undefined, { pollingInterval: 30000 });
  const { data: loansData } = useGetLoansQuery(undefined, { pollingInterval: 30000 });
  const { data: tasksData } = useGetTasksQuery(
    !isEmployee && scopedBranchId && scopedBranchId !== 'all' ? { branchId: scopedBranchId } : undefined,
    { pollingInterval: 30000 }
  );
  const { data: punchData } = useGetPunchLogsQuery(
    !isEmployee && scopedBranchId && scopedBranchId !== 'all' ? { branchId: scopedBranchId } : undefined,
    { pollingInterval: 30000 }
  );
  const { data: mySummaryData } = useGetAttendanceSummaryQuery(
    currentUser?.employeeCode ? { employeeCode: currentUser.employeeCode } : undefined,
    { skip: !currentUser?.employeeCode || currentUser?.role === 'super_admin' }
  );

  const rawNotifications: HRNotification[] = useMemo(() => {
    if (!currentUser) return [];
    const list: HRNotification[] = [];

    const leaves = leavesData?.data || [];
    const loans = loansData?.data || [];
    const tasks = tasksData?.data || [];
    const punches = punchData?.data || [];

    if (!isEmployee) {
      // Admin / Branch Admin live actionable alerts (never notify user about their own requests, and Branch Admin requests go only to Super Admin)
      const myCode = currentUser?.employeeCode;
      const canReviewApplicant = (x: any) => {
        if (myCode && x.employeeCode === myCode) return false;
        if (isBranchAdmin && (x.applicantRole === 'branch_admin' || x.role === 'branch_admin')) return false;
        return true;
      };

      const scopedLeaves =
        scopedBranchId === 'all' ? leaves : leaves.filter((l: any) => l.branchId === scopedBranchId);
      for (const l of scopedLeaves.filter((x: any) => x.status === 'Pending' && canReviewApplicant(x)).slice(0, 6)) {
        list.push({
          id: `leave_${l._id || l.id}`,
          type: 'leave',
          title: 'Pending Leave Request',
          description: `${l.name} applied for ${l.days || 1} day(s) ${l.leaveType} (${formatDateDDMMYY(l.startDate)})`,
          time: formatISTDateTime(l.createdAt, l.appliedOn ? formatDateDDMMYY(l.appliedOn) : 'Pending'),
          unread: true,
          avatar: l.avatar || undefined,
          icon: 'bi-calendar2-check-fill',
          iconBg: 'bg-warning-subtle text-warning',
          link: '/app/company/leaves?filter=pending',
          isApproval: true,
        });
      }

      const scopedLoans =
        scopedBranchId === 'all' ? loans : loans.filter((l: any) => l.branchId === scopedBranchId);
      for (const ln of scopedLoans.filter((x: any) => x.status === 'Pending' && canReviewApplicant(x)).slice(0, 5)) {
        list.push({
          id: `loan_${ln._id || ln.id}`,
          type: 'loan',
          title: 'Loan / Advance Approval',
          description: `${ln.name} requested ₹${Number(ln.principalAmount || 0).toLocaleString('en-IN')} (${ln.loanType})`,
          time: formatISTDateTime(ln.createdAt, 'Pending Review'),
          unread: true,
          avatar: ln.avatar || undefined,
          icon: 'bi-cash-coin',
          iconBg: 'bg-danger-subtle text-danger',
          link: '/app/company/loans?filter=pending',
          isApproval: true,
        });
      }

      for (const p of punches.filter((x: any) => x.regularization?.status === 'Pending' && canReviewApplicant(x)).slice(0, 5)) {
        list.push({
          id: `reg_${p._id || p.id}`,
          type: 'attendance',
          title: 'Attendance Regularization',
          description: `${p.name} requested punch correction for ${formatDateDDMMYY(p.date)}`,
          time: formatISTDateTime(p.regularization?.requestedAt || p.updatedAt, 'Needs Review'),
          unread: true,
          avatar: p.avatar || undefined,
          icon: 'bi-clock-history',
          iconBg: 'bg-info-subtle text-info',
          link: '/app/company/user-roles?filter=pending',
          isApproval: true,
        });
      }

      for (const t of tasks
        .filter((x: any) => x.status === 'Under Review' || x.status === 'Overdue')
        .slice(0, 5)) {
        list.push({
          id: `task_${t._id || t.id}`,
          type: 'task',
          title: t.status === 'Overdue' ? 'Overdue Task Alert' : 'Task Ready for Review',
          description: `${t.title} • ${t.assignedTo || t.employeeCode}`,
          time: `Due ${t.deadline ? formatDateDDMMYY(t.deadline) : 'Soon'}`,
          unread: true,
          icon: 'bi-kanban-fill',
          iconBg: t.status === 'Overdue' ? 'bg-danger-subtle text-danger' : 'bg-primary-subtle text-primary',
          link: '/app/project/dashboard',
        });
      }

      // Personal Super Admin approval/rejection notifications for Branch Admin's own Leave, Regularization & Loan
      if (isBranchAdmin && myCode) {
        for (const p of punches
          .filter((x: any) => x.employeeCode === myCode && x.regularization?.status && x.regularization.status !== 'None')
          .slice(0, 4)) {
          const st = p.regularization.status;
          list.unshift({
            id: `my_admin_reg_${p._id || p.id}_${st}`,
            type: 'attendance',
            title: `Your Regularization ${st}`,
            description: `${formatDateDDMMYY(p.date)} (${p.regularization.requestType || 'Regularization'})${
              p.regularization.reviewRemarks ? ` — "${p.regularization.reviewRemarks}"` : ''
            }`,
            time: formatISTDateTime(
              st === 'Pending' ? p.regularization.requestedAt : p.regularization.reviewedAt || p.updatedAt,
              st === 'Pending' ? 'Awaiting Super Admin' : p.regularization.reviewedBy || 'Super Admin'
            ),
            unread: true,
            icon: 'bi-clock-history',
            iconBg:
              st === 'Approved'
                ? 'bg-success-subtle text-success'
                : st === 'Rejected'
                ? 'bg-danger-subtle text-danger'
                : 'bg-warning-subtle text-warning',
            link: '/portal/attendance',
          });
        }

        for (const l of leaves.filter((x: any) => x.employeeCode === myCode).slice(0, 4)) {
          list.unshift({
            id: `my_admin_leave_${l._id || l.id}_${l.status}`,
            type: 'leave',
            title: `Your Leave ${l.status}`,
            description: `${l.leaveType} (${formatDateDDMMYY(l.startDate)} – ${formatDateDDMMYY(l.endDate)})${
              l.reviewRemarks ? ` — "${l.reviewRemarks}"` : ''
            }`,
            time: formatISTDateTime(
              l.updatedAt || l.createdAt,
              l.status === 'Pending' ? 'Awaiting Super Admin' : l.reviewedBy || 'Super Admin'
            ),
            unread: true,
            icon: 'bi-calendar2-check-fill',
            iconBg:
              l.status === 'Approved'
                ? 'bg-success-subtle text-success'
                : l.status === 'Rejected'
                ? 'bg-danger-subtle text-danger'
                : 'bg-warning-subtle text-warning',
            link: '/portal/leaves',
          });
        }

        for (const ln of loans.filter((x: any) => x.employeeCode === myCode).slice(0, 3)) {
          list.unshift({
            id: `my_admin_loan_${ln._id || ln.id}_${ln.status}`,
            type: 'loan',
            title: `Your Loan ${ln.status}`,
            description: `₹${Number(ln.principalAmount || 0).toLocaleString('en-IN')} (${ln.loanType})`,
            time: formatISTDateTime(ln.updatedAt || ln.createdAt, ln.status),
            unread: true,
            icon: 'bi-cash-coin',
            iconBg:
              ln.status === 'Active'
                ? 'bg-success-subtle text-success'
                : ln.status === 'Rejected'
                ? 'bg-danger-subtle text-danger'
                : 'bg-warning-subtle text-warning',
            link: '/portal/loans',
          });
        }
      }

      // Personal 3-late-mark Half Day deduction alert for Branch Admin as well
      const adminSummary = mySummaryData?.data;
      const adminLateCount = Number(adminSummary?.lateMarksCount || 0);
      const adminPerHalf = Number(adminSummary?.lateMarksPerHalfDay || 3);
      const adminPenaltyHalves = adminPerHalf > 0 ? Math.floor(adminLateCount / adminPerHalf) : 0;
      if (adminPenaltyHalves > 0) {
        list.unshift({
          id: `late_half_${currentUser.employeeCode}_${adminPenaltyHalves}`,
          type: 'attendance',
          title: 'Half Day Deducted (Late Policy)',
          description: `Dear ${currentUser.name}, is month aapka ${adminPenaltyHalves} Half Day deduct hua hai kyunki aap ${adminLateCount} din late aaye the (${adminPerHalf} lates = 1 Half Day).`,
          time: 'This Month',
          unread: true,
          icon: 'bi-exclamation-triangle-fill',
          iconBg: 'bg-danger-subtle text-danger',
          link: '/portal/attendance',
        });
      }
    } else {
      // Personal 3-late-mark Half Day deduction alert for Employee
      const empSummary = mySummaryData?.data;
      const empLateCount = Number(empSummary?.lateMarksCount || 0);
      const empPerHalf = Number(empSummary?.lateMarksPerHalfDay || 3);
      const empPenaltyHalves = empPerHalf > 0 ? Math.floor(empLateCount / empPerHalf) : 0;
      if (empPenaltyHalves > 0) {
        list.push({
          id: `late_half_${currentUser.employeeCode}_${empPenaltyHalves}`,
          type: 'attendance',
          title: 'Half Day Deducted (Late Policy)',
          description: `Dear ${currentUser.name}, is month aapka ${empPenaltyHalves} Half Day deduct hua hai kyunki aap ${empLateCount} din late aaye the (${empPerHalf} lates = 1 Half Day).`,
          time: 'This Month',
          unread: true,
          icon: 'bi-exclamation-triangle-fill',
          iconBg: 'bg-danger-subtle text-danger',
          link: '/portal/attendance',
        });
      }
      // Employee live personal & team notifications
      for (const t of tasks.filter((x: any) => x.status !== 'Completed').slice(0, 6)) {
        const lastMsg = Array.isArray(t.updates) && t.updates.length > 0 ? t.updates[t.updates.length - 1] : null;
        list.push({
          id: `emp_task_${t._id || t.id}`,
          type: 'task',
          title: t.isTeamTask ? `Team Task: ${t.teamName || 'Team'}` : 'Assigned Task',
          description: lastMsg
            ? `${t.title} — ${lastMsg.authorName}: "${lastMsg.message}"`
            : `${t.title} (Due: ${t.deadline || 'Ongoing'})`,
          time: formatISTDateTime(lastMsg?.createdAt || t.updatedAt || t.createdAt, t.status),
          unread: true,
          icon: 'bi-kanban-fill',
          iconBg: 'bg-primary-subtle text-primary',
          link: '/portal/tasks',
        });
      }

      for (const p of punches
        .filter(
          (x: any) =>
            x.status === 'Missed Out' ||
            (x.regularization?.status && x.regularization.status !== 'None')
        )
        .slice(0, 6)) {
        const regSt = p.regularization?.status;
        const hasReg = Boolean(regSt && regSt !== 'None');
        list.push({
          id: hasReg ? `emp_reg_${p._id || p.id}_${regSt}` : `emp_att_${p._id || p.id}`,
          type: 'attendance',
          title: hasReg ? `Regularization ${regSt}` : 'Missed Punch-Out Alert',
          description: hasReg
            ? `${formatDateDDMMYY(p.date)} (${p.regularization.requestType || 'Regularization'})${
                p.regularization.reviewRemarks ? ` — "${p.regularization.reviewRemarks}"` : ''
              }`
            : `Please submit regularization for ${formatDateDDMMYY(p.date)}`,
          time: hasReg
            ? formatISTDateTime(
                regSt === 'Pending' ? p.regularization.requestedAt : p.regularization.reviewedAt || p.updatedAt,
                p.regularization.reviewedBy || regSt
              )
            : formatISTDateTime(p.updatedAt || p.createdAt, formatDateDDMMYY(p.date)),
          unread: true,
          icon: 'bi-clock-history',
          iconBg:
            regSt === 'Approved'
              ? 'bg-success-subtle text-success'
              : regSt === 'Rejected'
              ? 'bg-danger-subtle text-danger'
              : 'bg-warning-subtle text-warning',
          link: '/portal/attendance',
        });
      }

      for (const l of leaves.slice(0, 6)) {
        const isIncomingHandover = l.handoverCode && l.handoverCode === currentUser?.employeeCode;
        if (isIncomingHandover) {
          list.push({
            id: `emp_handover_${l._id || l.id}_${l.handoverStatus || 'Pending'}`,
            type: 'leave',
            title: `Work Handover (${l.handoverStatus || 'Pending'})`,
            description: `${l.name} assigned handover for ${formatDateDDMMYY(l.startDate)} – ${formatDateDDMMYY(l.endDate)}`,
            time: formatISTDateTime(l.handoverRespondedAt || l.createdAt, l.handoverStatus || 'Pending'),
            unread: l.handoverStatus === 'Pending',
            icon: 'bi-people-fill',
            iconBg: l.handoverStatus === 'Accepted' ? 'bg-success-subtle text-success' : 'bg-info-subtle text-info',
            link: '/portal/leaves',
          });
          continue;
        }
        list.push({
          id: `emp_leave_${l._id || l.id}_${l.status}`,
          type: 'leave',
          title: `Leave ${l.status}`,
          description: `${l.leaveType} (${formatDateDDMMYY(l.startDate)} – ${formatDateDDMMYY(l.endDate)})${
            l.reviewRemarks ? ` — "${l.reviewRemarks}"` : ''
          }`,
          time: l.reviewedBy || l.status,
          unread: true,
          icon: 'bi-calendar2-check-fill',
          iconBg:
            l.status === 'Approved'
              ? 'bg-success-subtle text-success'
              : l.status === 'Rejected'
              ? 'bg-danger-subtle text-danger'
              : 'bg-warning-subtle text-warning',
          link: '/portal/leaves',
        });
      }

      for (const ln of loans.slice(0, 4)) {
        list.push({
          id: `emp_loan_${ln._id || ln.id}_${ln.status}`,
          type: 'loan',
          title: `Loan ${ln.status}`,
          description: `₹${Number(ln.principalAmount || 0).toLocaleString('en-IN')} (${ln.loanType})`,
          time: ln.status,
          unread: ln.status === 'Pending',
          icon: 'bi-cash-coin',
          iconBg:
            ln.status === 'Active'
              ? 'bg-success-subtle text-success'
              : ln.status === 'Rejected'
              ? 'bg-danger-subtle text-danger'
              : 'bg-warning-subtle text-warning',
          link: '/portal/loans',
        });
      }
    }

    return list;
  }, [currentUser, isEmployee, isBranchAdmin, scopedBranchId, leavesData, loansData, tasksData, punchData, mySummaryData]);

  const notifications = useMemo(
    () =>
      rawNotifications
        .filter((n) => !dismissedIds[n.id])
        .map((n) => ({ ...n, unread: readIds[n.id] ? false : n.unread })),
    [rawNotifications, readIds, dismissedIds]
  );

  const unreadCount = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);

  const persistRead = useCallback(
    (next: Record<string, boolean>) => {
      setReadIds(next);
      try {
        localStorage.setItem(readKey, JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new Event(NOTIF_SYNC_EVENT));
    },
    [readKey]
  );

  const persistDismissed = useCallback(
    (next: Record<string, boolean>) => {
      setDismissedIds(next);
      try {
        localStorage.setItem(dismissedKey, JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new Event(NOTIF_SYNC_EVENT));
    },
    [dismissedKey]
  );

  const markOneRead = useCallback(
    (id: string) => {
      persistRead({ ...readIds, [id]: true });
    },
    [readIds, persistRead]
  );

  const markAllRead = useCallback(() => {
    const next: Record<string, boolean> = { ...readIds };
    for (const n of notifications) next[n.id] = true;
    persistRead(next);
  }, [readIds, notifications, persistRead]);

  const clearAllNotifications = useCallback(() => {
    const next: Record<string, boolean> = { ...dismissedIds };
    for (const n of notifications) next[n.id] = true;
    persistDismissed(next);
  }, [dismissedIds, notifications, persistDismissed]);

  const removeNotification = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      persistDismissed({ ...dismissedIds, [id]: true });
    },
    [dismissedIds, persistDismissed]
  );

  return {
    notifications,
    unreadCount,
    isEmployee,
    markOneRead,
    markAllRead,
    clearAllNotifications,
    removeNotification,
  };
}

const Notification: React.FC = () => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    isEmployee,
    markOneRead,
    markAllRead,
    clearAllNotifications,
    removeNotification,
  } = useLiveNotifications();
  const [filter, setFilter] = useState<'all' | 'unread' | 'approvals'>('all');

  const closeOffcanvasAndGo = (to: string, notifId?: string) => {
    if (notifId) {
      markOneRead(notifId);
    }
    const offcanvasEl = document.getElementById('notification');
    const closeBtn = offcanvasEl?.querySelector<HTMLButtonElement>('.offcanvas-header .btn-close');
    if (closeBtn) closeBtn.click();
    navigate(to);
  };

  const filteredList = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return n.unread;
      if (filter === 'approvals') return Boolean(n.isApproval);
      return true;
    });
  }, [notifications, filter]);

  return (
    <>
      {/* Header */}
      <div className="offcanvas-header border-bottom py-3 px-4 d-flex align-items-center justify-content-between w-100">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-3 p-2 bg-theme-1-subtle text-theme-1 d-flex align-items-center justify-content-center"
            style={{ width: 34, height: 34 }}
          >
            <i className="bi bi-bell-fill fs-6"></i>
          </div>
          <div>
            <h5 className="offcanvas-title fw-bold mb-0" id="notificationlabel">
              Notifications
            </h5>
            <span className="small text-secondary" style={{ fontSize: '11px' }}>
              {isEmployee ? 'My Tasks, Leaves & Alerts' : 'Live Workforce Alerts & Approvals'}
            </span>
          </div>
        </div>
        <div className="d-flex align-items-center gap-2 ms-auto">
          {unreadCount > 0 && (
            <span className="badge rounded-pill bg-danger px-2 py-1 small">
              {unreadCount} New
            </span>
          )}
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
      </div>

      {/* Filter Tabs & Quick Action */}
      <div className="px-4 py-2 border-bottom bg-body-tertiary d-flex align-items-center justify-content-between">
        <div className="btn-group btn-group-sm rounded-pill p-0.5 bg-body border">
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-2.5 py-1 ${filter === 'all' ? 'btn-theme shadow-sm' : 'btn-link text-secondary'}`}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-2.5 py-1 ${filter === 'unread' ? 'btn-theme shadow-sm' : 'btn-link text-secondary'}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          {!isEmployee && (
            <button
              type="button"
              className={`btn btn-sm rounded-pill px-2.5 py-1 ${filter === 'approvals' ? 'btn-theme shadow-sm' : 'btn-link text-secondary'}`}
              onClick={() => setFilter('approvals')}
            >
              Approvals
            </button>
          )}
        </div>

        <div className="d-flex align-items-center gap-2">
          {unreadCount > 0 && (
            <button type="button" className="btn btn-link btn-sm text-theme-1 p-0 small text-decoration-none" onClick={markAllRead}>
              Mark read
            </button>
          )}
          {notifications.length > 0 && (
            <button type="button" className="btn btn-link btn-sm text-danger p-0 small text-decoration-none" onClick={clearAllNotifications}>
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="offcanvas-body p-3">
        {filteredList.length === 0 ? (
          <div className="text-center py-5 text-secondary">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <p className="fw-semibold mb-1">No notifications</p>
            <p className="small text-secondary mb-0">You are all caught up on workforce updates.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className={`card p-3 rounded-3 border transition-all ${
                  item.unread ? 'bg-body-secondary border-primary-subtle shadow-sm' : 'bg-body border-secondary-subtle'
                }`}
              >
                <div className="d-flex align-items-start gap-3">
                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt=""
                      className="rounded-circle object-fit-cover flex-shrink-0 border"
                      style={{ width: 40, height: 40 }}
                    />
                  ) : (
                    <div
                      className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${item.iconBg}`}
                      style={{ width: 40, height: 40 }}
                    >
                      <i className={`bi ${item.icon} fs-5`}></i>
                    </div>
                  )}

                  <div className="flex-grow-1 min-width-0">
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                      <button
                        type="button"
                        className="btn btn-link p-0 text-start text-decoration-none text-body fw-bold small stretched-link"
                        onClick={() => closeOffcanvasAndGo(item.link, item.id)}
                      >
                        {item.title}
                      </button>
                      <button
                        type="button"
                        className="btn-close position-relative"
                        style={{ fontSize: '9px', zIndex: 2 }}
                        onClick={(e) => removeNotification(item.id, e)}
                        title="Dismiss"
                      ></button>
                    </div>
                    <p className="small text-secondary mb-1" style={{ fontSize: '12px', lineHeight: '1.4' }}>
                      {item.description}
                    </p>
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="text-muted" style={{ fontSize: '11px' }}>
                        <i className="bi bi-clock me-1"></i>
                        {item.time}
                      </span>
                      {item.unread && <span className="badge rounded-pill bg-theme-1" style={{ fontSize: '9px' }}>New</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Quick Link */}
      <div className="offcanvas-footer p-3 border-top text-center bg-body-tertiary">
        <button
          type="button"
          className="btn btn-theme btn-sm w-100 rounded-3 py-2 fw-semibold"
          onClick={() => closeOffcanvasAndGo(isEmployee ? '/portal/tasks' : '/app/company/leaves')}
        >
          {isEmployee ? 'Open My Tasks & Updates' : 'Open Approvals Inbox'}
        </button>
      </div>
    </>
  );
};

export default Notification;
