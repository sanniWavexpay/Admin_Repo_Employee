import React, { useState, useEffect, useMemo } from "react";
import { useAppSelector } from "../../store";
import {
  useGetBranchesQuery,
  useUpdateBranchCoordinatesMutation,
  useGetBiometricDevicesQuery,
  useCreateBiometricDeviceMutation,
  useUpdateBiometricDeviceMutation,
  useDeleteBiometricDeviceMutation,
  useGetAttendancePolicyQuery,
  useUpdateAttendancePolicyMutation,
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetHolidaysQuery,
  useCreateHolidayMutation,
  useUpdateHolidayMutation,
  useDeleteHolidayMutation,
  useSyncLeaveQuotasMutation,
  useChangePasswordMutation,
  useForcePunchOutAllMutation,
} from "../../store/api/apiSlice";
import { getCurrentCoordinates } from "../../utils/geolocation";
import { useToast } from "../../contexts/ToastContext";
import { SectionLoader, ButtonSpinner } from "../../components/ThemeLoader";

const computeShiftHours = (start: string, end: string): number => {
  const parseHHMM = (val: string) => {
    const parts = String(val || "").split(":");
    if (parts.length !== 2) return null;
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  };
  const s = parseHHMM(start);
  const e = parseHHMM(end);
  if (s === null || e === null) return 8;
  let diff = e - s;
  if (diff <= 0) diff += 24 * 60;
  return Math.max(4, Math.min(12, Math.round((diff / 60) * 10) / 10));
};

