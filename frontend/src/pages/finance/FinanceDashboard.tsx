import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetPayrollLedgerQuery,
  useLazyGetBankPayoutSheetQuery,
  useDisbursePayrollBatchMutation,
  useRecalculatePayrollCycleMutation,
  useAdjustPayrollRecordMutation,
  useGetAttendancePolicyQuery,
  useGetDepartmentsQuery,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import {
  openOfficialPayslipPrint,
  numberToIndianWords,
  type CompanyBranding,
} from '../../utils/payslipPdf';
import { exportBankPayoutXlsx, type SalaryBreakdownRow } from '../../utils/bankPayoutExport';
import Icon3D from '../../components/Icon3D';
import { TableRowsSkeleton, KpiRowSkeleton } from '../../components/Skeleton';
import { useFilterShimmer } from '../../hooks/useFilterShimmer';

interface PayrollRecord {
  id: string;
  name: string;
  avatar: string;
  employeeCode: string;
  designation: string;
  department: string;
  branchId: string;
  branchName: string;
  basicSalary: number;
  hraAllowance: number;
  specialAllowance: number;
  pfDeduction: number;
  tdsDeduction: number;
  loanEmiDeduction: number;
  netPayable: number;
  paymentStatus: 'Paid' | 'Processing' | 'On Hold';
  paymentDate?: string;
  cycleMonth?: string;
  neftBatchRef?: string;
  bankAccountMasked: string;
  monthlyGrossConfigured?: number;
  basisDays?: number;
  paidDays?: number;
  presentDays?: number;
  paidLeaveDays?: number;
  halfDaysCount?: number;
  lateMarksCount?: number;
  missedOutCount?: number;
  uninformedAbsentDays?: number;
  sandwichDays?: number;
  halfDayLeaveOffsetDays?: number;
  lopDays?: number;
  manualLopOverride?: number | null;
  lopDeduction?: number;
  overtimeHours?: number;
  overtimePay?: number;
  manualBonus?: number;
  manualDeduction?: number;
  adjustmentReason?: string;
  reconciliationNote?: string;
}

const getRecentMonths = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  });
};

