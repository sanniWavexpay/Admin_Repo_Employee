import React, { useState, useMemo } from "react";
import { useAppSelector } from "../../store";
import { useGetLeaveBalanceQuery, useGetLeavesQuery, useApplyLeaveMutation, useRespondHandoverMutation, useGetAttendancePolicyQuery, useGetHolidaysQuery } from "../../store/api/apiSlice";
import { validateDateRange, validateRequiredText, formatDateDDMMYY } from "../../utils/validators";
import { useToast } from "../../contexts/ToastContext";
import { SectionLoader, ButtonSpinner } from "../../components/ThemeLoader";
import EmployeeSearchSelect from "../../components/EmployeeSearchSelect";
import CommentTooltip from "../../components/CommentTooltip";

interface LeaveApplication {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "Approved" | "Pending" | "Rejected";
  appliedOn: string;
  approver: string;
}

// Live leave applications and balances loaded from MongoDB via RTK Query hooks

const EmployeeLeaves: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);

  // Live API hooks
  const { data: balanceData, refetch: refetchBalance } = useGetLeaveBalanceQuery();
  const { data: leavesData, isLoading: isLoadingLeaves, refetch: refetchLeaves } = useGetLeavesQuery();
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: holidaysData } = useGetHolidaysQuery({ onlyConfirmed: "true" });
  const [applyLeaveApi, { isLoading: isApplying }] = useApplyLeaveMutation();
  const [respondHandoverApi, { isLoading: isRespondingHandover }] = useRespondHandoverMutation();

  const weeklyOffRule: string = policyData?.data?.payrollPolicy?.weeklyOffRule || "SUNDAY_ONLY";

  const confirmedHolidayMap = useMemo(() => {
    const map = new Map<string, string>();
    const monthShorts = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const list = Array.isArray(holidaysData?.data) ? holidaysData.data : [];
    for (const h of list) {
      if (h.approvalStatus && h.approvalStatus !== "Confirmed") continue;
      const branchApplies = !h.branchId || h.branchId === "all" || h.branchId === currentUser?.branchId;
      if (!branchApplies) continue;
      if (h.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(h.isoDate).trim())) {
        map.set(String(h.isoDate).trim(), h.name || "Company Holiday");
        continue;
      }
      const mIdx = monthShorts.indexOf(String(h.monthShort || "").toUpperCase());
      const dayNum = Number(h.date);
      if (h.year && mIdx >= 0 && Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31) {
        const iso = `${h.year}-${String(mIdx + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
        map.set(iso, h.name || "Company Holiday");
      }
    }
    return map;
  }, [holidaysData, currentUser?.branchId]);

  const isWeeklyOffDate = (jsDate: Date) => {
    const dow = jsDate.getDay();
    if (dow === 0) return true;
    if (dow === 6) {
      if (weeklyOffRule === "SAT_SUN") return true;
      if (weeklyOffRule === "ALT_SAT_SUN") {
        const nth = Math.ceil(jsDate.getDate() / 7);
        return nth === 2 || nth === 4;
      }
    }
    return false;
  };

  const leavePolicy = useMemo(() => {
    const lp = policyData?.data?.leavePolicy || balanceData?.data?.policy || {};
    return {
      earnedPL: Number(lp.earnedPL ?? 12),
      casualCL: Number(lp.casualCL ?? 4),
      sickSL: Number(lp.sickSL ?? 3),
      maxConsecutiveDays: Number(lp.maxConsecutiveDays ?? 15),
      allowHalfDay: lp.allowHalfDay !== undefined ? Boolean(lp.allowHalfDay) : true,
      allowNegativeBalance: Boolean(lp.allowNegativeBalance),
      carryForwardEnabled: lp.carryForwardEnabled !== undefined ? Boolean(lp.carryForwardEnabled) : true,
      maxCarryForwardDays: Number(lp.maxCarryForwardDays ?? 6),
      leaveCategories:
        Array.isArray(lp.leaveCategories) && lp.leaveCategories.length > 0
          ? lp.leaveCategories.filter((c: string) => c !== "Comp Off")
          : ["Casual Leave (CL)", "Sick Leave (SL)", "Earned Leave (PL)", "Maternity/Paternity"],
    };
  }, [policyData, balanceData]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isHalfDay, setIsHalfDay] = useState(false);

  // Leave Form
  const [formData, setFormData] = useState({
    leaveType: "Casual Leave (CL)",
    startDate: "",
    endDate: "",
    reason: "",
    handoverContact: "",
  });

  const leaveDaySummary = useMemo(() => {
    if (!formData.startDate) {
      return { totalCalendarDays: 0, workingDays: 0, excludedWeeklyOffs: 0, excludedHolidays: 0, excludedLabels: [] as string[], invalidRange: false };
    }
    const start = new Date(`${formData.startDate}T00:00:00`);
    const end = new Date(`${formData.endDate || formData.startDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return { totalCalendarDays: 0, workingDays: 0, excludedWeeklyOffs: 0, excludedHolidays: 0, excludedLabels: [] as string[], invalidRange: true };
    }
    let totalCalendarDays = 0;
    let workingDays = 0;
    let excludedWeeklyOffs = 0;
    let excludedHolidays = 0;
    const excludedLabels: string[] = [];
    const cursor = new Date(start);
    while (cursor <= end) {
      totalCalendarDays += 1;
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      const holidayName = confirmedHolidayMap.get(iso);
      if (holidayName) {
        excludedHolidays += 1;
        excludedLabels.push(`${iso} (${holidayName})`);
      } else if (isWeeklyOffDate(cursor)) {
        excludedWeeklyOffs += 1;
        excludedLabels.push(`${iso} (Weekly Off)`);
      } else {
        workingDays += 1;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return { totalCalendarDays, workingDays, excludedWeeklyOffs, excludedHolidays, excludedLabels, invalidRange: false };
  }, [formData.startDate, formData.endDate, confirmedHolidayMap, weeklyOffRule]);

  const quota = useMemo(() => {
    const d = balanceData?.data;
    if (d) {
      const earnedPL = Number(d.earnedPL ?? 0);
      const casualCL = Number(d.casualCL ?? 0);
      const sickSL = Number(d.sickSL ?? 0);
      const compOff = Number(d.compOff ?? 0);
      const availedPL = Number(d.availedPL ?? 0);
      const availedCL = Number(d.availedCL ?? 0);
      const availedSL = Number(d.availedSL ?? 0);
      return {
        earnedPL,
        casualCL,
        sickSL,
        compOff,
        availedPL,
        availedCL,
        availedSL,
        allocatedPL: Number(d.allocatedPL ?? earnedPL + availedPL),
        allocatedCL: Number(d.allocatedCL ?? casualCL + availedCL),
        allocatedSL: Number(d.allocatedSL ?? sickSL + availedSL),
        totalRemaining: Number(d.totalRemaining ?? earnedPL + casualCL + sickSL),
      };
    }
    return {
      earnedPL: 0,
      casualCL: 0,
      sickSL: 0,
      compOff: 0,
      availedPL: 0,
      availedCL: 0,
      availedSL: 0,
      allocatedPL: 0,
      allocatedCL: 0,
      allocatedSL: 0,
      totalRemaining: 0,
    };
  }, [balanceData]);

  const leaveList: LeaveApplication[] = useMemo(() => {
    if (leavesData && leavesData.data) {
      return leavesData.data
        .filter((l: any) => Boolean(currentUser?.employeeCode) && l.employeeCode === currentUser?.employeeCode)
        .map((l: any) => ({
          id: l._id || l.id,
          leaveType: l.leaveType,
          startDate: l.startDate,
          endDate: l.endDate,
          days: l.days || 1,
          reason: l.reason,
          status: (l.status === "Pending Review" ? "Pending" : l.status) as LeaveApplication["status"],
          appliedOn: l.appliedOn || "Recent",
          approver: l.reviewedBy || (l.status === "Approved" || l.status === "Rejected" ? "Branch / Super Admin" : "Pending Branch Admin"),
        }));
    }
    return [];
  }, [leavesData, currentUser?.employeeCode]);

  const incomingHandovers = useMemo(() => {
    if (!leavesData?.data || !currentUser?.employeeCode) return [];
    return leavesData.data.filter(
      (l: any) => l.handoverCode === currentUser.employeeCode && l.status !== "Rejected"
    );
  }, [leavesData, currentUser?.employeeCode]);

  const handleHandoverResponse = async (id: string, decision: "Accepted" | "Declined") => {
    try {
      const res = await respondHandoverApi({ id, decision }).unwrap();
      await refetchLeaves();
      showToast(res?.message || `Handover ${decision.toLowerCase()}.`, decision === "Accepted" ? "success" : "info");
    } catch (err: any) {
      showToast(err?.data?.message || "Unable to update handover response.", "error");
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    const dateErr = validateDateRange(formData.startDate, formData.endDate);
    if (!dateErr.isValid) {
      errors.date = dateErr.message;
    }
    const reasonErr = validateRequiredText(formData.reason, "Reason for leave", 5);
    if (!reasonErr.isValid) {
      errors.reason = reasonErr.message;
    }

    if (leaveDaySummary.workingDays === 0) {
      errors.date = "Selected date is a Weekly Off / Company Holiday, leave not required.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});

    const computedDays = isHalfDay && leavePolicy.allowHalfDay && formData.startDate === (formData.endDate || formData.startDate) ? 0.5 : leaveDaySummary.workingDays;

    if (leavePolicy.maxConsecutiveDays > 0 && computedDays > leavePolicy.maxConsecutiveDays) {
      setFormErrors({
        date: `Maximum consecutive days permitted per request is ${leavePolicy.maxConsecutiveDays} days.`,
      });
      return;
    }

    if (!leavePolicy.allowNegativeBalance) {
      const ltLower = formData.leaveType.toLowerCase();
      let avail: number | null = null;
      if (ltLower.includes("casual") || ltLower.includes("(cl)")) avail = quota.casualCL;
      else if (ltLower.includes("sick") || ltLower.includes("(sl)")) avail = quota.sickSL;
      else if (ltLower.includes("earned") || ltLower.includes("(pl)")) avail = quota.earnedPL;
      else if (ltLower.includes("comp")) avail = quota.compOff;
      if (avail !== null && computedDays > avail) {
        setFormErrors({
          date: `Insufficient ${formData.leaveType} balance (${avail} day(s) available, ${computedDays} requested).`,
        });
        return;
      }
    }

    try {
      await applyLeaveApi({
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        days: computedDays,
        reason: formData.reason.trim(),
        handoverCode: formData.handoverContact.trim() || undefined,
      }).unwrap();

      await Promise.all([refetchLeaves(), refetchBalance()]);
      setIsModalOpen(false);
      setIsHalfDay(false);
      setFormData({ leaveType: leavePolicy.leaveCategories[0] || "Casual Leave (CL)", startDate: "", endDate: "", reason: "", handoverContact: "" });
      showToast(`Leave request (${computedDays} day${computedDays > 1 ? "s" : ""}) submitted for manager approval!`, "success", "Leave Applied");
    } catch (err: any) {
      const msg = err?.data?.message || "Unable to submit leave request. Please try again.";
      showToast(msg, "error", "Leave Request Failed");
    }
  };

  const getStatusBadge = (status: LeaveApplication["status"]) => {
    switch (status) {
      case "Approved":
        return <span className="badge rounded-pill bg-success-subtle text-success fw-bold px-3 py-1">Approved</span>;
      case "Pending":
        return <span className="badge rounded-pill bg-warning-subtle text-warning fw-bold px-3 py-1">Pending Review</span>;
      case "Rejected":
        return <span className="badge rounded-pill bg-danger-subtle text-danger fw-bold px-3 py-1">Rejected</span>;
      default:
        return <span className="badge rounded-pill bg-secondary-subtle text-secondary fw-bold px-3 py-1">{status}</span>;
    }
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)", width: 44, height: 44 }}
          >
            <i className="bi bi-airplane-engines fs-4"></i>
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-body">My Leaves &amp; Annual Quota Balance</h4>
            <p className="text-secondary small mb-0">FY 2026-27 annual leave ledger, entitlement tracking &amp; instant time-off application</p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0">
          <button
            type="button"
            className="btn d-flex align-items-center gap-2 shadow-sm rounded-3 px-3.5 py-2 fw-bold text-white"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)",
              border: "none",
              boxShadow: "0 4px 14px rgba(124, 58, 237, 0.35)",
            }}
            onClick={() => setIsModalOpen(true)}
          >
            <i className="bi bi-plus-circle-fill fs-6"></i>
            <span>Apply for Leave</span>
          </button>
        </div>
      </div>

      {/* 4 Quota Cards (Strict Equal Height) */}
      <div className="row g-3 mb-4 align-items-stretch">
        {/* Card 1: PL */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 rounded-4 border-0 shadow-sm h-100 d-flex flex-column justify-content-between" style={{ minHeight: "132px" }}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                Earned Leave (PL)
              </span>
              <span className="badge bg-success-subtle text-success small px-2">Vacation</span>
            </div>
            <div>
              <h2 className="fw-bold text-success mb-1">
                {quota.availedPL} <small className="fs-6 text-muted fw-normal">/ {quota.earnedPL} Available</small>
              </h2>
              <div className="progress mb-2 bg-body-secondary" style={{ height: "6px" }}>
                <div className="progress-bar bg-success" style={{ width: `${quota.allocatedPL > 0 ? Math.round((quota.availedPL / quota.allocatedPL) * 100) : 0}%` }}></div>
              </div>
              <span className="text-secondary small d-block fw-semibold">
                {quota.availedPL} Taken &bull; {quota.earnedPL} Available ({quota.allocatedPL} Total)
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: CL */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 rounded-4 border-0 shadow-sm h-100 d-flex flex-column justify-content-between" style={{ minHeight: "132px" }}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                Casual Leave (CL)
              </span>
              <span className="badge bg-primary-subtle text-primary small px-2">Personal</span>
            </div>
            <div>
              <h2 className="fw-bold text-primary mb-1">
                {quota.availedCL} <small className="fs-6 text-muted fw-normal">/ {quota.casualCL} Available</small>
              </h2>
              <div className="progress mb-2 bg-body-secondary" style={{ height: "6px" }}>
                <div className="progress-bar bg-primary" style={{ width: `${quota.allocatedCL > 0 ? Math.round((quota.availedCL / quota.allocatedCL) * 100) : 0}%` }}></div>
              </div>
              <span className="text-secondary small d-block fw-semibold">
                {quota.availedCL} Taken &bull; {quota.casualCL} Available ({quota.allocatedCL} Total)
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: SL */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 rounded-4 border-0 shadow-sm h-100 d-flex flex-column justify-content-between" style={{ minHeight: "132px" }}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                Sick Leave (SL)
              </span>
              <span className="badge bg-warning-subtle text-warning small px-2">Medical</span>
            </div>
            <div>
              <h2 className="fw-bold text-warning mb-1">
                {quota.availedSL} <small className="fs-6 text-muted fw-normal">/ {quota.sickSL} Available</small>
              </h2>
              <div className="progress mb-2 bg-body-secondary" style={{ height: "6px" }}>
                <div className="progress-bar bg-warning" style={{ width: `${quota.allocatedSL > 0 ? Math.round((quota.availedSL / quota.allocatedSL) * 100) : 0}%` }}></div>
              </div>
              <span className="text-secondary small d-block fw-semibold">
                {quota.availedSL} Taken &bull; {quota.sickSL} Available ({quota.allocatedSL} Total)
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Comp Off */}
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 rounded-4 border-0 shadow-sm h-100 d-flex flex-column justify-content-between" style={{ minHeight: "132px" }}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                Compensatory Off
              </span>
              <span className="badge bg-purple-subtle text-purple small px-2">Weekend Shift</span>
            </div>
            <div>
              <h2 className="fw-bold text-purple mb-1">
                {quota.compOff} <small className="fs-6 text-muted fw-normal">Days</small>
              </h2>
              <div className="progress mb-2 bg-body-secondary" style={{ height: "6px" }}>
                <div className="progress-bar bg-purple" style={{ width: quota.compOff > 0 ? "100%" : "0%" }}></div>
              </div>
              <span className="text-secondary small d-block fw-semibold">{quota.compOff > 0 ? "Earned via Holiday Deployment" : "No Comp-Off Earned Yet"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Work Handover Requests Assigned to This Employee (Private & Scoped) */}
      {incomingHandovers.length > 0 && (
        <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h5 className="fw-bold text-body mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-people-fill text-primary"></i>
                <span>Work Handover Requests Assigned to You</span>
              </h5>
              <p className="text-secondary small mb-0">
                Accepting a handover grants you private access to that colleague&apos;s active tasks &amp; deadlines during their leave
              </p>
            </div>
            <span className="badge bg-primary-subtle text-primary px-3 py-1.5 fw-semibold">
              {incomingHandovers.length} Handover{incomingHandovers.length > 1 ? "s" : ""}
            </span>
          </div>
          <div className="d-flex flex-column gap-2.5">
            {incomingHandovers.map((h: any) => {
              const hStatus = h.handoverStatus || "Pending";
              return (
                <div
                  key={h._id || h.id}
                  className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3"
                >
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="fw-bold text-body">
                        {h.name} ({h.employeeCode})
                      </span>
                      <span
                        className={`badge rounded-pill px-2.5 py-1 small fw-semibold ${
                          hStatus === "Accepted"
                            ? "bg-success-subtle text-success"
                            : hStatus === "Declined"
                            ? "bg-danger-subtle text-danger"
                            : "bg-warning-subtle text-warning"
                        }`}
                      >
                        {hStatus}
                      </span>
                    </div>
                    <div className="small text-secondary mt-1">
                      <strong>Dates:</strong> {formatDateDDMMYY(h.startDate)} to {formatDateDDMMYY(h.endDate)} ({h.days} day{h.days > 1 ? "s" : ""}) &bull;{" "}
                      <strong>Leave Status:</strong> {h.status}
                    </div>
                    {hStatus === "Accepted" && (
                      <div className="small text-success fw-semibold mt-1">
                        <i className="bi bi-check-circle-fill me-1"></i>
                        Accepted — Active tasks &amp; deadlines are now visible in your My Tasks.
                      </div>
                    )}
                  </div>
                  {hStatus === "Pending" && (
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold"
                        disabled={isRespondingHandover}
                        onClick={() => handleHandoverResponse(h._id || h.id, "Declined")}
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-success rounded-pill px-3 fw-semibold text-white"
                        disabled={isRespondingHandover}
                        onClick={() => handleHandoverResponse(h._id || h.id, "Accepted")}
                      >
                        <i className="bi bi-check-lg me-1"></i>Accept Handover
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Leave Application History Table */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h5 className="fw-bold text-body mb-0">My Leave Applications &amp; History</h5>
            <p className="text-secondary small mb-0">Audit status of your submitted time-off requests</p>
          </div>
          <span className="badge bg-body-tertiary border text-body small px-3 py-1.5 fw-semibold">{leaveList.length} Total Requests</span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 text-nowrap ws-table-centered">
            <thead>
              <tr className="border-bottom text-secondary small fw-bold text-uppercase">
                <th scope="col">Leave Type</th>
                <th scope="col">Duration / Dates</th>
                <th scope="col">No. of Days</th>
                <th scope="col">Reason &amp; Handover</th>
                <th scope="col">Applied On</th>
                <th scope="col">Status</th>
                <th scope="col">Reviewer / Approver</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingLeaves ? (
                <tr>
                  <td colSpan={7} className="p-0 border-0">
                    <SectionLoader message="Loading leave history..." minHeight="180px" />
                  </td>
                </tr>
              ) : leaveList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-calendar-check fs-2 d-block mb-2 text-muted"></i>
                      <div className="fw-semibold">No leave applications submitted yet. Click &quot;Apply for Leave&quot; above to request time off.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                leaveList.map((app) => (
                  <tr key={app.id} className="border-bottom">
                    <td>
                      <div className="fw-bold text-body">{app.leaveType}</div>
                    </td>
                    <td>
                      <span className="fw-semibold text-body">{formatDateDDMMYY(app.startDate)}</span>
                      <span className="text-secondary small mx-1">&rarr;</span>
                      <span className="fw-semibold text-body">{formatDateDDMMYY(app.endDate)}</span>
                    </td>
                    <td>
                      <span className="badge bg-body-tertiary border text-body fw-bold">
                        {app.days} Day{app.days > 1 ? "s" : ""}
                      </span>
                    </td>
                    <td style={{ maxWidth: "240px" }}>
                      <CommentTooltip text={app.reason} maxWidth="225px" className="text-body fw-medium" />
                    </td>
                    <td className="text-secondary small">{formatDateDDMMYY(app.appliedOn)}</td>
                    <td>{getStatusBadge(app.status)}</td>
                    <td>
                      <div className="d-flex align-items-center gap-1.5 small text-secondary">
                        <i className="bi bi-person-check-fill text-success"></i>
                        <span>{app.approver}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {isModalOpen && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: "rgba(0, 0, 0, 0.55)", backdropFilter: "blur(4px)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom p-4">
                <h5 className="modal-title fw-bold text-body d-flex align-items-center gap-2">
                  <i className="bi bi-airplane-engines text-warning"></i>
                  Apply for Time-Off / Leave
                </h5>
                <button type="button" className="btn-close" onClick={() => setIsModalOpen(false)}></button>
              </div>
              <form onSubmit={handleApply} noValidate>
                <div className="modal-body p-4">
                  {Object.keys(formErrors).length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                      <span>Please fix the form errors before submitting.</span>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-body small">Select Leave Category</label>
                    <select className="form-select rounded-3" value={formData.leaveType} onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}>
                      {leavePolicy.leaveCategories.map((cat: string) => {
                        const lower = cat.toLowerCase();
                        let suffix = "";
                        if (lower.includes("casual") || lower.includes("(cl)")) suffix = ` (${quota.casualCL} Days Left)`;
                        else if (lower.includes("earned") || lower.includes("(pl)")) suffix = ` (${quota.earnedPL} Days Left)`;
                        else if (lower.includes("sick") || lower.includes("(sl)")) suffix = ` (${quota.sickSL} Days Left)`;
                        else if (lower.includes("comp")) suffix = ` (${quota.compOff} Days Available)`;
                        return (
                          <option key={cat} value={cat}>
                            {cat}
                            {suffix}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label fw-semibold text-body small">Start Date</label>
                      <input
                        type="date"
                        className={`form-control rounded-3 ${formErrors.date ? "is-invalid" : ""}`}
                        required
                        value={formData.startDate}
                        onChange={(e) => {
                          setFormData({ ...formData, startDate: e.target.value });
                          if (formErrors.date) setFormErrors({ ...formErrors, date: "" });
                        }}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-body small">End Date</label>
                      <input
                        type="date"
                        className={`form-control rounded-3 ${formErrors.date ? "is-invalid" : ""}`}
                        required
                        value={formData.endDate}
                        onChange={(e) => {
                          setFormData({ ...formData, endDate: e.target.value });
                          if (e.target.value !== formData.startDate) setIsHalfDay(false);
                          if (formErrors.date) setFormErrors({ ...formErrors, date: "" });
                        }}
                      />
                    </div>
                    {formErrors.date && (
                      <div className="col-12">
                        <small className="text-danger fw-semibold">{formErrors.date}</small>
                      </div>
                    )}
                    {formData.startDate && !leaveDaySummary.invalidRange && (
                      <div className="col-12">
                        {leaveDaySummary.workingDays === 0 ? (
                          <div className="alert alert-danger py-2 px-3 small rounded-3 mb-0">
                            <i className="bi bi-calendar-x me-1.5"></i>
                            Selected date is a Weekly Off / Company Holiday, leave not required.
                          </div>
                        ) : (
                          <div className="alert alert-info py-2 px-3 small rounded-3 mb-0">
                            <i className="bi bi-calendar-check me-1.5"></i>
                            <strong>
                              {isHalfDay && formData.startDate === (formData.endDate || formData.startDate)
                                ? "0.5 Working Day"
                                : `${leaveDaySummary.workingDays} Working Day${leaveDaySummary.workingDays > 1 ? "s" : ""}`}
                            </strong>{" "}
                            will be deducted
                            {leaveDaySummary.excludedWeeklyOffs + leaveDaySummary.excludedHolidays > 0 && (
                              <span>
                                {" "}
                                ({leaveDaySummary.totalCalendarDays} calendar days &minus; {leaveDaySummary.excludedWeeklyOffs + leaveDaySummary.excludedHolidays} Weekly Off /
                                Holiday excluded)
                              </span>
                            )}
                            .
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {leavePolicy.allowHalfDay && formData.startDate && (!formData.endDate || formData.endDate === formData.startDate) && leaveDaySummary.workingDays > 0 && (
                    <div className="form-check mb-3">
                      <input className="form-check-input" type="checkbox" id="halfDayCheck" checked={isHalfDay} onChange={(e) => setIsHalfDay(e.target.checked)} />
                      <label className="form-check-label small fw-semibold text-body" htmlFor="halfDayCheck">
                        Apply as Half-Day Leave (0.5 Day)
                      </label>
                    </div>
                  )}

                  <div className="p-2.5 rounded-3 bg-body-tertiary border mb-3 small text-secondary" style={{ fontSize: "11.5px" }}>
                    Policy: Weekly Off (<strong>{weeklyOffRule === "SUNDAY_ONLY" ? "Sunday" : weeklyOffRule === "SAT_SUN" ? "Sat & Sun" : "Alt Sat & Sun"}</strong>) &amp; Confirmed
                    Holidays are auto-excluded &bull; Max <strong>{leavePolicy.maxConsecutiveDays} days</strong>/request &bull;{" "}
                    <strong>{leavePolicy.allowNegativeBalance ? "Advance/LOP permitted" : "Balance checked"}</strong>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-body small">Reason for Leave</label>
                    <textarea
                      className={`form-control rounded-3 ${formErrors.reason ? "is-invalid" : ""}`}
                      rows={3}
                      placeholder="Brief description of the reason for time-off..."
                      required
                      value={formData.reason}
                      onChange={(e) => {
                        setFormData({ ...formData, reason: e.target.value });
                        if (formErrors.reason) setFormErrors({ ...formErrors, reason: "" });
                      }}
                    ></textarea>
                    {formErrors.reason && <div className="invalid-feedback d-block fw-semibold">{formErrors.reason}</div>}
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold text-body small">Work Handover Colleague (Optional)</label>
                    <EmployeeSearchSelect
                      useDirectory
                      excludeSelf
                      value={formData.handoverContact}
                      placeholder="Type colleague name or EMP ID..."
                      onChange={(emp) => setFormData({ ...formData, handoverContact: emp?.employeeCode || "" })}
                    />
                    <small className="text-secondary d-block mt-1" style={{ fontSize: "11px" }}>
                      Selected colleague will receive a private handover request and see your active tasks upon accepting.
                    </small>
                  </div>
                </div>

                <div className="modal-footer border-top p-3 d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-light rounded-3 px-4" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 fw-bold shadow-sm"
                    disabled={isApplying || (Boolean(formData.startDate) && leaveDaySummary.workingDays === 0)}
                  >
                    {isApplying ? <ButtonSpinner label="Submitting..." /> : "Submit Request"}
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

export default EmployeeLeaves;