const resolveHolidayIsoDate = (hol: any): string => {
  if (hol?.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(hol.isoDate).trim())) {
    return String(hol.isoDate).trim();
  }
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const mIdx = months.indexOf(String(hol?.monthShort || "").toUpperCase());
  const dayNum = Number(hol?.date);
  const yearNum = Number(hol?.year || new Date().getFullYear());
  if (mIdx >= 0 && Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31) {
    return `${yearNum}-${String(mIdx + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
  }
  return "";
};

type SettingsTab =
  | "geofence"
  | "biometric"
  | "policy"
  | "leave_policy"
  | "loan_policy"
  | "payroll_policy"
  | "employee_id"
  | "branding"
  | "departments"
  | "holidays"
  | "payout"
  | "password"
  | "security";

const AccountSettings: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const selectedBranchId = useAppSelector((state) => state.branch.selectedBranchId);

  const isSuperAdmin = currentUser?.role === "super_admin";
  const isBranchAdmin = currentUser?.role === "branch_admin";
  const isAdmin = isSuperAdmin || isBranchAdmin;

  const [activeTab, setActiveTab] = useState<SettingsTab>(isAdmin ? "geofence" : "security");

  // Live MongoDB Queries
  const { data: branchesApi, isLoading: loadingBranches, refetch: refetchBranches } = useGetBranchesQuery();
  const {
    data: devicesApi,
    isLoading: loadingDevices,
    refetch: refetchDevices,
  } = useGetBiometricDevicesQuery(selectedBranchId === "all" ? undefined : { branchId: selectedBranchId }, { skip: !isAdmin });
  const { data: policyApi, refetch: refetchPolicy } = useGetAttendancePolicyQuery();

  // Mutations
  const [updateCoordsApi, { isLoading: savingCoords }] = useUpdateBranchCoordinatesMutation();
  const [createDeviceApi, { isLoading: creatingDevice }] = useCreateBiometricDeviceMutation();
  const [updateDeviceApi, { isLoading: updatingDevice }] = useUpdateBiometricDeviceMutation();
  const [deleteDeviceApi] = useDeleteBiometricDeviceMutation();
  const [updatePolicyApi, { isLoading: savingPolicy }] = useUpdateAttendancePolicyMutation();

  const { data: departmentsApi, refetch: refetchDepartments } = useGetDepartmentsQuery();
  const [createDepartmentApi, { isLoading: isCreatingDept }] = useCreateDepartmentMutation();
  const [updateDepartmentApi, { isLoading: isUpdatingDept }] = useUpdateDepartmentMutation();
  const [deleteDepartmentApi] = useDeleteDepartmentMutation();

  const { data: holidaysApi, refetch: refetchHolidays } = useGetHolidaysQuery(selectedBranchId === "all" ? undefined : { branchId: selectedBranchId });
  const [createHolidayApi, { isLoading: isCreatingHoliday }] = useCreateHolidayMutation();
  const [updateHolidayApi, { isLoading: isUpdatingHoliday }] = useUpdateHolidayMutation();
  const [deleteHolidayApi] = useDeleteHolidayMutation();

  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const [deptForm, setDeptForm] = useState({ name: "", code: "", description: "" });

  const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<any>(null);
  const [holidayForm, setHolidayForm] = useState({
    name: "",
    isoDate: "",
    type: "Gazetted National",
    branchId: "all",
  });

  const departmentsList: any[] = departmentsApi?.data || [];
  const holidaysList: any[] = holidaysApi?.data || [];

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name.trim()) {
      showToast("Department name is required.", "warning");
      return;
    }
    try {
      if (editingDept) {
        const res = await updateDepartmentApi({
          id: editingDept._id,
          name: deptForm.name.trim(),
          code: deptForm.code.trim(),
          description: deptForm.description.trim(),
        }).unwrap();
        showToast(res?.message || "Department updated!", "success");
      } else {
        const res = await createDepartmentApi({
          name: deptForm.name.trim(),
          code: deptForm.code.trim(),
          description: deptForm.description.trim(),
        }).unwrap();
        showToast(res?.message || "Department created!", "success");
      }
      await refetchDepartments();
      setIsDeptModalOpen(false);
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save department.", "error");
    }
  };

  const handleDeleteDepartment = async (dept: any) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    try {
      await deleteDepartmentApi(dept._id).unwrap();
      await refetchDepartments();
      showToast(`Department "${dept.name}" removed.`, "info");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to delete department.", "error");
    }
  };

  const handleSaveHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayForm.name.trim() || !holidayForm.isoDate) {
      showToast("Holiday name and date are required.", "warning");
      return;
    }
    try {
      if (editingHoliday) {
        const res = await updateHolidayApi({
          id: editingHoliday._id,
          name: holidayForm.name.trim(),
          isoDate: holidayForm.isoDate,
          type: holidayForm.type,
          branchId: holidayForm.branchId,
        }).unwrap();
        showToast(res?.message || "Holiday updated!", "success");
      } else {
        const res = await createHolidayApi({
          name: holidayForm.name.trim(),
          isoDate: holidayForm.isoDate,
          type: holidayForm.type,
          branchId: isSuperAdmin ? holidayForm.branchId : currentUser?.branchId || "all",
        }).unwrap();
        showToast(res?.message || "Holiday added!", "success");
      }
      await refetchHolidays();
      setIsHolidayModalOpen(false);
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save holiday.", "error");
    }
  };

  const handleDeleteHoliday = async (hol: any) => {
    if (!window.confirm(`Delete holiday "${hol.name}" (${hol.date})?`)) return;
    try {
      await deleteHolidayApi(hol._id).unwrap();
      await refetchHolidays();
      showToast(`Holiday "${hol.name}" removed.`, "info");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to delete holiday.", "error");
    }
  };

  const branches = useMemo(() => {
    const list = branchesApi?.data || [];
    if (isBranchAdmin && currentUser?.branchId) {
      return list.filter((b: any) => (b.branchId || b.id) === currentUser.branchId);
    }
    return list;
  }, [branchesApi, isBranchAdmin, currentUser]);

  const devices = devicesApi?.data || [];

  // Modal 1: Edit Branch GPS & Geofence Coordinates
  const [gpsModal, setGpsModal] = useState<{
    open: boolean;
    branchId: string;
    branchName: string;
    latitude: string;
    longitude: string;
    radiusMeters: number;
  }>({
    open: false,
    branchId: "",
    branchName: "",
    latitude: "",
    longitude: "",
    radiusMeters: 150,
  });

  // Modal 2: Add / Edit / Replace Biometric Terminal
  const [deviceModal, setDeviceModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    id?: string;
    deviceSN: string;
    gateName: string;
    deviceModel: string;
    connectionMode: "Cloud Push (ADMS)" | "Local LAN Bridge";
    lanIp: string;
    branchId: string;
    status: "Active" | "Inactive";
    regenerateKey: boolean;
  }>({
    open: false,
    mode: "create",
    deviceSN: "",
    gateName: "Main Entrance Gate",
    deviceModel: "eSSL / ZKTeco Cloud Push",
    connectionMode: "Cloud Push (ADMS)",
    lanIp: "",
    branchId: currentUser?.branchId || "del_01",
    status: "Active",
    regenerateKey: false,
  });

  // Shift Policy Form State
  const [policyForm, setPolicyForm] = useState({
    shiftStartTime: "09:30",
    shiftEndTime: "18:30",
    graceMinutes: 15,
    lateMarkCutoffMinutes: 90,
    lateMarksPerHalfDay: 3,
    lunchAllowanceMinutes: 45,
    quickExitAllowanceMinutes: 15,
    fullDayMinHours: 8,
    halfDayMinHours: 4,
    duplicateScanCooldownSeconds: 180,
    gpsRadiusMeters: 150,
  });

  const [brandingForm, setBrandingForm] = useState({
    companyName: "WorkSync Enterprise Pvt. Ltd.",
    companyTagline: "Enterprise Workforce & Payroll Management",
    companyAddress: "Level 14, Corporate Business Park, BKC, Mumbai - 400051",
    companyPhone: "+91 22 6192 4000",
    companyEmail: "payroll@worksync.io",
    companyGstin: "27AAACW8921P1Z5",
    companyPan: "AAACW8921P",
    signatoryName: "Authorized Signatory",
    signatoryTitle: "Director — HR & Payroll",
    logoUrl: "",
    accentColor: "#4F46E5",
    footerNote: "This is a computer-generated official payslip issued on company letterhead and does not require a physical signature.",
  });

  const [payoutForm, setPayoutForm] = useState({
    provider: "none" as "none" | "razorpayx" | "cashfree",
    mode: "sandbox" as "sandbox" | "live",
    sourceAccountNumber: "",
    keyId: "",
    keySecret: "",
  });

  const [leavePolicyForm, setLeavePolicyForm] = useState({
    earnedPL: 12,
    casualCL: 4,
    sickSL: 3,
    compOffDefault: 0,
    maternityPaternityDays: 84,
    maxConsecutiveDays: 15,
    allowHalfDay: true,
    allowNegativeBalance: false,
    carryForwardEnabled: true,
    maxCarryForwardDays: 6,
    leaveCategories: ["Casual Leave (CL)", "Sick Leave (SL)", "Earned Leave (PL)", "Maternity/Paternity"],
  });
  const [newLeaveCategory, setNewLeaveCategory] = useState("");

  const [loanPolicyForm, setLoanPolicyForm] = useState({
    enabled: true,
    minAmount: 5000,
    maxAmount: 150000,
    maxSalaryMultiplier: 3,
    maxTenureMonths: 12,
    allowedTenures: [3, 6, 9, 12],
    interestRateAnnualPct: 0,
    minServiceMonths: 0,
    allowMultipleActiveLoans: false,
    autoDeductPayrollDefault: true,
    loanCategories: ["Salary Advance", "Medical / Emergency", "Home Assistance", "Higher Education", "Festival / Family"],
  });
  const [newLoanCategory, setNewLoanCategory] = useState("");

  const [payrollPolicyForm, setPayrollPolicyForm] = useState({
    autoSyncAttendanceLop: true,
    payDayBasis: "CALENDAR_DAYS" as "CALENDAR_DAYS" | "FIXED_30_DAYS",
    weeklyOffRule: "SUNDAY_ONLY" as "SUNDAY_ONLY" | "SAT_SUN" | "ALT_SAT_SUN",
    autoOffsetHalfDayWithLeave: true,
    missedPunchOutDeduction: "HALF_DAY" as "HALF_DAY" | "FULL_DAY" | "NONE",
    missingPunchRule: "FROM_FIRST_PUNCH" as "FROM_FIRST_PUNCH" | "STRICT_FULL_MONTH" | "EXPLICIT_ONLY",
    sandwichRuleEnabled: false,
    overtimePayEnabled: false,
    overtimeRateMultiplier: 1.0,
    pfRatePct: 12,
    tdsThresholdAmount: 60000,
    tdsRatePct: 5,
    holdNoticePeriodSalaries: true,
  });

  const [biometricPolicyForm, setBiometricPolicyForm] = useState({
    requireFaceForWebLogin: false,
    requireFaceForWebPunch: true,
    requireFaceForMobilePunch: true,
    requireFingerprintForMobilePunch: true,
    faceMatchThreshold: 0.52,
  });

  const [employeeIdConfig, setEmployeeIdConfig] = useState({
    mode: "auto_branch" as "auto_branch" | "custom",
    defaultPrefix: "EMP",
    separator: "-",
    paddingDigits: 3,
    allowManualOverride: true,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPwdFields, setShowPwdFields] = useState(false);

  const [syncLeaveQuotasApi, { isLoading: syncingQuotas }] = useSyncLeaveQuotasMutation();
  const [changePasswordApi, { isLoading: changingPassword }] = useChangePasswordMutation();
  const [forcePunchOutAllApi, { isLoading: punchingOutAll }] = useForcePunchOutAllMutation();

  useEffect(() => {
    const p = policyApi?.data;
    if (p) {
      const sTime = p.shiftStartTime || "09:30";
      const eTime = p.shiftEndTime || "18:30";
      setPolicyForm({
        shiftStartTime: sTime,
        shiftEndTime: eTime,
        graceMinutes: Number(p.graceMinutes ?? 15),
        lateMarkCutoffMinutes: Number(p.lateMarkCutoffMinutes ?? 90),
        lateMarksPerHalfDay: Number(p.lateMarksPerHalfDay ?? 3),
        lunchAllowanceMinutes: Number(p.lunchAllowanceMinutes ?? 45),
        quickExitAllowanceMinutes: Number(p.quickExitAllowanceMinutes ?? 15),
        fullDayMinHours: computeShiftHours(sTime, eTime),
        halfDayMinHours: Number(p.halfDayMinHours ?? 4),
        duplicateScanCooldownSeconds: Number(p.duplicateScanCooldownSeconds ?? 180),
        gpsRadiusMeters: Number(p.gpsRadiusMeters ?? 150),
      });
      if (p.branding) {
        setBrandingForm((prev) => ({
          ...prev,
          ...p.branding,
        }));
      }
      if (p.payoutGateway) {
        setPayoutForm({
          provider: p.payoutGateway.provider || "none",
          mode: p.payoutGateway.mode || "sandbox",
          sourceAccountNumber: p.payoutGateway.sourceAccountNumber || "",
          keyId: p.payoutGateway.keyId || "",
          keySecret: p.payoutGateway.keySecret || "",
        });
      }
      if (p.leavePolicy) {
        setLeavePolicyForm({
          earnedPL: Number(p.leavePolicy.earnedPL ?? 12),
          casualCL: Number(p.leavePolicy.casualCL ?? 4),
          sickSL: Number(p.leavePolicy.sickSL ?? 3),
          compOffDefault: Number(p.leavePolicy.compOffDefault ?? 0),
          maternityPaternityDays: Number(p.leavePolicy.maternityPaternityDays ?? 84),
          maxConsecutiveDays: Number(p.leavePolicy.maxConsecutiveDays ?? 15),
          allowHalfDay: p.leavePolicy.allowHalfDay !== undefined ? Boolean(p.leavePolicy.allowHalfDay) : true,
          allowNegativeBalance: Boolean(p.leavePolicy.allowNegativeBalance),
          carryForwardEnabled: p.leavePolicy.carryForwardEnabled !== undefined ? Boolean(p.leavePolicy.carryForwardEnabled) : true,
          maxCarryForwardDays: Number(p.leavePolicy.maxCarryForwardDays ?? 6),
          leaveCategories:
            Array.isArray(p.leavePolicy.leaveCategories) && p.leavePolicy.leaveCategories.length > 0
              ? p.leavePolicy.leaveCategories
              : ["Casual Leave (CL)", "Sick Leave (SL)", "Earned Leave (PL)", "Maternity/Paternity"],
        });
      }
      if (p.loanPolicy) {
        setLoanPolicyForm({
          enabled: p.loanPolicy.enabled !== undefined ? Boolean(p.loanPolicy.enabled) : true,
          minAmount: Number(p.loanPolicy.minAmount ?? 5000),
          maxAmount: Number(p.loanPolicy.maxAmount ?? 150000),
          maxSalaryMultiplier: Number(p.loanPolicy.maxSalaryMultiplier ?? 3),
          maxTenureMonths: Number(p.loanPolicy.maxTenureMonths ?? 12),
          allowedTenures: Array.isArray(p.loanPolicy.allowedTenures) && p.loanPolicy.allowedTenures.length > 0 ? p.loanPolicy.allowedTenures.map(Number) : [3, 6, 9, 12],
          interestRateAnnualPct: Number(p.loanPolicy.interestRateAnnualPct ?? 0),
          minServiceMonths: Number(p.loanPolicy.minServiceMonths ?? 0),
          allowMultipleActiveLoans: Boolean(p.loanPolicy.allowMultipleActiveLoans),
          autoDeductPayrollDefault: p.loanPolicy.autoDeductPayrollDefault !== undefined ? Boolean(p.loanPolicy.autoDeductPayrollDefault) : true,
          loanCategories:
            Array.isArray(p.loanPolicy.loanCategories) && p.loanPolicy.loanCategories.length > 0
              ? p.loanPolicy.loanCategories
              : ["Salary Advance", "Medical / Emergency", "Home Assistance", "Higher Education", "Festival / Family"],
        });
      }
      if (p.payrollPolicy) {
        setPayrollPolicyForm({
          autoSyncAttendanceLop: p.payrollPolicy.autoSyncAttendanceLop !== undefined ? Boolean(p.payrollPolicy.autoSyncAttendanceLop) : true,
          payDayBasis: p.payrollPolicy.payDayBasis === "FIXED_30_DAYS" ? "FIXED_30_DAYS" : "CALENDAR_DAYS",
          weeklyOffRule: (p.payrollPolicy.weeklyOffRule || "SUNDAY_ONLY") as "SUNDAY_ONLY" | "SAT_SUN" | "ALT_SAT_SUN",
          autoOffsetHalfDayWithLeave: p.payrollPolicy.autoOffsetHalfDayWithLeave !== undefined ? Boolean(p.payrollPolicy.autoOffsetHalfDayWithLeave) : true,
          missedPunchOutDeduction: p.payrollPolicy.missedPunchOutDeduction || "HALF_DAY",
          missingPunchRule: p.payrollPolicy.missingPunchRule || "FROM_FIRST_PUNCH",
          sandwichRuleEnabled: Boolean(p.payrollPolicy.sandwichRuleEnabled),
          overtimePayEnabled: Boolean(p.payrollPolicy.overtimePayEnabled),
          overtimeRateMultiplier: Number(p.payrollPolicy.overtimeRateMultiplier ?? 1.0),
          pfRatePct: Number(p.payrollPolicy.pfRatePct ?? 12),
          tdsThresholdAmount: Number(p.payrollPolicy.tdsThresholdAmount ?? 60000),
          tdsRatePct: Number(p.payrollPolicy.tdsRatePct ?? 5),
          holdNoticePeriodSalaries: p.payrollPolicy.holdNoticePeriodSalaries !== undefined ? Boolean(p.payrollPolicy.holdNoticePeriodSalaries) : true,
        });
      }
      if (p.biometricPolicy) {
        setBiometricPolicyForm({
          requireFaceForWebLogin: Boolean(p.biometricPolicy.requireFaceForWebLogin),
          requireFaceForWebPunch: p.biometricPolicy.requireFaceForWebPunch !== undefined ? Boolean(p.biometricPolicy.requireFaceForWebPunch) : true,
          requireFaceForMobilePunch: p.biometricPolicy.requireFaceForMobilePunch !== undefined ? Boolean(p.biometricPolicy.requireFaceForMobilePunch) : true,
          requireFingerprintForMobilePunch: p.biometricPolicy.requireFingerprintForMobilePunch !== undefined ? Boolean(p.biometricPolicy.requireFingerprintForMobilePunch) : true,
          faceMatchThreshold: Number(p.biometricPolicy.faceMatchThreshold ?? 0.52),
        });
      }
      if (p.employeeIdConfig) {
        setEmployeeIdConfig({
          mode: p.employeeIdConfig.mode === "custom" ? "custom" : "auto_branch",
          defaultPrefix: p.employeeIdConfig.defaultPrefix || "EMP",
          separator: p.employeeIdConfig.separator ?? "-",
          paddingDigits: Number(p.employeeIdConfig.paddingDigits ?? 3),
          allowManualOverride: p.employeeIdConfig.allowManualOverride !== undefined ? Boolean(p.employeeIdConfig.allowManualOverride) : true,
        });
      }
    }
  }, [policyApi]);

  const handleSaveEmployeeIdConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePolicyApi({ employeeIdConfig }).unwrap();
      await refetchPolicy();
      showToast("Employee ID format & numbering policy saved!", "success", "Employee ID Settings Updated");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save Employee ID settings.", "error");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      showToast("Please enter your current and new password.", "warning");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast("New password must be at least 6 characters long.", "warning");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("New password and confirmation do not match.", "warning");
      return;
    }
    try {
      const res = await changePasswordApi({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      }).unwrap();
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast(res?.message || "Password updated successfully!", "success", "Password Changed");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to update password.", "error");
    }
  };

  const handleSavePayrollPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePolicyApi({ payrollPolicy: payrollPolicyForm }).unwrap();
      await refetchPolicy();
      showToast("Payroll & LOP reconciliation rules saved!", "success", "Payroll Policy Updated");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save payroll LOP policy.", "error");
    }
  };

  const handleSaveLeavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePolicyApi({ leavePolicy: leavePolicyForm }).unwrap();
      await refetchPolicy();
      showToast("Leave quotas & policy rules saved!", "success", "Leave Policy Updated");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save leave policy.", "error");
    }
  };

  const handleSyncLeaveQuotas = async () => {
    if (!window.confirm("Save current quotas and recalculate remaining PL/CL/SL balances (New Annual - Already Availed) for all active employees?")) {
      return;
    }
    try {
      await updatePolicyApi({ leavePolicy: leavePolicyForm }).unwrap();
      const syncRes = await syncLeaveQuotasApi().unwrap();
      await refetchPolicy();
      showToast(syncRes?.message || "All staff leave quotas synced!", "success", "Staff Quotas Synced");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to sync quotas to employees.", "error");
    }
  };

  const handleSaveLoanPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loanPolicyForm.minAmount > loanPolicyForm.maxAmount) {
      showToast("Minimum loan amount cannot exceed maximum loan amount.", "warning");
      return;
    }
    if (loanPolicyForm.allowedTenures.length === 0) {
      showToast("Select at least one allowed repayment tenure month.", "warning");
      return;
    }
    try {
      await updatePolicyApi({ loanPolicy: loanPolicyForm }).unwrap();
      await refetchPolicy();
      showToast("Loan & salary advance policy saved!", "success", "Loan Policy Updated");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save loan policy.", "error");
    }
  };

  const handleSavePayoutGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await updatePolicyApi({ payoutGateway: payoutForm }).unwrap();
      await refetchPolicy();
      showToast(res?.message || "Payout gateway settings saved!", "success", "Payout Gateway Updated");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to save payout gateway settings.", "error");
    }
  };

  const handleOpenGpsModal = (b: any) => {
    setGpsModal({
      open: true,
      branchId: b.branchId || b.id,
      branchName: b.name,
      latitude: String(b.coordinates?.latitude ?? ""),
      longitude: String(b.coordinates?.longitude ?? ""),
      radiusMeters: Number(b.coordinates?.radiusMeters ?? policyForm.gpsRadiusMeters ?? 150),
    });
  };

  const handleFillCurrentGps = async () => {
    try {
      const coords = await getCurrentCoordinates();
      setGpsModal((prev) => ({
        ...prev,
        latitude: String(coords.latitude),
        longitude: String(coords.longitude),
      }));
      showToast("Current GPS coordinates captured!", "info", "Location Detected");
    } catch (err: any) {
      showToast(err?.message || "Unable to detect browser location.", "error");
    }
  };

  const handleSaveGps = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await updateCoordsApi({
        id: gpsModal.branchId,
        latitude: Number(gpsModal.latitude),
        longitude: Number(gpsModal.longitude),
        radiusMeters: Number(gpsModal.radiusMeters),
      }).unwrap();
      await refetchBranches();
      setGpsModal((prev) => ({ ...prev, open: false }));
      showToast(res?.message || "Branch GPS coordinates updated!", "success", "Geofence Saved");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to update branch GPS coordinates.", "error");
    }
  };

  const handleOpenCreateDevice = () => {
    setDeviceModal({
      open: true,
      mode: "create",
      deviceSN: "",
      gateName: "Main Entrance Gate",
      deviceModel: "eSSL / ZKTeco Cloud Push",
      connectionMode: "Cloud Push (ADMS)",
      lanIp: "",
      branchId: isBranchAdmin && currentUser?.branchId ? currentUser.branchId : selectedBranchId !== "all" ? selectedBranchId : branches[0]?.branchId || "del_01",
      status: "Active",
      regenerateKey: false,
    });
  };

  const handleOpenEditDevice = (dev: any) => {
    setDeviceModal({
      open: true,
      mode: "edit",
      id: dev._id,
      deviceSN: dev.deviceSN || "",
      gateName: dev.gateName || "",
      deviceModel: dev.deviceModel || "eSSL / ZKTeco Cloud Push",
      connectionMode: dev.connectionMode || "Cloud Push (ADMS)",
      lanIp: dev.lanIp || "",
      branchId: dev.branchId || "del_01",
      status: dev.status || "Active",
      regenerateKey: false,
    });
  };

  const handleSaveDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    const br = branches.find((b: any) => (b.branchId || b.id) === deviceModal.branchId) || branches[0];
    try {
      if (deviceModal.mode === "create") {
        const res = await createDeviceApi({
          deviceSN: deviceModal.deviceSN,
          gateName: deviceModal.gateName,
          deviceModel: deviceModal.deviceModel,
          connectionMode: deviceModal.connectionMode,
          lanIp: deviceModal.lanIp,
          branchId: br?.branchId || deviceModal.branchId,
          branchName: br?.name || deviceModal.branchId,
        }).unwrap();
        showToast(res?.message || "Biometric terminal registered!", "success", "Terminal Added");
      } else if (deviceModal.id) {
        const res = await updateDeviceApi({
          id: deviceModal.id,
          deviceSN: deviceModal.deviceSN,
          gateName: deviceModal.gateName,
          deviceModel: deviceModal.deviceModel,
          connectionMode: deviceModal.connectionMode,
          lanIp: deviceModal.lanIp,
          branchId: br?.branchId || deviceModal.branchId,
          branchName: br?.name || deviceModal.branchId,
          status: deviceModal.status,
          regenerateKey: deviceModal.regenerateKey,
        }).unwrap();
        showToast(res?.message || "Biometric terminal updated!", "success", "Terminal Updated");
      }
      await refetchDevices();
      setDeviceModal((prev) => ({ ...prev, open: false }));
    } catch (err: any) {
      showToast(err?.data?.message || "Unable to save biometric terminal.", "error");
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await updatePolicyApi(policyForm).unwrap();
      await refetchPolicy();
      showToast(res?.message || "Shift & Attendance policy saved!", "success", "Policy Updated");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to update shift policy.", "error");
    }
  };

  const webhookEndpoint = `${window.location.protocol}//${window.location.hostname}:5000/api/attendance/biometric-webhook`;

  return (
    <div className="container-fluid py-3 px-2 px-md-4">
      {/* Page Header */}
      <div className="row align-items-center justify-content-between g-3 mb-4">
        <div className="col-12 col-md-auto">
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge rounded-pill bg-theme-1-subtle text-theme-1 border px-3 py-1">
              <i className="bi bi-shield-lock-fill me-1"></i>
              {isSuperAdmin ? "Super Admin Control" : isBranchAdmin ? "Branch Admin Control" : "Employee Security"}
            </span>
          </div>
          <h3 className="mb-0 fw-bold">Security, Geofence &amp; Hardware Settings</h3>
          <p className="text-secondary small mb-0">Manage office GPS coordinates, LAN/Cloud biometric terminals, shift grace rules, and access security</p>
        </div>
      </div>

      {/* Clean Wrapping Top Tab Bar (Full Width Content Below) */}
      <div className="d-flex flex-wrap align-items-center gap-1.5 p-2 rounded-4 bg-body-tertiary border shadow-sm mb-4">
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "geofence" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("geofence")}
          >
            <i className="bi bi-geo-alt-fill"></i>
            <span>GPS Geofence</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "biometric" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("biometric")}
          >
            <i className="bi bi-fingerprint"></i>
            <span>Biometric Devices</span>
          </button>
        )}
        <button
          type="button"
          className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
            activeTab === "policy" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
          }`}
          style={{ fontSize: "0.80rem" }}
          onClick={() => setActiveTab("policy")}
        >
          <i className="bi bi-clock-history"></i>
          <span>Shift &amp; Attendance</span>
        </button>
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "leave_policy" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("leave_policy")}
          >
            <i className="bi bi-calendar2-check-fill"></i>
            <span>Leave Quotas</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "loan_policy" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("loan_policy")}
          >
            <i className="bi bi-cash-coin"></i>
            <span>Loan Rules</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "payroll_policy" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("payroll_policy")}
          >
            <i className="bi bi-calculator-fill"></i>
            <span>Payroll &amp; LOP</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "branding" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("branding")}
          >
            <i className="bi bi-file-earmark-richtext"></i>
            <span>Letterhead</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "departments" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("departments")}
          >
            <i className="bi bi-grid-1x2-fill"></i>
            <span>Departments</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "holidays" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("holidays")}
          >
            <i className="bi bi-calendar-event-fill"></i>
            <span>Holiday Calendar</span>
          </button>
        )}
        {isSuperAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "payout" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("payout")}
          >
            <i className="bi bi-bank2"></i>
            <span>Payout Gateway</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
              activeTab === "employee_id" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
            }`}
            style={{ fontSize: "0.80rem" }}
            onClick={() => setActiveTab("employee_id")}
          >
            <i className="bi bi-person-badge-fill"></i>
            <span>Employee ID Format</span>
          </button>
        )}
        <button
          type="button"
          className={`btn btn-sm rounded-3 px-2.5 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
            activeTab === "security" ? "btn-primary shadow-sm" : "btn-link text-body text-decoration-none"
          }`}
          style={{ fontSize: "0.80rem" }}
          onClick={() => setActiveTab("security")}
        >
          <i className="bi bi-shield-check"></i>
          <span>Access Scope</span>
        </button>
      </div>

      {/* TAB 1: OFFICE LOCATION & GPS GEOFENCE CONTROL */}
      {activeTab === "geofence" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-crosshair text-primary"></i>
                <span>Office GPS Coordinates &amp; Punch Geofence</span>
              </h5>
              <p className="text-secondary small mb-0">Edit latitude, longitude, and allowed radius (meters) for Web Portal / Mobile GPS punch validation</p>
            </div>
          </div>

          {loadingBranches ? (
            <SectionLoader message="Loading branch coordinates..." minHeight="180px" />
          ) : (
            <div className="row g-3 align-items-stretch">
              {branches.map((b: any) => (
                <div key={b.branchId || b._id} className="col-12 col-md-6 d-flex flex-column">
                  <div className="p-3.5 rounded-4 border bg-body-tertiary h-100 d-flex flex-column justify-content-between gap-3">
                    <div>
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                        <span className="badge bg-primary-subtle text-primary font-monospace fw-bold px-2.5 py-1">{b.code}</span>
                        <span className="badge bg-success-subtle text-success fw-semibold px-2.5 py-1">Radius: {b.coordinates?.radiusMeters || 150}m</span>
                      </div>
                      <h6 className="fw-bold text-body mb-1">{b.name}</h6>
                      <p className="text-secondary small mb-2">{b.address || b.city}</p>
                      <div className="p-2.5 rounded-3 border bg-body font-monospace small d-flex align-items-center justify-content-between">
                        <span className="text-secondary">Lat / Lng:</span>
                        <strong className="text-body">
                          {b.coordinates?.latitude ?? "19.0760"}, {b.coordinates?.longitude ?? "72.8777"}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm btn-primary rounded-3 py-2 fw-semibold w-100 d-flex align-items-center justify-content-center gap-1.5"
                      onClick={() => handleOpenGpsModal(b)}
                    >
                      <i className="bi bi-pencil-square"></i>
                      <span>Edit Coordinates / Set Current GPS</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BIOMETRIC HARDWARE TERMINALS (CLOUD PUSH & LAN IP) */}
      {activeTab === "biometric" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-fingerprint text-primary"></i>
                <span>Biometric Hardware Terminals (Cloud Push &amp; LAN)</span>
              </h5>
              <p className="text-secondary small mb-0">Add, edit, or replace Thumb/Face machines, update LAN IP, or rotate API keys</p>
            </div>
            <button type="button" className="btn btn-sm btn-primary rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5" onClick={handleOpenCreateDevice}>
              <i className="bi bi-plus-lg"></i>
              <span>Register Terminal</span>
            </button>
          </div>

          {/* Webhook Quick Copy Strip */}
          <div className="p-3 rounded-3 border bg-body-tertiary mb-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="small">
              <strong className="text-body d-block">Cloud Push / LAN Bridge Webhook URL</strong>
              <code className="text-primary">{webhookEndpoint}</code>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
              onClick={() => {
                navigator.clipboard?.writeText(webhookEndpoint);
                showToast("Webhook URL copied to clipboard!", "success", "Copied");
              }}
            >
              <i className="bi bi-clipboard me-1"></i>Copy Webhook URL
            </button>
          </div>

          {loadingDevices ? (
            <SectionLoader message="Loading registered biometric terminals..." minHeight="180px" />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 text-nowrap">
                <thead>
                  <tr className="border-bottom text-secondary small text-uppercase">
                    <th>Terminal SN</th>
                    <th>Branch &amp; Gate</th>
                    <th>Sync Mode &amp; LAN IP</th>
                    <th>Device API Key</th>
                    <th>Status</th>
                    <th>Scans</th>
                    <th className="text-end">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-secondary py-4 small">
                        No biometric terminals registered yet. Click &quot;Register Terminal&quot; to add an office Thumb/Face machine.
                      </td>
                    </tr>
                  ) : (
                    devices.map((dev: any) => (
                      <tr key={dev._id}>
                        <td>
                          <span className="badge bg-primary-subtle text-primary font-monospace fw-bold px-2.5 py-1">{dev.deviceSN}</span>
                        </td>
                        <td>
                          <div className="fw-semibold small text-body">{dev.gateName}</div>
                          <small className="text-secondary">{dev.branchName}</small>
                        </td>
                        <td>
                          <div className="small fw-semibold text-body">{dev.connectionMode}</div>
                          <small className="text-secondary font-monospace">{dev.lanIp || "Direct Cloud Push"}</small>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary font-monospace py-0.5 px-2"
                            style={{ fontSize: "11px" }}
                            onClick={() => {
                              navigator.clipboard?.writeText(dev.apiKey);
                              showToast(`API Key copied for ${dev.deviceSN}`, "success", "Copied");
                            }}
                          >
                            <i className="bi bi-clipboard me-1"></i>
                            {dev.apiKey.slice(0, 14)}...
                          </button>
                        </td>
                        <td>
                          <span className={`badge rounded-pill px-2.5 py-1 ${dev.status === "Active" ? "bg-success-subtle text-success" : "bg-secondary-subtle text-secondary"}`}>
                            {dev.status}
                          </span>
                        </td>
                        <td>
                          <span className="badge bg-info-subtle text-info fw-bold">{dev.totalScans || 0}</span>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-1.5">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary rounded-2 px-2 py-1"
                              onClick={() => handleOpenEditDevice(dev)}
                              title="Edit / Replace Terminal"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger rounded-2 px-2 py-1"
                              onClick={async () => {
                                try {
                                  await deleteDeviceApi(dev._id).unwrap();
                                  await refetchDevices();
                                  showToast(`Terminal ${dev.deviceSN} removed.`, "info", "Removed");
                                } catch (err: any) {
                                  showToast(err?.data?.message || "Failed to delete terminal.", "error");
                                }
                              }}
                              title="Delete Terminal"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SHIFT & ATTENDANCE POLICY */}
      {activeTab === "policy" && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-sliders text-primary"></i>
                <span>Company Shift, Grace &amp; Break Policy</span>
              </h5>
              <p className="text-secondary small mb-0">
                {isSuperAdmin ? "Changes apply dynamically across all branches and punch calculations " : "Company-wide shift rules configured by Super Admin"}
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePolicy}>
            <div className="row g-3">
              <div className="col-6 col-md-3">
                <label className="form-label">Shift Start (24h)</label>
                <input
                  type="time"
                  className="form-control"
                  value={policyForm.shiftStartTime}
                  disabled={!isSuperAdmin}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setPolicyForm({
                      ...policyForm,
                      shiftStartTime: nextStart,
                      fullDayMinHours: computeShiftHours(nextStart, policyForm.shiftEndTime),
                    });
                  }}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Shift End (24h)</label>
                <input
                  type="time"
                  className="form-control"
                  value={policyForm.shiftEndTime}
                  disabled={!isSuperAdmin}
                  onChange={(e) => {
                    const nextEnd = e.target.value;
                    setPolicyForm({
                      ...policyForm,
                      shiftEndTime: nextEnd,
                      fullDayMinHours: computeShiftHours(policyForm.shiftStartTime, nextEnd),
                    });
                  }}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label d-flex align-items-center justify-content-between">
                  <span>Full-Day Hours</span>
                  <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: "10px" }}>
                    Auto
                  </span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  className="form-control bg-body-tertiary text-secondary"
                  value={policyForm.fullDayMinHours}
                  readOnly
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Grace Window (mins)</label>
                <input
                  type="number"
                  className="form-control"
                  value={policyForm.graceMinutes}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPolicyForm({ ...policyForm, graceMinutes: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Late Cutoff (mins)</label>
                <input
                  type="number"
                  className="form-control"
                  value={policyForm.lateMarkCutoffMinutes}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPolicyForm({ ...policyForm, lateMarkCutoffMinutes: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Lunch Break (mins)</label>
                <input
                  type="number"
                  className="form-control"
                  value={policyForm.lunchAllowanceMinutes}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPolicyForm({ ...policyForm, lunchAllowanceMinutes: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Quick/Courier (mins)</label>
                <input
                  type="number"
                  className="form-control"
                  value={policyForm.quickExitAllowanceMinutes}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPolicyForm({ ...policyForm, quickExitAllowanceMinutes: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>

              <div className="col-6 col-md-3">
                <label className="form-label">Default GPS Radius (m)</label>
                <input
                  type="number"
                  className="form-control"
                  value={policyForm.gpsRadiusMeters}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPolicyForm({ ...policyForm, gpsRadiusMeters: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
            </div>

            {isSuperAdmin && (
              <div className="mt-4 d-flex justify-content-end">
                <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={savingPolicy}>
                  {savingPolicy ? <ButtonSpinner label="Saving Policy..." /> : "Save Shift & Policy Settings"}
                </button>
              </div>
            )}
          </form>

          {isSuperAdmin && (
            <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div>
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2 text-body">
                  <i className="bi bi-box-arrow-right text-danger"></i>
                  <span>End-of-Day Shift Close (Punch-Out All Active Staff)</span>
                </h6>
                <small className="text-secondary">
                  Cleanly closes all currently active shifts ({selectedBranchId === "all" ? "All Branches" : "Selected Branch"}) at current server time with full net-hours
                  calculation.
                </small>
              </div>
              <button
                type="button"
                className="btn btn-outline-danger rounded-3 px-3.5 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                disabled={punchingOutAll}
                onClick={async () => {
                  try {
                    const res = await forcePunchOutAllApi({ branchId: selectedBranchId }).unwrap();
                    showToast(res?.message || "Active shifts punched out cleanly.", "success", "Shift Closed");
                  } catch (err: any) {
                    showToast(err?.data?.message || "Failed to punch out active shifts.", "error");
                  }
                }}
              >
                {punchingOutAll ? (
                  <ButtonSpinner label="Closing Shifts..." />
                ) : (
                  <>
                    <i className="bi bi-power"></i>
                    <span>Punch-Out All Active Staff</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB: LEAVE QUOTAS & POLICY */}
      {activeTab === "leave_policy" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-calendar2-check-fill text-warning"></i>
                <span>Annual Leave Quotas &amp; Policy Rules</span>
              </h5>
              <p className="text-secondary small mb-0">
                {isSuperAdmin
                  ? "Configure yearly paid leave entitlements, half-day & balance rules across Employees & Leave Inbox"
                  : "Company-wide leave quotas & rules configured by Super Admin"}
              </p>
            </div>
            <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-1.5 fw-bold">
              {leavePolicyForm.earnedPL + leavePolicyForm.casualCL + leavePolicyForm.sickSL} Total Paid Days / Year
            </span>
          </div>

          <form onSubmit={handleSaveLeavePolicy}>
            <div className="row g-3 mb-4">
              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">Earned / Privilege Leave (PL)</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  className="form-control"
                  value={leavePolicyForm.earnedPL}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, earnedPL: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">Casual Leave (CL)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  className="form-control"
                  value={leavePolicyForm.casualCL}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, casualCL: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">Sick / Medical Leave (SL)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  className="form-control"
                  value={leavePolicyForm.sickSL}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, sickSL: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">Default Comp-Off Credits</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  className="form-control"
                  value={leavePolicyForm.compOffDefault}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, compOffDefault: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>

              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Maternity / Paternity Limit (Days)</label>
                <input
                  type="number"
                  min={0}
                  max={365}
                  className="form-control"
                  value={leavePolicyForm.maternityPaternityDays}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, maternityPaternityDays: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Max Consecutive Days / Request</label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  className="form-control"
                  value={leavePolicyForm.maxConsecutiveDays}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, maxConsecutiveDays: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">Max Carry Forward Days / Year</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  className="form-control"
                  value={leavePolicyForm.maxCarryForwardDays}
                  disabled={!isSuperAdmin || !leavePolicyForm.carryForwardEnabled}
                  onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, maxCarryForwardDays: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
            </div>

            {/* Policy Rule Toggles */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-4">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Allow Half-Day Requests</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Permit 0.5 day time-off applications
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={leavePolicyForm.allowHalfDay}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, allowHalfDay: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Allow Negative Balance</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Permit apply even if bucket quota is 0
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={leavePolicyForm.allowNegativeBalance}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, allowNegativeBalance: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Year-End Carry Forward</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Roll over unused PL days into next FY
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={leavePolicyForm.carryForwardEnabled}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setLeavePolicyForm({ ...leavePolicyForm, carryForwardEnabled: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Leave Categories Editor */}
            <div className="p-3.5 rounded-4 border bg-body-tertiary mb-4">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2.5">
                <div>
                  <strong className="small text-body d-block">Leave Application Categories</strong>
                  <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                    Categories shown in Employee Leave Portal &amp; HR Leave Inbox
                  </small>
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {leavePolicyForm.leaveCategories.map((cat) => {
                  const isCoreBucket = cat === "Casual Leave (CL)" || cat === "Sick Leave (SL)" || cat === "Earned Leave (PL)";
                  return (
                    <span key={cat} className="badge bg-body border text-body rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2">
                      <span>{cat}</span>
                      {isSuperAdmin && !isCoreBucket && (
                        <button
                          type="button"
                          className="btn-close"
                          style={{ fontSize: "0.55rem" }}
                          aria-label={`Remove ${cat}`}
                          onClick={() =>
                            setLeavePolicyForm((prev) => ({
                              ...prev,
                              leaveCategories: prev.leaveCategories.filter((c) => c !== cat),
                            }))
                          }
                        />
                      )}
                    </span>
                  );
                })}
              </div>
              {isSuperAdmin && (
                <div className="input-group input-group-sm" style={{ maxWidth: 420 }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Add custom type (e.g. Bereavement Leave, Unpaid / LWP)"
                    value={newLeaveCategory}
                    onChange={(e) => setNewLeaveCategory(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary fw-semibold"
                    onClick={() => {
                      const val = newLeaveCategory.trim();
                      if (!val) return;
                      if (!leavePolicyForm.leaveCategories.includes(val)) {
                        setLeavePolicyForm((prev) => ({
                          ...prev,
                          leaveCategories: [...prev.leaveCategories, val],
                        }));
                      }
                      setNewLeaveCategory("");
                    }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Add Type
                  </button>
                </div>
              )}
            </div>

            {isSuperAdmin && (
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5"
                  disabled={syncingQuotas || savingPolicy}
                  onClick={handleSyncLeaveQuotas}
                >
                  {syncingQuotas ? (
                    <ButtonSpinner label="Syncing Staff..." />
                  ) : (
                    <>
                      <i className="bi bi-arrow-repeat"></i>
                      <span>Sync New Quotas to Existing Staff</span>
                    </>
                  )}
                </button>
                <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={savingPolicy}>
                  {savingPolicy ? <ButtonSpinner label="Saving..." /> : "Save Leave Policy"}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB: LOAN & ADVANCE POLICY RULES */}
      {activeTab === "loan_policy" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-cash-coin text-pink"></i>
                <span>Employee Loans &amp; Salary Advance Policy</span>
              </h5>
              <p className="text-secondary small mb-0">
                {isSuperAdmin
                  ? "Define borrowing caps, salary multipliers, EMI interest rates, service eligibility & loan categories"
                  : "Company-wide employee loan & advance rules configured by Super Admin"}
              </p>
            </div>
            <span className={`badge rounded-pill px-3 py-1.5 fw-bold ${loanPolicyForm.enabled ? "bg-success-subtle text-success" : "bg-secondary-subtle text-secondary"}`}>
              {loanPolicyForm.enabled ? "Self-Service Loans Active" : "Self-Service Loans Paused"}
            </span>
          </div>

          <form onSubmit={handleSaveLoanPolicy}>
            {/* Top Master Toggle */}
            <div className="p-3 rounded-3 border bg-body-tertiary mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <strong className="text-body d-block small">Enable Employee Self-Service Loan &amp; Advance Applications</strong>
                <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                  When disabled, only HR / Admins can sanction advances from Loans &amp; Advances Dashboard
                </small>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={loanPolicyForm.enabled}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, enabled: e.target.checked })}
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Minimum Amount (₹)</label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  className="form-control"
                  value={loanPolicyForm.minAmount}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, minAmount: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Maximum Amount Cap (₹)</label>
                <input
                  type="number"
                  min={5000}
                  step={5000}
                  className="form-control"
                  value={loanPolicyForm.maxAmount}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, maxAmount: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Max Salary Multiplier (0 = Flat Cap)</label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  step={0.5}
                  className="form-control"
                  value={loanPolicyForm.maxSalaryMultiplier}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, maxSalaryMultiplier: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>

              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Annual Interest Rate (% p.a.)</label>
                <input
                  type="number"
                  min={0}
                  max={36}
                  step={0.5}
                  className="form-control"
                  value={loanPolicyForm.interestRateAnnualPct}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, interestRateAnnualPct: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Min Service Tenure (Months)</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  className="form-control"
                  value={loanPolicyForm.minServiceMonths}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, minServiceMonths: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label fw-semibold small">Maximum Tenure Cap (Months)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  className="form-control"
                  value={loanPolicyForm.maxTenureMonths}
                  disabled={!isSuperAdmin}
                  onChange={(e) => {
                    const nextMax = Math.min(60, Math.max(1, (e.target.value === "" ? ("" as any) : Number(e.target.value)) || 1));
                    setLoanPolicyForm((prev) => ({
                      ...prev,
                      maxTenureMonths: nextMax,
                      allowedTenures: prev.allowedTenures.filter((t) => t <= nextMax),
                    }));
                  }}
                />
              </div>
            </div>

            {/* Allowed Repayment Tenures Selector */}
            <div className="p-3.5 rounded-4 border bg-body-tertiary mb-4">
              <strong className="small text-body d-block mb-1">Allowed Employee EMI Tenures (Months)</strong>
              <small className="text-secondary d-block mb-2.5" style={{ fontSize: "11.5px" }}>
                Click to toggle which EMI plans appear in Employee Loan Application modal
              </small>
              <div className="d-flex flex-wrap gap-2">
                {[1, 2, 3, 6, 9, 12, 18, 24, 36].map((mo) => {
                  const exceedsCap = mo > loanPolicyForm.maxTenureMonths;
                  const active = loanPolicyForm.allowedTenures.includes(mo);
                  return (
                    <button
                      key={mo}
                      type="button"
                      disabled={!isSuperAdmin || exceedsCap}
                      className={`btn btn-sm rounded-pill px-3 fw-semibold ${active ? "btn-primary shadow-sm" : "btn-outline-secondary"}`}
                      onClick={() => {
                        setLoanPolicyForm((prev) => {
                          const exists = prev.allowedTenures.includes(mo);
                          const next = exists ? prev.allowedTenures.filter((t) => t !== mo) : [...prev.allowedTenures, mo].sort((a, b) => a - b);
                          return { ...prev, allowedTenures: next };
                        });
                      }}
                    >
                      {mo} Mo{mo > 1 ? "s" : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Guardrail Switches */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Allow Multiple Concurrent Loans</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Permit a second advance while an active/pending loan exists
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={loanPolicyForm.allowMultipleActiveLoans}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, allowMultipleActiveLoans: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Auto-Payroll EMI Deduction by Default</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Automatically recover monthly EMI from processed salaries
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={loanPolicyForm.autoDeductPayrollDefault}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setLoanPolicyForm({ ...loanPolicyForm, autoDeductPayrollDefault: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Loan Categories Chip Editor */}
            <div className="p-3.5 rounded-4 border bg-body-tertiary mb-4">
              <strong className="small text-body d-block mb-1">Loan &amp; Advance Categories</strong>
              <small className="text-secondary d-block mb-2.5" style={{ fontSize: "11.5px" }}>
                Purpose options visible to Employees and HR during loan requests
              </small>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {loanPolicyForm.loanCategories.map((cat) => (
                  <span key={cat} className="badge bg-body border text-body rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2">
                    <span>{cat}</span>
                    {isSuperAdmin && loanPolicyForm.loanCategories.length > 1 && (
                      <button
                        type="button"
                        className="btn-close"
                        style={{ fontSize: "0.55rem" }}
                        aria-label={`Remove ${cat}`}
                        onClick={() =>
                          setLoanPolicyForm((prev) => ({
                            ...prev,
                            loanCategories: prev.loanCategories.filter((c) => c !== cat),
                          }))
                        }
                      />
                    )}
                  </span>
                ))}
              </div>
              {isSuperAdmin && (
                <div className="input-group input-group-sm" style={{ maxWidth: 420 }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Add category (e.g. Vehicle Advance, Tech Gear)"
                    value={newLoanCategory}
                    onChange={(e) => setNewLoanCategory(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary fw-semibold"
                    onClick={() => {
                      const val = newLoanCategory.trim();
                      if (!val) return;
                      if (!loanPolicyForm.loanCategories.includes(val)) {
                        setLoanPolicyForm((prev) => ({
                          ...prev,
                          loanCategories: [...prev.loanCategories, val],
                        }));
                      }
                      setNewLoanCategory("");
                    }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Add Category
                  </button>
                </div>
              )}
            </div>

            {isSuperAdmin && (
              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={savingPolicy}>
                  {savingPolicy ? <ButtonSpinner label="Saving..." /> : "Save Loan Policy"}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB: PAYROLL & ATTENDANCE LOP RECONCILIATION */}
      {activeTab === "payroll_policy" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-calculator-fill text-success"></i>
                <span>Attendance, LOP &amp; Statutory Payroll Rules</span>
              </h5>
              <p className="text-secondary small mb-0">
                Control how Half-Days, Unapproved Absents, Missed Punch-Outs, Sandwich Days, Overtime, and Notice Hold impact monthly Net Pay
              </p>
            </div>
            <span
              className={`badge rounded-pill px-3 py-1.5 fw-bold ${
                payrollPolicyForm.autoSyncAttendanceLop ? "bg-success-subtle text-success" : "bg-secondary-subtle text-secondary"
              }`}
            >
              {payrollPolicyForm.autoSyncAttendanceLop ? "Attendance LOP Linked" : "Flat Gross Mode"}
            </span>
          </div>

          <form onSubmit={handleSavePayrollPolicy}>
            {/* Top Master Switch */}
            <div className="p-3 rounded-3 border bg-body-tertiary mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <strong className="text-body d-block small">Link Salary Calculation to Live Attendance &amp; Approved Leaves (LOP Engine)</strong>
                <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                  Automatically proration-adjusts salary for Half-Days, Late Penalties, Uninformed Absents, Unpaid Leave, and Mid-Month Joining
                </small>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={payrollPolicyForm.autoSyncAttendanceLop}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, autoSyncAttendanceLop: e.target.checked })}
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">Monthly Pay-Day Divisor</label>
                <select
                  className="form-select"
                  value={payrollPolicyForm.payDayBasis}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, payDayBasis: e.target.value as any })}
                >
                  <option value="CALENDAR_DAYS">Actual Calendar Days (28 / 30 / 31)</option>
                  <option value="FIXED_30_DAYS">Fixed 30 Days Basis</option>
                </select>
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">Paid Weekly Off Rule (Full Salary)</label>
                <select
                  className="form-select"
                  value={payrollPolicyForm.weeklyOffRule}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, weeklyOffRule: e.target.value as any })}
                >
                  <option value="SUNDAY_ONLY">Sunday Only (6-Day Week)</option>
                  <option value="SAT_SUN">Saturday &amp; Sunday Off (5-Day Week — Zero LOP)</option>
                  <option value="ALT_SAT_SUN">2nd &amp; 4th Saturday + Sunday Off</option>
                </select>
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">Missing Punch Working Day Rule</label>
                <select
                  className="form-select"
                  value={payrollPolicyForm.missingPunchRule}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, missingPunchRule: e.target.value as any })}
                >
                  <option value="FROM_FIRST_PUNCH">Absent After 1st Activity in Month (Safe Default)</option>
                  <option value="STRICT_FULL_MONTH">Strict: All Unpunched Working Days = Absent LOP</option>
                  <option value="EXPLICIT_ONLY">Only Deduct Explicit Absent / LWP Logs</option>
                </select>
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">Unregularized Missed Punch-Out</label>
                <select
                  className="form-select"
                  value={payrollPolicyForm.missedPunchOutDeduction}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, missedPunchOutDeduction: e.target.value as any })}
                >
                  <option value="HALF_DAY">Deduct 0.5 Day (Half Day LOP)</option>
                  <option value="FULL_DAY">Deduct 1.0 Day (Full Day LOP)</option>
                  <option value="NONE">No Deduction (Warning Only)</option>
                </select>
              </div>

              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">PF Deduction Rate (% of Basic)</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  className="form-control"
                  value={payrollPolicyForm.pfRatePct}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, pfRatePct: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>

              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">TDS Salary Threshold (₹/mo)</label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  className="form-control"
                  value={payrollPolicyForm.tdsThresholdAmount}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, tdsThresholdAmount: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>

              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">TDS Deduction Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  step={0.5}
                  className="form-control"
                  value={payrollPolicyForm.tdsRatePct}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, tdsRatePct: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>

              <div className="col-6 col-md-3">
                <label className="form-label fw-semibold small">Overtime Pay Multiplier</label>
                <input
                  type="number"
                  min={0.5}
                  max={3.0}
                  step={0.25}
                  className="form-control"
                  value={payrollPolicyForm.overtimeRateMultiplier}
                  disabled={!isSuperAdmin || !payrollPolicyForm.overtimePayEnabled}
                  onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, overtimeRateMultiplier: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                />
              </div>
            </div>

            {/* Behavior Switches */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Auto-Offset Half-Days Using CL / PL Balance</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      If 4 Half-Days (2.0d) occur, use available CL/PL before cutting LOP salary
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={payrollPolicyForm.autoOffsetHalfDayWithLeave}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, autoOffsetHalfDayWithLeave: e.target.checked })}
                    />
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Enable Weekend/Holiday Sandwich Rule</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Sundays/Holidays trapped between two LOP working days count as LOP
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={payrollPolicyForm.sandwichRuleEnabled}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, sandwichRuleEnabled: e.target.checked })}
                    />
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Auto-Hold Notice Period Staff Salaries</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Place &quot;On Notice&quot; employees on &quot;On Hold&quot; for Full &amp; Final check before bank export
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={payrollPolicyForm.holdNoticePeriodSalaries}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, holdNoticePeriodSalaries: e.target.checked })}
                    />
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary h-100 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block text-body">Add Verified Overtime Hours to Earnings</strong>
                    <small className="text-secondary" style={{ fontSize: "11.5px" }}>
                      Automatically pay extra worked hours above shift duration using hourly rate multiplier
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={payrollPolicyForm.overtimePayEnabled}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setPayrollPolicyForm({ ...payrollPolicyForm, overtimePayEnabled: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {isSuperAdmin && (
              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={savingPolicy}>
                  {savingPolicy ? <ButtonSpinner label="Saving..." /> : "Save Payroll & LOP Policy"}
                </button>
              </div>
            )}
          </form>

          {/* AI Face & Biometric Security Policy */}
          <div className="mt-4 pt-4 border-top">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-person-bounding-box text-info"></i>
                  <span>AI Face Recognition &amp; Biometric Security Policy</span>
                </h6>
                <small className="text-secondary">Control Web Login face scan, Web Attendance face match, and Mobile Face + Fingerprint verification</small>
              </div>
            </div>
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block">Web Login Face Scan</strong>
                    <small className="text-secondary" style={{ fontSize: "11px" }}>
                      Verify face after password on Desktop login
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={biometricPolicyForm.requireFaceForWebLogin}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setBiometricPolicyForm({ ...biometricPolicyForm, requireFaceForWebLogin: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block">Web Punch Face Scan</strong>
                    <small className="text-secondary" style={{ fontSize: "11px" }}>
                      Match live camera face on Web Punch In/Out
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={biometricPolicyForm.requireFaceForWebPunch}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setBiometricPolicyForm({ ...biometricPolicyForm, requireFaceForWebPunch: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block">Mobile Camera Face Scan</strong>
                    <small className="text-secondary" style={{ fontSize: "11px" }}>
                      Require live camera face scan on Mobile Punch
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={biometricPolicyForm.requireFaceForMobilePunch}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setBiometricPolicyForm({ ...biometricPolicyForm, requireFaceForMobilePunch: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-body-tertiary d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <strong className="small d-block">Mobile Fingerprint / Biometric</strong>
                    <small className="text-secondary" style={{ fontSize: "11px" }}>
                      Require hardware Fingerprint / FaceID on Mobile Punch
                    </small>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={biometricPolicyForm.requireFingerprintForMobilePunch}
                      disabled={!isSuperAdmin}
                      onChange={(e) => setBiometricPolicyForm({ ...biometricPolicyForm, requireFingerprintForMobilePunch: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
            </div>
            {isSuperAdmin && (
              <div className="d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-info text-white rounded-3 px-4 fw-semibold"
                  disabled={savingPolicy}
                  onClick={async () => {
                    try {
                      await updatePolicyApi({ biometricPolicy: biometricPolicyForm }).unwrap();
                      await refetchPolicy();
                      showToast("AI Face & Biometric Security Policy saved!", "success", "Biometric Policy Updated");
                    } catch (err: any) {
                      showToast(err?.data?.message || "Failed to save biometric policy.", "error");
                    }
                  }}
                >
                  {savingPolicy ? <ButtonSpinner label="Saving..." /> : "Save Biometric Security Policy"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: COMPANY LETTERHEAD & PAYSLIP BRANDING */}
      {activeTab === "branding" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-building-gear text-primary"></i>
                <span>White-Label Company Letterhead &amp; Payslip Branding</span>
              </h5>
              <p className="text-secondary small mb-0">Customize client company logo, address, GSTIN/PAN, signatory &amp; accent color printed on every official PDF payslip</p>
            </div>
          </div>

          {/* Live Mini Letterhead Preview */}
          <div className="p-3.5 rounded-4 border bg-white text-dark mb-4 shadow-sm" style={{ borderTop: `5px solid ${brandingForm.accentColor}` }}>
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div className="d-flex align-items-center gap-3">
                {brandingForm.logoUrl ? (
                  <img src={brandingForm.logoUrl} alt="Logo" style={{ height: 46, maxWidth: 120, objectFit: "contain" }} />
                ) : (
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white fw-bold"
                    style={{ width: 46, height: 46, background: brandingForm.accentColor }}
                  >
                    {(brandingForm.companyName || "W").charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h6 className="fw-bold mb-0" style={{ color: brandingForm.accentColor }}>
                    {brandingForm.companyName}
                  </h6>
                  <small className="text-muted d-block">{brandingForm.companyTagline}</small>
                  <small className="text-muted" style={{ fontSize: "11px" }}>
                    {brandingForm.companyAddress}
                  </small>
                </div>
              </div>
              <div className="text-end small text-muted" style={{ fontSize: "11px" }}>
                <div>
                  <strong>GSTIN:</strong> {brandingForm.companyGstin}
                </div>
                <div>
                  <strong>PAN:</strong> {brandingForm.companyPan}
                </div>
                <div>
                  {brandingForm.companyEmail} &bull; {brandingForm.companyPhone}
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updatePolicyApi({ branding: brandingForm }).unwrap();
                await refetchPolicy();
                showToast("Company letterhead branding saved!", "success", "Letterhead Updated");
              } catch (err: any) {
                showToast(err?.data?.message || "Unable to save letterhead branding.", "error");
              }
            }}
          >
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Company Legal Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.companyName}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyName: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Tagline / Subtitle</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.companyTagline}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyTagline: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label">Brand Color</label>
                <input
                  type="color"
                  className="form-control form-control-color w-100"
                  value={brandingForm.accentColor}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, accentColor: e.target.value })}
                />
              </div>

              <div className="col-12 col-md-8">
                <label className="form-label">Registered Office Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.companyAddress}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyAddress: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Upload Company Logo (PNG/JPG)</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  disabled={!isAdmin}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const img = new Image();
                      img.onload = () => {
                        const maxH = 120;
                        const scale = Math.min(1, maxH / img.height);
                        const canvas = document.createElement("canvas");
                        canvas.width = Math.round(img.width * scale);
                        canvas.height = Math.round(img.height * scale);
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                          setBrandingForm((prev) => ({ ...prev, logoUrl: canvas.toDataURL("image/png") }));
                        }
                      };
                      img.src = String(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </div>

              <div className="col-6 col-md-3">
                <label className="form-label">Official Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={brandingForm.companyEmail}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyEmail: e.target.value })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Contact Phone</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.companyPhone}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyPhone: e.target.value })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">GSTIN</label>
                <input
                  type="text"
                  className="form-control text-uppercase font-monospace"
                  value={brandingForm.companyGstin}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyGstin: e.target.value })}
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Company PAN</label>
                <input
                  type="text"
                  className="form-control text-uppercase font-monospace"
                  value={brandingForm.companyPan}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyPan: e.target.value })}
                />
              </div>

              <div className="col-6 col-md-4">
                <label className="form-label">Authorized Signatory Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.signatoryName}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, signatoryName: e.target.value })}
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label">Signatory Designation</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.signatoryTitle}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, signatoryTitle: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Payslip Footer Note</label>
                <input
                  type="text"
                  className="form-control"
                  value={brandingForm.footerNote}
                  disabled={!isAdmin}
                  onChange={(e) => setBrandingForm({ ...brandingForm, footerNote: e.target.value })}
                />
              </div>
            </div>

            {isAdmin && (
              <div className="mt-4 d-flex justify-content-end gap-2">
                {brandingForm.logoUrl && (
                  <button type="button" className="btn btn-outline-secondary rounded-3 px-3" onClick={() => setBrandingForm({ ...brandingForm, logoUrl: "" })}>
                    Remove Logo
                  </button>
                )}
                <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={savingPolicy}>
                  {savingPolicy ? <ButtonSpinner label="Saving..." /> : "Save Company Letterhead"}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB: EMPLOYEE ID FORMAT & LEGACY CUSTOM ID POLICY */}
      {activeTab === "employee_id" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-person-badge-fill text-primary"></i>
                <span>Employee ID Format &amp; Numbering Policy</span>
              </h5>
              <small className="text-secondary">
                Choose auto branch-scoped IDs (e.g. DEL-001, BLR-002) for new teams, or enter existing physical ID card numbers for legacy companies.
              </small>
            </div>
            <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-1.5 fw-semibold">
              Preview: {employeeIdConfig.mode === "auto_branch" ? "DEL" : employeeIdConfig.defaultPrefix}
              {employeeIdConfig.separator}
              {"1".padStart(employeeIdConfig.paddingDigits, "0")}
            </span>
          </div>

          <form onSubmit={handleSaveEmployeeIdConfig} className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">ID Generation Mode</label>
              <select
                className="form-select"
                value={employeeIdConfig.mode}
                onChange={(e) => setEmployeeIdConfig({ ...employeeIdConfig, mode: e.target.value as "auto_branch" | "custom" })}
                disabled={!isSuperAdmin}
              >
                <option value="auto_branch">Auto Branch-Scoped (e.g. DEL-001, MUM-001)</option>
                <option value="custom">Custom Company Prefix / Legacy Manual Entry</option>
              </select>
              <small className="text-secondary d-block mt-1">
                {employeeIdConfig.mode === "auto_branch"
                  ? "Automatically suggests the next sequential ID per branch when adding staff."
                  : "Uses your company prefix or lets HR enter existing card IDs manually."}
              </small>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Default Company Prefix</label>
              <input
                type="text"
                className="form-control text-uppercase"
                maxLength={8}
                value={employeeIdConfig.defaultPrefix}
                onChange={(e) => setEmployeeIdConfig({ ...employeeIdConfig, defaultPrefix: e.target.value.toUpperCase() })}
                disabled={!isSuperAdmin}
                placeholder="e.g. EMP or ACME"
              />
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-semibold">Separator</label>
              <select
                className="form-select"
                value={employeeIdConfig.separator}
                onChange={(e) => setEmployeeIdConfig({ ...employeeIdConfig, separator: e.target.value })}
                disabled={!isSuperAdmin}
              >
                <option value="-">Hyphen (-)</option>
                <option value="/">Slash (/)</option>
                <option value="">None</option>
              </select>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-semibold">Number Padding Digits</label>
              <input
                type="number"
                min={2}
                max={6}
                className="form-control"
                value={employeeIdConfig.paddingDigits}
                onChange={(e) => setEmployeeIdConfig({ ...employeeIdConfig, paddingDigits: Number(e.target.value) || 3 })}
                disabled={!isSuperAdmin}
              />
            </div>

            <div className="col-12 col-md-6 d-flex align-items-end">
              <div className="form-check form-switch p-3 rounded-3 border bg-body-tertiary w-100 d-flex align-items-center justify-content-between m-0">
                <div>
                  <label className="form-check-label fw-semibold d-block" htmlFor="allowManualOverrideSwitch">
                    Allow Manual / Legacy ID Override
                  </label>
                  <small className="text-secondary">Lets HR type or edit an existing ID card number on Add/Edit Employee.</small>
                </div>
                <input
                  id="allowManualOverrideSwitch"
                  type="checkbox"
                  className="form-check-input ms-3"
                  checked={employeeIdConfig.allowManualOverride}
                  onChange={(e) => setEmployeeIdConfig({ ...employeeIdConfig, allowManualOverride: e.target.checked })}
                  disabled={!isSuperAdmin}
                />
              </div>
            </div>

            {isSuperAdmin && (
              <div className="col-12 d-flex justify-content-end pt-2">
                <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={savingPolicy}>
                  {savingPolicy ? (
                    <ButtonSpinner label="Saving..." />
                  ) : (
                    <>
                      <i className="bi bi-check2-circle me-1.5"></i>Save Employee ID Settings
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB: PASSWORD SETTINGS (ALL ROLES) */}
      {activeTab === "password" && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-key-fill text-warning"></i>
                <span>Change Account Password</span>
              </h5>
              <small className="text-secondary">Update your login password anytime. Works across Web Portal and Mobile App.</small>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary rounded-3" onClick={() => setShowPwdFields((v) => !v)}>
              <i className={`bi ${showPwdFields ? "bi-eye-slash" : "bi-eye"} me-1`}></i>
              {showPwdFields ? "Hide" : "Show"} Passwords
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold">Current Password *</label>
              <input
                type={showPwdFields ? "text" : "password"}
                className="form-control"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold">New Password *</label>
              <input
                type={showPwdFields ? "text" : "password"}
                className="form-control"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="Min 6 characters"
                minLength={6}
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold">Confirm New Password *</label>
              <input
                type={showPwdFields ? "text" : "password"}
                className="form-control"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                placeholder="Re-enter new password"
                minLength={6}
                required
              />
            </div>
            <div className="col-12 d-flex align-items-center justify-content-between flex-wrap gap-2 pt-1">
              <small className="text-secondary">
                <i className="bi bi-info-circle me-1 text-info"></i>
                Forgot password on sign-in? Use <strong>Forgot Password</strong> to generate a 6-digit OTP reset code, or ask your Branch/Super Admin to reset it from the Employee
                Directory.
              </small>
              <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={changingPassword}>
                {changingPassword ? (
                  <ButtonSpinner label="Updating..." />
                ) : (
                  <>
                    <i className="bi bi-shield-lock-fill me-1.5"></i>Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: ACCOUNT & ACCESS SCOPE */}
      {activeTab === "security" && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <i className="bi bi-person-lock text-success"></i>
            <span>Session Identity &amp; Role Permissions</span>
          </h5>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 border bg-body-tertiary h-100">
                <span className="text-secondary small d-block mb-1">Signed-In Identity</span>
                <strong className="text-body d-block">{currentUser?.name}</strong>
                <small className="text-secondary">{currentUser?.email}</small>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 border bg-body-tertiary h-100">
                <span className="text-secondary small d-block mb-1">Role Access Scope</span>
                <span className="badge bg-primary-subtle text-primary fw-bold text-uppercase">{currentUser?.role?.replace("_", " ")}</span>
                <small className="text-secondary d-block mt-1">
                  {isSuperAdmin
                    ? "Global access across all regional branches"
                    : isBranchAdmin
                      ? `Branch-locked to ${currentUser?.branchName}`
                      : `Employee Self-Service • ${currentUser?.employeeCode}`}
                </small>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 border bg-body-tertiary h-100">
                <span className="text-secondary small d-block mb-1">Work Mode</span>
                <strong className="text-body d-block">{(currentUser as any)?.workMode || "On-Site"}</strong>
                <small className="text-secondary">
                  {(currentUser as any)?.workMode === "WFH" ? "Remote punch enabled with GPS logging" : "Office GPS Geofence & Biometric Terminal active"}
                </small>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT OFFICE GPS COORDINATES */}
      {gpsModal.open && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold mb-0">Edit Office GPS Geofence</h5>
                  <small className="text-secondary">{gpsModal.branchName}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setGpsModal((p) => ({ ...p, open: false }))}></button>
              </div>
              <form onSubmit={handleSaveGps}>
                <div className="modal-body d-flex flex-column gap-3">
                  <button type="button" className="btn btn-outline-info btn-sm rounded-3 py-2 fw-semibold" onClick={handleFillCurrentGps}>
                    <i className="bi bi-crosshair me-1.5"></i>Auto-Fill My Current Browser Location
                  </button>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">Latitude *</label>
                      <input
                        type="number"
                        step="any"
                        className="form-control font-monospace"
                        value={gpsModal.latitude}
                        onChange={(e) => setGpsModal({ ...gpsModal, latitude: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Longitude *</label>
                      <input
                        type="number"
                        step="any"
                        className="form-control font-monospace"
                        value={gpsModal.longitude}
                        onChange={(e) => setGpsModal({ ...gpsModal, longitude: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Allowed Geofence Radius (Meters)</label>
                    <input
                      type="number"
                      min={25}
                      max={5000}
                      className="form-control"
                      value={gpsModal.radiusMeters}
                      onChange={(e) => setGpsModal({ ...gpsModal, radiusMeters: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer d-flex justify-content-between">
                  <button type="button" className="btn btn-modal-secondary" onClick={() => setGpsModal((p) => ({ ...p, open: false }))}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-modal-primary" disabled={savingCoords}>
                    {savingCoords ? <ButtonSpinner label="Saving..." /> : "Save Gate Coordinates"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT / REPLACE BIOMETRIC TERMINAL */}
      {deviceModal.open && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <h5 className="modal-title fw-bold mb-0">{deviceModal.mode === "create" ? "Register Biometric Terminal" : "Edit / Replace Biometric Terminal"}</h5>
                <button type="button" className="btn-close" onClick={() => setDeviceModal((p) => ({ ...p, open: false }))}></button>
              </div>
              <form onSubmit={handleSaveDevice}>
                <div className="modal-body d-flex flex-column gap-3">
                  <div>
                    <label className="form-label">Office Branch *</label>
                    <select
                      className="form-select"
                      value={deviceModal.branchId}
                      disabled={isBranchAdmin}
                      onChange={(e) => setDeviceModal({ ...deviceModal, branchId: e.target.value })}
                    >
                      {branches.map((b: any) => (
                        <option key={b.branchId || b.id} value={b.branchId || b.id}>
                          {b.name} ({b.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">Device Serial No *</label>
                      <input
                        type="text"
                        className="form-control text-uppercase font-monospace"
                        placeholder="DEL-BIO-01"
                        value={deviceModal.deviceSN}
                        onChange={(e) => setDeviceModal({ ...deviceModal, deviceSN: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Gate Label *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={deviceModal.gateName}
                        onChange={(e) => setDeviceModal({ ...deviceModal, gateName: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">Sync Mode</label>
                      <select
                        className="form-select"
                        value={deviceModal.connectionMode}
                        onChange={(e) => setDeviceModal({ ...deviceModal, connectionMode: e.target.value as any })}
                      >
                        <option value="Cloud Push (ADMS)">Cloud Push (ADMS)</option>
                        <option value="Local LAN Bridge">Local LAN Bridge</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label">Local LAN IP</label>
                      <input
                        type="text"
                        className="form-control font-monospace"
                        placeholder="192.168.1.201"
                        value={deviceModal.lanIp}
                        onChange={(e) => setDeviceModal({ ...deviceModal, lanIp: e.target.value })}
                      />
                    </div>
                  </div>
                  {deviceModal.mode === "edit" && (
                    <div className="row g-2 align-items-center">
                      <div className="col-6">
                        <label className="form-label">Terminal Status</label>
                        <select className="form-select" value={deviceModal.status} onChange={(e) => setDeviceModal({ ...deviceModal, status: e.target.value as any })}>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                      <div className="col-6 pt-4">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="regenKeyCheck"
                            checked={deviceModal.regenerateKey}
                            onChange={(e) => setDeviceModal({ ...deviceModal, regenerateKey: e.target.checked })}
                          />
                          <label className="form-check-label small fw-semibold" htmlFor="regenKeyCheck">
                            Rotate API Key
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer d-flex justify-content-between">
                  <button type="button" className="btn btn-modal-secondary" onClick={() => setDeviceModal((p) => ({ ...p, open: false }))}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-modal-primary" disabled={creatingDevice || updatingDevice}>
                    {creatingDevice || updatingDevice ? <ButtonSpinner label="Saving..." /> : deviceModal.mode === "create" ? "Register & Generate Key" : "Save Terminal Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB: DEPARTMENTS MASTER */}
      {activeTab === "departments" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-grid-1x2-fill text-purple"></i>
                <span>Company Departments Master</span>
              </h5>
              <p className="text-secondary small mb-0">Create, rename, or remove departments used across Employees, Teams, Tasks, and Payroll</p>
            </div>
            <button
              type="button"
              className="btn btn-primary rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={() => {
                setEditingDept(null);
                setDeptForm({ name: "", code: "", description: "" });
                setIsDeptModalOpen(true);
              }}
            >
              <i className="bi bi-plus-lg"></i>
              <span>Add Department</span>
            </button>
          </div>

          <div className="row g-2.5">
            {departmentsList.length === 0 ? (
              <div className="col-12 text-center text-secondary small py-5">
                No departments configured yet. Click <strong>Add Department</strong> to create one.
              </div>
            ) : (
              departmentsList.map((dept: any) => (
                <div key={dept._id} className="col-12 col-md-6 col-xl-4">
                  <div className="p-3 rounded-3 bg-body-tertiary border d-flex align-items-center justify-content-between gap-2 h-100">
                    <div className="overflow-hidden">
                      <div className="d-flex align-items-center gap-2 mb-0.5">
                        <strong className="small text-body text-truncate">{dept.name}</strong>
                        {dept.code && (
                          <span className="badge bg-purple-subtle text-purple" style={{ fontSize: "10px" }}>
                            {dept.code}
                          </span>
                        )}
                      </div>
                      <div className="text-secondary text-truncate" style={{ fontSize: "11.5px" }}>
                        {dept.description || "Active organizational department"}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-circle d-inline-flex align-items-center justify-content-center"
                        style={{ width: 30, height: 30 }}
                        onClick={() => {
                          setEditingDept(dept);
                          setDeptForm({
                            name: dept.name,
                            code: dept.code || "",
                            description: dept.description || "",
                          });
                          setIsDeptModalOpen(true);
                        }}
                        title="Edit Department"
                      >
                        <i className="bi bi-pencil" style={{ fontSize: "11px" }}></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-circle d-inline-flex align-items-center justify-content-center"
                        style={{ width: 30, height: 30 }}
                        onClick={() => handleDeleteDepartment(dept)}
                        title="Delete Department"
                      >
                        <i className="bi bi-trash" style={{ fontSize: "11px" }}></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: HOLIDAY CALENDAR MANAGER */}
      {activeTab === "holidays" && isAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-calendar-event-fill text-success"></i>
                <span>Corporate &amp; Branch Holiday Calendar</span>
              </h5>
              <p className="text-secondary small mb-0">Add custom national, festival, or branch-specific holidays — synced live to Employee Portal</p>
            </div>
            <button
              type="button"
              className="btn btn-success rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={() => {
                setEditingHoliday(null);
                setHolidayForm({
                  name: "",
                  isoDate: "",
                  type: "Gazetted National",
                  branchId: isSuperAdmin ? selectedBranchId || "all" : currentUser?.branchId || "all",
                });
                setIsHolidayModalOpen(true);
              }}
            >
              <i className="bi bi-plus-lg"></i>
              <span>Add Holiday</span>
            </button>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="bg-body-secondary text-secondary">
                <tr>
                  <th>Date</th>
                  <th>Holiday Name</th>
                  <th>Type</th>
                  <th>Branch Applicability</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {holidaysList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-secondary py-4">
                      No holidays configured yet. Click <strong>Add Holiday</strong> to create one.
                    </td>
                  </tr>
                ) : (
                  holidaysList.map((hol: any) => (
                    <tr key={hol._id}>
                      <td>
                        <div className="fw-bold text-body">{hol.date}</div>
                        <small className="text-secondary">{hol.day}</small>
                      </td>
                      <td className="fw-semibold text-body">{hol.name}</td>
                      <td>
                        <span className="badge bg-info-subtle text-info">{hol.type}</span>
                      </td>
                      <td>
                        <span className="badge bg-body-secondary text-secondary">{hol.branches || (hol.branchId === "all" ? "All National Branches" : hol.branchId)}</span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary rounded-circle d-inline-flex align-items-center justify-content-center"
                            style={{ width: 28, height: 28 }}
                            onClick={() => {
                              setEditingHoliday(hol);
                              setHolidayForm({
                                name: hol.name,
                                isoDate: resolveHolidayIsoDate(hol),
                                type: hol.type || "Gazetted National",
                                branchId: hol.branchId || "all",
                              });
                              setIsHolidayModalOpen(true);
                            }}
                            title="Edit Holiday"
                          >
                            <i className="bi bi-pencil" style={{ fontSize: "11px" }}></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-circle d-inline-flex align-items-center justify-content-center"
                            style={{ width: 28, height: 28 }}
                            onClick={() => handleDeleteHoliday(hol)}
                            title="Delete Holiday"
                          >
                            <i className="bi bi-trash" style={{ fontSize: "11px" }}></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: PAYOUT GATEWAY (SUPER ADMIN) */}
      {activeTab === "payout" && isSuperAdmin && (
        <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mb-4">
          <div className="mb-3">
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <i className="bi bi-bank2 text-success"></i>
              <span>Direct Salary Payout Gateway (RazorpayX / Cashfree)</span>
            </h5>
            <p className="text-secondary small mb-0">Enable 1-click automated NEFT/IMPS salary transfers from Payroll, or keep Disabled to use Bank Bulk Excel (.xlsx) upload.</p>
          </div>

          <form onSubmit={handleSavePayoutGateway}>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small">Payout Provider</label>
                <select className="form-select" value={payoutForm.provider} onChange={(e) => setPayoutForm({ ...payoutForm, provider: e.target.value as any })}>
                  <option value="none">Disabled (Use Bank Bulk Excel .xlsx Only)</option>
                  <option value="razorpayx">RazorpayX Payouts</option>
                  <option value="cashfree">Cashfree Payouts</option>
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small">Environment Mode</label>
                <select className="form-select" value={payoutForm.mode} onChange={(e) => setPayoutForm({ ...payoutForm, mode: e.target.value as any })}>
                  <option value="sandbox">Sandbox / Test Mode</option>
                  <option value="live">Live Production Mode</option>
                </select>
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">Corporate Source Account No.</label>
                <input
                  type="text"
                  className="form-control font-monospace"
                  placeholder="e.g. 2323230012345678"
                  value={payoutForm.sourceAccountNumber}
                  onChange={(e) => setPayoutForm({ ...payoutForm, sourceAccountNumber: e.target.value })}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">API Key ID / Client ID</label>
                <input
                  type="text"
                  className="form-control font-monospace"
                  placeholder="rzp_test_... or CF..."
                  value={payoutForm.keyId}
                  onChange={(e) => setPayoutForm({ ...payoutForm, keyId: e.target.value })}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label fw-semibold small">API Key Secret</label>
                <input
                  type="password"
                  className="form-control font-monospace"
                  placeholder="Enter secret key"
                  value={payoutForm.keySecret}
                  onChange={(e) => setPayoutForm({ ...payoutForm, keySecret: e.target.value })}
                />
              </div>
            </div>

            <div className="mt-4 d-flex justify-content-end">
              <button type="submit" className="btn btn-success rounded-3 px-4 fw-bold" disabled={savingPolicy}>
                {savingPolicy ? <ButtonSpinner label="Saving..." /> : "Save Payout Gateway"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Department Add/Edit Modal */}
      {isDeptModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold mb-0">{editingDept ? `Edit Department: ${editingDept.name}` : "Add New Department"}</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsDeptModalOpen(false)}></button>
              </div>
              <form onSubmit={handleSaveDepartment}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Department Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Digital Marketing, Customer Support"
                      required
                      value={deptForm.name}
                      onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Short Code (Optional)</label>
                    <input
                      type="text"
                      className="form-control text-uppercase"
                      placeholder="e.g. DM, CS"
                      maxLength={8}
                      value={deptForm.code}
                      onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="mb-0">
                    <label className="form-label fw-semibold small">Description (Optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Short note about this department..."
                      value={deptForm.description}
                      onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                    />
                  </div>
                </div>
                <div className="modal-footer border-top d-flex justify-content-between">
                  <button type="button" className="btn btn-outline-secondary rounded-3 px-4" onClick={() => setIsDeptModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-3 px-4 fw-bold" disabled={isCreatingDept || isUpdatingDept}>
                    {isCreatingDept || isUpdatingDept ? <ButtonSpinner label="Saving..." /> : "Save Department"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Holiday Add/Edit Modal */}
      {isHolidayModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold mb-0">{editingHoliday ? `Edit Holiday: ${editingHoliday.name}` : "Add Custom Holiday"}</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsHolidayModalOpen(false)}></button>
              </div>
              <form onSubmit={handleSaveHoliday}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Holiday Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Republic Day, Annual Foundation Day"
                      required
                      value={holidayForm.name}
                      onChange={(e) => setHolidayForm({ ...holidayForm, name: e.target.value })}
                    />
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={holidayForm.isoDate}
                        onChange={(e) => setHolidayForm({ ...holidayForm, isoDate: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Holiday Type</label>
                      <select className="form-select" value={holidayForm.type} onChange={(e) => setHolidayForm({ ...holidayForm, type: e.target.value })}>
                        <option value="Gazetted National">Gazetted National</option>
                        <option value="Regional State">Regional State</option>
                        <option value="Company Shutdown">Company Shutdown</option>
                        <option value="Optional Floating">Optional Floating</option>
                      </select>
                    </div>
                  </div>
                  {isSuperAdmin && (
                    <div className="mb-0">
                      <label className="form-label fw-semibold small">Branch Applicability</label>
                      <select className="form-select" value={holidayForm.branchId} onChange={(e) => setHolidayForm({ ...holidayForm, branchId: e.target.value })}>
                        <option value="all">All National Branches</option>
                        {branches
                          .filter((b: any) => (b.branchId || b.id) !== "all")
                          .map((b: any) => {
                            const bid = b.branchId || b.id;
                            return (
                              <option key={bid} value={bid}>
                                {String(b.name || bid).replace(/^\?+\s*/, "")} ({b.code || bid})
                              </option>
                            );
                          })}
                      </select>
                    </div>
                  )}
                </div>
                <div className="modal-footer border-top d-flex justify-content-between">
                  <button type="button" className="btn btn-outline-secondary rounded-3 px-4" onClick={() => setIsHolidayModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success rounded-3 px-4 fw-bold" disabled={isCreatingHoliday || isUpdatingHoliday}>
                    {isCreatingHoliday || isUpdatingHoliday ? <ButtonSpinner label="Saving..." /> : "Save Holiday"}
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

export default AccountSettings;
