import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../store';
import {
  useGetEmployeesQuery,
  useLazyGetNextEmployeeCodeQuery,
  useGetDepartmentsQuery,
  useGetLeavesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useEnrollEmployeeFaceMutation,
} from '../../store/api/apiSlice';
import {
  validateName,
  validateEmail,
  validateRequiredText,
  validateAmount,
  formatDateDDMMYY,
} from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import { TableRowsSkeleton, KpiRowSkeleton } from '../../components/Skeleton';
import { useFilterShimmer } from '../../hooks/useFilterShimmer';
import AvatarPicker, { buildDicebearAvatar } from '../../components/AvatarPicker';
import DateRangePicker from '../../components/DateRangePicker';
import Icon3D from '../../components/Icon3D';
import dayjs from 'dayjs';

interface EmployeeRecord {
  id: string;
  name: string;
  email: string;
  avatar: string;
  employeeCode: string;
  department: 'Engineering' | 'Sales & Marketing' | 'Operations' | 'HR & Talent' | 'Finance & Accounts';
  designation: string;
  branchId: string;
  branchName: string;
  role: 'super_admin' | 'branch_admin' | 'employee';
  status: 'Active' | 'Inactive' | 'On Probation' | 'On Notice' | 'On Leave';
  workMode?: 'On-Site' | 'WFH' | 'Hybrid';
  faceLockState?: {
    dateKey?: string;
    failedAttempts?: number;
    isBlockedToday?: boolean;
  };
  joiningDate: string;
  salary: number;
}

