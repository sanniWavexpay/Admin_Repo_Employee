import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { updateProfile as updateAuthUser } from '../../store/slices/authSlice';
import {
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
  useGetAttendancePolicyQuery,
  useGetAttendanceSummaryQuery,
  useGetLeaveBalanceQuery,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { ButtonSpinner } from '../../components/ThemeLoader';
import AvatarPicker from '../../components/AvatarPicker';
import { validateName, validatePhone, validateRequiredText } from '../../utils/validators';

const MyProfile: React.FC = () => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const activeBranch = branches.find((b) => b.id === (currentUser?.branchId || activeBranchId)) || branches[0];

  const { data: userProfileData, refetch: refetchMe } = useGetCurrentUserQuery();
  const [updateProfileApi, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const { data: policyData } = useGetAttendancePolicyQuery();
  const { data: summaryData } = useGetAttendanceSummaryQuery();
  const { data: leaveBalanceData } = useGetLeaveBalanceQuery();
  const shiftPolicy = policyData?.data;
  const attSummary = summaryData?.data;
  const leaveQuotas = leaveBalanceData?.data;

  const [activeTab, setActiveTab] = useState<'overview' | 'compliance' | 'attendance' | 'payroll'>('overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Profile editable form state
  const [formData, setFormData] = useState({
    name: currentUser?.name || 'Administrator',
    avatar: currentUser?.avatarUrl || '',
    email: currentUser?.email || 'admin@worksync.io',
    phone: '',
    emergencyContact: '',
    currentAddress: '',
    bloodGroup: 'O+ Positive',
    dateOfBirth: '',
    bio: '',
  });

  useEffect(() => {
    const u = userProfileData?.user || userProfileData?.data;
    if (u) {
      setFormData((prev) => ({
       ...prev,
        name: u.name || prev.name,
        avatar: u.avatar || prev.avatar,
        email: u.email || prev.email,
        phone: u.phone || prev.phone,
        emergencyContact: u.emergencyContact || prev.emergencyContact,
        currentAddress: u.currentAddress || prev.currentAddress,
        bloodGroup: u.bloodGroup || prev.bloodGroup,
        dateOfBirth: u.dateOfBirth || prev.dateOfBirth,
        bio: u.bio || prev.bio,
      }));
    }
  }, [userProfileData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    const nErr = validateName(formData.name, 'Full Legal Name');
    if (!nErr.isValid) errors.name = nErr.message;

    const pErr = validatePhone(formData.phone, true);
    if (!pErr.isValid) errors.phone = pErr.message;

    const aErr = validateRequiredText(formData.currentAddress, 'Residential Address', 5, 250);
    if (!aErr.isValid) errors.currentAddress = aErr.message;

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast('Please fix validation errors before saving.', 'error');
      return;
    }
    setFormErrors({});

    try {
      const res = await updateProfileApi(formData).unwrap();
      const updatedUser = res?.user || res?.data;
      dispatch(updateAuthUser({
        name: updatedUser?.name || formData.name.trim(),
        avatarUrl: updatedUser?.avatar || formData.avatar || currentUser?.avatarUrl,
      }));
      await refetchMe();
      setIsEditModalOpen(false);
      showToast('Your employee profile and records were saved!', 'success', 'Profile Saved');
    } catch (err: any) {
      const errMsg = err?.data?.message || err?.message || 'Failed to update profile in database.';
      showToast(errMsg, 'error', 'Update Failed');
    }
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'super_admin':
        return { label: 'Super Admin Master', bg: 'rgba(124, 58, 237, 0.15)', text: '#7C3AED', icon: 'bi-shield-fill-check' };
      case 'branch_admin':
        return { label: 'Branch Administrator', bg: 'rgba(16, 185, 129, 0.15)', text: '#059669', icon: 'bi-building-check' };
      case 'employee':
      default:
        return { label: 'Enterprise Specialist', bg: 'rgba(59, 130, 246, 0.15)', text: '#2563EB', icon: 'bi-person-check-fill' };
    }
  };

  const roleMeta = getRoleBadge(currentUser?.role);

  return (
    <div className="container-fluid py-3 px-3 px-md-4">
      {/* 1. Executive Hero Header Profile Card */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm overflow-hidden mb-4">
        {/* Banner with modern corporate gradient */}
        <div
          className="position-relative"
          style={{
            height: '140px',
            background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #9333EA 100%)',
          }}
        >
          <div className="position-absolute top-0 end-0 p-3 opacity-25 text-white">
            <i className="bi bi-layers-fill" style={{ fontSize: '7rem', lineHeight: '1' }}></i>
          </div>
          <div className="position-absolute bottom-0 start-0 w-100 p-3 d-flex justify-content-between align-items-end text-white">
            <span
              className="badge rounded-pill px-3 py-1.5 shadow-sm fw-bold d-inline-flex align-items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                color: '#FFFFFF',
              }}
            >
              <i className="bi bi-patch-check-fill text-warning me-1"></i>
              <span>Official Enterprise Personnel Record</span>
            </span>
            <span className="small text-white-50 d-none d-sm-inline">
              WorkSync HRMS &bull; Ref #{currentUser?.employeeCode || 'EMP-1088'}
            </span>
          </div>
        </div>

        {/* Profile Details Bar */}
        <div className="p-3 p-md-4 pt-0">
          <div className="d-flex flex-column flex-md-row align-items-start align-items-md-end justify-content-between gap-3 mt-n5 position-relative">
            <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-end gap-3.5">
              {/* Avatar */}
              <div
                className="rounded-circle p-1 bg-white shadow-lg flex-shrink-0"
                style={{ width: 110, height: 110, marginTop: '-55px' }}
              >
                <img
                  src={currentUser?.avatarUrl || '/assets/img/modern-ai-image/user-4.jpg'}
                  alt={currentUser?.name}
                  className="rounded-circle object-fit-cover w-100 h-100"
                />
              </div>

              {/* Name & Title */}
              <div className="mt-2 mt-sm-0">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h3 className="fw-bold mb-0 text-body">{formData.name}</h3>
                  <span
                    className="badge rounded-pill px-2.5 py-1 small fw-bold"
                    style={{ background: roleMeta.bg, color: roleMeta.text }}
                  >
                    <i className={`bi ${roleMeta.icon} me-1`}></i>
                    {roleMeta.label}
                  </span>
                  <span className="badge rounded-pill bg-secondary-subtle text-secondary small px-2.5 py-1 fw-bold">
                    {currentUser?.employeeCode || 'EMP-1088'}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-3 text-secondary small mt-1 flex-wrap">
                  <span>
                    <i className="bi bi-briefcase me-1 text-primary"></i>
                    {currentUser?.designation || 'Senior Operations Specialist'}
                  </span>
                  <span>
                    <i className="bi bi-building me-1 text-indigo"></i>
                    {currentUser?.department || 'Executive Operations'}
                  </span>
                  <span>
                    <i className="bi bi-geo-alt-fill me-1 text-danger"></i>
                    {activeBranch.name} ({activeBranch.city})
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="d-flex align-items-center gap-2 mt-3 mt-md-0 flex-wrap">
              <button
                type="button"
                className="btn btn-outline-secondary d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold shadow-sm"
                onClick={() => setIsSecurityModalOpen(true)}
              >
                <i className="bi bi-shield-lock text-purple fs-6"></i>
                <span>Security &amp; PIN</span>
              </button>

              <button
                type="button"
                className="btn d-flex align-items-center gap-2 shadow-sm rounded-3 px-3.5 py-2 fw-semibold text-white"
                style={{
                  background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                  border: 'none',
                }}
                onClick={() => setIsEditModalOpen(true)}
              >
                <i className="bi bi-pencil-square fs-6"></i>
                <span>Edit Profile</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Navigation Tabs */}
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
            aria-selected={activeTab === 'compliance'}
            className={`worksync-segmented-tab ${activeTab === 'compliance' ? 'active' : ''}`}
            onClick={() => setActiveTab('compliance')}
          >
            <i className="bi bi-shield-check"></i>
            <span>KYC &amp; Statutory Compliance</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'attendance'}
            className={`worksync-segmented-tab ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <i className="bi bi-calendar2-check"></i>
            <span>Leaves &amp; Biometric Quota</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'payroll'}
            className={`worksync-segmented-tab ${activeTab === 'payroll' ? 'active' : ''}`}
            onClick={() => setActiveTab('payroll')}
          >
            <i className="bi bi-wallet2"></i>
            <span>Compensation &amp; Payslips</span>
          </button>
        </div>
      </div>

      {/* 3. Tab Contents */}

      {/* TAB 1: CORPORATE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="row g-3">
          {/* Left Column: Personal & Contact Information */}
          <div className="col-12 col-lg-7">
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 h-100">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-person-vcard text-primary"></i>
                <span>Corporate Employment &amp; Contact Card</span>
              </h5>

              <div className="row g-3 mb-3 align-items-stretch">
                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                    <span className="text-secondary small d-block mb-1">Official Work Email</span>
                    <strong className="text-body d-flex align-items-center gap-1.5 text-truncate">
                      <i className="bi bi-envelope-check text-success"></i>
                      {formData.email}
                    </strong>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                    <span className="text-secondary small d-block mb-1">Contact Phone (Registered)</span>
                    <strong className="text-body d-flex align-items-center gap-1.5">
                      <i className="bi bi-telephone-inbound text-primary"></i>
                      {formData.phone}
                    </strong>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                    <span className="text-secondary small d-block mb-1">Assigned Base Branch</span>
                    <strong className="text-body d-flex align-items-center gap-1.5 text-truncate">
                      <i className="bi bi-buildings text-purple"></i>
                      {String(activeBranch.name || '').replace(/^[\s?\uFE0F\u200D\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim()}
                    </strong>
                    <span className="small text-muted">{activeBranch.city}, India</span>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                    <span className="text-secondary small d-block mb-1">Employment Status</span>
                    <strong className="text-success d-flex align-items-center gap-1.5">
                      <i className="bi bi-check-circle-fill"></i>
                      Active (Permanent Full-time)
                    </strong>
                    <span className="small text-muted">Joined 15 Jan 2021 &bull; 5 Yrs</span>
                  </div>
                </div>

                <div className="col-12">
                  <div className="p-3 rounded-3 bg-body-tertiary border">
                    <span className="text-secondary small d-block mb-1">Current Residential Address</span>
                    <strong className="text-body d-flex align-items-center gap-1.5">
                      <i className="bi bi-geo-alt text-danger"></i>
                      {formData.currentAddress}
                    </strong>
                  </div>
                </div>

                <div className="col-12">
                  <div className="p-3 rounded-3 bg-body-tertiary border">
                    <span className="text-secondary small d-block mb-1">Emergency Nominee &amp; Blood Group</span>
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                      <strong className="text-body">
                        <i className="bi bi-heart-pulse-fill text-danger me-1"></i>
                        {formData.emergencyContact}
                      </strong>
                      <span className="badge rounded-pill bg-danger-subtle text-danger px-2.5 py-1 fw-bold">
                        Blood Group: {formData.bloodGroup}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio Statement */}
              <div className="p-3 rounded-3 border bg-body-tertiary">
                <span className="text-secondary small d-block mb-1 fw-bold">Executive Bio &amp; Operational Scope</span>
                <p className="text-body small mb-0" style={{ lineHeight: '1.6' }}>
                  {formData.bio}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Organization Structure & Badges */}
          <div className="col-12 col-lg-5">
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 h-100">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
                <i className="bi bi-diagram-3 text-cyan"></i>
                <span>Enterprise Reporting &amp; Hierarchy</span>
              </h5>

              <ul className="list-group list-group-flush border-0">
                <li className="list-group-item bg-transparent px-0 py-2.5 border-bottom d-flex align-items-center justify-content-between">
                  <span className="text-secondary small">Corporate Division</span>
                  <strong className="text-body">WorkSync Technologies India</strong>
                </li>

                <li className="list-group-item bg-transparent px-0 py-2.5 border-bottom d-flex align-items-center justify-content-between">
                  <span className="text-secondary small">Direct Reporting Lead</span>
                  <div className="d-flex align-items-center gap-2">
                    <img
                      src="/assets/img/modern-ai-image/user-2.jpg"
                      alt="Manager"
                      className="rounded-circle object-fit-cover"
                      style={{ width: 24, height: 24 }}
                    />
                    <strong className="text-body small">Dr. Vikramaditya Roy (MD)</strong>
                  </div>
                </li>

                <li className="list-group-item bg-transparent px-0 py-2.5 border-bottom d-flex align-items-center justify-content-between">
                  <span className="text-secondary small">Security Access Level</span>
                  <span className="badge bg-purple-subtle text-purple px-2 py-1 fw-bold">
                    Tier-1 Enterprise Admin
                  </span>
                </li>

                <li className="list-group-item bg-transparent px-0 py-2.5 border-bottom d-flex align-items-center justify-content-between">
                  <span className="text-secondary small">Biometric Gate ID</span>
                  <span className="badge bg-info-subtle text-info px-2 py-1 fw-bold">
                    MUM-BKC-GATE-04
                  </span>
                </li>

                <li className="list-group-item bg-transparent px-0 py-2.5 border-0 d-flex align-items-center justify-content-between">
                  <span className="text-secondary small">Primary Work Shift</span>
                  <strong className="text-body small">
                    {shiftPolicy?.shiftName || 'General Shift'} ({shiftPolicy?.shiftStartFormatted || '09:30 AM'} – {shiftPolicy?.shiftEndFormatted || '06:30 PM'})
                  </strong>
                </li>
              </ul>

              {/* Digital ID Card Preview Download */}
              <div
                className="mt-4 p-3 rounded-4 border text-center"
                style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08), rgba(99, 102, 241, 0.08))' }}
              >
                <i className="bi bi-qr-code-scan fs-1 text-purple mb-2 d-block"></i>
                <h6 className="fw-bold mb-1 text-body">Digital Enterprise ID Card</h6>
                <p className="text-secondary small mb-3">
                  Encrypted NFC &amp; QR credential valid across all 4 national branch punch gates.
                </p>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1.5 fw-semibold"
                  onClick={() => showToast(`Digital WorkSync Pass generated for ${formData.name}.`, 'success', 'Digital Pass Ready')}
                >
                  <i className="bi bi-download me-1"></i>Download Digital Pass (.PDF)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KYC & STATUTORY COMPLIANCE */}
      {activeTab === 'compliance' && (
        <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-body">
            <i className="bi bi-shield-check text-success"></i>
            <span>Verified Government KYC &amp; Statutory Profiles</span>
          </h5>
          <p className="text-secondary small mb-4">
            Under Indian labor and tax statutory compliance (EPFO, ESIC, Income Tax Act 1961), your records are verified with central databases.
          </p>

          <div className="row g-3">
            <div className="col-12 col-md-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-secondary small fw-bold">Permanent Account Number (PAN)</span>
                  <i className="bi bi-check-circle-fill text-success"></i>
                </div>
                <h5 className="fw-bold text-body mb-1">ABCDE****F</h5>
                <span className="badge bg-success-subtle text-success small px-2 py-0.5">NSDL Verified</span>
              </div>
            </div>

            <div className="col-12 col-md-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-secondary small fw-bold">Aadhaar Card (UIDAI)</span>
                  <i className="bi bi-check-circle-fill text-success"></i>
                </div>
                <h5 className="fw-bold text-body mb-1">**** **** 8921</h5>
                <span className="badge bg-success-subtle text-success small px-2 py-0.5">e-KYC Verified</span>
              </div>
            </div>

            <div className="col-12 col-md-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-secondary small fw-bold">Universal Account (UAN / EPFO)</span>
                  <i className="bi bi-check-circle-fill text-success"></i>
                </div>
                <h5 className="fw-bold text-body mb-1">1009 8234 1902</h5>
                <span className="badge bg-success-subtle text-success small px-2 py-0.5">EPFO Active</span>
              </div>
            </div>

            <div className="col-12 col-md-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border h-100">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-secondary small fw-bold">Salary Bank Account</span>
                  <i className="bi bi-bank2 text-primary"></i>
                </div>
                <h5 className="fw-bold text-body mb-1">HDFC Bank **** 4892</h5>
                <span className="badge bg-primary-subtle text-primary small px-2 py-0.5">IFSC: HDFC0001248</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LEAVES & BIOMETRIC QUOTA */}
      {activeTab === 'attendance' && (
        <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 text-body">
              <i className="bi bi-calendar2-check text-amber-500"></i>
              <span>Leave Balances &amp; Biometric Attendance (FY 2026-27)</span>
            </h5>
            <Link to="/app/company/leaves" className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1">
              Apply Leave Request &rarr;
            </Link>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center h-100">
                <span className="text-secondary small d-block mb-1">Earned / Paid Leaves (PL)</span>
                <h3 className="fw-bold text-success mb-0">
                  {leaveQuotas ? leaveQuotas.earnedPL : '—'}{' '}
                  <small className="fs-6 text-muted">/ {leaveQuotas?.allocatedPL ?? shiftPolicy?.leavePolicy?.earnedPL ?? 12}</small>
                </h3>
                <span className="small text-muted">Days Available</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center h-100">
                <span className="text-secondary small d-block mb-1">Sick Leaves (SL)</span>
                <h3 className="fw-bold text-primary mb-0">
                  {leaveQuotas ? leaveQuotas.sickSL : '—'}{' '}
                  <small className="fs-6 text-muted">/ {leaveQuotas?.allocatedSL ?? shiftPolicy?.leavePolicy?.sickSL ?? 3}</small>
                </h3>
                <span className="small text-muted">Days Available</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center h-100">
                <span className="text-secondary small d-block mb-1">Casual Leaves (CL)</span>
                <h3 className="fw-bold text-warning mb-0">
                  {leaveQuotas ? leaveQuotas.casualCL : '—'}{' '}
                  <small className="fs-6 text-muted">/ {leaveQuotas?.allocatedCL ?? shiftPolicy?.leavePolicy?.casualCL ?? 4}</small>
                </h3>
                <span className="small text-muted">Days Available</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="p-3 rounded-3 bg-body-tertiary border text-center h-100">
                <span className="text-secondary small d-block mb-1">Monthly Punch Compliance</span>
                <h3 className="fw-bold text-purple mb-0">
                  {attSummary ? `${attSummary.attendanceScorePct ?? 100}%` : '—'}
                </h3>
                <span className="small text-muted">
                  {attSummary
                    ? `${attSummary.presentDays ?? 0} of ${attSummary.totalLoggedDays ?? 0} Logged Days`
                    : 'Loading live ledger...'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMPENSATION & PAYSLIPS */}
      {activeTab === 'payroll' && (
        <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2 text-body">
              <i className="bi bi-wallet2 text-success"></i>
              <span>Monthly Salary Breakdown &amp; Direct Deposit</span>
            </h5>
            <Link to="/app/company/payroll" className="btn btn-sm btn-outline-success rounded-pill px-3 py-1">
              Open Full Payroll Ledger &rarr;
            </Link>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 bg-body-tertiary border">
                <span className="text-secondary small d-block mb-1">Monthly Gross CTC</span>
                <h3 className="fw-bold text-body mb-0">₹1,20,000</h3>
                <span className="small text-muted">Annual CTC: ₹14.40 Lakhs</span>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 bg-body-tertiary border">
                <span className="text-secondary small d-block mb-1">Statutory Deductions (PF+Tax)</span>
                <h3 className="fw-bold text-danger mb-0">- ₹21,600</h3>
                <span className="small text-muted">PF: ₹6,000 &bull; TDS: ₹15,400 &bull; PT: ₹200</span>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 bg-body-tertiary border">
                <span className="text-secondary small d-block mb-1">Monthly Net Take-Home</span>
                <h3 className="fw-bold text-success mb-0">₹98,400</h3>
                <span className="small text-muted">Direct Deposit into HDFC A/C</span>
              </div>
            </div>
          </div>

          {/* Quick Payslip Download */}
          <div className="p-3 rounded-3 bg-body-tertiary border d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="rounded-3 p-2.5 bg-success-subtle text-success">
                <i className="bi bi-file-earmark-pdf-fill fs-4"></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0 text-body">October 2026 Salary Slip</h6>
                <span className="text-secondary small">Disbursed on 31 Oct 2026 &bull; NEFT Reference #WSYNC-OCT-99124</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-success d-flex align-items-center gap-2 rounded-pill px-3 py-1.5"
              onClick={() => showToast('Downloading October 2026 Payslip PDF...', 'info', 'Payslip Download')}
            >
              <i className="bi bi-download"></i>
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. Modal: Edit Profile Details */}
      {isEditModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal">
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #7C3AED, #6D28D9)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-person-gear fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Update Employee Profile Records</h5>
                    <p className="text-secondary small mb-0">Modify personal contacts, address, and nominee details</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsEditModalOpen(false)}
                ></button>
              </div>

              <form onSubmit={handleSaveProfile} noValidate>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Profile Picture / Avatar</label>
                    <AvatarPicker
                      value={formData.avatar}
                      seedName={formData.name || 'User'}
                      onChange={(url) => setFormData({...formData, avatar: url })}
                    />
                  </div>
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-telephone-fill text-primary"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        1. Contact &amp; Residential Information
                      </span>
                    </div>

                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Full Legal Name *</label>
                        <input
                          type="text"
                          className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                          required
                          value={formData.name}
                          onChange={(e) => {
                            setFormData({...formData, name: e.target.value });
                            if (formErrors.name) setFormErrors({...formErrors, name: '' });
                          }}
                        />
                        {formErrors.name && <div className="invalid-feedback d-block">{formErrors.name}</div>}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">Contact Phone *</label>
                        <input
                          type="text"
                          className={`form-control ${formErrors.phone ? 'is-invalid' : ''}`}
                          required
                          value={formData.phone}
                          onChange={(e) => {
                            setFormData({...formData, phone: e.target.value });
                            if (formErrors.phone) setFormErrors({...formErrors, phone: '' });
                          }}
                        />
                        {formErrors.phone && <div className="invalid-feedback d-block">{formErrors.phone}</div>}
                      </div>

                      <div className="col-12">
                        <label className="form-label">Current Residential Address *</label>
                        <textarea
                          className={`form-control ${formErrors.currentAddress ? 'is-invalid' : ''}`}
                          rows={2}
                          required
                          value={formData.currentAddress}
                          onChange={(e) => {
                            setFormData({...formData, currentAddress: e.target.value });
                            if (formErrors.currentAddress) setFormErrors({...formErrors, currentAddress: '' });
                          }}
                        ></textarea>
                        {formErrors.currentAddress && <div className="invalid-feedback d-block">{formErrors.currentAddress}</div>}
                      </div>
                    </div>
                  </div>

                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-heart-pulse-fill text-danger"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        2. Emergency Contact &amp; Medical Information
                      </span>
                    </div>

                    <div className="row g-3">
                      <div className="col-12 col-md-8">
                        <label className="form-label">Emergency Nominee &amp; Phone</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={formData.emergencyContact}
                          onChange={(e) => setFormData({...formData, emergencyContact: e.target.value })}
                        />
                      </div>

                      <div className="col-12 col-md-4">
                        <label className="form-label">Blood Group</label>
                        <select
                          className="form-select"
                          value={formData.bloodGroup}
                          onChange={(e) => setFormData({...formData, bloodGroup: e.target.value })}
                        >
                          <option value="O+ Positive">O+ Positive</option>
                          <option value="A+ Positive">A+ Positive</option>
                          <option value="B+ Positive">B+ Positive</option>
                          <option value="AB+ Positive">AB+ Positive</option>
                          <option value="O- Negative">O- Negative</option>
                        </select>
                      </div>

                      <div className="col-12">
                        <label className="form-label">Executive Bio</label>
                        <textarea
                          className="form-control"
                          rows={2}
                          value={formData.bio}
                          onChange={(e) => setFormData({...formData, bio: e.target.value })}
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setIsEditModalOpen(false)}
                    disabled={isUpdating}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-modal-primary d-flex align-items-center gap-2" disabled={isUpdating}>
                    {isUpdating ? (
                      <ButtonSpinner label="Saving..." />
                    ) : (
                      <>
                        <i className="bi bi-check2-circle fs-6"></i>
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal: Security & PIN Reset */}
      {isSecurityModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-shield-lock-fill fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Security &amp; PIN Management</h5>
                    <p className="text-secondary small mb-0">Update WorkSync password &amp; punch PIN</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsSecurityModalOpen(false)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="modal-section-card">
                  <div className="mb-3">
                    <label className="form-label">Current Password</label>
                    <input type="password" className="form-control" placeholder="••••••••••••" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">New Password</label>
                    <input type="password" className="form-control" placeholder="Minimum 8 characters" />
                  </div>
                  <div>
                    <label className="form-label">Biometric Terminal 4-Digit PIN</label>
                    <input type="password" maxLength={4} className="form-control" placeholder="e.g. 4892" />
                  </div>
                </div>
              </div>

              <div className="modal-footer d-flex align-items-center justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-modal-secondary"
                  onClick={() => setIsSecurityModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-modal-primary d-flex align-items-center gap-2"
                  onClick={() => {
                    setIsSecurityModalOpen(false);
                    showToast('Security & Biometric PIN updated successfully!', 'success', 'Security Updated');
                  }}
                >
                  <i className="bi bi-check2-circle fs-6"></i>
                  <span>Update Security PIN</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProfile;