const FinanceDashboard: React.FC = () => {
  const currentUser = useAppSelector((state) => state.auth.user);
  const isSuperAdmin = currentUser?.role === 'super_admin';
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const recentMonths = useMemo(() => getRecentMonths(), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(recentMonths[0]);
  const [confirmEarlyDisburse, setConfirmEarlyDisburse] = useState(false);

  const earlyDisburseInfo = useMemo(() => {
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const targetLabel = selectedMonth === 'ALL' ? recentMonths[0] : selectedMonth;
    const parsed = new Date(`1 ${targetLabel}`);
    if (Number.isNaN(parsed.getTime())) return { isEarly: false, monthEndLabel: '', cycleLabel: targetLabel };
    const endDate = new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0);
    const endIso = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
    const dd = String(endDate.getDate()).padStart(2, '0');
    const mm = String(endDate.getMonth() + 1).padStart(2, '0');
    const yy = String(endDate.getFullYear()).slice(-2);
    return {
      isEarly: endIso > todayIso,
      monthEndLabel: `${dd}/${mm}/${yy}`,
      cycleLabel: targetLabel,
    };
  }, [selectedMonth, recentMonths]);

  const { data: apiData, isLoading: isLoadingPayroll, isFetching: isFetchingPayroll, refetch: refetchPayroll } = useGetPayrollLedgerQuery(
    selectedMonth === 'ALL' ? undefined : { cycleMonth: selectedMonth }
  );
  const { data: policyApiData } = useGetAttendancePolicyQuery();
  const { data: departmentsApi } = useGetDepartmentsQuery();
  const [disburseBatchApi] = useDisbursePayrollBatchMutation();
  const [recalculatePayrollApi, { isLoading: isRecalculating }] = useRecalculatePayrollCycleMutation();
  const [adjustPayrollApi, { isLoading: isSavingAdjust }] = useAdjustPayrollRecordMutation();
  const { showToast } = useToast();
  const branding: CompanyBranding = policyApiData?.data?.branding || {};

  const [localPayroll, setLocalPayroll] = useState<PayrollRecord[]>([]);

  // Synchronize live payroll from MongoDB Atlas
  const payrollList: PayrollRecord[] = useMemo(() => {
    if (apiData && apiData.data) {
      return apiData.data.map((p: any) => ({
        id: p._id || p.id || p.payrollId,
        name: p.name,
        avatar: p.avatar || '/assets/img/modern-ai-image/user-1.jpg',
        employeeCode: p.employeeCode,
        designation: p.designation,
        department: p.department,
        branchId: p.branchId,
        branchName: p.branchName,
        basicSalary: p.basicSalary,
        hraAllowance: p.hraAllowance,
        specialAllowance: p.specialAllowance,
        pfDeduction: p.pfDeduction,
        tdsDeduction: p.tdsDeduction,
        loanEmiDeduction: p.loanEmiDeduction,
        netPayable: p.netPayable,
        paymentStatus: p.paymentStatus,
        paymentDate: p.paymentDate,
        cycleMonth: p.cycleMonth,
        neftBatchRef: p.neftBatchRef,
        bankAccountMasked: p.bankAccountMasked,
        monthlyGrossConfigured: p.monthlyGrossConfigured,
        basisDays: p.basisDays ?? 30,
        paidDays: p.paidDays ?? p.basisDays ?? 30,
        presentDays: p.presentDays ?? 0,
        paidLeaveDays: p.paidLeaveDays ?? 0,
        halfDaysCount: p.halfDaysCount ?? 0,
        lateMarksCount: p.lateMarksCount ?? 0,
        missedOutCount: p.missedOutCount ?? 0,
        uninformedAbsentDays: p.uninformedAbsentDays ?? 0,
        sandwichDays: p.sandwichDays ?? 0,
        halfDayLeaveOffsetDays: p.halfDayLeaveOffsetDays ?? 0,
        lopDays: p.lopDays ?? 0,
        manualLopOverride: p.manualLopOverride ?? null,
        lopDeduction: p.lopDeduction ?? 0,
        overtimeHours: p.overtimeHours ?? 0,
        overtimePay: p.overtimePay ?? 0,
        manualBonus: p.manualBonus ?? 0,
        manualDeduction: p.manualDeduction ?? 0,
        adjustmentReason: p.adjustmentReason || '',
        reconciliationNote: p.reconciliationNote || '',
      }));
    }
    return localPayroll;
  }, [apiData, localPayroll]);

  const departmentFilterOptions: string[] = useMemo(() => {
    const configured = (departmentsApi?.data || []).map((d: any) => String(d.name || '').trim()).filter(Boolean);
    const inLedger = payrollList.map((p) => p.department).filter(Boolean);
    return Array.from(new Set([...configured, ...inLedger]));
  }, [departmentsApi, payrollList]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');

  // Selected Payslip for View / Print
  const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);
  const [isDisbursingAll, setIsDisbursingAll] = useState(false);

  // HR LOP Override / Hold Modal State
  const [adjustingRecord, setAdjustingRecord] = useState<PayrollRecord | null>(null);
  const [adjustForm, setAdjustForm] = useState({
    paymentStatus: 'Processing' as 'Processing' | 'On Hold',
    manualLopOverride: '' as string,
    manualBonus: '0',
    manualDeduction: '0',
    adjustmentReason: '',
  });

  const handleOpenAdjustModal = (rec: PayrollRecord) => {
    setAdjustingRecord(rec);
    setAdjustForm({
      paymentStatus: rec.paymentStatus === 'On Hold' ? 'On Hold' : 'Processing',
      manualLopOverride:
        rec.manualLopOverride !== null && rec.manualLopOverride !== undefined ? String(rec.manualLopOverride) : '',
      manualBonus: String(rec.manualBonus || 0),
      manualDeduction: String(rec.manualDeduction || 0),
      adjustmentReason: rec.adjustmentReason || '',
    });
  };

  const handleSyncAttendanceLop = async () => {
    try {
      const targetCycle = selectedMonth === 'ALL' ? recentMonths[0] : selectedMonth;
      const res = await recalculatePayrollApi({
        cycleMonth: targetCycle,
        ...(activeBranchId !== 'all' ? { branchId: activeBranchId } : {}),
      }).unwrap();
      await refetchPayroll();
      showToast(res?.message || `Synced attendance & LOP for ${targetCycle}`, 'success', 'Attendance Reconciled');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to sync attendance & LOP.', 'error');
    }
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingRecord) return;
    try {
      const res = await adjustPayrollApi({
        id: adjustingRecord.id,
        paymentStatus: adjustForm.paymentStatus,
        manualLopOverride: adjustForm.manualLopOverride === '' ? null : Number(adjustForm.manualLopOverride),
        manualBonus: Number(adjustForm.manualBonus) || 0,
        manualDeduction: Number(adjustForm.manualDeduction) || 0,
        adjustmentReason: adjustForm.adjustmentReason.trim(),
      }).unwrap();
      setAdjustingRecord(null);
      showToast(res?.message || 'Payroll adjustment saved!', 'success', 'Payroll Updated');
      void refetchPayroll();
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to save adjustment.', 'error');
    }
  };

  // Branch/department/search scoped payroll (independent of status tab so tab counts & KPIs stay accurate)
  const scopedPayroll = useMemo(() => {
    return payrollList.filter((item) => {
      if (activeBranchId!== 'all' && item.branchId!== activeBranchId) {
        return false;
      }
      if (deptFilter!== 'ALL' && item.department!== deptFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchCode = item.employeeCode.toLowerCase().includes(q);
        const matchDesig = item.designation.toLowerCase().includes(q);
        if (!matchName &&!matchCode &&!matchDesig) return false;
      }
      return true;
    });
  }, [payrollList, activeBranchId, deptFilter, searchQuery]);

  const isPayrollShimmer = useFilterShimmer([selectedMonth, statusFilter, deptFilter, searchQuery, activeBranchId]);

  // Filtered Payroll (for table rows matching active status tab)
  const filteredPayroll = useMemo(() => {
    return scopedPayroll.filter((item) => statusFilter === 'ALL' || item.paymentStatus === statusFilter);
  }, [scopedPayroll, statusFilter]);

  // Aggregate Metrics (synced with branch/date/dept/search filters, independent of active status tab)
  const metrics = useMemo(() => {
    const list = scopedPayroll;
    const totalGross = list.reduce(
      (sum, p) => sum + (p.basicSalary + p.hraAllowance + p.specialAllowance + (p.overtimePay || 0) + (p.manualBonus || 0)),
      0
    );
    const totalNet = list
      .filter((p) => p.paymentStatus === 'Paid')
      .reduce((sum, p) => sum + p.netPayable, 0);
    const totalDeductions = list.reduce((sum, p) => sum + (p.pfDeduction + p.tdsDeduction + (p.manualDeduction || 0)), 0);
    const totalLoanRecovered = list.reduce((sum, p) => sum + p.loanEmiDeduction, 0);
    const totalLopDeduction = list.reduce((sum, p) => sum + (p.lopDeduction || 0), 0);
    const paidCount = list.filter((p) => p.paymentStatus === 'Paid').length;
    const processingCount = list.filter((p) => p.paymentStatus === 'Processing').length;
    const onHoldCount = list.filter((p) => p.paymentStatus === 'On Hold').length;

    return {
      totalGross,
      totalNet,
      totalDeductions,
      totalLoanRecovered,
      totalLopDeduction,
      paidCount,
      processingCount,
      onHoldCount,
      totalStaff: list.length,
    };
  }, [scopedPayroll]);

  const [fetchBankSheetApi, { isFetching: isExportingSheet }] = useLazyGetBankPayoutSheetQuery();
  const [isDisburseModalOpen, setIsDisburseModalOpen] = useState(false);
  const [disburseMode, setDisburseMode] = useState<'BANK_SHEET' | 'PAYOUT_GATEWAY'>('BANK_SHEET');
  const [utrInput, setUtrInput] = useState('');
  const [sheetPreview, setSheetPreview] = useState<{
    count: number;
    readyCount: number;
    missingBankCount: number;
    totalAmount: number;
    readyAmount?: number;
  } | null>(null);

  const payoutGateway = policyApiData?.data?.payoutGateway || { provider: 'none', mode: 'sandbox' };

  const handleExportBankXlsx = async () => {
    try {
      const sheetParams = {
        ...(selectedMonth === 'ALL' ? {} : { cycleMonth: selectedMonth }),
        ...(activeBranchId !== 'all' ? { branchId: activeBranchId } : {}),
      };
      const res = await fetchBankSheetApi(Object.keys(sheetParams).length ? sheetParams : undefined).unwrap();
      const rows = res?.rows || [];
      const bankReadyMap = new Map<string, boolean>(
        rows.map((r: any) => [String(r.employeeCode || ''), Boolean(r.isBankReady)])
      );
      const breakdownRows: SalaryBreakdownRow[] = scopedPayroll.map((p) => {
        const net = Number(p.netPayable) || 0;
        const hasBank = bankReadyMap.has(p.employeeCode)
          ? Boolean(bankReadyMap.get(p.employeeCode))
          : Boolean(p.bankAccountMasked && !String(p.bankAccountMasked).toLowerCase().includes('not linked'));
        const bankStatus: SalaryBreakdownRow['bankStatus'] =
          net <= 0 ? 'ZERO PAY' : hasBank ? 'READY' : 'MISSING BANK';
        return {
          employeeCode: p.employeeCode,
          name: p.name,
          branchName: p.branchName,
          department: p.department,
          designation: p.designation,
          monthlyGross: p.monthlyGrossConfigured ?? p.basicSalary + p.hraAllowance + p.specialAllowance,
          basisDays: p.basisDays ?? 30,
          presentDays: p.presentDays ?? 0,
          paidLeaveDays: p.paidLeaveDays ?? 0,
          halfDaysCount: p.halfDaysCount ?? 0,
          lateMarksCount: p.lateMarksCount ?? 0,
          missedOutCount: p.missedOutCount ?? 0,
          uninformedAbsentDays: p.uninformedAbsentDays ?? 0,
          sandwichDays: p.sandwichDays ?? 0,
          lopDays: p.lopDays ?? 0,
          paidDays: p.paidDays ?? p.basisDays ?? 30,
          basicSalary: p.basicSalary ?? 0,
          allowances: (p.hraAllowance ?? 0) + (p.specialAllowance ?? 0),
          bonusAndOt: (p.overtimePay ?? 0) + (p.manualBonus ?? 0),
          lopDeduction: p.lopDeduction ?? 0,
          pfDeduction: p.pfDeduction ?? 0,
          tdsDeduction: p.tdsDeduction ?? 0,
          loanEmiDeduction: p.loanEmiDeduction ?? 0,
          manualDeduction: p.manualDeduction ?? 0,
          netPayable: net,
          paymentStatus: p.paymentStatus,
          bankStatus,
        };
      });

      if (!rows.length && !breakdownRows.length) {
        showToast('No payroll records to export for this cycle.', 'warning', 'Nothing to Export');
        return;
      }
      const result = await exportBankPayoutXlsx({
        rows,
        breakdownRows,
        companyName: branding.companyName || 'WorkSync Enterprise',
        cycleMonth: selectedMonth === 'ALL' ? recentMonths[0] : selectedMonth,
      });
      showToast(
        `Excel downloaded: ${result.includedCount} bank-ready in Sheet 1, ${result.excludedCount} excluded (₹0 / missing bank). Full attendance & salary breakdown in Sheet 2!`,
        'success',
        'Payroll Excel Ready'
      );
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to generate Bank Bulk Payout Excel.', 'error');
    }
  };

  const handleOpenDisburseModal = async () => {
    setUtrInput('');
    setConfirmEarlyDisburse(false);
    setSheetPreview(null);
    setIsDisburseModalOpen(true);
    try {
      const sheetParams = {
        ...(selectedMonth === 'ALL' ? {} : { cycleMonth: selectedMonth }),
        ...(activeBranchId !== 'all' ? { branchId: activeBranchId } : {}),
      };
      const res = await fetchBankSheetApi(Object.keys(sheetParams).length ? sheetParams : undefined).unwrap();
      setSheetPreview({
        count: res?.count || 0,
        readyCount: res?.readyCount || 0,
        missingBankCount: res?.missingBankCount || 0,
        totalAmount: res?.totalAmount || 0,
        readyAmount: res?.readyAmount ?? res?.totalAmount ?? 0,
      });
    } catch {
      setSheetPreview(null);
    }
  };

  const handleDisburseBatch = async () => {
    if (earlyDisburseInfo.isEarly && !isSuperAdmin) {
      showToast(
        `Cannot disburse ${earlyDisburseInfo.cycleLabel} before month-end (${earlyDisburseInfo.monthEndLabel}). Only Super Admin can override.`,
        'error',
        'Month Not Ended'
      );
      return;
    }
    if (earlyDisburseInfo.isEarly && isSuperAdmin && !confirmEarlyDisburse) {
      showToast('Please tick the early disbursement confirmation box first.', 'warning', 'Confirmation Required');
      return;
    }
    if (disburseMode === 'BANK_SHEET' && !utrInput.trim()) {
      showToast('Please enter the Bank Batch / UTR Reference number from your bank transfer.', 'warning');
      return;
    }
    setIsDisbursingAll(true);
    try {
      const res = await disburseBatchApi({
        ...(selectedMonth === 'ALL' ? {} : { cycleMonth: selectedMonth }),
        ...(activeBranchId !== 'all' ? { branchId: activeBranchId } : {}),
        paymentMode: disburseMode,
        utrNumber: disburseMode === 'BANK_SHEET' ? utrInput.trim() : undefined,
        ...(earlyDisburseInfo.isEarly && isSuperAdmin ? { forceEarlyDisburse: true } : {}),
      }).unwrap();
      setIsDisburseModalOpen(false);
      setConfirmEarlyDisburse(false);
      showToast(res?.message || 'Payroll batch disbursed and payslips unlocked!', 'success', 'Salary Disbursed');
      void refetchPayroll();
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to disburse payroll batch.', 'error', 'Disbursement Failed');
    } finally {
      setIsDisbursingAll(false);
    }
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4">
      {/* Page Header with Clean Professional Alignment */}
      <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4">
        <div className="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)', width: 44, height: 44 }}
          >
            <i className="bi bi-wallet2 fs-4"></i>
          </div>
          <div className="min-w-0">
            <h4 className="fw-bold mb-0 text-body text-truncate">Payroll &amp; Salary Ledger</h4>
            <p className="text-secondary small mb-0 text-truncate">
              Monthly gross salaries, statutory deductions, active loan EMI recoveries &amp; bank NEFT batch
            </p>
          </div>
        </div>

        <div className="d-flex flex-wrap flex-sm-nowrap align-items-center justify-content-lg-end gap-2 flex-shrink-0">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center justify-content-center gap-2 rounded-3 px-3 py-2 fw-semibold shadow-sm text-nowrap"
            style={{ minWidth: '172px' }}
            onClick={handleSyncAttendanceLop}
            disabled={isRecalculating}
            title="Recalculate salary from latest Attendance, Approved Leaves, Late Marks & LOP rules"
          >
            <i className={`bi ${isRecalculating ? 'bi-arrow-repeat' : 'bi-calculator'}`}></i>
            <span>{isRecalculating ? 'Syncing...' : 'Sync Attendance & LOP'}</span>
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2 rounded-3 px-3 py-2 fw-semibold shadow-sm text-nowrap"
            onClick={handleExportBankXlsx}
            disabled={isExportingSheet || metrics.processingCount === 0}
          >
            <i className="bi bi-file-earmark-spreadsheet text-success"></i>
            <span>{isExportingSheet ? 'Generating...' : 'Bank Sheet (.xlsx)'}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-2 shadow-sm rounded-3 px-3 py-2 fw-bold text-nowrap"
            style={{
              background: (isDisbursingAll || metrics.processingCount === 0) ? '#E2E8F0' : 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
              color: (isDisbursingAll || metrics.processingCount === 0) ? '#64748B' : '#FFFFFF',
              border: (isDisbursingAll || metrics.processingCount === 0) ? '1px solid #CBD5E1' : 'none',
              boxShadow: (isDisbursingAll || metrics.processingCount === 0) ? 'none' : '0 4px 14px rgba(124, 58, 237, 0.35)',
              cursor: (isDisbursingAll || metrics.processingCount === 0) ? 'not-allowed' : 'pointer'
            }}
            onClick={handleOpenDisburseModal}
            disabled={isDisbursingAll || metrics.processingCount === 0}
          >
            <i className="bi bi-send-check-fill"></i>
            <span>Disburse Batch</span>
          </button>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      {isLoadingPayroll || isFetchingPayroll || isPayrollShimmer ? (
        <KpiRowSkeleton count={4} />
      ) : (
      <div className="row g-3 mb-4 align-items-stretch">
        {/* Total Monthly Payroll */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm worksync-kpi-card">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Monthly Gross Payroll
              </span>
              <div className="kpi-icon-avatar bg-success-subtle rounded-3">
                <Icon3D name="money" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">₹{(metrics.totalGross / 100000).toFixed(2)}&nbsp;L</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-success-subtle text-success px-2 py-0.5 small strict-nowrap">
                {selectedMonth === 'ALL' ? 'All Cycles' : selectedMonth} Cycle
              </span>
              <span className="text-secondary small strict-nowrap">{metrics.totalStaff}&nbsp;Staff</span>
            </div>
          </div>
        </div>

        {/* Net Disbursed */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Disbursed Net Pay
              </span>
              <div className="kpi-icon-avatar bg-primary-subtle rounded-3">
                <Icon3D name="bank" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">₹{(metrics.totalNet / 100000).toFixed(2)}&nbsp;L</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-primary-subtle text-primary px-2 py-0.5 small strict-nowrap">
                {metrics.paidCount}&nbsp;of&nbsp;{metrics.totalStaff}&nbsp;Paid
              </span>
              <span className="text-secondary small strict-nowrap">Direct Deposit</span>
            </div>
          </div>
        </div>

        {/* Statutory Deductions */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Statutory Deductions
              </span>
              <div className="kpi-icon-avatar bg-purple-subtle rounded-3">
                <Icon3D name="shield" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">₹{metrics.totalDeductions.toLocaleString('en-IN')}</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-purple-subtle text-purple px-2 py-0.5 small strict-nowrap">
                PF + TDS + PT
              </span>
              <span className="text-secondary small strict-nowrap">Compliant</span>
            </div>
          </div>
        </div>

        {/* Loan / EMI Auto-Recovered */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                Loan EMI Recovered
              </span>
              <div className="kpi-icon-avatar bg-pink-subtle rounded-3">
                <Icon3D name="receipt" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h3 className="fw-bold mb-0 text-body">₹{metrics.totalLoanRecovered.toLocaleString('en-IN')}</h3>
            </div>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between">
              <span className="badge rounded-pill bg-pink-subtle text-pink px-2 py-0.5 small strict-nowrap">
                Auto-Deducted
              </span>
              <span className="text-secondary small strict-nowrap">From Net Pay</span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Payroll Register Card */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm mb-4">
        <div className="p-3 p-md-4 border-bottom">
          <div className="row g-3 align-items-center justify-content-between">
            {/* Filter Tabs */}
            <div className="col-12 col-xl-auto">
              <div className="d-flex align-items-center gap-1 bg-body-tertiary p-1 rounded-3">
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${statusFilter === 'ALL' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={statusFilter === 'ALL' ? { background: 'linear-gradient(135deg, #7C3AED, #6D28D9)', border: 'none' } : {}}
                  onClick={() => setStatusFilter('ALL')}
                >
                  All Staff ({metrics.totalStaff})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${statusFilter === 'Paid' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={statusFilter === 'Paid' ? { background: 'linear-gradient(135deg, #10B981, #059669)', border: 'none' } : {}}
                  onClick={() => setStatusFilter('Paid')}
                >
                  Paid ({metrics.paidCount})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${statusFilter === 'Processing' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={statusFilter === 'Processing' ? { background: 'linear-gradient(135deg, #F59E0B, #D97706)', border: 'none' } : {}}
                  onClick={() => setStatusFilter('Processing')}
                >
                  Processing ({metrics.processingCount})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-2 px-3 fw-semibold ${statusFilter === 'On Hold' ? 'text-white shadow-sm' : 'btn-link text-body'}`}
                  style={statusFilter === 'On Hold' ? { background: 'linear-gradient(135deg, #EF4444, #B91C1C)', border: 'none' } : {}}
                  onClick={() => setStatusFilter('On Hold')}
                >
                  On Hold ({metrics.onHoldCount})
                </button>
              </div>
            </div>

            {/* Month, Department Dropdown & Search */}
            <div className="col-12 col-xl-auto d-flex align-items-center gap-2 flex-wrap flex-xl-nowrap">
              <select
                className="form-select form-select-sm rounded-3 shadow-none fw-semibold flex-shrink-0"
                style={{ width: '148px' }}
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {recentMonths.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
                <option value="ALL">All Months</option>
              </select>

              <select
                className="form-select form-select-sm rounded-3 shadow-none flex-shrink-0"
                style={{ width: '156px' }}
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
              >
                <option value="ALL">All Departments</option>
                {departmentFilterOptions.map((deptName) => (
                  <option key={deptName} value={deptName}>
                    {deptName}
                  </option>
                ))}
              </select>

              <div className="input-group input-group-sm rounded-3" style={{ width: '195px', minWidth: '175px' }}>
                <span className="input-group-text bg-body border-end-0">
                  <i className="bi bi-search text-secondary"></i>
                </span>
                <input
                  type="search"
                  className="form-control bg-body border-start-0 shadow-none"
                  placeholder="Search staff, code, role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 text-nowrap">
            <thead className="bg-body-secondary text-secondary small">
              <tr>
                <th className="ps-4 py-3">Employee Details</th>
                <th className="py-3">Branch &amp; Dept</th>
                <th className="py-3 text-center">Paid / LOP Days</th>
                <th className="py-3 text-end">Basic Salary</th>
                <th className="py-3 text-end">Allowances</th>
                <th className="py-3 text-end">PF &amp; Taxes</th>
                <th className="py-3 text-end">Loan EMI</th>
                <th className="py-3 text-end">Net Pay</th>
                <th className="py-3 text-center">Status</th>
                <th className="pe-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingPayroll || isFetchingPayroll || isPayrollShimmer ? (
                <TableRowsSkeleton rows={5} cols={10} />
              ) : filteredPayroll.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-5 text-secondary">
                    <i className="bi bi-wallet fs-1 d-block mb-2 text-muted"></i>
                    No payroll entries found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredPayroll.map((item) => {
                  const allowances = item.hraAllowance + item.specialAllowance + (item.overtimePay || 0) + (item.manualBonus || 0);
                  const statutoryDeductions = item.pfDeduction + item.tdsDeduction + (item.manualDeduction || 0);
                  const lopDaysVal = Number(item.lopDays || 0);
                  const paidDaysVal = Number(item.paidDays ?? item.basisDays ?? 30);
                  const basisDaysVal = Number(item.basisDays ?? 30);

                  return (
                    <tr key={item.id}>
                      {/* Employee Details */}
                      <td className="ps-4">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={item.avatar}
                            alt=""
                            className="rounded-circle object-fit-cover border"
                            style={{ width: '36px', height: '36px' }}
                          />
                          <div>
                            <div className="fw-semibold text-body small strict-nowrap">{item.name}</div>
                            <span className="text-secondary small strict-nowrap" style={{ fontSize: '11px' }}>
                              {item.employeeCode}&nbsp;&bull;&nbsp;{item.designation}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Branch & Dept */}
                      <td>
                        <div className="text-body small strict-nowrap">{item.department}</div>
                        <span className="text-secondary small strict-nowrap" style={{ fontSize: '11px' }}>
                          {item.branchName}
                        </span>
                      </td>

                      {/* Paid / LOP Days */}
                      <td className="text-center" title={item.reconciliationNote || 'Attendance & Leave reconciled'}>
                        <div className="fw-bold small font-monospace text-body strict-nowrap">
                          {paidDaysVal} / {basisDaysVal}d
                        </div>
                        {lopDaysVal > 0 ? (
                          <span className="badge rounded-pill bg-danger-subtle text-danger strict-nowrap" style={{ fontSize: '10px' }}>
                            -{lopDaysVal}d LOP (-₹{Number(item.lopDeduction || 0).toLocaleString('en-IN')})
                          </span>
                        ) : (item.halfDayLeaveOffsetDays || 0) > 0 ? (
                          <span className="badge rounded-pill bg-info-subtle text-info strict-nowrap" style={{ fontSize: '10px' }}>
                            {item.halfDayLeaveOffsetDays}d CL/PL Offset
                          </span>
                        ) : (
                          <span className="text-secondary" style={{ fontSize: '10.5px' }}>No LOP</span>
                        )}
                      </td>

                      {/* Basic */}
                      <td className="text-end">
                        <span className="fw-bold text-body small strict-nowrap">
                          ₹{item.basicSalary.toLocaleString('en-IN')}
                        </span>
                      </td>

                      {/* Allowances */}
                      <td className="text-end">
                        <span className="text-success fw-semibold small strict-nowrap">
                          +₹{allowances.toLocaleString('en-IN')}
                        </span>
                        <div className="text-secondary small" style={{ fontSize: '10.5px' }}>
                          HRA + Spcl{(item.overtimePay || 0) > 0 || (item.manualBonus || 0) > 0 ? ' + OT/Bonus' : ''}
                        </div>
                      </td>

                      {/* PF & Taxes */}
                      <td className="text-end">
                        <span className="text-danger small strict-nowrap">
                          -₹{statutoryDeductions.toLocaleString('en-IN')}
                        </span>
                        <div className="text-secondary small" style={{ fontSize: '10.5px' }}>
                          PF + TDS{(item.manualDeduction || 0) > 0 ? ' + Other' : ''}
                        </div>
                      </td>

                      {/* Loan EMI */}
                      <td className="text-end">
                        {item.loanEmiDeduction > 0 ? (
                          <>
                            <span className="text-pink fw-bold small strict-nowrap">
                              -₹{item.loanEmiDeduction.toLocaleString('en-IN')}
                            </span>
                            <div className="text-secondary small" style={{ fontSize: '10.5px' }}>Auto-EMI</div>
                          </>
                        ) : (
                          <span className="text-secondary small">&mdash;</span>
                        )}
                      </td>

                      {/* Net Pay */}
                      <td className="text-end">
                        <span className="fw-bold text-success fs-6 strict-nowrap">
                          ₹{item.netPayable.toLocaleString('en-IN')}
                        </span>
                        <div className="text-secondary small" style={{ fontSize: '10.5px' }}>
                          {item.bankAccountMasked}
                        </div>
                      </td>

                      {/* Payment Status */}
                      <td className="text-center">
                        {item.paymentStatus === 'Paid' ? (
                          <span className="badge rounded-pill bg-success-subtle text-success small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-check-circle-fill me-1"></i>Paid ({item.paymentDate})
                          </span>
                        ) : item.paymentStatus === 'On Hold' ? (
                          <span className="badge rounded-pill bg-danger-subtle text-danger small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-pause-circle-fill me-1"></i>Salary On Hold
                          </span>
                        ) : (
                          <span className="badge rounded-pill bg-amber-subtle text-amber small px-2.5 py-1 strict-nowrap">
                            <i className="bi bi-clock-history me-1"></i>Queued for NEFT
                          </span>
                        )}
                      </td>

                      {/* Payslip / Adjust Action */}
                      <td className="pe-4 text-end">
                        {item.paymentStatus === 'Paid' ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary px-2.5 py-1 rounded-2 strict-nowrap"
                            onClick={() => setSelectedPayslip(item)}
                          >
                            <i className="bi bi-file-earmark-pdf me-1"></i>Slip
                          </button>
                        ) : (
                          <button
                            type="button"
                            className={`btn btn-sm px-2.5 py-1 rounded-2 strict-nowrap ${
                              item.paymentStatus === 'On Hold' ? 'btn-outline-danger' : 'btn-outline-secondary'
                            }`}
                            onClick={() => handleOpenAdjustModal(item)}
                            title={item.reconciliationNote || 'Override LOP, Add Bonus, or Put Salary On Hold'}
                          >
                            <i className="bi bi-sliders me-1"></i>
                            {item.paymentStatus === 'On Hold' ? 'Review Hold' : 'Adjust / Hold'}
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

      {/* Salary Slip Modal */}
      {selectedPayslip && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div
              className="modal-content worksync-modal"
              style={{ borderTop: `5px solid ${branding.accentColor || '#6366f1'}` }}
            >
              {/* Header */}
              <div className="modal-header d-flex align-items-start justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  {branding.logoUrl ? (
                    <img
                      src={branding.logoUrl}
                      alt={branding.companyName || 'Company Logo'}
                      className="rounded-2 object-fit-contain bg-white p-1 border flex-shrink-0"
                      style={{ maxHeight: 48, maxWidth: 100 }}
                    />
                  ) : (
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0 fw-bold"
                      style={{
                        backgroundColor: branding.accentColor || '#6366f1',
                        width: 42,
                        height: 42,
                      }}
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
                    <h5 className="modal-title fw-bold mb-0 text-body">
                      {branding.companyName || 'WorkSync Enterprise Solutions Pvt. Ltd.'}
                    </h5>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      Salary Payslip &bull;{' '}
                      <strong className="text-body">
                        {selectedPayslip.cycleMonth || (selectedMonth === 'ALL' ? recentMonths[0] : selectedMonth)}
                      </strong>{' '}
                      &bull; Ref #{selectedPayslip.neftBatchRef || selectedPayslip.id}
                    </p>
                    {(branding.companyAddress || branding.companyGstin || branding.companyPan) && (
                      <p className="text-secondary mb-0 mt-0.5" style={{ fontSize: '11px' }}>
                        {[
                          branding.companyAddress,
                          branding.companyGstin ? `GSTIN: ${branding.companyGstin}` : '',
                          branding.companyPan ? `PAN: ${branding.companyPan}` : '',
                        ]
                         .filter(Boolean)
                         .join(' • ')}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setSelectedPayslip(null)}
                ></button>
              </div>

              <div className="modal-body">
                {/* Employee Info Header */}
                <div className="modal-section-card mb-3">
                  <div className="row g-2 align-items-center">
                    <div className="col-12 col-md-6">
                      <div className="d-flex align-items-center gap-2.5">
                        <img
                          src={selectedPayslip.avatar}
                          alt=""
                          className="rounded-circle object-fit-cover border"
                          style={{ width: '46px', height: '46px' }}
                        />
                        <div>
                          <h6 className="fw-bold mb-0 text-body">{selectedPayslip.name}</h6>
                          <div className="text-secondary small">
                            <span className="badge rounded-pill bg-purple-subtle text-purple me-1.5 fw-bold">{selectedPayslip.employeeCode}</span>
                            {selectedPayslip.designation}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-12 col-md-6 text-md-end">
                      <div className="text-secondary small">Branch: <strong className="text-body">{selectedPayslip.branchName}</strong></div>
                      <div className="text-secondary small">Bank Account: <strong className="text-body font-monospace">{selectedPayslip.bankAccountMasked}</strong></div>
                      <div className="text-secondary small">
                        Attendance: <strong className="text-body font-monospace">{selectedPayslip.paidDays ?? selectedPayslip.basisDays ?? 30}/{selectedPayslip.basisDays ?? 30} Paid Days</strong>
                        {(selectedPayslip.lopDays || 0) > 0 && (
                          <span className="badge bg-danger-subtle text-danger ms-1.5">{selectedPayslip.lopDays}d LOP</span>
                        )}
                      </div>
                      <div className="text-secondary small mt-0.5">Status: <span className="badge bg-success-subtle text-success fw-bold">{selectedPayslip.paymentStatus}</span></div>
                    </div>
                  </div>
                </div>

                {/* Salary Breakdown: Earnings vs Deductions */}
                <div className="row g-3">
                  {/* Earnings */}
                  <div className="col-12 col-md-6">
                    <div className="modal-section-card h-100 mb-0">
                      <div className="d-flex align-items-center justify-content-between mb-2.5 pb-2 border-bottom">
                        <span className="small fw-bold text-uppercase text-success" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                          <i className="bi bi-arrow-up-circle me-1"></i>Earnings Component
                        </span>
                        <span className="badge bg-success-subtle text-success small">Credit</span>
                      </div>
                      <ul className="list-unstyled mb-0">
                        <li className="d-flex justify-content-between py-1.5 border-bottom small">
                          <span className="text-secondary">Basic Salary</span>
                          <strong className="text-body">₹{selectedPayslip.basicSalary.toLocaleString('en-IN')}</strong>
                        </li>
                        <li className="d-flex justify-content-between py-1.5 border-bottom small">
                          <span className="text-secondary">House Rent Allowance (HRA)</span>
                          <strong className="text-body">₹{selectedPayslip.hraAllowance.toLocaleString('en-IN')}</strong>
                        </li>
                        <li className="d-flex justify-content-between py-1.5 border-bottom small">
                          <span className="text-secondary">Special Allowance</span>
                          <strong className="text-body">₹{selectedPayslip.specialAllowance.toLocaleString('en-IN')}</strong>
                        </li>
                        {(selectedPayslip.overtimePay || 0) > 0 && (
                          <li className="d-flex justify-content-between py-1.5 border-bottom small">
                            <span className="text-secondary">Overtime ({selectedPayslip.overtimeHours || 0}h)</span>
                            <strong className="text-success">₹{(selectedPayslip.overtimePay || 0).toLocaleString('en-IN')}</strong>
                          </li>
                        )}
                        {(selectedPayslip.manualBonus || 0) > 0 && (
                          <li className="d-flex justify-content-between py-1.5 border-bottom small">
                            <span className="text-secondary">Bonus / Incentive</span>
                            <strong className="text-success">₹{(selectedPayslip.manualBonus || 0).toLocaleString('en-IN')}</strong>
                          </li>
                        )}
                        <li className="d-flex justify-content-between pt-2.5 fw-bold text-body">
                          <span>Total Gross Earnings</span>
                          <span className="text-success fs-6">
                            ₹
                            {(
                              selectedPayslip.basicSalary +
                              selectedPayslip.hraAllowance +
                              selectedPayslip.specialAllowance +
                              (selectedPayslip.overtimePay || 0) +
                              (selectedPayslip.manualBonus || 0)
                            ).toLocaleString('en-IN')}
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Deductions */}
                  <div className="col-12 col-md-6">
                    <div className="modal-section-card h-100 mb-0">
                      <div className="d-flex align-items-center justify-content-between mb-2.5 pb-2 border-bottom">
                        <span className="small fw-bold text-uppercase text-danger" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                          <i className="bi bi-arrow-down-circle me-1"></i>Statutory &amp; Adjustments
                        </span>
                        <span className="badge bg-danger-subtle text-danger small">Debit</span>
                      </div>
                      <ul className="list-unstyled mb-0">
                        <li className="d-flex justify-content-between py-1.5 border-bottom small">
                          <span className="text-secondary">Provident Fund (PF)</span>
                          <span className="text-danger fw-semibold">₹{selectedPayslip.pfDeduction.toLocaleString('en-IN')}</span>
                        </li>
                        <li className="d-flex justify-content-between py-1.5 border-bottom small">
                          <span className="text-secondary">Income Tax (TDS)</span>
                          <span className="text-danger fw-semibold">₹{selectedPayslip.tdsDeduction.toLocaleString('en-IN')}</span>
                        </li>
                        <li className="d-flex justify-content-between py-1.5 border-bottom small">
                          <span className="text-secondary">Active Loan EMI Recovery</span>
                          <span className="text-danger fw-semibold">
                            {selectedPayslip.loanEmiDeduction > 0 ? `₹${selectedPayslip.loanEmiDeduction.toLocaleString('en-IN')}` : '₹0'}
                          </span>
                        </li>
                        {(selectedPayslip.manualDeduction || 0) > 0 && (
                          <li className="d-flex justify-content-between py-1.5 border-bottom small">
                            <span className="text-secondary">Other Deductions</span>
                            <span className="text-danger fw-semibold">₹{(selectedPayslip.manualDeduction || 0).toLocaleString('en-IN')}</span>
                          </li>
                        )}
                        <li className="d-flex justify-content-between pt-2.5 fw-bold text-body">
                          <span>Total Deductions</span>
                          <span className="text-danger fs-6">
                            ₹
                            {(
                              selectedPayslip.pfDeduction +
                              selectedPayslip.tdsDeduction +
                              selectedPayslip.loanEmiDeduction +
                              (selectedPayslip.manualDeduction || 0)
                            ).toLocaleString('en-IN')}
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Net Pay Highlight Banner */}
                <div
                  className="mt-3 p-3 rounded-4 d-flex align-items-center justify-content-between"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(5, 150, 105, 0.15) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.35)'
                  }}
                >
                  <div>
                    <span className="small text-success fw-bold text-uppercase d-block" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                      Net In-Hand Salary Transferred
                    </span>
                    <h3 className="fw-bold text-success mb-0">₹{selectedPayslip.netPayable.toLocaleString('en-IN')}</h3>
                    <small className="text-success">{numberToIndianWords(selectedPayslip.netPayable)}</small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}
                    onClick={() => {
                      const slipMonth =
                        selectedPayslip.cycleMonth ||
                        (selectedMonth === 'ALL' ? recentMonths[0] : selectedMonth);
                      const disbursedOn = selectedPayslip.paymentDate
                        ? new Date(selectedPayslip.paymentDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : selectedPayslip.paymentStatus;
                      const ok = openOfficialPayslipPrint(
                        {
                          cycleMonth: slipMonth,
                          disbursedOn,
                          neftRef: selectedPayslip.neftBatchRef || selectedPayslip.id,
                          basicSalary: selectedPayslip.basicSalary,
                          hraAllowance: selectedPayslip.hraAllowance,
                          specialAllowance: selectedPayslip.specialAllowance,
                          overtimePay: selectedPayslip.overtimePay,
                          manualBonus: selectedPayslip.manualBonus,
                          pfDeduction: selectedPayslip.pfDeduction,
                          tdsDeduction: selectedPayslip.tdsDeduction,
                          loanEmiDeduction: selectedPayslip.loanEmiDeduction,
                          manualDeduction: selectedPayslip.manualDeduction,
                          lopDays: selectedPayslip.lopDays,
                          paidDays: selectedPayslip.paidDays,
                          basisDays: selectedPayslip.basisDays,
                          lopDeduction: selectedPayslip.lopDeduction,
                          reconciliationNote: selectedPayslip.reconciliationNote,
                          netPayable: selectedPayslip.netPayable,
                        },
                        {
                          name: selectedPayslip.name,
                          employeeCode: selectedPayslip.employeeCode,
                          designation: selectedPayslip.designation,
                          department: selectedPayslip.department,
                          branchName: selectedPayslip.branchName,
                          accountMasked: selectedPayslip.bankAccountMasked,
                        },
                        branding
                      );
                      if (!ok) {
                        showToast(
                          'Popup blocked. Please allow popups for this site to generate the official A4 PDF payslip.',
                          'warning'
                        );
                      }
                    }}
                  >
                    <i className="bi bi-file-earmark-pdf fs-6"></i>
                    <span>Print / Download Official PDF</span>
                  </button>
                </div>
              </div>

              <div className="modal-footer d-flex align-items-center justify-content-end">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => setSelectedPayslip(null)}
                >
                  Close Payslip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Disbursement Method Modal (Bank Bulk Excel UTR OR Direct Payout Gateway) */}
      {isDisburseModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <div>
                  <h5 className="modal-title fw-bold mb-0">Disburse Monthly Salary Batch</h5>
                  <small className="text-secondary">
                    {selectedMonth === 'ALL' ? 'All Pending Cycles' : selectedMonth} &bull; Choose Bank Bulk Upload or Direct Payout Gateway
                  </small>
                </div>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsDisburseModalOpen(false)}></button>
              </div>

              <div className="modal-body p-4">
                {earlyDisburseInfo.isEarly && (
                  <div
                    className={`alert ${isSuperAdmin ? 'alert-warning' : 'alert-danger'} rounded-3 py-2.5 px-3 mb-3 small`}
                  >
                    <div className="fw-bold mb-1">
                      <i className="bi bi-shield-exclamation me-1.5"></i>
                      Month-End Guard: {earlyDisburseInfo.cycleLabel} ends on {earlyDisburseInfo.monthEndLabel}
                    </div>
                    {isSuperAdmin ? (
                      <div className="form-check mt-2 mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="confirmEarlyDisburseCheck"
                          checked={confirmEarlyDisburse}
                          onChange={(e) => setConfirmEarlyDisburse(e.target.checked)}
                        />
                        <label className="form-check-label fw-semibold" htmlFor="confirmEarlyDisburseCheck">
                          I confirm early disbursement before month-end (remaining days&apos; attendance/LOP will not sync later).
                        </label>
                      </div>
                    ) : (
                      <div>
                        Salary can be disbursed after <strong>{earlyDisburseInfo.monthEndLabel}</strong>. Only Super Admin can override early disbursement.
                      </div>
                    )}
                  </div>
                )}
                {sheetPreview && (
                  <div className="row g-2 mb-3">
                    <div className="col-4">
                      <div className="p-2.5 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block">Pending Staff</small>
                        <strong className="fs-6 text-body">{sheetPreview.count}</strong>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="p-2.5 rounded-3 bg-success-subtle border border-success-subtle text-center">
                        <small className="text-success d-block">Bank Ready / Missing</small>
                        <strong className="fs-6 text-success">
                          {sheetPreview.readyCount} / <span className="text-danger">{sheetPreview.missingBankCount}</span>
                        </strong>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="p-2.5 rounded-3 bg-primary-subtle border border-primary-subtle text-center">
                        <small className="text-primary d-block">Eligible Payout</small>
                        <strong className="fs-6 text-primary font-monospace">
                          ₹{(sheetPreview.readyAmount ?? sheetPreview.totalAmount).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                <div className="d-flex gap-2 mb-3 bg-body-tertiary p-1.5 rounded-3 border">
                  <button
                    type="button"
                    className={`btn btn-sm flex-grow-1 rounded-2 fw-semibold ${
                      disburseMode === 'BANK_SHEET' ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
                    }`}
                    onClick={() => setDisburseMode('BANK_SHEET')}
                  >
                    <i className="bi bi-file-earmark-spreadsheet me-1.5"></i>Bank Bulk Excel (.xlsx) + UTR
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm flex-grow-1 rounded-2 fw-semibold ${
                      disburseMode === 'PAYOUT_GATEWAY' ? 'btn-success shadow-sm' : 'btn-link text-body text-decoration-none'
                    }`}
                    onClick={() => setDisburseMode('PAYOUT_GATEWAY')}
                  >
                    <i className="bi bi-bank2 me-1.5"></i>Direct Payout Gateway
                  </button>
                </div>

                {disburseMode === 'BANK_SHEET' ? (
                  <div className="p-3 rounded-3 bg-body-tertiary border">
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 pb-2 border-bottom">
                      <div className="small text-secondary">
                        <strong>Step 1:</strong> Download the Bank NEFT/IMPS Excel &amp; upload to your Corporate NetBanking.
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success rounded-3 fw-semibold"
                        onClick={handleExportBankXlsx}
                        disabled={isExportingSheet}
                      >
                        <i className="bi bi-download me-1"></i>Download .xlsx
                      </button>
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">
                        Step 2: Enter Bank Batch / UTR Reference Number *
                      </label>
                      <input
                        type="text"
                        className="form-control font-monospace"
                        placeholder="e.g. HDFC-NEFT-20261127-9042"
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-3 bg-body-tertiary border">
                    {payoutGateway.provider === 'none' ? (
                      <div className="text-center py-2">
                        <i className="bi bi-exclamation-circle text-warning fs-3 d-block mb-1"></i>
                        <div className="fw-bold small text-body">Payout Gateway Not Configured</div>
                        <p className="text-secondary small mb-0">
                          Go to <strong>Security &amp; Settings &rarr; Payout Gateway</strong> to connect RazorpayX or Cashfree Payouts.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <span className="fw-bold small text-body">
                            Connected Gateway:{' '}
                            <span className="text-success text-uppercase">{payoutGateway.provider}</span>
                          </span>
                          <span className="badge bg-info-subtle text-info text-uppercase">
                            {payoutGateway.mode || 'sandbox'} mode
                          </span>
                        </div>
                        <p className="text-secondary small mb-0">
                          All employees with valid Bank Account &amp; IFSC will be disbursed automatically via{' '}
                          <strong>{payoutGateway.provider}</strong>. Employees without linked bank details will be skipped safely.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="modal-footer border-top d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-3 px-4"
                  onClick={() => setIsDisburseModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary rounded-3 px-4 fw-bold"
                  onClick={handleDisburseBatch}
                  disabled={
                    isDisbursingAll ||
                    (disburseMode === 'PAYOUT_GATEWAY' && payoutGateway.provider === 'none') ||
                    (earlyDisburseInfo.isEarly && (!isSuperAdmin || !confirmEarlyDisburse))
                  }
                >
                  {isDisbursingAll ? (
                    <ButtonSpinner label="Processing..." />
                  ) : disburseMode === 'BANK_SHEET' ? (
                    'Confirm Bank Transfer & Mark Paid'
                  ) : (
                    'Trigger Direct Payout Batch'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HR PAYROLL ADJUSTMENT, LOP OVERRIDE & HOLD SALARY MODAL */}
      {adjustingRecord && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <div>
                  <h5 className="modal-title fw-bold mb-0">Payroll Reconciliation &amp; LOP Override</h5>
                  <small className="text-secondary">
                    {adjustingRecord.name} ({adjustingRecord.employeeCode}) &bull; {adjustingRecord.cycleMonth}
                  </small>
                </div>
                <button type="button" className="btn-close shadow-none" onClick={() => setAdjustingRecord(null)}></button>
              </div>

              <form onSubmit={handleSaveAdjustment}>
                <div className="modal-body p-4">
                  {/* Live Attendance & Leave Reconciliation Strip */}
                  <div className="row g-2 mb-3">
                    <div className="col-4 col-md-2">
                      <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block" style={{ fontSize: '10.5px' }}>Present</small>
                        <strong className="small text-body">{adjustingRecord.presentDays ?? 0}d</strong>
                      </div>
                    </div>
                    <div className="col-4 col-md-2">
                      <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block" style={{ fontSize: '10.5px' }}>Paid Leaves</small>
                        <strong className="small text-success">{adjustingRecord.paidLeaveDays ?? 0}d</strong>
                      </div>
                    </div>
                    <div className="col-4 col-md-2">
                      <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block" style={{ fontSize: '10.5px' }}>Half-Days</small>
                        <strong className="small text-warning">{adjustingRecord.halfDaysCount ?? 0}</strong>
                      </div>
                    </div>
                    <div className="col-4 col-md-2">
                      <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block" style={{ fontSize: '10.5px' }}>CL/PL Offset</small>
                        <strong className="small text-info">{adjustingRecord.halfDayLeaveOffsetDays ?? 0}d</strong>
                      </div>
                    </div>
                    <div className="col-4 col-md-2">
                      <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block" style={{ fontSize: '10.5px' }}>Uninf. Absent</small>
                        <strong className="small text-danger">{adjustingRecord.uninformedAbsentDays ?? 0}d</strong>
                      </div>
                    </div>
                    <div className="col-4 col-md-2">
                      <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                        <small className="text-secondary d-block" style={{ fontSize: '10.5px' }}>Late / Missed</small>
                        <strong className="small text-body">
                          {adjustingRecord.lateMarksCount ?? 0} / {adjustingRecord.missedOutCount ?? 0}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {adjustingRecord.reconciliationNote && (
                    <div className="alert alert-info py-2 px-3 small rounded-3 mb-3 border-0">
                      <i className="bi bi-info-circle-fill me-1.5"></i>
                      <strong>Breakdown:</strong> {adjustingRecord.reconciliationNote}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">
                        Salary Payment Status (Hold excludes from Bank Sheet)
                      </label>
                      <select
                        className="form-select"
                        value={adjustForm.paymentStatus}
                        onChange={(e) => setAdjustForm({ ...adjustForm, paymentStatus: e.target.value as any })}
                      >
                        <option value="Processing">Processing (Queued for NEFT Payout)</option>
                        <option value="On Hold">On Hold (Notice / FnF / Attendance Review)</option>
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">
                        Override LOP Days (Blank = Auto from Attendance)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={adjustingRecord.basisDays || 31}
                        className="form-control font-monospace"
                        placeholder={`Auto: ${adjustingRecord.lopDays ?? 0} days`}
                        value={adjustForm.manualLopOverride}
                        onChange={(e) => setAdjustForm({ ...adjustForm, manualLopOverride: e.target.value })}
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold small">Add Bonus / Arrears (₹)</label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        className="form-control font-monospace"
                        value={adjustForm.manualBonus}
                        onChange={(e) => setAdjustForm({ ...adjustForm, manualBonus: e.target.value })}
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold small">Other Deduction / Penalty (₹)</label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        className="form-control font-monospace"
                        value={adjustForm.manualDeduction}
                        onChange={(e) => setAdjustForm({ ...adjustForm, manualDeduction: e.target.value })}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">HR Adjustment / Hold Reason</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Waived 1 absent day per Manager approval, or FnF Notice Hold"
                        value={adjustForm.adjustmentReason}
                        onChange={(e) => setAdjustForm({ ...adjustForm, adjustmentReason: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top d-flex justify-content-between">
                  <button type="button" className="btn btn-outline-secondary rounded-3 px-4" onClick={() => setAdjustingRecord(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-3 px-4 fw-bold" disabled={isSavingAdjust}>
                    {isSavingAdjust ? <ButtonSpinner label="Recalculating..." /> : 'Save & Recalculate Net Pay'}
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

export default FinanceDashboard;