const CompanyManagement: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const isBranchAdmin = currentUser?.role === 'branch_admin';

  // Live API Hooks from MongoDB Atlas
  const { data: apiData, isLoading: isLoadingEmployees, isFetching: isFetchingEmployees, refetch: refetchEmployees } = useGetEmployeesQuery({
    branchId: activeBranchId,
  });
  const { data: apiDepartmentsData } = useGetDepartmentsQuery();
  const { data: leavesApiData } = useGetLeavesQuery();
  const departmentOptions: string[] = useMemo(
    () => (apiDepartmentsData?.data || []).map((d: any) => d.name),
    [apiDepartmentsData]
  );
  const [createEmployeeApi, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployeeApi, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [enrollFaceApi, { isLoading: isResettingFace }] = useEnrollEmployeeFaceMutation();
  const [faceResetTarget, setFaceResetTarget] = useState<EmployeeRecord | null>(null);
  const [fetchNextCode] = useLazyGetNextEmployeeCodeQuery();

  const [localEmployees, setLocalEmployees] = useState<EmployeeRecord[]>([]);

  // Synchronize live API data from MongoDB
  const employees: EmployeeRecord[] = useMemo(() => {
    if (apiData && apiData.data) {
      return apiData.data.map((u: any) => {
        const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const hasLeaveToday = (leavesApiData?.data || []).some((l: any) => {
          const s = String(l.startDate || '').slice(0, 10);
          const e = String(l.endDate || l.startDate || '').slice(0, 10);
          return (
            l.employeeCode === u.employeeCode &&
            l.status === 'Approved' &&
            s &&
            s <= todayIso &&
            e >= todayIso
          );
        });
        return {
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          avatar: u.avatar || '/assets/img/modern-ai-image/user-1.jpg',
          employeeCode: u.employeeCode,
          department: u.department,
          designation: u.designation,
          branchId: u.branchId,
          branchName: u.branchName,
          role: u.role,
          status: hasLeaveToday ? 'On Leave' : u.status,
          rawStatus: u.status,
          workMode: u.workMode || 'On-Site',
          joiningDate: u.joiningDate,
          salary: u.salary,
          faceLockState: u.faceLockState,
        };
      });
    }
    return localEmployees;
  }, [apiData, localEmployees, leavesApiData]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [selectedBranchFilter, setSelectedBranchFilter] = useState('all');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    avatar: '',
    email: '',
    employeeCode: '',
    password: '',
    department: 'Engineering' as EmployeeRecord['department'],
    designation: '',
    branchId: activeBranchId === 'all' ? 'mum_01' : activeBranchId,
    role: 'employee' as EmployeeRecord['role'],
    status: 'Active' as EmployeeRecord['status'],
    workMode: 'On-Site' as NonNullable<EmployeeRecord['workMode']>,
    salary: 60000,
  });

  // Edit / Transfer Modal State
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRecord | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [addFormErrors, setAddFormErrors] = useState<Record<string, string>>({});
  const [editFormErrors, setEditFormErrors] = useState<Record<string, string>>({});

  // Branch Scoped Employees (before page search / dept filters)
  const branchScopedEmployees = useMemo(() => {
    if (activeBranchId === 'all') return employees;
    return employees.filter((e) => e.branchId === activeBranchId);
  }, [employees, activeBranchId]);

  const handleOpenEditModal = (emp: EmployeeRecord) => {
    setEditingEmployee({ ...emp, status: (emp as any).rawStatus || emp.status });
    setEditPassword('');
    setEditFormErrors({});
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;

    // Strict Input & Regex Validations
    const errors: Record<string, string> = {};
    const nameCheck = validateName(editingEmployee.name, 'Full Legal Name');
    if (!nameCheck.isValid) errors.name = nameCheck.message;

    const emailCheck = validateEmail(editingEmployee.email);
    if (!emailCheck.isValid) errors.email = emailCheck.message;

    const desigCheck = validateRequiredText(editingEmployee.designation, 'Job Title / Designation', 2, 80);
    if (!desigCheck.isValid) errors.designation = desigCheck.message;

    const salaryCheck = validateAmount(editingEmployee.salary, 'Monthly Gross Salary', 5000, 5000000);
    if (!salaryCheck.isValid) errors.salary = salaryCheck.message;

    if (Object.keys(errors).length > 0) {
      setEditFormErrors(errors);
      return;
    }
    setEditFormErrors({});

    const assignedBranch = branches.find((b) => b.id === editingEmployee.branchId) || branches[1];
    const updatedPayload: any = {
     ...editingEmployee,
      name: editingEmployee.name.trim(),
      email: editingEmployee.email.trim().toLowerCase(),
      employeeCode: editingEmployee.employeeCode?.trim().toUpperCase(),
      designation: editingEmployee.designation.trim(),
      branchName: assignedBranch.name,
      salary: Number(editingEmployee.salary),
      ...(editPassword.trim() ? { password: editPassword.trim() } : {}),
    };

    try {
      await updateEmployeeApi({
        id: editingEmployee.id,
        data: updatedPayload,
      }).unwrap();
      setLocalEmployees((prev) => prev.map((emp) => (emp.id === editingEmployee.id ? updatedPayload : emp)));
      setEditingEmployee(null);
      showToast(`Employee "${updatedPayload.name}" updated successfully!`, 'success', 'Staff Updated');
      void refetchEmployees();
    } catch (err: any) {
      const msg = err?.data?.message || 'Failed to update employee. Please verify details.';
      showToast(msg, 'error', 'Update Failed');
    }
  };

  // Filtered List
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // Branch filter: either by global active branch or page-level filter
      if (activeBranchId!== 'all' && emp.branchId!== activeBranchId) return false;
      if (selectedBranchFilter!== 'all' && emp.branchId!== selectedBranchFilter) return false;
      if (selectedDept!== 'all' && emp.department!== selectedDept) return false;
      if (selectedStatus!== 'all' && emp.status!== selectedStatus) return false;
      if (dateRange.start || dateRange.end) {
        const rawJoin = String(emp.joiningDate || '').trim();
        let iso = '';
        if (/^\d{4}-\d{2}-\d{2}/.test(rawJoin)) {
          iso = rawJoin.slice(0, 10);
        } else {
          const dm = rawJoin.match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/);
          if (dm) {
            const year = dm[3].length === 2 ? `20${dm[3]}` : dm[3];
            iso = `${year}-${dm[2]}-${dm[1]}`;
          } else {
            const parsed = dayjs(rawJoin);
            iso = parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
          }
        }
        if (!iso) return false;
        if (dateRange.start && iso < dateRange.start) return false;
        if (dateRange.end && iso > dateRange.end) return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = emp.name.toLowerCase().includes(query);
        const matchesCode = emp.employeeCode.toLowerCase().includes(query);
        const matchesEmail = emp.email.toLowerCase().includes(query);
        const matchesRole = emp.designation.toLowerCase().includes(query);
        return matchesName || matchesCode || matchesEmail || matchesRole;
      }
      return true;
    });
  }, [employees, activeBranchId, selectedBranchFilter, selectedDept, selectedStatus, dateRange, searchQuery]);

  const isEmpShimmer = useFilterShimmer([selectedBranchFilter, selectedDept, selectedStatus, dateRange.start, dateRange.end, searchQuery, activeBranchId]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Strict Input & Regex Validations
    const errors: Record<string, string> = {};
    const nameCheck = validateName(newEmployee.name, 'Full Legal Name');
    if (!nameCheck.isValid) errors.name = nameCheck.message;

    const emailCheck = validateEmail(newEmployee.email);
    if (!emailCheck.isValid) errors.email = emailCheck.message;

    const desigCheck = validateRequiredText(newEmployee.designation, 'Job Title / Designation', 2, 80);
    if (!desigCheck.isValid) errors.designation = desigCheck.message;

    const salaryCheck = validateAmount(newEmployee.salary, 'Monthly Gross Salary', 5000, 5000000);
    if (!salaryCheck.isValid) errors.salary = salaryCheck.message;

    if (Object.keys(errors).length > 0) {
      setAddFormErrors(errors);
      return;
    }
    setAddFormErrors({});

    const assignedBranch = branches.find((b) => b.id === newEmployee.branchId) || branches[1];

    const recordPayload = {
      name: newEmployee.name.trim(),
      avatar: newEmployee.avatar || buildDicebearAvatar('avataaars', newEmployee.name.trim() || newEmployee.email.trim()),
      email: newEmployee.email.trim().toLowerCase(),
      ...(newEmployee.employeeCode.trim() ? { employeeCode: newEmployee.employeeCode.trim().toUpperCase() } : {}),
      ...(newEmployee.password.trim() ? { password: newEmployee.password.trim() } : {}),
      department: newEmployee.department,
      designation: newEmployee.designation.trim() || 'Specialist',
      branchId: newEmployee.branchId,
      branchName: assignedBranch.name,
      role: newEmployee.role,
      status: newEmployee.status,
      workMode: newEmployee.workMode,
      salary: Number(newEmployee.salary) || 50000,
    };

    try {
      await createEmployeeApi(recordPayload).unwrap();
      setIsAddModalOpen(false);
      void refetchEmployees();
      setNewEmployee({
        name: '',
        avatar: '',
        email: '',
        employeeCode: '',
        password: '',
        department: 'Engineering',
        designation: '',
        branchId: activeBranchId === 'all' ? 'mum_01' : activeBranchId,
        role: 'employee',
        status: 'Active',
        workMode: 'On-Site',
        salary: 60000,
      });
      showToast(`Employee "${recordPayload.name}" registered & saved!`, 'success', 'Staff Registered');
    } catch (err: any) {
      const msg = err?.data?.message || 'Could not register employee (email or code may already exist).';
      setAddFormErrors({ email: msg });
      showToast(msg, 'error', 'Registration Failed');
    }
  };

  const handleConfirmResetEmployeeFace = async () => {
    if (!faceResetTarget) return;
    const emp = faceResetTarget;
    try {
      await enrollFaceApi({ id: emp.id, reset: true }).unwrap();
      setFaceResetTarget(null);
      showToast(
        `Face ID reset for ${emp.name}. They can enroll their new face on next punch.`,
        'info',
        'Face ID Reset'
      );
      void refetchEmployees();
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to reset Face ID.', 'error', 'Reset Failed');
    }
  };

  const handleToggleStatus = async (emp: EmployeeRecord) => {
    const nextStatus = emp.status === 'Inactive' ? 'Active' : 'Inactive';
    try {
      await updateEmployeeApi({ id: emp.id, data: { status: nextStatus } }).unwrap();
      await refetchEmployees();
      setLocalEmployees((prev) =>
        prev.map((item) => (item.id === emp.id ? { ...item, status: nextStatus } : item))
      );
      showToast(`${emp.name} marked as ${nextStatus}.`, 'info', 'Status Updated');
    } catch (err: any) {
      const msg = err?.data?.message || 'Failed to update employee status.';
      showToast(msg, 'error', 'Update Failed');
    }
  };

  const handleExportRosterCsv = () => {
    const csvSafe = (val: any) => {
      const s = String(val ?? '');
      const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const headers = ['Code', 'Name', 'Email', 'Role', 'Department', 'Designation', 'Branch', 'Status', 'Salary'];
    const rows = filteredEmployees.map((e) => [
      csvSafe(e.employeeCode),
      csvSafe(e.name),
      csvSafe(e.email),
      csvSafe(e.role),
      csvSafe(e.department),
      csvSafe(e.designation),
      csvSafe(e.branchName),
      csvSafe(e.status),
      Number(e.salary || 0),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WorkSync_Roster_${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${filteredEmployees.length} employees to CSV.`, 'success', 'Roster Exported');
  };

  return (
    <div className="container-fluid py-3 px-2 px-md-4">
      {/* 1. Header Bar: Breadcrumb, Branch Indicator & Action */}
      <div className="row align-items-center justify-content-between g-3 mb-4">
        <div className="col-12 col-md-auto">
          <div className="d-flex align-items-center gap-2 mb-1 strict-nowrap">
            <span className="badge rounded-pill bg-theme-1-subtle text-theme-1 border px-3 py-1 strict-nowrap">
              <i className="bi bi-buildings-fill me-1"></i>
              {activeBranch.name}
            </span>
            <span className="text-secondary small strict-nowrap">&bull; Staff Roster &amp; Profiles</span>
          </div>
          <h3 className="mb-0 fw-bold strict-nowrap">Employee Directory</h3>
          <p className="text-secondary small mb-0">
            Manage staff, department allocations, branch assignments, and roles
          </p>
        </div>

        {/* Fast Action Buttons + Top Date Calendar */}
        <div className="col-12 col-md-auto d-flex flex-wrap align-items-center gap-2 strict-nowrap">
          <DateRangePicker
            defaultAll
            onApply={(s, e) =>
              setDateRange({
                start: s ? s.format('YYYY-MM-DD') : '',
                end: e ? e.format('YYYY-MM-DD') : '',
              })
            }
          />
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-2 strict-nowrap shadow-sm"
            onClick={handleExportRosterCsv}
          >
            <i className="bi bi-file-earmark-spreadsheet-fill"></i>
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-sm rounded-3 px-3 py-2 d-flex align-items-center gap-2 strict-nowrap shadow-sm text-white fw-semibold"
            style={{
              background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
              border: 'none',
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)'
            }}
            onClick={() => setIsAddModalOpen(true)}
          >
            <i className="bi bi-person-plus-fill"></i>
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {/* 2. Key Staff Metrics (Strict Equal Height Single Line) */}
      {isLoadingEmployees || isFetchingEmployees || isEmpShimmer ? (
        <KpiRowSkeleton count={4} />
      ) : (
      <div className="row g-3 g-xl-4 mb-4 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Total Staff
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">{filteredEmployees.length.toLocaleString()}</h2>
              </div>
              <div className="kpi-icon-avatar bg-theme-1-subtle rounded-3 flex-shrink-0">
                <Icon3D name="team" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-success-subtle text-success small px-2 strict-nowrap">
                <i className="bi bi-arrow-up-right me-1"></i>Total
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                {activeBranchId === 'all' ? 'All Locations' : activeBranch.city}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Active Staff
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">
                  {filteredEmployees.filter((e) => e.status === 'Active').length}
                </h2>
              </div>
              <div className="kpi-icon-avatar bg-success-subtle rounded-3 flex-shrink-0">
                <Icon3D name="check" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-success-subtle text-success small px-2 strict-nowrap">
                Confirmed
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                Full-Time Benefit
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  On Probation
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">
                  {filteredEmployees.filter((e) => e.status === 'On Probation').length}
                </h2>
              </div>
              <div className="kpi-icon-avatar bg-warning-subtle rounded-3 flex-shrink-0">
                <Icon3D name="hourglass" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-warning-subtle text-warning small px-2 strict-nowrap">
                Review Pending
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                90-Day Evaluation
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3 d-flex flex-column">
          <div className="card adminuiux-card glass-card p-3 p-xl-4 h-100 rounded-4 worksync-kpi-card">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <div>
                <span className="text-secondary small fw-medium text-uppercase strict-nowrap" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                  Monthly Payroll Cost
                </span>
                <h2 className="fw-bold mb-0 mt-1 strict-nowrap">
                  ₹{(filteredEmployees.filter((e) => !['Inactive', 'Terminated'].includes(e.status)).reduce((acc, curr) => acc + curr.salary, 0) / 100000).toFixed(2)}&nbsp;L
                </h2>
              </div>
              <div className="kpi-icon-avatar bg-primary-subtle rounded-3 flex-shrink-0">
                <Icon3D name="wallet" size={30} />
              </div>
            </div>
            <div className="d-flex align-items-center justify-content-between flex-nowrap mt-3 pt-2 border-top strict-nowrap">
              <span className="badge bg-primary-subtle text-primary small px-2 strict-nowrap">
                Base Net Total
              </span>
              <span className="text-secondary small strict-nowrap" style={{ fontSize: '11.5px' }}>
                Auto-EMI Synced
              </span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 3. Filter Bar & Search Tool */}
      <div className="card adminuiux-card glass-card p-2.5 p-md-3 rounded-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-2">
          {/* Search box */}
          <div className="flex-grow-1" style={{ minWidth: '220px' }}>
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary border-end-0">
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control bg-body-tertiary border-start-0 ps-0 shadow-none"
                placeholder="Search by name, EMP code, or email..."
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

          {/* Department Filter */}
          <div style={{ minWidth: '170px' }}>
            <select
              className="form-select bg-body-tertiary shadow-none"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div style={{ minWidth: '140px' }}>
            <select
              className="form-select bg-body-tertiary shadow-none"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Probation">On Probation</option>
              <option value="On Leave">On Leave</option>
              <option value="On Notice">On Notice</option>
            </select>
          </div>

          {/* Record Count & Reset */}
          <div className="d-flex align-items-center justify-content-between justify-content-md-end gap-2 text-nowrap ms-md-1">
            <span className="small text-secondary">
              <strong>{filteredEmployees.length}</strong> of {branchScopedEmployees.length}
            </span>
            {(searchQuery || selectedDept!== 'all' || selectedStatus!== 'all' || dateRange.start || dateRange.end) && (
              <button
                type="button"
                className="btn btn-sm btn-link text-theme-1 p-0 text-decoration-none"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDept('all');
                  setSelectedStatus('all');
                  setDateRange({ start: '', end: '' });
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Main Employees Directory Table */}
      <div className="card adminuiux-card glass-card p-3 p-md-4 rounded-4 mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 ws-table-centered">
            <thead>
              <tr className="border-bottom text-secondary small strict-nowrap">
                <th scope="col" className="strict-nowrap">Employee</th>
                <th scope="col" className="strict-nowrap text-center">EMP Code</th>
                <th scope="col" className="strict-nowrap">Department &amp; Title</th>
                <th scope="col" className="strict-nowrap text-center">Branch Location</th>
                <th scope="col" className="strict-nowrap text-center">Role</th>
                <th scope="col" className="strict-nowrap text-center">Status</th>
                <th scope="col" className="strict-nowrap text-center">Joining Date</th>
                <th scope="col" className="strict-nowrap text-end">Gross Salary</th>
                <th scope="col" className="strict-nowrap text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingEmployees || isFetchingEmployees || isEmpShimmer ? (
                <TableRowsSkeleton rows={5} cols={9} />
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-0 border-0">
                    <div className="w-100 d-flex flex-column align-items-center justify-content-center text-center py-5 text-secondary">
                      <i className="bi bi-people fs-1 text-muted d-block mb-2"></i>
                      <p className="fw-semibold mb-1">No employees found matching criteria</p>
                      <p className="small mb-0">Try clearing filters or search query.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="strict-nowrap">
                    {/* Employee Profile */}
                    <td className="strict-nowrap">
                      <div className="d-flex align-items-center gap-2.5 strict-nowrap">
                        <Link
                          to={`/app/profile-professional?id=${emp.id || emp.employeeCode}`}
                          state={{ employee: emp }}
                          className="d-flex align-items-center gap-2.5 text-decoration-none text-reset"
                          title="Click to view detailed employee profile"
                        >
                          <img
                            src={emp.avatar}
                            alt=""
                            className="rounded-circle object-fit-cover border flex-shrink-0"
                            style={{ width: '38px', height: '38px' }}
                          />
                          <div className="strict-nowrap">
                            <div className="fw-bold small strict-nowrap text-body text-primary-hover">{emp.name}</div>
                            <span className="text-secondary small strict-nowrap" style={{ fontSize: '11px' }}>
                              {emp.email}
                            </span>
                          </div>
                        </Link>
                      </div>
                    </td>

                    {/* Employee Code */}
                    <td className="strict-nowrap text-center">
                      <span className="badge rounded-pill bg-body-tertiary text-body border font-monospace px-2 py-1 small strict-nowrap">
                        {emp.employeeCode}
                      </span>
                    </td>

                    {/* Department & Designation */}
                    <td className="strict-nowrap">
                      <div className="fw-semibold small strict-nowrap">{emp.designation}</div>
                      <span className="text-secondary strict-nowrap" style={{ fontSize: '11px' }}>
                        {emp.department}
                      </span>
                    </td>

                    {/* Branch */}
                    <td className="strict-nowrap text-center">
                      <span className="badge bg-theme-1-subtle text-theme-1 border border-theme-1-subtle rounded-pill px-2 py-1 small strict-nowrap">
                        <i className="bi bi-geo-alt-fill me-1"></i>
                        {String(emp.branchName || '').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim()}
                      </span>
                    </td>

                    {/* Role */}
                    <td className="strict-nowrap text-center">
                      {emp.role === 'super_admin' && (
                        <span className="badge bg-purple-subtle text-purple border rounded-pill px-2 py-1 small strict-nowrap">
                          <i className="bi bi-shield-check me-1"></i>Super Admin
                        </span>
                      )}
                      {emp.role === 'branch_admin' && (
                        <span className="badge bg-info-subtle text-info border rounded-pill px-2 py-1 small strict-nowrap">
                          <i className="bi bi-building-gear me-1"></i>Branch Admin
                        </span>
                      )}
                      {emp.role === 'employee' && (
                        <span className="badge bg-secondary-subtle text-secondary border rounded-pill px-2 py-1 small strict-nowrap">
                          Employee
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="strict-nowrap text-center">
                      {emp.status === 'Active' && (
                        <span className="badge rounded-pill bg-success-subtle text-success px-2.5 py-1 small strict-nowrap">
                          <i className="bi bi-check-circle-fill me-1"></i>Active
                        </span>
                      )}
                      {emp.status === 'Inactive' && (
                        <span className="badge rounded-pill bg-danger-subtle text-danger px-2.5 py-1 small strict-nowrap">
                          <i className="bi bi-x-circle-fill me-1"></i>Inactive
                        </span>
                      )}
                      {emp.status === 'On Probation' && (
                        <span className="badge rounded-pill bg-warning-subtle text-warning px-2.5 py-1 small strict-nowrap">
                          <i className="bi bi-hourglass-split me-1"></i>Probation
                        </span>
                      )}
                      {emp.status === 'On Leave' && (
                        <span className="badge rounded-pill bg-info-subtle text-info px-2.5 py-1 small strict-nowrap">
                          On Leave
                        </span>
                      )}
                      {emp.status === 'On Notice' && (
                        <span className="badge rounded-pill bg-danger-subtle text-danger px-2.5 py-1 small strict-nowrap">
                          On Notice
                        </span>
                      )}
                    </td>

                    {/* Joining Date */}
                    <td className="strict-nowrap text-center">
                      <span className="small text-secondary strict-nowrap">{formatDateDDMMYY(emp.joiningDate)}</span>
                    </td>

                    {/* Gross Salary */}
                    <td className="strict-nowrap text-end font-monospace fw-semibold small">
                      ₹{emp.salary.toLocaleString()}
                    </td>

                    {/* Actions */}
                    <td className="strict-nowrap text-end">
                      <div className="d-flex align-items-center justify-content-end gap-1.5 strict-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary p-1 rounded-2"
                          onClick={() => handleOpenEditModal(emp)}
                          title="Super Admin Edit & Transfer Branch"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                        <Link
                          to={`/app/profile-professional?id=${emp.id || emp.employeeCode}`}
                          state={{ employee: emp }}
                          className="btn btn-sm btn-outline-theme p-1 rounded-2"
                          title="View Employee Dossier"
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger p-1 rounded-2"
                          onClick={() => setFaceResetTarget(emp)}
                          title="Reset Employee Face ID (Admin Only)"
                        >
                          <i className="bi bi-person-bounding-box"></i>
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm p-1 rounded-2 ${
                            emp.status === 'Inactive' ? 'btn-outline-success' : 'btn-outline-warning'
                          }`}
                          onClick={() => handleToggleStatus(emp)}
                          title={emp.status === 'Inactive' ? 'Activate Employee' : 'Deactivate Employee (Keep Data)'}
                        >
                          <i className={`bi ${emp.status === 'Inactive' ? 'bi-toggle-off' : 'bi-toggle-on'}`}></i>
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

      {/* 5. Ultra-Modern "+ Add Employee" Modal */}
      {isAddModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal">
              {/* Header */}
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-person-plus-fill fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Register New Employee</h5>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      Add staff member with automated branch permissions, role &amp; payroll
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsAddModalOpen(false)}
                ></button>
              </div>

              <form onSubmit={handleAddSubmit}>
                <div className="modal-body">
                  {/* Avatar / Photo Picker */}
                  <div className="mb-3">
                    <label className="form-label">Employee Avatar / Profile Photo (Auto-Generated or Custom)</label>
                    <AvatarPicker
                      value={newEmployee.avatar}
                      seedName={newEmployee.name || newEmployee.email || 'NewEmployee'}
                      onChange={(url) => setNewEmployee({...newEmployee, avatar: url })}
                    />
                  </div>

                  {/* Validation Error Alert Banner */}
                  {Object.keys(addFormErrors).length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-octagon-fill text-danger flex-shrink-0"></i>
                      <div><strong>Please fix the errors below:</strong> Check highlighted fields with invalid data format.</div>
                    </div>
                  )}

                  {/* Section 1: Basic Identity */}
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-person-vcard text-primary"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        1. Personal &amp; Corporate Identity
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Full Legal Name *</label>
                        <input
                          type="text"
                          className={`form-control ${addFormErrors.name ? 'is-invalid' : ''}`}
                          placeholder="e.g. Vikramaditya Roy"
                          value={newEmployee.name}
                          onChange={(e) => {
                            setNewEmployee({...newEmployee, name: e.target.value });
                            if (addFormErrors.name) setAddFormErrors({...addFormErrors, name: '' });
                          }}
                        />
                        {addFormErrors.name && <div className="invalid-feedback d-block">{addFormErrors.name}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Work Email Address *</label>
                        <input
                          type="email"
                          className={`form-control ${addFormErrors.email ? 'is-invalid' : ''}`}
                          placeholder="name@worksync.io"
                          value={newEmployee.email}
                          onChange={(e) => {
                            setNewEmployee({...newEmployee, email: e.target.value });
                            if (addFormErrors.email) setAddFormErrors({...addFormErrors, email: '' });
                          }}
                        />
                        {addFormErrors.email && <div className="invalid-feedback d-block">{addFormErrors.email}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label d-flex align-items-center justify-content-between">
                          <span>Employee ID (Optional)</span>
                          <button
                            type="button"
                            className="btn btn-link btn-sm p-0 text-decoration-none"
                            onClick={async () => {
                              try {
                                const res = await fetchNextCode({ branchId: newEmployee.branchId }).unwrap();
                                if (res?.suggestedCode) {
                                  setNewEmployee((p) => ({ ...p, employeeCode: res.suggestedCode }));
                                }
                              } catch {}
                            }}
                          >
                            <i className="bi bi-magic me-1"></i>Suggest Next ID
                          </button>
                        </label>
                        <input
                          type="text"
                          className="form-control text-uppercase"
                          placeholder="Auto-generated by branch or enter card ID"
                          value={newEmployee.employeeCode}
                          onChange={(e) => setNewEmployee({ ...newEmployee, employeeCode: e.target.value.toUpperCase() })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Initial Login Password (Optional)</label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Min 6 chars (default: password123)"
                          value={newEmployee.password}
                          minLength={6}
                          onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Branch & System Access */}
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-shield-check text-purple"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        2. Branch Assignment &amp; System Role
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">
                          Branch Base * {isBranchAdmin && <span className="text-success fw-normal small">(Locked)</span>}
                        </label>
                        <select
                          className="form-select"
                          value={newEmployee.branchId}
                          disabled={isBranchAdmin}
                          onChange={(e) => setNewEmployee({...newEmployee, branchId: e.target.value })}
                        >
                          {branches
                           .filter((b) => b.id!== 'all')
                           .map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.city})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">System Access Role *</label>
                        <select
                          className="form-select"
                          value={newEmployee.role}
                          onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value as any })}
                        >
                          <option value="employee">Employee (Self-Service Portal Only)</option>
                          <option value="branch_admin">Branch Admin (Local Branch Operations)</option>
                          {!isBranchAdmin && <option value="super_admin">Super Admin (All Branches Full Access)</option>}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Position, Status & Salary */}
                  <div className="modal-section-card mb-0">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-briefcase-fill text-success"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        3. Department, Designation &amp; Compensation
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Department *</label>
                        <select
                          className="form-select"
                          value={newEmployee.department}
                          onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value as any })}
                        >
                          {departmentOptions.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Job Title / Designation *</label>
                        <input
                          type="text"
                          className={`form-control ${addFormErrors.designation ? 'is-invalid' : ''}`}
                          placeholder="e.g. Lead QA Specialist"
                          value={newEmployee.designation}
                          onChange={(e) => {
                            setNewEmployee({...newEmployee, designation: e.target.value });
                            if (addFormErrors.designation) setAddFormErrors({...addFormErrors, designation: '' });
                          }}
                        />
                        {addFormErrors.designation && <div className="invalid-feedback d-block">{addFormErrors.designation}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Employment Status</label>
                        <select
                          className="form-select"
                          value={newEmployee.status}
                          onChange={(e) => setNewEmployee({...newEmployee, status: e.target.value as any })}
                        >
                          <option value="Active">Active (Permanent)</option>
                          <option value="On Probation">On Probation</option>
                        
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Work Mode (GPS / WFH)</label>
                        <select
                          className="form-select"
                          value={newEmployee.workMode}
                          onChange={(e) => setNewEmployee({...newEmployee, workMode: e.target.value as any })}
                        >
                          <option value="On-Site">In-office (Strict GPS Geofence)</option>
                          <option value="WFH">Remote (WFH Allowed)</option>
                          <option value="Hybrid">Hybrid (Office + Remote)</option>
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Monthly Gross Salary (₹) *</label>
                        <div className="input-group has-validation">
                          <span className="input-group-text">₹</span>
                          <input
                            type="number"
                            className={`form-control ${addFormErrors.salary ? 'is-invalid' : ''}`}
                            placeholder="65000"
                            min="5000"
                            value={newEmployee.salary}
                            onChange={(e) => {
                              setNewEmployee({...newEmployee, salary: (e.target.value === '' ? ('' as any) : Number(e.target.value)) });
                              if (addFormErrors.salary) setAddFormErrors({...addFormErrors, salary: '' });
                            }}
                          />
                        </div>
                        {addFormErrors.salary && <div className="invalid-feedback d-block">{addFormErrors.salary}</div>}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setIsAddModalOpen(false)}
                    disabled={isCreating}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    disabled={isCreating}
                  >
                    {isCreating ? (
                      <ButtonSpinner label="Registering Staff..." />
                    ) : (
                      <>
                        <i className="bi bi-check2-circle fs-6"></i>
                        <span>Save &amp; Generate ID Card</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 6. Super Admin: Ultra-Modern Edit Employee & Branch Transfer Modal */}
      {editingEmployee && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal">
              {/* Header */}
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-pencil-square fs-5"></i>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="modal-title fw-bold mb-0 text-body">
                        {isBranchAdmin ? 'Branch Admin • Edit Staff Profile' : 'Super Admin • Edit Staff Profile'}
                      </h5>
                      <span className="badge rounded-pill bg-purple-subtle text-purple small px-2 py-0.5 fw-bold">
                        {editingEmployee.employeeCode}
                      </span>
                    </div>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      {isBranchAdmin ? 'Update staff designation, department & compensation for your branch' : 'Transfer branch location, modify access permissions, designation & salary'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setEditingEmployee(null)}
                ></button>
              </div>

              <form onSubmit={handleSaveEdit}>
                <div className="modal-body">
                  {/* Validation Error Alert Banner */}
                  {Object.keys(editFormErrors).length > 0 && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-octagon-fill text-danger flex-shrink-0"></i>
                      <div><strong>Please fix the errors below:</strong> Check highlighted fields with invalid data format.</div>
                    </div>
                  )}

                  {/* Section 1: Basic Identity */}
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-person-vcard text-primary"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        1. Personal &amp; Corporate Identity
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">Profile Picture / Avatar</label>
                        <AvatarPicker
                          value={editingEmployee.avatar}
                          seedName={editingEmployee.name || editingEmployee.employeeCode}
                          onChange={(url) => setEditingEmployee({...editingEmployee, avatar: url })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Full Legal Name *</label>
                        <input
                          type="text"
                          className={`form-control ${editFormErrors.name ? 'is-invalid' : ''}`}
                          value={editingEmployee.name}
                          onChange={(e) => {
                            setEditingEmployee({...editingEmployee, name: e.target.value });
                            if (editFormErrors.name) setEditFormErrors({...editFormErrors, name: '' });
                          }}
                        />
                        {editFormErrors.name && <div className="invalid-feedback d-block">{editFormErrors.name}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Work Email *</label>
                        <input
                          type="email"
                          className={`form-control ${editFormErrors.email ? 'is-invalid' : ''}`}
                          value={editingEmployee.email}
                          onChange={(e) => {
                            setEditingEmployee({...editingEmployee, email: e.target.value });
                            if (editFormErrors.email) setEditFormErrors({...editFormErrors, email: '' });
                          }}
                        />
                        {editFormErrors.email && <div className="invalid-feedback d-block">{editFormErrors.email}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Employee ID (Editable for Legacy Cards)</label>
                        <input
                          type="text"
                          className="form-control text-uppercase fw-semibold"
                          value={editingEmployee.employeeCode || ''}
                          onChange={(e) => setEditingEmployee({ ...editingEmployee, employeeCode: e.target.value.toUpperCase() })}
                          placeholder="e.g. DEL-001 or EMP-101"
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Set / Reset Login Password (Optional)</label>
                        <input
                          type="password"
                          className="form-control"
                          value={editPassword}
                          minLength={6}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Leave blank to keep existing password"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Branch Transfer & Role (Super Admin Privileges vs Branch Admin Scope) */}
                  <div className="modal-section-card" style={{ borderLeft: `3px solid ${isBranchAdmin ? '#10B981' : '#7C3AED'}` }}>
                    <div className="d-flex align-items-center justify-content-between mb-2.5">
                      <div className="d-flex align-items-center gap-1.5">
                        <i className={`bi ${isBranchAdmin ? 'bi-building-lock text-success' : 'bi-geo-alt-fill text-danger'}`}></i>
                        <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                          2. Branch Assignment &amp; System Access Control
                        </span>
                      </div>
                      <span className={`badge rounded-pill small px-2 py-0.5 ${isBranchAdmin ? 'bg-success-subtle text-success' : 'bg-purple-subtle text-purple'}`}>
                        {isBranchAdmin ? 'Local Branch Scope' : 'Super Admin Exclusive'}
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label text-primary">
                          <i className="bi bi-arrow-left-right me-1"></i>Branch Location {isBranchAdmin ? '(Locked)' : '(Transfer Staff)'}
                        </label>
                        <select
                          className="form-select border-primary"
                          value={editingEmployee.branchId}
                          disabled={isBranchAdmin}
                          onChange={(e) => setEditingEmployee({...editingEmployee, branchId: e.target.value })}
                        >
                          {branches
                           .filter((b) => b.id!== 'all')
                           .map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.city})
                              </option>
                            ))}
                        </select>
                        {isBranchAdmin && (
                          <div className="form-text text-muted" style={{ fontSize: '11px' }}>
                            <i className="bi bi-info-circle me-1"></i>Inter-branch transfer requires Super Admin clearance.
                          </div>
                        )}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label text-purple">
                          <i className="bi bi-shield-check me-1"></i>System Access Role
                        </label>
                        <select
                          className="form-select"
                          value={editingEmployee.role}
                          onChange={(e) => setEditingEmployee({...editingEmployee, role: e.target.value as any })}
                        >
                          <option value="employee">Employee (Self-Service Portal Only)</option>
                          <option value="branch_admin">Branch Admin (Local Branch Operations)</option>
                          {!isBranchAdmin && <option value="super_admin">Super Admin (All Branches Full Access)</option>}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Position, Status & Salary */}
                  <div className="modal-section-card mb-0">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-briefcase-fill text-success"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        3. Department, Designation &amp; Compensation
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Department</label>
                        <select
                          className="form-select"
                          value={editingEmployee.department}
                          onChange={(e) => setEditingEmployee({...editingEmployee, department: e.target.value as any })}
                        >
                          {departmentOptions.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Official Designation *</label>
                        <input
                          type="text"
                          className={`form-control ${editFormErrors.designation ? 'is-invalid' : ''}`}
                          value={editingEmployee.designation}
                          onChange={(e) => {
                            setEditingEmployee({...editingEmployee, designation: e.target.value });
                            if (editFormErrors.designation) setEditFormErrors({...editFormErrors, designation: '' });
                          }}
                        />
                        {editFormErrors.designation && <div className="invalid-feedback d-block">{editFormErrors.designation}</div>}
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Employment Status</label>
                        <select
                          className="form-select"
                          value={editingEmployee.status}
                          onChange={(e) => setEditingEmployee({...editingEmployee, status: e.target.value as any })}
                        >
                          <option value="Active">Active (Permanent)</option>
                          <option value="Inactive">Inactive (Deactivated)</option>
                          <option value="On Probation">On Probation</option>
                          <option value="On Leave">On Leave</option>
                          <option value="On Notice">On Notice</option>
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Work Mode (GPS / WFH)</label>
                        <select
                          className="form-select"
                          value={editingEmployee.workMode || 'On-Site'}
                          onChange={(e) => setEditingEmployee({...editingEmployee, workMode: e.target.value as any })}
                        >
                          <option value="On-Site">On-Site Office (Strict GPS Geofence)</option>
                          <option value="WFH">Work From Home (WFH Allowed)</option>
                          <option value="Hybrid">Hybrid (Office + Remote)</option>
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Monthly Gross Salary (₹) *</label>
                        <div className="input-group has-validation">
                          <span className="input-group-text">₹</span>
                          <input
                            type="number"
                            className={`form-control ${editFormErrors.salary ? 'is-invalid' : ''}`}
                            value={editingEmployee.salary}
                            min="5000"
                            onChange={(e) => {
                              setEditingEmployee({...editingEmployee, salary: (e.target.value === '' ? ('' as any) : Number(e.target.value)) });
                              if (editFormErrors.salary) setEditFormErrors({...editFormErrors, salary: '' });
                            }}
                          />
                        </div>
                        {editFormErrors.salary && <div className="invalid-feedback d-block">{editFormErrors.salary}</div>}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setEditingEmployee(null)}
                    disabled={isUpdating}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <ButtonSpinner label="Saving Updates..." />
                    ) : (
                      <>
                        <i className="bi bi-save2 fs-6"></i>
                        <span>Save &amp; Update Employee Records</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* Face ID Reset Confirmation Modal */}
      {faceResetTarget && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', zIndex: 1080 }}
          onClick={() => !isResettingFace && setFaceResetTarget(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
              <div className="modal-header border-bottom px-4 py-3">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 bg-danger-subtle text-danger d-flex align-items-center justify-content-center"
                    style={{ width: 38, height: 38 }}
                  >
                    <i className="bi bi-person-bounding-box fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0">Reset Employee Face ID</h5>
                    <span className="text-secondary small">Confirmation required before clearing biometrics</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  disabled={isResettingFace}
                  onClick={() => setFaceResetTarget(null)}
                  aria-label="Close"
                />
              </div>

              <div className="modal-body px-4 py-4">
                <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-body-tertiary border mb-3">
                  <img
                    src={faceResetTarget.avatar}
                    alt={faceResetTarget.name}
                    className="rounded-circle object-fit-cover border flex-shrink-0"
                    style={{ width: 46, height: 46 }}
                  />
                  <div className="min-w-0">
                    <div className="fw-bold text-body text-truncate">{faceResetTarget.name}</div>
                    <div className="small text-secondary text-truncate">
                      {faceResetTarget.employeeCode} &bull; {faceResetTarget.department}
                    </div>
                  </div>
                </div>

                <div className="alert alert-warning d-flex align-items-start gap-2 rounded-3 mb-0 small border-warning-subtle">
                  <i className="bi bi-exclamation-triangle-fill mt-0.5 flex-shrink-0"></i>
                  <div>
                    This will permanently clear the saved Face ID template for <strong>{faceResetTarget.name}</strong>.
                    They will be prompted to enroll a new face on their next punch-in.
                  </div>
                </div>
              </div>

              <div className="modal-footer border-top px-4 py-3 d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-3 px-3 fw-semibold"
                  disabled={isResettingFace}
                  onClick={() => setFaceResetTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger rounded-3 px-4 fw-semibold d-inline-flex align-items-center gap-2"
                  disabled={isResettingFace}
                  onClick={handleConfirmResetEmployeeFace}
                >
                  {isResettingFace ? (
                    <ButtonSpinner label="Resetting..." />
                  ) : (
                    <>
                      <i className="bi bi-arrow-counterclockwise"></i>
                      <span>Confirm Reset Face ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyManagement;
