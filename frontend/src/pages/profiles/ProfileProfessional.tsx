import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { updateProfile as updateAuthUser } from '../../store/slices/authSlice';
import {
  useGetCurrentUserQuery,
  useGetEmployeesQuery,
  useGetPunchLogsQuery,
  useGetAttendancePolicyQuery,
  useGetLeavesQuery,
  useGetTasksQuery,
  useGetLeaveBalanceQuery,
  useUpdateEmployeeMutation,
  useUpdateProfileMutation,
  useEnrollEmployeeFaceMutation,
  useChangePasswordMutation,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import AvatarPicker from '../../components/AvatarPicker';
import { SciFiFaceScannerModal } from '../../components/SciFiFaceScannerModal';
import {
  validateName,
  validatePhone,
  validateRequiredText,
  validateAmount,
  validatePAN,
  validateIFSC,
  validateBankAccount,
  validateUAN,
} from '../../utils/validators';

const ProfileProfessional: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const currentUser = useAppSelector((state) => state.auth.user);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);

  const isSuperAdmin = currentUser?.role === 'super_admin';
  const isBranchAdmin = currentUser?.role === 'branch_admin';
  const isRegularEmployee = currentUser?.role === 'employee';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'statutory' | 'attendance' | 'leaves' | 'tasks' | 'password' | 'admin'>('overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [modalError, setModalError] = useState<string | null>(null);

  // Queries from MongoDB Atlas (Skip /employees for regular employee to prevent 403)
  const {
    data: userProfileData,
    isLoading: isLoadingMe,
    refetch: refetchMe,
  } = useGetCurrentUserQuery();
  const {
    data: employeesData,
    isLoading: isLoadingEmployees,
    refetch: refetchEmployees,
  } = useGetEmployeesQuery(undefined, { skip: isRegularEmployee });
  const { data: punchLogsData } = useGetPunchLogsQuery();
  const { data: policyData } = useGetAttendancePolicyQuery();
  const shiftPolicy = policyData?.data || { shiftStartFormatted: '09:30 AM', shiftEndFormatted: '06:30 PM' };
  const { data: leavesData } = useGetLeavesQuery();
  const { data: tasksData } = useGetTasksQuery();
  const { data: leaveBalanceData } = useGetLeaveBalanceQuery();

  const [updateEmployeeApi, { isLoading: isUpdatingEmployee }] = useUpdateEmployeeMutation();
  const [updateProfileApi, { isLoading: isUpdatingSelf }] = useUpdateProfileMutation();
  const isSaving = isUpdatingEmployee || isUpdatingSelf;

  // Target Employee Resolution from URL query, Router state, or current logged-in user
  const targetId = searchParams.get('id') || searchParams.get('code') || searchParams.get('employeeCode');

  const liveMe = userProfileData?.user || userProfileData?.data || null;

  const targetEmployee = useMemo(() => {
    // 1. If target ID / code is explicitly provided in URL query
    if (targetId && employeesData?.data) {
      const found = employeesData.data.find(
        (e: any) =>
          e._id === targetId ||
          e.id === targetId ||
          (e.employeeCode && e.employeeCode.toLowerCase() === targetId.toLowerCase())
      );
      if (found) return found;
    }

    // 2. If passed via router location.state
    if (location.state && (location.state as any).employee) {
      return (location.state as any).employee;
    }

    // 3. Fallback: If viewing self, prefer live MongoDB /auth/me record over cached Redux state
    if (liveMe && (!targetId || targetId === currentUser?.id || targetId === currentUser?.employeeCode)) {
      return liveMe;
    }

    return currentUser || null;
  }, [targetId, employeesData, location.state, liveMe, currentUser]);

  const isSelf = useMemo(() => {
    if (!targetId &&!location.state?.employee) return true;
    const sameCode =
      targetEmployee?.employeeCode &&
      currentUser?.employeeCode &&
      targetEmployee.employeeCode === currentUser.employeeCode;
    const sameEmail =
      targetEmployee?.email &&
      currentUser?.email &&
      targetEmployee.email.toLowerCase() === currentUser.email.toLowerCase();
    const sameId =
      (targetEmployee?._id || targetEmployee?.id) &&
      currentUser?.id &&
      (targetEmployee._id === currentUser.id || targetEmployee.id === currentUser.id);
    return Boolean(sameCode || sameEmail || sameId);
  }, [targetId, location.state, targetEmployee, currentUser]);

  // Check branch lock for Branch Admin & Employee self isolation
  const isBranchRestricted = useMemo(() => {
    if (isSuperAdmin || isSelf) return false;
    if (isBranchAdmin) {
      if (!currentUser?.branchId) return false;
      return targetEmployee?.branchId && targetEmployee.branchId!== currentUser.branchId;
    }
    if (isRegularEmployee &&!isSelf) {
      return true;
    }
    return false;
  }, [isSuperAdmin, isBranchAdmin, isRegularEmployee, isSelf, targetEmployee, currentUser]);

  // Resolve target employee's branch
  const employeeBranch = useMemo(() => {
    return (
      branches.find(
        (b) =>
          b.id === targetEmployee?.branchId ||
          b.name?.toLowerCase() === targetEmployee?.branchName?.toLowerCase()
      ) ||
      branches.find((b) => b.id === activeBranchId) ||
      branches[0] || {
        name: targetEmployee?.branchName || 'Assigned Branch',
        city: 'Office',
        code: 'BR-01',
      }
    );
  }, [branches, targetEmployee, activeBranchId]);

  // Edit Form State
  const [formState, setFormState] = useState({
    name: '',
    avatar: '',
    designation: '',
    department: 'Engineering',
    status: 'Active',
    salary: 0,
    branchId: 'blr_01',
    phone: '',
    emergencyContact: '',
    currentAddress: '',
    bloodGroup: '',
    dateOfBirth: '',
    bio: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    panNumber: '',
    uanNumber: '',
    pfNumber: '',
  });
  const [ifscLookup, setIfscLookup] = useState<{
    loading: boolean;
    branch: string;
    city: string;
    state: string;
    error: string;
  }>({ loading: false, branch: '', city: '', state: '', error: '' });

  // Auto-fetch Bank Name & Branch whenever a valid 11-char Indian IFSC code is entered
  useEffect(() => {
    const code = formState.ifscCode.trim().toUpperCase();
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(code)) {
      setIfscLookup({ loading: false, branch: '', city: '', state: '', error: '' });
      return;
    }

    let cancelled = false;
    setIfscLookup((prev) => ({ ...prev, loading: true, error: '' }));

    (async () => {
      try {
        const res = await fetch(`https://ifsc.razorpay.com/${code}`);
        if (cancelled) return;
        if (!res.ok) {
          setIfscLookup({ loading: false, branch: '', city: '', state: '', error: 'IFSC code not found. Please check again.' });
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        if (data?.BANK) {
          setFormState((prev) => ({ ...prev, bankName: data.BANK }));
        }
        setIfscLookup({
          loading: false,
          branch: data?.BRANCH || '',
          city: data?.CITY || '',
          state: data?.STATE || '',
          error: '',
        });
      } catch {
        if (!cancelled) {
          setIfscLookup({ loading: false, branch: '', city: '', state: '', error: '' });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [formState.ifscCode]);

  useEffect(() => {
    if (targetEmployee) {
      setFormState({
        name: targetEmployee.name || '',
        avatar: targetEmployee.avatar || targetEmployee.avatarUrl || '',
        designation: targetEmployee.designation || '',
        department: targetEmployee.department || 'Engineering',
        status: targetEmployee.status || 'Active',
        salary: targetEmployee.salary || 0,
        branchId: targetEmployee.branchId || 'blr_01',
        phone: targetEmployee.phone || '',
        emergencyContact: targetEmployee.emergencyContact || '',
        currentAddress: targetEmployee.currentAddress || '',
        bloodGroup: targetEmployee.bloodGroup || '',
        dateOfBirth: targetEmployee.dateOfBirth || '',
        bio: targetEmployee.bio || '',
        bankName: targetEmployee.bankDetails?.bankName || '',
        accountNumber: targetEmployee.bankDetails?.accountNumber || '',
        ifscCode: targetEmployee.bankDetails?.ifscCode || '',
        panNumber: targetEmployee.bankDetails?.panNumber || '',
        uanNumber: targetEmployee.bankDetails?.uanNumber || '',
        pfNumber: targetEmployee.bankDetails?.pfNumber || '',
      });
    }
  }, [targetEmployee]);

  // Live punch metrics strictly from MongoDB Atlas
  const punchSummary = useMemo(() => {
    const logs = punchLogsData?.data || [];
    const empLogs = logs.filter(
      (p: any) =>
        (targetEmployee?.employeeCode && p.employeeCode === targetEmployee.employeeCode) ||
        (targetEmployee?._id && p.employeeId === targetEmployee._id) ||
        (targetEmployee?.id && p.employeeId === targetEmployee.id) ||
        (targetEmployee?.name && p.name === targetEmployee.name)
    );
    const totalPunches = empLogs.length;
    const onTimePunches = empLogs.filter((p: any) => p.status === 'On Time').length;
    const punctuality = totalPunches > 0 ? Math.round((onTimePunches / totalPunches) * 100) : null;

    return {
      recentLogs: empLogs.slice(0, 5),
      punctualityRate: punctuality!== null ? `${punctuality}%` : 'N/A',
      totalRecorded: totalPunches,
    };
  }, [punchLogsData, targetEmployee]);

  // Live leaves strictly from MongoDB Atlas
  const employeeLeaves = useMemo(() => {
    const allLeaves = leavesData?.data || [];
    const empLeaves = allLeaves.filter(
      (l: any) =>
        (targetEmployee?.employeeCode && l.employeeCode === targetEmployee.employeeCode) ||
        (targetEmployee?._id && l.employeeId === targetEmployee._id) ||
        (targetEmployee?.name && l.employeeName === targetEmployee.name) ||
        (targetEmployee?.name && l.name === targetEmployee.name)
    );

    const quota = isSelf
      ? leaveBalanceData?.data || targetEmployee?.leaveQuotas
      : targetEmployee?.leaveQuotas;

    return {
      records: empLeaves.slice(0, 5),
      quota: quota || null,
    };
  }, [leavesData, leaveBalanceData, targetEmployee, isSelf]);

  // Live tasks strictly from MongoDB Atlas
  const employeeTasks = useMemo(() => {
    const allTasks = tasksData?.data || [];
    return allTasks.filter(
      (t: any) =>
        (targetEmployee?.name && t.assignedTo === targetEmployee.name) ||
        (targetEmployee?.employeeCode && t.employeeCode === targetEmployee.employeeCode)
    );
  }, [tasksData, targetEmployee]);

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`, 'info', 'Copied');
  };

  const [enrollFaceApi] = useEnrollEmployeeFaceMutation();
  const [changePasswordApi, { isLoading: changingPassword }] = useChangePasswordMutation();
  const [faceModalOpen, setFaceModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPwdFields, setShowPwdFields] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      showToast('Please enter your current and new password.', 'warning');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters long.', 'warning');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New password and confirmation do not match.', 'warning');
      return;
    }
    try {
      const res = await changePasswordApi({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      }).unwrap();
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast(res?.message || 'Password updated successfully!', 'success', 'Password Changed');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to update password.', 'error');
    }
  };

  const handleOpenEditModal = () => {
    setFormErrors({});
    setModalError(null);
    setIsEditModalOpen(true);
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    // Strict Regex Validations
    const errors: Record<string, string> = {};
    const nameCheck = validateName(formState.name, 'Full Name');
    if (!nameCheck.isValid) errors.name = nameCheck.message;

    const phoneCheck = validatePhone(formState.phone, false);
    if (!phoneCheck.isValid) errors.phone = phoneCheck.message;

    const panCheck = validatePAN(formState.panNumber, false);
    if (!panCheck.isValid) errors.panNumber = panCheck.message;

    const ifscCheck = validateIFSC(formState.ifscCode, false);
    if (!ifscCheck.isValid) errors.ifscCode = ifscCheck.message;

    const acctCheck = validateBankAccount(formState.accountNumber, false);
    if (!acctCheck.isValid) errors.accountNumber = acctCheck.message;

    const uanCheck = validateUAN(formState.uanNumber, false);
    if (!uanCheck.isValid) errors.uanNumber = uanCheck.message;

    if (isSuperAdmin || isBranchAdmin) {
      const desigCheck = validateRequiredText(formState.designation, 'Designation', 2, 80);
      if (!desigCheck.isValid) errors.designation = desigCheck.message;

      if (isSuperAdmin || (isBranchAdmin && !isSelf)) {
        const salCheck = validateAmount(formState.salary, 'Monthly Gross Salary', 5000, 5000000);
        if (!salCheck.isValid) errors.salary = salCheck.message;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setModalError('Please fix the highlighted fields with valid data formats.');
      return;
    }
    setFormErrors({});

    const bankDetailsPayload = {
      bankName: formState.bankName.trim(),
      accountNumber: formState.accountNumber.trim(),
      ifscCode: formState.ifscCode.trim().toUpperCase(),
      panNumber: formState.panNumber.trim().toUpperCase(),
      uanNumber: formState.uanNumber.trim(),
      pfNumber: formState.pfNumber.trim().toUpperCase(),
    };

    try {
      if (isSelf) {
        // Employee or User updating their OWN profile via /api/auth/profile (Always authorized!)
        const res = await updateProfileApi({
          name: formState.name.trim(),
         ...(formState.avatar ? { avatar: formState.avatar } : {}),
          phone: formState.phone.trim(),
          emergencyContact: formState.emergencyContact.trim(),
          currentAddress: formState.currentAddress.trim(),
          bloodGroup: formState.bloodGroup.trim(),
          dateOfBirth: formState.dateOfBirth.trim(),
          bio: formState.bio.trim(),
          bankDetails: bankDetailsPayload,
        }).unwrap();

        // If Admin editing self also updated designation/department/status, persist via /api/employees/:id
        // Never allow self-profile salary edits (only Super Admin or editing another employee)
        if ((isSuperAdmin || isBranchAdmin) && (targetEmployee?._id || targetEmployee?.id)) {
          await updateEmployeeApi({
            id: targetEmployee._id || targetEmployee.id,
            data: {
              designation: formState.designation.trim(),
              department: formState.department,
              ...(isSuperAdmin ? { salary: Number(formState.salary) } : {}),
              status: formState.status,
            },
          }).unwrap();
        }

        const updatedDbUser = res?.user || res?.data;
        dispatch(
          updateAuthUser({
            name: updatedDbUser?.name || formState.name.trim(),
            avatarUrl: updatedDbUser?.avatar || formState.avatar || currentUser?.avatarUrl,
            designation: updatedDbUser?.designation || formState.designation,
            department: updatedDbUser?.department || formState.department,
          })
        );
        await refetchMe();
      } else {
        // Admin inspecting and updating another employee via /api/employees/:id
        const empId = targetEmployee?._id || targetEmployee?.id || targetEmployee?.employeeCode;
        await updateEmployeeApi({
          id: empId,
          data: {
            name: formState.name.trim(),
           ...(formState.avatar ? { avatar: formState.avatar } : {}),
            designation: formState.designation.trim(),
            department: formState.department,
            status: formState.status,
            salary: Number(formState.salary),
            branchId: formState.branchId,
            phone: formState.phone.trim(),
            emergencyContact: formState.emergencyContact.trim(),
            currentAddress: formState.currentAddress.trim(),
            bloodGroup: formState.bloodGroup.trim(),
            dateOfBirth: formState.dateOfBirth.trim(),
            bio: formState.bio.trim(),
            bankDetails: bankDetailsPayload,
          },
        }).unwrap();
        await refetchEmployees();
      }

      setIsEditModalOpen(false);
      showToast('Profile details updated!', 'success', 'Profile Saved');
    } catch (err: any) {
      const errMsg = err?.data?.message || err?.message || 'Unable to save changes to database. Please try again.';
      setModalError(errMsg);
      showToast(errMsg, 'error', 'Update Failed');
    }
  };

  // Branch Restriction / Unauthorized Guard
  if (isBranchRestricted) {
    return (
      <div className="container-fluid py-5 px-3 px-md-4 text-center">
        <div className="card adminuiux-card p-5 mx-auto border-0 shadow-sm rounded-4" style={{ maxWidth: '600px' }}>
          <div className="avatar avatar-80 rounded-circle bg-danger-subtle text-danger mx-auto mb-3 d-flex align-items-center justify-content-center">
            <i className="bi bi-shield-lock-fill fs-1"></i>
          </div>
          <h4 className="fw-bold text-body mb-2">Access Restricted</h4>
          <p className="text-secondary small mb-4">
            {isRegularEmployee
              ? 'Employees are strictly permitted to view their own personal profile only.'
              : `This employee belongs to "${targetEmployee?.branchName || 'another branch'}". As a Branch Administrator, you can only inspect and manage staff within your assigned branch (${currentUser?.branchName || 'your branch'}).`}
          </p>
          <div className="d-flex justify-content-center gap-3">
            <button
              onClick={() => navigate(isRegularEmployee ? '/portal/dashboard' : '/app/company/management')}
              className="btn btn-primary rounded-3 px-4 fw-semibold"
            >
              <i className="bi bi-arrow-left me-1.5"></i>
              {isRegularEmployee ? 'Return to My Desk' : 'Back to Directory'}
            </button>
            <Link to="/app/profile-professional" className="btn btn-outline-secondary rounded-3 px-4 fw-semibold">
              <i className="bi bi-person me-1.5"></i>
              View My Own Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Page Loading Indicator
  if (!targetEmployee && (isLoadingMe || isLoadingEmployees)) {
    return (
      <div className="container-fluid py-4 px-3 px-md-4">
        <SectionLoader message="Loading profile dossier live..." minHeight="360px" />
      </div>
    );
  }

  if (!targetEmployee) {
    return (
      <div className="container-fluid py-4 px-3 px-md-4">
        <SectionLoader message="Resolving user profile..." minHeight="320px" />
      </div>
    );
  }

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* TOP CONTEXT BAR */}
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div className="d-flex align-items-center gap-2">
          {!isSelf && (
            <button
              onClick={() => navigate('/app/company/management')}
              className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold d-flex align-items-center gap-1.5 shadow-sm"
              title="Return to Directory"
            >
              <i className="bi bi-arrow-left"></i>
              <span>Staff Directory</span>
            </button>
          )}

          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to={isRegularEmployee ? '/portal/dashboard' : '/app/dashboard'} className="text-decoration-none text-secondary">
                  <i className="bi bi-house-door me-1"></i>
                  {isRegularEmployee ? 'My Desk' : 'Enterprise'}
                </Link>
              </li>
              {!isSelf && (
                <li className="breadcrumb-item">
                  <Link to="/app/company/management" className="text-decoration-none text-secondary">
                    Staff Directory
                  </Link>
                </li>
              )}
              <li className="breadcrumb-item active text-primary fw-semibold" aria-current="page">
                {isSelf ? 'My Profile' : `${targetEmployee.name} (Dossier)`}
              </li>
            </ol>
          </nav>
        </div>

        <div className="d-flex align-items-center gap-2">
          {isSelf && targetEmployee?.role !== 'super_admin' && (
            Array.isArray((targetEmployee as any)?.faceDescriptor) &&
            (targetEmployee as any).faceDescriptor.length >= 64 &&
            currentUser?.role === 'employee' ? (
              <span
                className="badge bg-success-subtle text-success rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1.5"
                title="Face ID is permanently locked for security. Ask Admin to reset if needed."
              >
                <i className="bi bi-shield-lock-fill"></i>
                <span>Face ID Locked</span>
              </span>
            ) : (
              <button
                onClick={() => setFaceModalOpen(true)}
                className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold d-flex align-items-center gap-1.5 shadow-sm"
              >
                <i className="bi bi-person-bounding-box"></i>
                <span>
                  {Array.isArray((targetEmployee as any)?.faceDescriptor) &&
                  (targetEmployee as any).faceDescriptor.length >= 64
                    ? 'Update Face ID'
                    : 'Enroll Face ID'}
                </span>
              </button>
            )
          )}
          <button
            onClick={handleOpenEditModal}
            className="btn btn-sm btn-primary rounded-pill px-3.5 fw-semibold d-flex align-items-center gap-1.5 shadow-sm"
          >
            <i className="bi bi-pencil-square"></i>
            <span>{isSelf ? 'Edit My Profile' : 'Edit Staff Details'}</span>
          </button>
        </div>
      </div>

      {/* INSPECTION VIEW NOTICE FOR SUPER ADMIN / BRANCH ADMIN */}
      {!isSelf && (
        <div
          className="p-3 mb-3 rounded-4 shadow-sm d-flex align-items-center justify-content-between flex-wrap gap-2 text-white"
          style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' }}
        >
          <div className="d-flex align-items-center gap-2.5">
            <div className="avatar avatar-36 rounded-circle bg-white text-primary d-flex align-items-center justify-content-center shadow-sm">
              <i className="bi bi-eye-fill fs-6"></i>
            </div>
            <div>
              <span className="fw-bold small d-block">
                {isSuperAdmin
                  ? 'Super Admin Enterprise Inspection View'
                  : `Branch Admin Inspection View (${String(currentUser?.branchName || 'Branch').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim()})`}
              </span>
              <span className="text-white-50" style={{ fontSize: '11.5px' }}>
                Inspecting database profile for <strong>{targetEmployee.name}</strong> ({targetEmployee.employeeCode || 'No Code'}).
              </span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link to="/app/company/leaves" className="btn btn-sm btn-light rounded-pill px-3 py-1 fw-semibold small shadow-sm text-dark">
              <i className="bi bi-calendar2-check me-1 text-warning"></i> Leaves
            </Link>
            <Link to="/app/company/loans" className="btn btn-sm btn-light rounded-pill px-3 py-1 fw-semibold small shadow-sm text-dark">
              <i className="bi bi-cash-coin me-1 text-success"></i> Advance
            </Link>
            <Link to="/app/project/dashboard" className="btn btn-sm btn-light rounded-pill px-3 py-1 fw-semibold small shadow-sm text-dark">
              <i className="bi bi-kanban me-1 text-primary"></i> Tasks
            </Link>
          </div>
        </div>
      )}

      {/* HERO BANNER CARD */}
      <div className="card adminuiux-card border-0 rounded-4 shadow-sm overflow-hidden mb-4 position-relative">
        <div
          className="p-4 p-md-5 position-relative text-white"
          style={{
            background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 40%, #6366F1 100%)',
            minHeight: '200px',
          }}
        >
          <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
            <span
              className="badge rounded-pill px-3 py-1.5 shadow-sm fw-bold d-inline-flex align-items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                color: '#FFFFFF',
                fontSize: '12px',
              }}
            >
              <i className="bi bi-geo-alt-fill text-warning"></i>
              <span>{employeeBranch.name}</span>
            </span>

            <span
              className="badge rounded-pill px-3 py-1.5 shadow-sm fw-semibold d-inline-flex align-items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                fontSize: '12px',
              }}
            >
              <i className="bi bi-shield-check text-info"></i>
              <span>{isSelf ? 'Personal Profile' : 'Staff Dossier'}</span>
            </span>

            <span
              className={`badge rounded-pill px-3 py-1.5 fw-bold ms-auto ${
                targetEmployee.status === 'Active'
                  ? 'bg-success text-white'
                  : targetEmployee.status === 'On Probation'
                  ? 'bg-warning text-dark'
                  : 'bg-danger text-white'
              }`}
              style={{ fontSize: '11.5px' }}
            >
              <i className="bi bi-check-circle-fill me-1"></i>
              {targetEmployee.status || 'Active'}
            </span>
          </div>

          <div className="row align-items-end pt-2">
            <div className="col-12 col-md-8">
              <div className="d-flex align-items-center gap-3">
                <div className="avatar avatar-80 rounded-circle border border-3 border-white shadow-sm overflow-hidden flex-shrink-0">
                  <img
                    src={targetEmployee.avatar || targetEmployee.avatarUrl || '/assets/img/modern-ai-image/user-1.jpg'}
                    alt={targetEmployee.name}
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
                <div>
                  <h2 className="text-white fw-bold mb-1 d-flex align-items-center gap-2 flex-wrap">
                    <span>{targetEmployee.name}</span>
                    {targetEmployee.employeeCode && (
                      <span
                        className="badge rounded-pill px-2.5 py-1 text-white font-monospace"
                        style={{
                          background: 'rgba(0, 0, 0, 0.35)',
                          border: '1px solid rgba(255, 255, 255, 0.3)',
                          fontSize: '12.5px',
                        }}
                      >
                        {targetEmployee.employeeCode}
                      </span>
                    )}
                  </h2>
                  <p className="text-white-50 mb-0 small fs-6">
                    <span className="fw-semibold text-white">{targetEmployee.designation || 'Specialist'}</span>
                    <span className="mx-2">&bull;</span>
                    <span>{targetEmployee.department || 'General'}</span>
                    {targetEmployee.joiningDate && (
                      <>
                        <span className="mx-2">&bull;</span>
                        <span>Joined {targetEmployee.joiningDate}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
              <div className="d-inline-flex align-items-center gap-2">
                {targetEmployee.email && (
                  <button
                    type="button"
                    className="btn btn-sm btn-light hero-btn-light rounded-pill px-3 py-1.5 fw-semibold shadow-sm d-flex align-items-center gap-1.5"
                    onClick={() => copyToClipboard(targetEmployee.email, 'Email address')}
                  >
                    <i className="bi bi-envelope-fill text-primary"></i>
                    <span>Copy Work Email</span>
                  </button>
                )}
                {targetEmployee.employeeCode && (
                  <button
                    type="button"
                    className="btn btn-sm rounded-pill px-3 py-1.5 fw-semibold shadow-sm d-flex align-items-center gap-1.5 text-white"
                    style={{ background: 'rgba(255, 255, 255, 0.2)', border: '1px solid rgba(255, 255, 255, 0.4)' }}
                    onClick={() => copyToClipboard(targetEmployee.employeeCode, 'Employee Code')}
                  >
                    <i className="bi bi-upc-scan text-warning"></i>
                    <span>Copy ID</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Contact Ribbon */}
        <div className="bg-body-tertiary px-4 py-2.5 border-top d-flex align-items-center justify-content-between flex-wrap gap-3">
          <div className="d-flex align-items-center gap-4 flex-wrap small">
            <span className="text-secondary d-flex align-items-center gap-1.5">
              <i className="bi bi-envelope-at text-primary"></i>
              <strong className="text-body">{targetEmployee.email || 'Not Provided'}</strong>
            </span>
            <span className="text-secondary d-flex align-items-center gap-1.5">
              <i className="bi bi-telephone-inbound text-success"></i>
              <strong className="text-body">{targetEmployee.phone || 'Not Provided'}</strong>
            </span>
            <span className="text-secondary d-flex align-items-center gap-1.5">
              <i className="bi bi-clock-history text-indigo"></i>
              <span>Shift: <strong className="text-body">{shiftPolicy.shiftStartFormatted} &ndash; {shiftPolicy.shiftEndFormatted} (IST)</strong></span>
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="badge rounded-pill bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 small fw-semibold">
              <i className="bi bi-person-workspace me-1"></i>
              {targetEmployee.role ? targetEmployee.role.replace('_', ' ').toUpperCase() : 'EMPLOYEE'}
            </span>
          </div>
        </div>
      </div>

      {/* 4 HIGH-IMPACT METRICS ROW — STRICT EQUAL HEIGHT */}
      <div className="row g-3 mb-4 align-items-stretch">
        <div className="col-12 col-sm-6 col-lg-3 d-flex flex-column">
          <div className="card adminuiux-card p-3.5 rounded-4 border-0 shadow-sm h-100 bg-body-tertiary d-flex flex-column justify-content-between" style={{ minHeight: '132px' }}>
            <div className="d-flex align-items-start justify-content-between" style={{ minHeight: '36px' }}>
              <span className="text-secondary small fw-semibold">Biometric Attendance</span>
              <div
                className="kpi-icon-3d"
                style={{ background: 'linear-gradient(145deg, #34D399 0%, #059669 100%)' }}
              >
                <i className="bi bi-clock-fill"></i>
              </div>
            </div>
            <div>
              <h3 className="fw-bold mb-0 text-body font-monospace">{punchSummary.punctualityRate}</h3>
              <span className="text-success small fw-semibold d-flex align-items-center gap-1 mt-1">
                <i className="bi bi-check-circle"></i> {punchSummary.totalRecorded} Punches Logged
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3 d-flex flex-column">
          <div className="card adminuiux-card p-3.5 rounded-4 border-0 shadow-sm h-100 bg-body-tertiary d-flex flex-column justify-content-between" style={{ minHeight: '132px' }}>
            <div className="d-flex align-items-start justify-content-between" style={{ minHeight: '36px' }}>
              <span className="text-secondary small fw-semibold">Annual Leave Balance</span>
              <div
                className="kpi-icon-3d"
                style={{ background: 'linear-gradient(145deg, #FBBF24 0%, #D97706 100%)' }}
              >
                <i className="bi bi-airplane-engines-fill"></i>
              </div>
            </div>
            <div>
              <h3 className="fw-bold mb-0 text-body font-monospace">
                {employeeLeaves.quota?.totalRemaining!== undefined
                  ? `${employeeLeaves.quota.totalRemaining} Days`
                  : employeeLeaves.quota?.totalQuota!== undefined
                  ? `${employeeLeaves.quota.totalQuota} Days`
                  : employeeLeaves.quota?.earnedPL!== undefined
                  ? `${employeeLeaves.quota.earnedPL} Days`
                  : 'N/A'}
              </h3>
              <span className="text-secondary small fw-semibold d-flex align-items-center gap-1 mt-1">
                {employeeLeaves.quota
                  ? `PL: ${employeeLeaves.quota.earnedPL ?? 0} • CL: ${employeeLeaves.quota.casualCL ?? 0} • SL: ${employeeLeaves.quota.sickSL ?? 0}`
                  : 'No quota allocated'}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3 d-flex flex-column">
          <div className="card adminuiux-card p-3.5 rounded-4 border-0 shadow-sm h-100 bg-body-tertiary d-flex flex-column justify-content-between" style={{ minHeight: '132px' }}>
            <div className="d-flex align-items-start justify-content-between" style={{ minHeight: '36px' }}>
              <span className="text-secondary small fw-semibold">Active Work Deliverables</span>
              <div
                className="kpi-icon-3d"
                style={{ background: 'linear-gradient(145deg, #60A5FA 0%, #2563EB 100%)' }}
              >
                <i className="bi bi-kanban-fill"></i>
              </div>
            </div>
            <div>
              <h3 className="fw-bold mb-0 text-body font-monospace">
                {employeeTasks.length} <small className="fs-6 fw-normal text-secondary">Assigned</small>
              </h3>
              <span className="text-primary small fw-semibold d-flex align-items-center gap-1 mt-1">
                <i className="bi bi-arrow-repeat"></i> Active Sprint Tasks
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3 d-flex flex-column">
          <div className="card adminuiux-card p-3.5 rounded-4 border-0 shadow-sm h-100 bg-body-tertiary d-flex flex-column justify-content-between" style={{ minHeight: '132px' }}>
            <div className="d-flex align-items-start justify-content-between" style={{ minHeight: '36px' }}>
              <span className="text-secondary small fw-semibold">Monthly Gross Salary</span>
              <div
                className="kpi-icon-3d"
                style={{ background: 'linear-gradient(145deg, #A78BFA 0%, #6D28D9 100%)' }}
              >
                <i className="bi bi-wallet-fill"></i>
              </div>
            </div>
            <div>
              <h3 className="fw-bold mb-0 text-body font-monospace">
                {targetEmployee.salary ? `₹${Number(targetEmployee.salary).toLocaleString('en-IN')}` : 'Not Set'}
              </h3>
              <span className="text-secondary small fw-semibold d-flex align-items-center gap-1 mt-1">
                <i className="bi bi-shield-lock text-success"></i> {targetEmployee.bankDetails?.bankName || 'Payroll Account'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* INTERACTIVE NAVIGATION TABS */}
      <div className="worksync-tabs-scroll mb-4 pb-1">
        <div className="worksync-segmented-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={`worksync-segmented-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="bi bi-person-lines-fill"></i>
            <span>Corporate Overview</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'statutory'}
            className={`worksync-segmented-tab ${activeTab === 'statutory' ? 'active' : ''}`}
            onClick={() => setActiveTab('statutory')}
          >
            <i className="bi bi-bank2"></i>
            <span>Statutory &amp; Bank</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'attendance'}
            className={`worksync-segmented-tab ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <i className="bi bi-stopwatch"></i>
            <span>Punch Attendance</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'leaves'}
            className={`worksync-segmented-tab ${activeTab === 'leaves' ? 'active' : ''}`}
            onClick={() => setActiveTab('leaves')}
          >
            <i className="bi bi-calendar2-range"></i>
            <span>Leaves &amp; Time-Off</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tasks'}
            className={`worksync-segmented-tab ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setActiveTab('tasks')}
          >
            <i className="bi bi-check2-circle"></i>
            <span>Assigned Tasks</span>
          </button>

          {isSelf && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'password'}
              className={`worksync-segmented-tab ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => setActiveTab('password')}
            >
              <i className="bi bi-key-fill"></i>
              <span>Change Password</span>
            </button>
          )}

          {!isSelf && (isSuperAdmin || isBranchAdmin) && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'admin'}
              className={`worksync-segmented-tab ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveTab('admin')}
            >
              <i className="bi bi-shield-lock"></i>
              <span>Admin Governance</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: CORPORATE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="row g-4 align-items-stretch">
          <div className="col-12 col-lg-8 d-flex flex-column">
            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 text-body">
                  <i className="bi bi-briefcase text-primary fs-5"></i>
                  <span>Official Employment Dossier</span>
                </h5>
                <span className="badge rounded-pill bg-body-tertiary text-secondary border px-2.5 py-1 small">
                  Record ID: {targetEmployee.employeeCode || 'Not Assigned'}
                </span>
              </div>

              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center worksync-dossier-tile">
                    <span className="dossier-label d-block">Official Work Email</span>
                    <div className="dossier-value">
                      <i className="bi bi-envelope-check text-success"></i>
                      <span className="text-truncate">{targetEmployee.email || 'Not Provided'}</span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center worksync-dossier-tile">
                    <span className="dossier-label d-block">Official Contact Phone</span>
                    <div className="dossier-value">
                      <i className="bi bi-telephone text-primary"></i>
                      <span className="text-truncate">{targetEmployee.phone || 'Not Provided'}</span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center worksync-dossier-tile">
                    <span className="dossier-label d-block">Department</span>
                    <div className="dossier-value">
                      <i className="bi bi-diagram-3 text-indigo"></i>
                      <span className="text-truncate">{targetEmployee.department || 'Not Assigned'}</span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center worksync-dossier-tile">
                    <span className="dossier-label d-block">Reporting Line / Manager</span>
                    <div className="dossier-value">
                      <i className="bi bi-person-badge text-warning"></i>
                      <span className="text-truncate">{targetEmployee.reportingManager || targetEmployee.managerName || 'Assigned to Branch Lead'}</span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center worksync-dossier-tile">
                    <span className="dossier-label d-block">Base Branch Assignment</span>
                    <div className="dossier-value">
                      <i className="bi bi-building text-info"></i>
                      <span className="text-truncate">
                        {String(employeeBranch.name || 'Corporate HQ').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100 d-flex flex-column justify-content-center worksync-dossier-tile">
                    <span className="dossier-label d-block">Employment Type &amp; Status</span>
                    <div className="dossier-value">
                      <i className="bi bi-check2-all text-success"></i>
                      <span className="text-truncate">Full-Time Regular &bull; {targetEmployee.status || 'Active'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm flex-grow-1">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-award text-warning fs-5"></i>
                <span>Professional Scope &amp; Bio</span>
              </h5>
              <div className="p-3 rounded-3 bg-body-tertiary border">
                <span className="text-secondary small fw-semibold d-block mb-1">Operational Summary</span>
                <p className="mb-0 text-body small">
                  {targetEmployee.bio || 'No professional bio provided yet. Click Edit Profile to update.'}
                </p>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4 d-flex flex-column">
            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm mb-4 flex-grow-1">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-shield-exclamation text-danger fs-5"></i>
                <span>Emergency Contact &amp; Medical</span>
              </h6>

              <ul className="list-unstyled mb-0 d-flex flex-column gap-3 small">
                <li className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2">
                  <span className="text-secondary text-nowrap flex-shrink-0">Blood Group</span>
                  <span className="badge bg-danger-subtle text-danger fw-bold">{targetEmployee.bloodGroup || 'Not Specified'}</span>
                </li>

                <li className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2">
                  <span className="text-secondary text-nowrap flex-shrink-0">Emergency Contact</span>
                  <strong className="text-body fw-semibold text-end text-truncate">{targetEmployee.emergencyContact || 'Not Provided'}</strong>
                </li>

                <li className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2">
                  <span className="text-secondary text-nowrap flex-shrink-0">Date of Birth</span>
                  <strong className="text-body fw-semibold tabular-nums text-end">{targetEmployee.dateOfBirth || 'Not Provided'}</strong>
                </li>

                <li>
                  <span className="text-secondary d-block mb-1">Residential Address</span>
                  <strong className="text-body fw-semibold small d-block" style={{ lineHeight: '1.45' }}>
                    {targetEmployee.currentAddress || 'Not Provided'}
                  </strong>
                </li>
              </ul>
            </div>

            <div
              className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm text-center position-relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08), rgba(99, 102, 241, 0.08))',
                border: '1px solid rgba(124, 58, 237, 0.25)',
              }}
            >
              <div className="avatar avatar-64 rounded-circle bg-primary text-white mx-auto mb-2 d-flex align-items-center justify-content-center shadow-sm">
                <i className="bi bi-shield-fill-check fs-2"></i>
              </div>
              <h6 className="fw-bold text-body mb-1">WorkSync Enterprise Pass</h6>
              <p className="text-secondary small mb-2 font-monospace">{targetEmployee.employeeCode || 'EMP-ACTIVE'}</p>
              <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-3 py-1 small fw-bold">
                ✓ Identity Verified
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STATUTORY & BANKING DETAILS */}
      {activeTab === 'statutory' && (
        <div className="row g-4 align-items-stretch">
          <div className="col-12 col-lg-6 d-flex flex-column">
            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm h-100">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-bank text-success fs-5"></i>
                <span>Primary Salary Disbursal Account</span>
              </h5>
              <p className="text-secondary small mb-4">
                Corporate bank account connected for monthly auto-payroll salary disbursements.
              </p>

              <div className="d-flex flex-column gap-3">
                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Bank Name</span>
                  <strong className="text-body fs-6">{targetEmployee.bankDetails?.bankName || 'Not Linked'}</strong>
                </div>

                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Account Number</span>
                  <strong className="text-body font-monospace fs-6">
                    {targetEmployee.bankDetails?.accountMasked || targetEmployee.bankDetails?.accountNumber || 'Not Linked'}
                  </strong>
                </div>

                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">IFSC Branch Code</span>
                  <strong className="text-body font-monospace fs-6">{targetEmployee.bankDetails?.ifscCode || 'Not Provided'}</strong>
                </div>

                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Disbursal Mode</span>
                  <div>
                    <span className="badge bg-success-subtle text-success fw-bold px-3 py-1">
                      {targetEmployee.bankDetails?.bankName ? 'NEFT / RTGS Auto-Credit' : 'Pending Bank Verification'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6 d-flex flex-column">
            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm h-100">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-file-earmark-lock2 text-primary fs-5"></i>
                <span>Statutory &amp; Tax Compliance Identifiers</span>
              </h5>
              <p className="text-secondary small mb-4">
                Government regulatory credentials for PF, ESIC, Tax TDS, and annual compliance.
              </p>

              <div className="d-flex flex-column gap-3">
                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Income Tax PAN Number</span>
                  <strong className="text-body font-monospace fs-6">{targetEmployee.bankDetails?.panNumber || 'Not Provided'}</strong>
                </div>

                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Universal Account Number (UAN)</span>
                  <strong className="text-body font-monospace fs-6">{targetEmployee.bankDetails?.uanNumber || 'Not Provided'}</strong>
                </div>

                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Provident Fund Member ID</span>
                  <strong className="text-body font-monospace fs-6">{targetEmployee.bankDetails?.pfNumber || 'Not Provided'}</strong>
                </div>

                <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-center" style={{ minHeight: '80px' }}>
                  <span className="text-secondary small d-block mb-1">Annual Tax Regime</span>
                  <div>
                    <span className="badge bg-primary-subtle text-primary fw-bold px-3 py-1">New Tax Regime (Section 115BAC)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PUNCH ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm">
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0 text-body d-flex align-items-center gap-2">
                <i className="bi bi-stopwatch text-indigo fs-5"></i>
                <span>Recent Biometric Attendance Logs</span>
              </h5>
              <p className="text-secondary small mb-0">Live attendance records captured from turnstiles and web clock.</p>
            </div>
            <Link to={isSelf ? '/portal/attendance' : '/app/company/user-roles'} className="btn btn-sm btn-outline-primary rounded-3 px-3 fw-semibold">
              {isSelf ? 'Full Timesheet →' : 'Daily Branch Punches →'}
            </Link>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-nowrap">
              <thead className="table-light small text-secondary">
                <tr>
                  <th>DATE</th>
                  <th>FIRST IN</th>
                  <th>LAST OUT</th>
                  <th>WORK HOURS</th>
                  <th>BRANCH LOCATION</th>
                  <th>PUNCH STATUS</th>
                </tr>
              </thead>
              <tbody>
                {punchSummary.recentLogs.length > 0 ? (
                  punchSummary.recentLogs.map((log: any, idx: number) => (
                    <tr key={log._id || log.id || idx}>
                      <td className="fw-semibold text-body">{log.date || 'Today'}</td>
                      <td className="font-monospace text-body">{log.firstIn || log.punchIn || log.time || '-'}</td>
                      <td className="font-monospace text-body">{log.lastOut || log.punchOut || '-'}</td>
                      <td className="fw-bold text-body">{log.totalHours || log.workHours || '-'}</td>
                      <td className="small text-secondary">{log.branchName || employeeBranch.name}</td>
                      <td>
                        <span className={`badge rounded-pill fw-bold ${
                          log.status === 'On Time' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'
                        }`}>
                          {log.status || 'Present'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-secondary py-4 small">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <i className="bi bi-info-circle text-secondary fs-6"></i>
                        <span>No biometric punch logs recorded yet for this employee.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LEAVES & TIME-OFF */}
      {activeTab === 'leaves' && (
        <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm">
          <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0 text-body d-flex align-items-center gap-2">
                <i className="bi bi-airplane-engines text-warning fs-5"></i>
                <span>Leave Balance &amp; History</span>
              </h5>
              <p className="text-secondary small mb-0">Annual paid leaves, casual allowances, and medical quota tracking.</p>
            </div>
            <Link to={isSelf ? '/portal/leaves' : '/app/company/leaves'} className="btn btn-sm btn-outline-primary rounded-3 px-3 fw-semibold">
              {isSelf ? 'Apply Leave →' : 'Manage Approvals →'}
            </Link>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center d-flex flex-column justify-content-center align-items-center" style={{ height: '88px', minHeight: '88px' }}>
                <h4 className="fw-bold text-success mb-1 font-monospace lh-1">{employeeLeaves.quota?.earnedPL ?? 0}</h4>
                <span className="text-secondary small fw-semibold text-truncate w-100 px-1" style={{ fontSize: '11px' }}>Privilege / Earned (PL)</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center d-flex flex-column justify-content-center align-items-center" style={{ height: '88px', minHeight: '88px' }}>
                <h4 className="fw-bold text-primary mb-1 font-monospace lh-1">{employeeLeaves.quota?.casualCL ?? 0}</h4>
                <span className="text-secondary small fw-semibold text-truncate w-100 px-1" style={{ fontSize: '11px' }}>Casual Leave (CL)</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center d-flex flex-column justify-content-center align-items-center" style={{ height: '88px', minHeight: '88px' }}>
                <h4 className="fw-bold text-danger mb-1 font-monospace lh-1">{employeeLeaves.quota?.sickSL ?? 0}</h4>
                <span className="text-secondary small fw-semibold text-truncate w-100 px-1" style={{ fontSize: '11px' }}>Sick Leave (SL)</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center d-flex flex-column justify-content-center align-items-center" style={{ height: '88px', minHeight: '88px' }}>
                <h4 className="fw-bold text-indigo mb-1 font-monospace lh-1">{employeeLeaves.quota?.compOff ?? 0}</h4>
                <span className="text-secondary small fw-semibold text-truncate w-100 px-1" style={{ fontSize: '11px' }}>Compensatory Off</span>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-nowrap">
              <thead className="table-light small text-secondary">
                <tr>
                  <th>TYPE</th>
                  <th>START DATE</th>
                  <th>END DATE</th>
                  <th>DAYS</th>
                  <th>REASON</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {employeeLeaves.records.length > 0 ? (
                  employeeLeaves.records.map((l: any, idx: number) => (
                    <tr key={l._id || l.id || idx}>
                      <td className="fw-semibold text-body">{l.leaveType || l.type || 'Leave'}</td>
                      <td>{l.startDate || '-'}</td>
                      <td>{l.endDate || '-'}</td>
                      <td className="fw-bold font-monospace">{l.days || 1} Days</td>
                      <td className="text-secondary small text-truncate" style={{ maxWidth: '240px' }}>{l.reason || '-'}</td>
                      <td>
                        <span className={`badge rounded-pill fw-bold ${
                          l.status === 'Approved' ? 'bg-success-subtle text-success' : l.status === 'Rejected' ? 'bg-danger-subtle text-danger' : 'bg-warning-subtle text-warning'
                        }`}>
                          {l.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-secondary py-4 small">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <i className="bi bi-info-circle text-secondary fs-6"></i>
                        <span>No leave requests recorded yet for this employee.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: ASSIGNED TASKS */}
      {activeTab === 'tasks' && (
        <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm">
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0 text-body d-flex align-items-center gap-2">
                <i className="bi bi-kanban text-blue-600 fs-5"></i>
                <span>Active Assigned Projects &amp; Tasks</span>
              </h5>
              <p className="text-secondary small mb-0">Sprint tasks synchronized from project management pipeline.</p>
            </div>
            <Link to={isSelf ? '/portal/tasks' : '/app/project/dashboard'} className="btn btn-sm btn-outline-primary rounded-3 px-3 fw-semibold">
              Open Task Board &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-nowrap">
              <thead className="table-light small text-secondary">
                <tr>
                  <th>TASK / PROJECT</th>
                  <th>PRIORITY</th>
                  <th>DEADLINE</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {employeeTasks.length > 0 ? (
                  employeeTasks.map((t: any, idx: number) => (
                    <tr key={t._id || t.id || idx}>
                      <td>
                        <div className="fw-semibold text-body">{t.title || 'Task'}</div>
                        <small className="text-secondary">{t.project || 'WorkSync Core'}</small>
                      </td>
                      <td>
                        <span className={`badge fw-bold ${
                          t.priority === 'Urgent' || t.priority === 'High' ? 'bg-danger-subtle text-danger' :
                          t.priority === 'Medium' ? 'bg-warning-subtle text-warning' :
                          'bg-success-subtle text-success'
                        }`}>
                          {t.priority || 'Normal'}
                        </span>
                      </td>
                      <td className="text-secondary small font-monospace">{t.deadline || '-'}</td>
                      <td>
                        <span className={`badge fw-bold ${
                          t.status === 'Completed' ? 'bg-success-subtle text-success' :
                          t.status === 'In Progress' ? 'bg-warning-subtle text-warning' :
                          'bg-primary-subtle text-primary'
                        }`}>
                          {t.status || 'In Progress'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center text-secondary py-4 small">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <i className="bi bi-check2-circle text-success fs-5"></i>
                        <span>No pending deliverables assigned. You&apos;re all caught up!</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CHANGE PASSWORD (MY PROFILE) */}
      {isSelf && activeTab === 'password' && (
        <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0 text-body d-flex align-items-center gap-2">
                <i className="bi bi-key-fill text-warning fs-5"></i>
                <span>Change Account Password</span>
              </h5>
              <p className="text-secondary small mb-0">
                Update your login password anytime. Works across Web Portal and Mobile App.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary rounded-3"
              onClick={() => setShowPwdFields((v) => !v)}
            >
              <i className={`bi ${showPwdFields ? 'bi-eye-slash' : 'bi-eye'} me-1`}></i>
              {showPwdFields ? 'Hide' : 'Show'} Passwords
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold">Current Password *</label>
              <input
                type={showPwdFields ? 'text' : 'password'}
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
                type={showPwdFields ? 'text' : 'password'}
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
                type={showPwdFields ? 'text' : 'password'}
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
                Forgot password on sign-in? Use <strong>Forgot Password</strong> for a 6-digit OTP reset code, or ask your Admin to reset it from the Staff Directory.
              </small>
              <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold" disabled={changingPassword}>
                {changingPassword ? <ButtonSpinner label="Updating..." /> : <><i className="bi bi-shield-lock-fill me-1.5"></i>Update Password</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 6: ADMIN GOVERNANCE */}
      {!isSelf && (isSuperAdmin || isBranchAdmin) && activeTab === 'admin' && (
        <div className="row g-4 align-items-stretch">
          <div className="col-12 col-lg-7 d-flex flex-column">
            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm h-100">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-sliders text-primary fs-5"></i>
                <span>Admin Quick Actions &amp; Work Operations</span>
              </h5>
              <p className="text-secondary small mb-3">
                Authorized management actions for {targetEmployee.name} directly from this profile.
              </p>

              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary text-start p-3 rounded-3 d-flex align-items-center justify-content-between"
                  onClick={handleOpenEditModal}
                >
                  <div>
                    <strong className="d-block text-body">Update Designation, Department or Salary</strong>
                    <span className="small text-secondary">Modify compensation package, reporting structure or employment status.</span>
                  </div>
                  <i className="bi bi-chevron-right text-secondary"></i>
                </button>

                <Link
                  to="/app/company/leaves"
                  className="btn btn-outline-secondary text-start p-3 rounded-3 d-flex align-items-center justify-content-between text-decoration-none"
                >
                  <div>
                    <strong className="d-block text-body">Apply or Approve Leave on Behalf</strong>
                    <span className="small text-secondary">Record planned medical leaves or adjust annual quota balance.</span>
                  </div>
                  <i className="bi bi-chevron-right text-secondary"></i>
                </Link>

                <Link
                  to="/app/company/loans"
                  className="btn btn-outline-secondary text-start p-3 rounded-3 d-flex align-items-center justify-content-between text-decoration-none"
                >
                  <div>
                    <strong className="d-block text-body">Sanction Salary Advance or Loan EMI</strong>
                    <span className="small text-secondary">Disburse emergency salary advance with automatic payroll deduction.</span>
                  </div>
                  <i className="bi bi-chevron-right text-secondary"></i>
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-5 d-flex flex-column">
            <div className="card adminuiux-card p-4 rounded-4 border-0 shadow-sm h-100">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-journal-text text-indigo fs-5"></i>
                <span>Confidential HR &amp; Admin Notes</span>
              </h6>
              <div className="p-3 rounded-3 bg-body-tertiary border mb-3">
                <span className="text-secondary small d-block mb-1">Compliance Status</span>
                <span className="badge bg-success-subtle text-success fw-bold">✓ KYC &amp; Profile Synchronized</span>
              </div>
              <div className="p-3 rounded-3 bg-body-tertiary border mb-3">
                <span className="text-secondary small d-block mb-1">Branch Lock Scope</span>
                <span className="fw-semibold text-body small">
                  {employeeBranch.name} ({employeeBranch.code})
                </span>
              </div>
              <div className="p-3 rounded-3 bg-body-tertiary border">
                <span className="text-secondary small d-block mb-1">System Account State</span>
                <span className="fw-semibold text-body small">Registered &amp; Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE / EMPLOYEE MODAL (Dynamic & Validated for Self + Admin) */}
      {isEditModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" tabIndex={-1} style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom p-4 d-flex align-items-center justify-content-between">
                <div>
                  <h5 className="modal-title fw-bold text-body mb-0">
                    <i className="bi bi-pencil-square text-primary me-2"></i>
                    {isSelf ? 'Edit My Profile Details' : `Update Staff Record • ${targetEmployee.name}`}
                  </h5>
                  <p className="text-secondary small mb-0 font-monospace">
                    {targetEmployee.employeeCode || 'EMP'} &bull; {employeeBranch.name}
                  </p>
                </div>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsEditModalOpen(false)}></button>
              </div>

              <form onSubmit={handleSaveDetails} noValidate>
                <div className="modal-body p-4">
                  {modalError && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                      <span>{modalError}</span>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Profile Picture / Avatar</label>
                    <AvatarPicker
                      value={formState.avatar}
                      seedName={formState.name || targetEmployee.employeeCode || 'Staff'}
                      onChange={(url) => setFormState({...formState, avatar: url })}
                    />
                  </div>

                  <div className="row g-3">
                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Full Legal Name *</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 ${formErrors.name ? 'is-invalid' : ''}`}
                        value={formState.name}
                        onChange={(e) => {
                          setFormState({...formState, name: e.target.value });
                          if (formErrors.name) setFormErrors({...formErrors, name: '' });
                        }}
                        required
                      />
                      {formErrors.name && <div className="invalid-feedback d-block">{formErrors.name}</div>}
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Contact Phone</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 ${formErrors.phone ? 'is-invalid' : ''}`}
                        placeholder="e.g. 9820144589"
                        value={formState.phone}
                        onChange={(e) => {
                          setFormState({...formState, phone: e.target.value });
                          if (formErrors.phone) setFormErrors({...formErrors, phone: '' });
                        }}
                      />
                      {formErrors.phone && <div className="invalid-feedback d-block">{formErrors.phone}</div>}
                    </div>

                    {(isSuperAdmin || isBranchAdmin) && (
                      <>
                        <div className="col-12 col-sm-6">
                          <label className="form-label small fw-semibold text-secondary">Designation *</label>
                          <input
                            type="text"
                            className={`form-control rounded-3 ${formErrors.designation ? 'is-invalid' : ''}`}
                            value={formState.designation}
                            onChange={(e) => {
                              setFormState({...formState, designation: e.target.value });
                              if (formErrors.designation) setFormErrors({...formErrors, designation: '' });
                            }}
                          />
                          {formErrors.designation && <div className="invalid-feedback d-block">{formErrors.designation}</div>}
                        </div>

                        <div className="col-12 col-sm-6">
                          <label className="form-label small fw-semibold text-secondary">Department</label>
                          <select
                            className="form-select rounded-3"
                            value={formState.department}
                            onChange={(e) => setFormState({...formState, department: e.target.value })}
                          >
                            <option value="Engineering">Engineering</option>
                            <option value="Sales & Marketing">Sales &amp; Marketing</option>
                            <option value="Operations">Operations</option>
                            <option value="HR & Talent">HR &amp; Talent</option>
                            <option value="Finance & Accounts">Finance &amp; Accounts</option>
                            <option value="Executive Management">Executive Management</option>
                          </select>
                        </div>

                        <div className="col-12 col-sm-6">
                          <label className="form-label small fw-semibold text-secondary">
                            Monthly Gross Salary (₹) {!isSuperAdmin && isSelf ? '(Locked)' : '*'}
                          </label>
                          <input
                            type="number"
                            disabled={!isSuperAdmin && isSelf}
                            readOnly={!isSuperAdmin && isSelf}
                            className={`form-control rounded-3 font-monospace ${!isSuperAdmin && isSelf ? 'bg-body-tertiary' : ''} ${formErrors.salary ? 'is-invalid' : ''}`}
                            value={formState.salary}
                            onChange={(e) => {
                              setFormState({...formState, salary: (e.target.value === '' ? ('' as any) : Number(e.target.value)) });
                              if (formErrors.salary) setFormErrors({...formErrors, salary: '' });
                            }}
                          />
                          {!isSuperAdmin && isSelf && (
                            <small className="text-secondary d-block mt-1" style={{ fontSize: '11px' }}>
                              Only Super Admin can change your salary.
                            </small>
                          )}
                          {formErrors.salary && <div className="invalid-feedback d-block">{formErrors.salary}</div>}
                        </div>

                        <div className="col-12 col-sm-6">
                          <label className="form-label small fw-semibold text-secondary">Employment Status</label>
                          <select
                            className="form-select rounded-3"
                            value={formState.status}
                            onChange={(e) => setFormState({...formState, status: e.target.value })}
                          >
                            <option value="Active">Active</option>
                            <option value="On Probation">On Probation</option>
                            <option value="On Notice">On Notice</option>
                            <option value="On Leave">On Leave</option>
                          </select>
                        </div>
                      </>
                    )}

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Emergency Contact</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        placeholder="e.g. +91 98201 99882 (Family)"
                        value={formState.emergencyContact}
                        onChange={(e) => setFormState({...formState, emergencyContact: e.target.value })}
                      />
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Date of Birth</label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={formState.dateOfBirth}
                        onChange={(e) => setFormState({...formState, dateOfBirth: e.target.value })}
                      />
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Blood Group</label>
                      <select
                        className="form-select rounded-3"
                        value={formState.bloodGroup}
                        onChange={(e) => setFormState({...formState, bloodGroup: e.target.value })}
                      >
                        <option value="">Select Blood Group</option>
                        <option value="O+ Positive">O+ Positive</option>
                        <option value="O- Negative">O- Negative</option>
                        <option value="A+ Positive">A+ Positive</option>
                        <option value="A- Negative">A- Negative</option>
                        <option value="B+ Positive">B+ Positive</option>
                        <option value="B- Negative">B- Negative</option>
                        <option value="AB+ Positive">AB+ Positive</option>
                        <option value="AB- Negative">AB- Negative</option>
                      </select>
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">IFSC Code</label>
                      <input
                        type="text"
                        maxLength={11}
                        className={`form-control rounded-3 font-monospace ${formErrors.ifscCode ? 'is-invalid' : ''}`}
                        placeholder="e.g. HDFC0001245"
                        value={formState.ifscCode}
                        onChange={(e) => {
                          setFormState({...formState, ifscCode: e.target.value.toUpperCase() });
                          if (formErrors.ifscCode) setFormErrors({...formErrors, ifscCode: '' });
                        }}
                      />
                      {formErrors.ifscCode && <div className="invalid-feedback d-block">{formErrors.ifscCode}</div>}
                      {ifscLookup.loading && (
                        <div className="small text-primary mt-1">
                          <i className="bi bi-arrow-repeat me-1"></i>Fetching bank &amp; branch details...
                        </div>
                      )}
                      {!ifscLookup.loading && ifscLookup.branch && (
                        <div className="small text-success fw-medium mt-1">
                          <i className="bi bi-check-circle-fill me-1"></i>
                          {ifscLookup.branch}{ifscLookup.city ? `, ${ifscLookup.city}` : ''}{ifscLookup.state ? ` (${ifscLookup.state})` : ''}
                        </div>
                      )}
                      {!ifscLookup.loading && ifscLookup.error && (
                        <div className="small text-danger mt-1">
                          <i className="bi bi-exclamation-circle me-1"></i>{ifscLookup.error}
                        </div>
                      )}
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Bank Name</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        placeholder="Auto-filled from IFSC"
                        value={formState.bankName}
                        onChange={(e) => setFormState({...formState, bankName: e.target.value })}
                      />
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Bank Account Number</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 font-monospace ${formErrors.accountNumber ? 'is-invalid' : ''}`}
                        placeholder="9-18 digit account number"
                        value={formState.accountNumber}
                        onChange={(e) => {
                          setFormState({...formState, accountNumber: e.target.value });
                          if (formErrors.accountNumber) setFormErrors({...formErrors, accountNumber: '' });
                        }}
                      />
                      {formErrors.accountNumber && <div className="invalid-feedback d-block">{formErrors.accountNumber}</div>}
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">PAN Number</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 font-monospace ${formErrors.panNumber ? 'is-invalid' : ''}`}
                        placeholder="e.g. ABCDE1234F"
                        value={formState.panNumber}
                        onChange={(e) => {
                          setFormState({...formState, panNumber: e.target.value.toUpperCase() });
                          if (formErrors.panNumber) setFormErrors({...formErrors, panNumber: '' });
                        }}
                      />
                      {formErrors.panNumber && <div className="invalid-feedback d-block">{formErrors.panNumber}</div>}
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">UAN Number</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 font-monospace ${formErrors.uanNumber ? 'is-invalid' : ''}`}
                        placeholder="12-digit UAN"
                        value={formState.uanNumber}
                        onChange={(e) => {
                          setFormState({...formState, uanNumber: e.target.value });
                          if (formErrors.uanNumber) setFormErrors({...formErrors, uanNumber: '' });
                        }}
                      />
                      {formErrors.uanNumber && <div className="invalid-feedback d-block">{formErrors.uanNumber}</div>}
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary">Current Residential Address</label>
                      <textarea
                        className="form-control rounded-3"
                        rows={2}
                        value={formState.currentAddress}
                        onChange={(e) => setFormState({...formState, currentAddress: e.target.value })}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary">Professional Bio</label>
                      <textarea
                        className="form-control rounded-3"
                        rows={2}
                        value={formState.bio}
                        onChange={(e) => setFormState({...formState, bio: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top p-3 px-4 d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={() => setIsEditModalOpen(false)}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 fw-bold"
                    disabled={isSaving}
                  >
                    {isSaving ? <ButtonSpinner label="Saving..." /> : 'Save to Database'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      <SciFiFaceScannerModal
        open={faceModalOpen}
        mode="enroll"
        title="Enroll / Update Face ID"
        subtitle="Capture your Face ID for Web & Mobile Attendance and Biometric Login"
        onClose={() => setFaceModalOpen(false)}
        onSuccess={async ({ faceDescriptor, faceImageUrl }) => {
          const targetId = (targetEmployee as any)?._id || targetEmployee?.id || currentUser?.id;
          if (!targetId) throw new Error('User ID not found.');
          await enrollFaceApi({ id: targetId, faceDescriptor, faceImageUrl }).unwrap();
          setFaceModalOpen(false);
          showToast('AI Face ID enrolled & locked to your profile!', 'success', 'Face ID Active');
        }}
      />
    </div>
  );
};

export default ProfileProfessional;
