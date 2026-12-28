import React, { useState, useMemo, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../../store';
import { setSelectedBranch, addBranch } from '../../store/slices/branchSlice';
import {
  useGetBranchesQuery,
  useCreateBranchMutation,
  useGetEmployeesQuery,
  useGetAttendancePolicyQuery,
  useUpdateAttendancePolicyMutation,
  useGetBiometricDevicesQuery,
  useCreateBiometricDeviceMutation,
  useDeleteBiometricDeviceMutation,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import { validateRequiredText, validateBranchCode, validateName, validatePhone } from '../../utils/validators';

interface BranchDetails {
  id: string;
  name: string;
  code: string;
  type: string;
  city: string;
  state: string;
  address: string;
  headcount: number;
  branchAdmin: {
    name: string;
    avatar: string;
    title: string;
    phone: string;
  };
  punchDevices: number;
  contactEmail: string;
}

const CompanyProfile: React.FC = () => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const selectedBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const currentUser = useAppSelector((state) => state.auth.user);
  const isSuperAdmin = currentUser?.role === 'super_admin';

  const { data: apiBranches, isLoading: isLoadingBranches, refetch: refetchBranches } = useGetBranchesQuery();
  const [createBranchApi, { isLoading: isCreatingBranch }] = useCreateBranchMutation();
  const { data: policyApiData, refetch: refetchPolicy } = useGetAttendancePolicyQuery();
  const { data: employeesApiData } = useGetEmployeesQuery(
    selectedBranchId === 'all' ? undefined : { branchId: selectedBranchId }
  );
  const [updatePolicyApi, { isLoading: isSavingPolicy }] = useUpdateAttendancePolicyMutation();
  const [localBranches, setLocalBranches] = useState<BranchDetails[]>([]);
  const [branchErrors, setBranchErrors] = useState<Record<string, string>>({});

  const departmentSplit = useMemo(() => {
    const list = employeesApiData?.data || [];
    const total = list.length;
    if (total === 0) return [];
    const counts: Record<string, number> = {};
    for (const emp of list) {
      const dept = emp.department || 'General';
      counts[dept] = (counts[dept] || 0) + 1;
    }
    const barColors = ['bg-primary', 'bg-success', 'bg-warning', 'bg-pink', 'bg-info'];
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([dept, count], idx) => ({
        dept,
        count,
        pct: Math.round((count / total) * 1000) / 10,
        barClass: barColors[idx % barColors.length],
      }));
  }, [employeesApiData]);

  // Synchronize live branches from MongoDB Atlas (zero hardcoded fallback counts)
  const branchesList: BranchDetails[] = useMemo(() => {
    if (apiBranches && apiBranches.data) {
      return apiBranches.data.map((b: any) => ({
        id: b.branchId || b.id || b._id,
        name: b.name,
        code: b.code,
        type: b.type || (b.isHeadquarter ? 'Global Corporate HQ' : 'Regional Hub'),
        city: b.city,
        state: b.state || 'India',
        address: b.address || `${b.city}, India`,
        headcount: Number(b.totalStaff ?? b.staffCount ?? b.headcount ?? 0),
        branchAdmin: {
          name: b.branchAdminInfo?.name || b.branchHead || 'Unassigned',
          avatar: b.branchAdminInfo?.avatar || '',
          title: b.branchAdminInfo?.title || 'Branch Head',
          phone: b.phone || b.contactPhone || '—',
        },
        punchDevices: Number(b.onlineGates ?? b.punchDevices ?? 0),
        contactEmail: b.email || b.contactEmail || '',
      }));
    }
    return localBranches;
  }, [apiBranches, localBranches]);

  const totalCompanyHeadcount = useMemo(
    () => branchesList.reduce((sum, b) => sum + (Number(b.headcount) || 0), 0),
    [branchesList]
  );
  const companyBranding = policyApiData?.data?.branding || {};

  // Super Admin: Register Branch Modal
  const [isAddBranchModalOpen, setIsAddBranchModalOpen] = useState(false);
  const { data: devicesData, refetch: refetchDevices } = useGetBiometricDevicesQuery(
    selectedBranchId === 'all' ? undefined : { branchId: selectedBranchId }
  );
  const [createDeviceApi, { isLoading: isCreatingDevice }] = useCreateBiometricDeviceMutation();
  const [deleteDeviceApi] = useDeleteBiometricDeviceMutation();
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [deviceForm, setDeviceForm] = useState({
    deviceSN: '',
    gateName: 'Main Entrance Gate',
    deviceModel: 'eSSL / ZKTeco Cloud Push',
    connectionMode: 'Cloud Push (ADMS)',
    lanIp: '',
    branchId: selectedBranchId!== 'all' ? selectedBranchId : 'del_01',
  });
  const [newBranchData, setNewBranchData] = useState({
    name: '',
    code: '',
    type: 'Regional Office',
    city: '',
    state: '',
    address: '',
    adminName: '',
    adminTitle: 'Branch Operations Head',
    adminPhone: '',
    punchDevices: 0,
  });

  // Super Admin: Shift & Biometric Policy State (Synced with MongoDB)
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [shiftRules, setShiftRules] = useState({
    shiftStartTime: '09:30',
    shiftEndTime: '18:30',
    graceMinutes: 15,
    lateMarkCutoffMinutes: 90,
    lateMarksPerHalfDay: 3,
    lunchAllowanceMinutes: 45,
    quickExitAllowanceMinutes: 15,
    fullDayMinHours: 8.0,
    halfDayMinHours: 4.0,
    duplicateScanCooldownSeconds: 180,
    gpsRadiusMeters: 150,
  });

  useEffect(() => {
    if (policyApiData && policyApiData.data) {
      const p = policyApiData.data;
      setShiftRules({
        shiftStartTime: p.shiftStartTime || '09:30',
        shiftEndTime: p.shiftEndTime || '18:30',
        graceMinutes: p.graceMinutes ?? 15,
        lateMarkCutoffMinutes: p.lateMarkCutoffMinutes ?? 90,
        lateMarksPerHalfDay: p.lateMarksPerHalfDay ?? 3,
        lunchAllowanceMinutes: p.lunchAllowanceMinutes ?? 45,
        quickExitAllowanceMinutes: p.quickExitAllowanceMinutes ?? 15,
        fullDayMinHours: p.fullDayMinHours ?? 8.0,
        halfDayMinHours: p.halfDayMinHours ?? 4.0,
        duplicateScanCooldownSeconds: p.duplicateScanCooldownSeconds ?? 180,
        gpsRadiusMeters: p.gpsRadiusMeters ?? 150,
      });
    }
  }, [policyApiData]);

  const handleSaveShiftPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (shiftRules.halfDayMinHours >= shiftRules.fullDayMinHours) {
      showToast('Half-Day minimum hours must be less than Full-Day hours.', 'warning', 'Invalid Hours Rule');
      return;
    }
    if (shiftRules.graceMinutes >= shiftRules.lateMarkCutoffMinutes) {
      showToast('Late arrival cutoff must exceed Grace Period minutes.', 'warning', 'Invalid Grace Rule');
      return;
    }
    try {
      const res = await updatePolicyApi(shiftRules).unwrap();
      await refetchPolicy();
      setIsShiftModalOpen(false);
      showToast(res?.message || 'Company shift & grace policy saved!', 'success', 'Policy Updated');
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to save shift policy.', 'error', 'Save Failed');
    }
  };

  const handleSelectBranch = (branchId: string) => {
    dispatch(setSelectedBranch(branchId));
    const selected = branchesList.find((b) => b.id === branchId);
    showToast(`Switched workspace view to "${selected?.name || branchId}"`, 'info', 'Branch Selected');
  };

  const handleRegisterBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    const nameErr = validateRequiredText(newBranchData.name, 'Branch Official Name', 3, 80);
    if (!nameErr.isValid) errors.name = nameErr.message;

    const codeErr = validateBranchCode(newBranchData.code);
    if (!codeErr.isValid) errors.code = codeErr.message;

    const cityErr = validateRequiredText(newBranchData.city, 'City', 2, 50);
    if (!cityErr.isValid) errors.city = cityErr.message;

    if (newBranchData.adminName.trim()) {
      const headErr = validateName(newBranchData.adminName, 'Branch Head Name');
      if (!headErr.isValid) errors.adminName = headErr.message;
    }
    if (newBranchData.adminPhone.trim()) {
      const phErr = validatePhone(newBranchData.adminPhone, false);
      if (!phErr.isValid) errors.adminPhone = phErr.message;
    }

    if (Object.keys(errors).length > 0) {
      setBranchErrors(errors);
      showToast('Please correct the highlighted branch fields.', 'error');
      return;
    }
    setBranchErrors({});

    const cleanCode = newBranchData.code.trim().toUpperCase();
    const branchId = `br_${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

    try {
      await createBranchApi({
        branchId,
        name: newBranchData.name.trim(),
        code: cleanCode,
        city: newBranchData.city.trim(),
        state: newBranchData.state || 'India',
        address: newBranchData.address.trim() || `${newBranchData.city.trim()}, India`,
        branchHead: newBranchData.adminName.trim() || 'Assigned Manager',
        contactPhone: newBranchData.adminPhone.trim() || '+91 22 6194 8800',
      }).unwrap();
      await refetchBranches();

      const newBranch: BranchDetails = {
        id: branchId,
        name: newBranchData.name.trim(),
        code: cleanCode,
        type: newBranchData.type,
        city: newBranchData.city.trim(),
        state: newBranchData.state || 'India',
        address: newBranchData.address.trim() || `${newBranchData.city.trim()}, India`,
        headcount: 0,
        branchAdmin: {
          name: newBranchData.adminName.trim() || 'Assigned Manager',
          avatar: '/assets/img/modern-ai-image/user-1.jpg',
          title: newBranchData.adminTitle,
          phone: newBranchData.adminPhone.trim() || '+91 22 6194 8800',
        },
        punchDevices: Number(newBranchData.punchDevices),
        contactEmail: `${newBranchData.city.trim().toLowerCase().replace(/\s+/g, '')}.office@worksync.io`,
      };

      setLocalBranches([...branchesList, newBranch]);
      dispatch(addBranch({
        id: newBranch.id,
        name: newBranch.name,
        code: newBranch.code,
        city: newBranch.city,
      }));

      setIsAddBranchModalOpen(false);
      setNewBranchData({
        name: '',
        code: '',
        type: 'Regional Office',
        city: '',
        state: '',
        address: '',
        adminName: '',
        adminTitle: 'Branch Operations Head',
        adminPhone: '',
        punchDevices: 0,
      });
      showToast(`Branch "${newBranch.name}" established!`, 'success', 'Branch Created');
    } catch (err: any) {
      const msg = err?.data?.message || 'Unable to create branch (code may already exist).';
      setBranchErrors({ code: msg });
      showToast(msg, 'error', 'Branch Creation Failed');
    }
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4">
      {/* Page Title & Super Admin Badges */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #0891B2, #0E7490)', width: 44, height: 44 }}
          >
            <i className="bi bi-buildings fs-4"></i>
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h4 className="fw-bold mb-0 text-body">Organization &amp; Regional Branches</h4>
              {isSuperAdmin && (
                <span className="badge rounded-pill bg-purple-subtle text-purple small px-2.5 py-0.5 fw-bold">
                  <i className="bi bi-shield-check me-1"></i>Super Admin Master Control
                </span>
              )}
              <span className="badge rounded-pill bg-cyan-subtle text-cyan px-2.5 py-0.5 fw-semibold small">
                <i className="bi bi-geo-fill me-1"></i>{branchesList.length} Active Locations
              </span>
            </div>
            <p className="text-secondary small mb-0 mt-0.5">
              WorkSync corporate structure, multi-branch network &amp; operational guidelines
            </p>
          </div>
        </div>

        {/* Action Controls */}
        {isSuperAdmin && (
          <div className="d-flex align-items-center gap-2 flex-wrap flex-shrink-0 ms-auto ms-md-0">
            <button
              type="button"
              className="btn btn-outline-secondary d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold shadow-sm"
              onClick={() => setIsShiftModalOpen(true)}
            >
              <i className="bi bi-clock-history text-primary fs-6"></i>
              <span>Configure Shift Rules</span>
            </button>

            <button
              type="button"
              className="btn d-flex align-items-center gap-2 shadow-sm rounded-3 px-3 py-2 fw-bold text-white"
              style={{
                background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                border: 'none',
                boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)'
              }}
              onClick={() => setIsAddBranchModalOpen(true)}
            >
              <i className="bi bi-plus-circle-fill fs-6"></i>
              <span>Register New Branch</span>
            </button>
          </div>
        )}
      </div>

      {/* Corporate Summary Card */}
      <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 mb-4">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-lg-7">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="rounded-4 p-3 d-flex align-items-center justify-content-center text-white shadow-sm"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', width: 56, height: 56 }}
              >
                <i className="bi bi-layers-fill fs-3"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-body">
                  {companyBranding.companyName || 'WorkSync Enterprise Pvt. Ltd.'}
                </h3>
                <span className="text-secondary small">
                  {companyBranding.companyGstin ? (
                    <>GSTIN: <strong>{companyBranding.companyGstin}</strong></>
                  ) : null}
                  {companyBranding.companyGstin && companyBranding.companyPan ? ' • ' : ''}
                  {companyBranding.companyPan ? (
                    <>PAN: <strong>{companyBranding.companyPan}</strong></>
                  ) : null}
                </span>
              </div>
            </div>
            <p className="text-secondary mb-3" style={{ fontSize: '13.5px', lineHeight: '1.6' }}>
              {companyBranding.companyTagline ||
                'Enterprise Workforce Management & HRMS connecting multi-city biometric punch gates, GPS mobile clock-in, automated salary disbursements, leave approvals, and employee advance programs.'}
            </p>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="badge rounded-pill bg-success-subtle text-success px-3 py-1.5 small">
                <i className="bi bi-shield-check me-1"></i>Verified Organization
              </span>
              <span className="badge rounded-pill bg-purple-subtle text-purple px-3 py-1.5 small">
                <i className="bi bi-people-fill me-1"></i>{totalCompanyHeadcount.toLocaleString('en-IN')} Total Headcount
              </span>
              <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-1.5 small">
                <i className="bi bi-building-check me-1"></i>{branchesList.length} Regional Locations
              </span>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="p-3 bg-body-tertiary rounded-3 border">
              <h6 className="fw-bold mb-2">Corporate Headquarters &bull; Contact Info</h6>
              <ul className="list-unstyled mb-0 small text-secondary">
                <li className="mb-1.5 d-flex align-items-start gap-2">
                  <i className="bi bi-geo-alt-fill text-danger mt-0.5"></i>
                  <span>{companyBranding.companyAddress || 'Registered Corporate Office'}</span>
                </li>
                <li className="mb-1.5 d-flex align-items-center gap-2">
                  <i className="bi bi-telephone-fill text-primary"></i>
                  <span>{companyBranding.companyPhone || '—'}</span>
                </li>
                <li className="d-flex align-items-center gap-2">
                  <i className="bi bi-envelope-at-fill text-success"></i>
                  <span>{companyBranding.companyEmail || '—'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Regional Branch Directory Grid */}
      <h5 className="fw-bold mb-3 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-buildings-fill text-cyan"></i>
          <span>{isSuperAdmin ? 'Regional Branch Directory & Infrastructure' : 'My Branch Infrastructure & Local Operations'}</span>
        </div>
        <span className="small text-secondary fw-normal">
          {isSuperAdmin ? 'Click any branch card to filter system-wide view' : 'Branch Admin Scoped Facilities'}
        </span>
      </h5>

      <div className="row g-3 mb-4 align-items-stretch">
        {isLoadingBranches ? (
          <div className="col-12">
            <SectionLoader message="Loading corporate branch hubs..." minHeight="200px" />
          </div>
        ) : branchesList
         .filter((branch) => isSuperAdmin || branch.id === currentUser?.branchId)
         .map((branch) => {
          const isSelected = selectedBranchId === branch.id;

          return (
            <div key={branch.id} className="col-12 col-md-6 col-xl-3 d-flex flex-column">
              <div
                className={`card adminuiux-card glass-card p-3 rounded-4 h-100 d-flex flex-column justify-content-between border transition-all ${
                  isSelected ? 'border-primary shadow' : 'border-0 shadow-sm'
                }`}
                style={{
                  background: isSelected ? 'rgba(var(--bs-primary-rgb), 0.04)' : undefined,
                  minHeight: '295px',
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span
                    className="badge rounded-pill small px-2.5 py-1 strict-nowrap fw-bold"
                    style={{ background: '#7C3AED', color: '#FFFFFF' }}
                  >
                    {branch.code}
                  </span>
                  <span className="badge rounded-pill bg-body-secondary text-secondary small px-2 py-0.5">
                    {branch.type}
                  </span>
                </div>

                <h5 className="fw-bold mb-1 text-body">{branch.name}</h5>
                <p className="text-secondary small mb-3 text-truncate" title={branch.address} style={{ fontSize: '11.5px' }}>
                  <i className="bi bi-geo-alt me-1 text-danger"></i>
                  {branch.address}
                </p>

                {/* Headcount & Devices */}
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                      <span className="text-secondary small d-block" style={{ fontSize: '10.5px' }}>Headcount</span>
                      <strong className="text-body">{branch.headcount}&nbsp;Staff</strong>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 rounded-3 bg-body-tertiary border text-center">
                      <span className="text-secondary small d-block" style={{ fontSize: '10.5px' }}>Biometric Gates</span>
                      <strong className={branch.punchDevices > 0 ? 'text-success' : 'text-secondary'}>
                        {branch.punchDevices}&nbsp;Online
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Branch Head Info */}
                <div className="pt-2 border-top d-flex align-items-center gap-2 mb-3">
                  {branch.branchAdmin.avatar ? (
                    <img
                      src={branch.branchAdmin.avatar}
                      alt={branch.branchAdmin.name}
                      className="rounded-circle object-fit-cover border flex-shrink-0"
                      style={{ width: '32px', height: '32px' }}
                    />
                  ) : (
                    <div
                      className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0 border"
                      style={{ width: '32px', height: '32px', fontSize: '12px' }}
                    >
                      {(branch.branchAdmin.name || 'B')[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="overflow-hidden">
                    <div className="fw-semibold text-body small strict-nowrap text-truncate">{branch.branchAdmin.name}</div>
                    <span className="text-secondary small strict-nowrap d-block text-truncate" style={{ fontSize: '10.5px' }}>
                      {branch.branchAdmin.title}
                    </span>
                  </div>
                </div>

                {/* Switch Branch Button / Locked Badge */}
                {isSuperAdmin ? (
                  <button
                    type="button"
                    className={`btn btn-sm w-100 rounded-3 py-1.5 fw-semibold ${
                      isSelected ? 'btn-primary' : 'btn-outline-secondary'
                    }`}
                    onClick={() => handleSelectBranch(branch.id)}
                  >
                    {isSelected ? (
                      <span><i className="bi bi-check-lg me-1"></i>Active Branch View</span>
                    ) : (
                      <span>Switch to this Branch</span>
                    )}
                  </button>
                ) : (
                  <div className="w-100 text-center py-1.5 rounded-3 bg-success-subtle text-success small fw-bold border border-success-subtle">
                    <i className="bi bi-shield-check me-1"></i>Your Assigned Branch
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Operating Shift Policies & Working Guidelines */}
      <div className="row g-3">
        {/* Working Hours & Grace Period */}
        <div className="col-12 col-lg-6">
          <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-clock-history text-primary"></i>
                <span>General Shift &amp; Punch Guidelines</span>
              </h6>
              {isSuperAdmin && (
                <button
                  type="button"
                  className="btn btn-sm btn-link text-primary p-0 text-decoration-none"
                  onClick={() => setIsShiftModalOpen(true)}
                >
                  <i className="bi bi-pencil-square me-1"></i>Edit Policies
                </button>
              )}
            </div>
            <ul className="list-group list-group-flush bg-transparent">
              <li className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center small">
                <span className="text-secondary">Standard Shift Timing</span>
                <strong className="text-body">
                  {policyApiData?.data?.shiftStartFormatted || shiftRules.shiftStartTime} &ndash;{' '}
                  {policyApiData?.data?.shiftEndFormatted || shiftRules.shiftEndTime}
                </strong>
              </li>
              <li className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center small">
                <span className="text-secondary">Biometric Grace Period</span>
                <span className="badge bg-success-subtle text-success">
                  {shiftRules.graceMinutes} Mins (&gt; {shiftRules.lateMarkCutoffMinutes}m = Half Day)
                </span>
              </li>
              <li className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center small">
                <span className="text-secondary">Late Mark Cumulative Rule</span>
                <span className="text-body fw-semibold">
                  Every {shiftRules.lateMarksPerHalfDay} Late Marks = 1 Half Day
                </span>
              </li>
              <li className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center small">
                <span className="text-secondary">Paid Lunch &amp; Quick / Courier Gate</span>
                <span className="badge bg-info-subtle text-info">
                  {shiftRules.lunchAllowanceMinutes}m Lunch &bull; {shiftRules.quickExitAllowanceMinutes}m Quick/Courier
                </span>
              </li>
              <li className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center small">
                <span className="text-secondary">Work Hours Threshold (Full / Half)</span>
                <span className="badge bg-warning-subtle text-warning">
                  &ge; {shiftRules.fullDayMinHours}h Full &bull; &ge; {shiftRules.halfDayMinHours}h Half
                </span>
              </li>
              <li className="list-group-item bg-transparent px-0 py-2 d-flex justify-content-between align-items-center small">
                <span className="text-secondary">Mobile GPS Geofence Punch</span>
                <span className="badge bg-primary-subtle text-primary">Radius {shiftRules.gpsRadiusMeters}m from Gate</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Headcount Vertical Distribution */}
        <div className="col-12 col-lg-6">
          <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm h-100">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-diagram-3-fill text-success"></i>
              <span>Corporate Department Vertical Split</span>
            </h6>
            {departmentSplit.length === 0 ? (
              <div className="text-center text-secondary small py-4">
                No active staff records found to calculate department split.
              </div>
            ) : (
              departmentSplit.map((item, idx) => (
                <div key={item.dept} className={idx < departmentSplit.length - 1 ? 'mb-2' : ''}>
                  <div className="d-flex justify-content-between small text-secondary mb-1">
                    <span>
                      {item.dept} ({item.count} Staff)
                    </span>
                    <strong>{item.pct}%</strong>
                  </div>
                  <div className="progress rounded-pill mb-2" style={{ height: '6px' }}>
                    <div
                      className={`progress-bar ${item.barClass} rounded-pill`}
                      style={{ width: `${item.pct}%` }}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Biometric Hardware Terminals (Cloud Push ADMS & Local LAN Bridge) */}
      <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm mt-4 mb-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <i className="bi bi-fingerprint text-primary"></i>
              <span>Biometric Hardware Terminals (Cloud Push &amp; LAN)</span>
            </h5>
            <p className="text-secondary small mb-0">
              Connect Thumb/Face terminals across all regional offices to <code className="text-primary">POST /api/attendance/biometric-webhook</code>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5"
            onClick={() => {
              setDeviceForm((prev) => ({
               ...prev,
                branchId: selectedBranchId!== 'all' ? selectedBranchId : branchesList[0]?.id || 'del_01',
              }));
              setIsDeviceModalOpen(true);
            }}
          >
            <i className="bi bi-plus-lg"></i>
            <span>Register Terminal</span>
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 text-nowrap">
            <thead>
              <tr className="border-bottom text-secondary small text-uppercase">
                <th>Terminal SN</th>
                <th>Branch &amp; Gate</th>
                <th>Mode / LAN IP</th>
                <th>Device API Key</th>
                <th>Total Scans</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {(devicesData?.data || []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-secondary py-4 small">
                    No biometric terminals registered yet. Click &quot;Register Terminal&quot; to generate a Device Serial &amp; API Key for your office hardware or LAN script.
                  </td>
                </tr>
              ) : (
                (devicesData?.data || []).map((dev: any) => (
                  <tr key={dev._id}>
                    <td>
                      <span className="badge bg-primary-subtle text-primary font-monospace fw-bold px-2.5 py-1">
                        {dev.deviceSN}
                      </span>
                    </td>
                    <td>
                      <div className="fw-semibold small text-body">{dev.gateName}</div>
                      <small className="text-secondary">{dev.branchName}</small>
                    </td>
                    <td>
                      <div className="small fw-semibold text-body">{dev.connectionMode}</div>
                      <small className="text-secondary font-monospace">{dev.lanIp || 'Direct Cloud Push'}</small>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary font-monospace py-0.5 px-2"
                        style={{ fontSize: '11px' }}
                        onClick={() => {
                          navigator.clipboard?.writeText(dev.apiKey);
                          showToast(`API Key copied for ${dev.deviceSN}`, 'success', 'Copied');
                        }}
                        title="Click to copy full API Key"
                      >
                        <i className="bi bi-clipboard me-1"></i>
                        {dev.apiKey.slice(0, 14)}...
                      </button>
                    </td>
                    <td>
                      <span className="badge bg-success-subtle text-success fw-bold">{dev.totalScans || 0}</span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-2 px-2 py-1"
                        onClick={async () => {
                          try {
                            await deleteDeviceApi(dev._id).unwrap();
                            await refetchDevices();
                            showToast(`Terminal ${dev.deviceSN} removed.`, 'info', 'Removed');
                          } catch (err: any) {
                            showToast(err?.data?.message || 'Failed to remove terminal.', 'error');
                          }
                        }}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Biometric Terminal Modal */}
      {isDeviceModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header">
                <h5 className="modal-title fw-bold mb-0">Register Office Biometric Terminal</h5>
                <button type="button" className="btn-close" onClick={() => setIsDeviceModalOpen(false)}></button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const selectedBr = branchesList.find((b) => b.id === deviceForm.branchId) || branchesList[0];
                  try {
                    await createDeviceApi({
                     ...deviceForm,
                      branchId: selectedBr.id,
                      branchName: selectedBr.name,
                    }).unwrap();
                    await refetchDevices();
                    setIsDeviceModalOpen(false);
                    setDeviceForm((p) => ({...p, deviceSN: '', lanIp: '' }));
                    showToast('Biometric terminal registered & API Key generated!', 'success', 'Terminal Ready');
                  } catch (err: any) {
                    showToast(err?.data?.message || 'Unable to register terminal.', 'error');
                  }
                }}
              >
                <div className="modal-body d-flex flex-column gap-3">
                  <div>
                    <label className="form-label">Office Branch *</label>
                    <select
                      className="form-select"
                      value={deviceForm.branchId}
                      onChange={(e) => setDeviceForm({...deviceForm, branchId: e.target.value })}
                      disabled={!isSuperAdmin}
                    >
                      {branchesList.map((b) => (
                        <option key={b.id} value={b.id}>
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
                        className="form-control text-uppercase"
                        placeholder="e.g. DEL-BIO-01"
                        value={deviceForm.deviceSN}
                        onChange={(e) => setDeviceForm({...deviceForm, deviceSN: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Gate / Floor Label *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Main Entrance Gate"
                        value={deviceForm.gateName}
                        onChange={(e) => setDeviceForm({...deviceForm, gateName: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">Sync Mode</label>
                      <select
                        className="form-select"
                        value={deviceForm.connectionMode}
                        onChange={(e) => setDeviceForm({...deviceForm, connectionMode: e.target.value })}
                      >
                        <option value="Cloud Push (ADMS)">Cloud Push (ADMS)</option>
                        <option value="Local LAN Bridge">Local LAN Bridge</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label">Local LAN IP (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="192.168.1.201"
                        value={deviceForm.lanIp}
                        onChange={(e) => setDeviceForm({...deviceForm, lanIp: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer d-flex justify-content-between">
                  <button type="button" className="btn btn-modal-secondary" onClick={() => setIsDeviceModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-modal-primary" disabled={isCreatingDevice}>
                    {isCreatingDevice ? <ButtonSpinner label="Registering..." /> : 'Generate API Key & Save'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Super Admin: Register New Branch Modal */}
      {isAddBranchModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal">
              {/* Header */}
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #0891B2, #0E7490)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-building-add fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Register New Regional Branch</h5>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      Super Admin authorization to establish a new corporate hub and biometric gate
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsAddBranchModalOpen(false)}
                ></button>
              </div>

              <form onSubmit={handleRegisterBranch} noValidate>
                <div className="modal-body">
                  {/* Section 1: Branch Details */}
                  <div className="modal-section-card">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-buildings text-cyan"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        1. Branch Details &amp; Identification
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Branch Official Name *</label>
                        <input
                          type="text"
                          className={`form-control ${branchErrors.name ? 'is-invalid' : ''}`}
                          placeholder="e.g. Hyderabad Innovation Park"
                          required
                          value={newBranchData.name}
                          onChange={(e) => {
                            setNewBranchData({...newBranchData, name: e.target.value });
                            if (branchErrors.name) setBranchErrors({...branchErrors, name: '' });
                          }}
                        />
                        {branchErrors.name && <div className="invalid-feedback d-block">{branchErrors.name}</div>}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">Branch Code (3-8 Chars) *</label>
                        <input
                          type="text"
                          className={`form-control text-uppercase ${branchErrors.code ? 'is-invalid' : ''}`}
                          placeholder="e.g. HYD-01"
                          maxLength={8}
                          required
                          value={newBranchData.code}
                          onChange={(e) => {
                            setNewBranchData({...newBranchData, code: e.target.value.toUpperCase() });
                            if (branchErrors.code) setBranchErrors({...branchErrors, code: '' });
                          }}
                        />
                        {branchErrors.code && <div className="invalid-feedback d-block">{branchErrors.code}</div>}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">Branch Category</label>
                        <select
                          className="form-select"
                          value={newBranchData.type}
                          onChange={(e) => setNewBranchData({...newBranchData, type: e.target.value })}
                        >
                          <option value="Regional Office">Regional Office</option>
                          <option value="R&D Tech Center">R&amp;D Tech Center</option>
                          <option value="Operations & Logistics">Operations &amp; Logistics Hub</option>
                          <option value="Sales & Support Hub">Sales &amp; Support Hub</option>
                        </select>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">City *</label>
                        <input
                          type="text"
                          className={`form-control ${branchErrors.city ? 'is-invalid' : ''}`}
                          placeholder="e.g. Hyderabad"
                          required
                          value={newBranchData.city}
                          onChange={(e) => {
                            setNewBranchData({...newBranchData, city: e.target.value });
                            if (branchErrors.city) setBranchErrors({...branchErrors, city: '' });
                          }}
                        />
                        {branchErrors.city && <div className="invalid-feedback d-block">{branchErrors.city}</div>}
                      </div>

                      <div className="col-12">
                        <label className="form-label">Facility Address</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Level 3, Hitec City Phase 2, Madhapur, Hyderabad - 500081"
                          value={newBranchData.address}
                          onChange={(e) => setNewBranchData({...newBranchData, address: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Management & Infrastructure */}
                  <div className="modal-section-card mb-0">
                    <div className="d-flex align-items-center gap-1.5 mb-2.5">
                      <i className="bi bi-person-gear text-primary"></i>
                      <span className="small fw-bold text-uppercase text-secondary" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>
                        2. Branch Leadership &amp; Biometric Gates
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">Assigned Branch Head (Admin)</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Vikramaditya Roy"
                          value={newBranchData.adminName}
                          onChange={(e) => setNewBranchData({...newBranchData, adminName: e.target.value })}
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">Initial Biometric Punch Gates</label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          className="form-control"
                          value={newBranchData.punchDevices}
                          onChange={(e) => setNewBranchData({...newBranchData, punchDevices: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setIsAddBranchModalOpen(false)}
                    disabled={isCreatingBranch}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-modal-primary d-flex align-items-center gap-1.5"
                    disabled={isCreatingBranch}
                  >
                    {isCreatingBranch ? (
                      <ButtonSpinner label="Establishing Branch..." />
                    ) : (
                      <>
                        <i className="bi bi-check2-circle fs-6"></i>
                        <span>Establish Branch &amp; Activate</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Super Admin: Configure Shift & Grace Rules Modal */}
      {isShiftModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content worksync-modal">
              <div className="modal-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-clock-history fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0 text-body">Shift, Break &amp; Grace Policy (system)</h5>
                    <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                      Dynamic company-wide rules applied live to every punch in &amp; punch out
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setIsShiftModalOpen(false)}
                  disabled={isSavingPolicy}
                ></button>
              </div>

              <form onSubmit={handleSaveShiftPolicy}>
                <div className="modal-body">
                  <div className="modal-section-card mb-3">
                    <h6 className="fw-bold text-body mb-2.5 small text-uppercase">1. Shift Window &amp; Late Mark Rules</h6>
                    <div className="row g-3">
                      <div className="col-12 col-sm-6">
                        <label className="form-label">Shift Start Time (24h)</label>
                        <input
                          type="time"
                          className="form-control"
                          value={shiftRules.shiftStartTime}
                          onChange={(e) => setShiftRules({...shiftRules, shiftStartTime: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-12 col-sm-6">
                        <label className="form-label">Shift End Time (24h)</label>
                        <input
                          type="time"
                          className="form-control"
                          value={shiftRules.shiftEndTime}
                          onChange={(e) => setShiftRules({...shiftRules, shiftEndTime: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Grace Period (Mins)</label>
                        <input
                          type="number"
                          min={0}
                          max={60}
                          className="form-control"
                          value={shiftRules.graceMinutes}
                          onChange={(e) => setShiftRules({...shiftRules, graceMinutes: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Late &rarr; Half Day (Mins)</label>
                        <input
                          type="number"
                          min={15}
                          max={240}
                          className="form-control"
                          value={shiftRules.lateMarkCutoffMinutes}
                          onChange={(e) => setShiftRules({...shiftRules, lateMarkCutoffMinutes: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Lates = Half Day</label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          className="form-control"
                          value={shiftRules.lateMarksPerHalfDay}
                          onChange={(e) => setShiftRules({...shiftRules, lateMarksPerHalfDay: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="modal-section-card mb-0">
                    <h6 className="fw-bold text-body mb-2.5 small text-uppercase">2. Breaks, Courier Exits &amp; Work Hour Thresholds</h6>
                    <div className="row g-3">
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Lunch Break (Mins)</label>
                        <input
                          type="number"
                          min={15}
                          max={120}
                          className="form-control"
                          value={shiftRules.lunchAllowanceMinutes}
                          onChange={(e) => setShiftRules({...shiftRules, lunchAllowanceMinutes: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Quick / Courier Exit (Mins)</label>
                        <input
                          type="number"
                          min={5}
                          max={60}
                          className="form-control"
                          value={shiftRules.quickExitAllowanceMinutes}
                          onChange={(e) => setShiftRules({...shiftRules, quickExitAllowanceMinutes: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Double-Scan Cooldown (Sec)</label>
                        <input
                          type="number"
                          min={0}
                          max={600}
                          className="form-control"
                          value={shiftRules.duplicateScanCooldownSeconds}
                          onChange={(e) => setShiftRules({...shiftRules, duplicateScanCooldownSeconds: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Full Day Work (Hours)</label>
                        <input
                          type="number"
                          step={0.5}
                          min={4}
                          max={12}
                          className="form-control"
                          value={shiftRules.fullDayMinHours}
                          onChange={(e) => setShiftRules({...shiftRules, fullDayMinHours: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">Half Day Work (Hours)</label>
                        <input
                          type="number"
                          step={0.5}
                          min={1}
                          max={8}
                          className="form-control"
                          value={shiftRules.halfDayMinHours}
                          onChange={(e) => setShiftRules({...shiftRules, halfDayMinHours: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label className="form-label">GPS Radius (Meters)</label>
                        <input
                          type="number"
                          min={50}
                          max={2000}
                          step={50}
                          className="form-control"
                          value={shiftRules.gpsRadiusMeters}
                          onChange={(e) => setShiftRules({...shiftRules, gpsRadiusMeters: (e.target.value === '' ? ('' as any) : Number(e.target.value)) })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer d-flex align-items-center justify-content-between">
                  <button
                    type="button"
                    className="btn btn-modal-secondary"
                    onClick={() => setIsShiftModalOpen(false)}
                    disabled={isSavingPolicy}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-modal-primary"
                    disabled={isSavingPolicy}
                  >
                    {isSavingPolicy ? <ButtonSpinner label="Saving Policy..." /> : 'Save Shift Policies'}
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

export default CompanyProfile;
