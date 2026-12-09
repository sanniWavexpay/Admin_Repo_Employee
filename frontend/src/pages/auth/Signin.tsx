import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store';
import { setCredentials, UserRole } from '../../store/slices/authSlice';
import { setSelectedBranch } from '../../store/slices/branchSlice';
import { useToast } from '../../contexts/ToastContext';
import { apiSlice } from '../../store/api/apiSlice';
import { validateEmail, validatePassword } from '../../utils/validators';
import { SciFiFaceScannerModal } from '../../components/SciFiFaceScannerModal';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${String(import.meta.env.VITE_API_URL).replace(/\/+$/, '')}/api`
  : '/api';

interface DemoRoleConfig {
  role: UserRole;
  label: string;
  icon: string;
  defaultEmail: string;
}

const ROLE_OPTIONS: DemoRoleConfig[] = [
  {
    role: 'super_admin',
    label: 'Super Admin',
    icon: 'bi-shield-check',
    defaultEmail: 'superadmin@worksync.io',
  },
  {
    role: 'branch_admin',
    label: 'Branch Admin',
    icon: 'bi-building-gear',
    defaultEmail: 'branchadmin@worksync.io',
  },
  {
    role: 'employee',
    label: 'Employee',
    icon: 'bi-person-badge',
    defaultEmail: 'employee@worksync.io',
  },
];

const Signin: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [branchAdminOptions, setBranchAdminOptions] = useState<
    Array<{ branchId: string; branchName: string; adminName: string; adminEmail: string }>
  >([
    { branchId: 'mum_01', branchName: 'Mumbai Corporate HQ', adminName: 'Priya Verma', adminEmail: 'priya.verma@worksync.io' },
    { branchId: 'blr_01', branchName: 'Bengaluru Tech Park', adminName: 'Amitabh Joshi', adminEmail: 'amitabh.joshi@worksync.io' },
    { branchId: 'del_01', branchName: 'Delhi Regional Office', adminName: 'Sneha Kulkarni', adminEmail: 'sneha.kulkarni@worksync.io' },
    { branchId: 'pun_01', branchName: 'Pune Operations Hub', adminName: 'Rohan Deshmukh', adminEmail: 'rohan.deshmukh@worksync.io' },
  ]);
  const [branchAdminBranch, setBranchAdminBranch] = useState('mum_01');
  const [selectedBranchAdminEmail, setSelectedBranchAdminEmail] = useState('priya.verma@worksync.io');
  const [email, setEmail] = useState('superadmin@worksync.io');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [faceModalOpen, setFaceModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/auth/branch-admins`)
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setBranchAdminOptions(json.data);
          setSelectedBranchAdminEmail((prev) => {
            const match = json.data.find((item: any) => item.adminEmail === prev) || json.data[0];
            setBranchAdminBranch(match.branchId);
            return match.adminEmail;
          });
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleRoleTabClick = (config: DemoRoleConfig) => {
    setSelectedRole(config.role);
    if (config.role === 'branch_admin') {
      const selected =
        branchAdminOptions.find((b) => b.adminEmail === selectedBranchAdminEmail) || branchAdminOptions[0];
      if (selected) {
        setBranchAdminBranch(selected.branchId);
        setSelectedBranchAdminEmail(selected.adminEmail);
        setEmail(selected.adminEmail);
      }
    } else {
      setEmail(config.defaultEmail);
    }
    setPassword('password123');
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailErr = validateEmail(email);
    if (!emailErr.isValid) {
      setErrorMessage(emailErr.message);
      return;
    }
    const passErr = validatePassword(password, 6);
    if (!passErr.isValid) {
      setErrorMessage(passErr.message);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      // 1. Authenticate with Live Node.js & MongoDB Atlas Backend API
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          expectedRole: selectedRole,
          expectedBranchId: selectedRole === 'branch_admin' ? branchAdminBranch : undefined,
        }),
      });

      const resData = await response.json();

      if (resData.requiresFaceVerification) {
        setIsLoading(false);
        setFaceModalOpen(true);
        return;
      }

      if (resData.success && resData.user) {
        const dbUser = resData.user;
        if (dbUser.role !== selectedRole) {
          const roleLabels: Record<string, string> = {
            super_admin: 'Super Admin',
            branch_admin: 'Branch Admin',
            employee: 'Employee',
          };
          const actualLabel = roleLabels[dbUser.role] || dbUser.role;
          const msg = `Please select the "${actualLabel}" tab for this email ID!`;
          setErrorMessage(msg);
          showToast(msg, 'error', 'Wrong Portal Tab');
          setIsLoading(false);
          return;
        }
        if (selectedRole === 'branch_admin' && branchAdminBranch && dbUser.branchId !== branchAdminBranch) {
          const msg = `Branch Mismatch! Please select "${dbUser.branchName}" for this Branch Admin.`;
          setErrorMessage(msg);
          showToast(msg, 'error', 'Branch Mismatch');
          setIsLoading(false);
          return;
        }
        dispatch(apiSlice.util.resetApiState());
        dispatch(
          setCredentials({
            token: resData.token,
            user: {
              id: dbUser._id || dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role,
              employeeCode: dbUser.employeeCode,
              branchId: dbUser.branchId,
              branchName: dbUser.branchName,
              designation: dbUser.designation,
              department: dbUser.department,
              avatarUrl: dbUser.avatar || '/assets/img/modern-ai-image/user-1.jpg',
            },
          })
        );

        dispatch(setSelectedBranch(dbUser.branchId || 'all'));
        setIsLoading(false);

        if (dbUser.role === 'employee') {
          navigate('/portal/dashboard', { replace: true });
        } else {
          navigate('/app/dashboard', { replace: true });
        }
        return;
      } else if (resData.message) {
        setErrorMessage(resData.message);
        showToast(resData.message, 'error', resData.roleMismatch ? 'Wrong Portal Tab' : 'Sign In Failed');
        setIsLoading(false);
        return;
      }
    } catch (err) {
      console.warn('Backend API connecting or offline, using fallback session:', err);
    }

    // 2. Offline Fallback
    setTimeout(() => {
      const usernamePart = email.split('@')[0].replace(/[._]/g, ' ');
      const formattedName = usernamePart
       .split(' ')
       .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
       .join(' ');

      const branchProfiles: Record<string, { id: string; name: string; adminName: string; designation: string; avatar: string }> = {
        mum_01: { id: 'mum_01', name: 'Mumbai Corporate HQ', adminName: 'Priya Verma', designation: 'Senior HR & Branch Manager', avatar: '/assets/img/modern-ai-image/user-2.jpg' },
        blr_01: { id: 'blr_01', name: 'Bengaluru Tech Park', adminName: 'Amitabh Joshi', designation: 'Principal Architect & Branch Head', avatar: '/assets/img/modern-ai-image/user-5.jpg' },
        del_01: { id: 'del_01', name: 'Delhi Regional Office', adminName: 'Sneha Kulkarni', designation: 'Regional Operations Admin', avatar: '/assets/img/modern-ai-image/user-3.jpg' },
        pun_01: { id: 'pun_01', name: 'Pune Operations Hub', adminName: 'Rohan Deshmukh', designation: 'Branch Operations Lead', avatar: '/assets/img/modern-ai-image/user-4.jpg' },
      };

      let assignedBranchId = 'all';
      let assignedBranchName = 'All Branches (Consolidated)';
      let userName = formattedName || 'Administrator';
      let userDesignation = 'Executive Director';
      let userAvatar = '/assets/img/modern-ai-image/user-4.jpg';

      if (selectedRole === 'super_admin') {
        assignedBranchId = 'all';
        assignedBranchName = 'All Branches (Consolidated)';
        userName = 'Vikramaditya Roy';
        userDesignation = 'VP of Global Operations';
        userAvatar = '/assets/img/modern-ai-image/user-4.jpg';
      } else if (selectedRole === 'branch_admin') {
        const b = branchProfiles[branchAdminBranch] || branchProfiles['mum_01'];
        assignedBranchId = b.id;
        assignedBranchName = b.name;
        userName = b.adminName;
        userDesignation = b.designation;
        userAvatar = b.avatar;
      } else {
        assignedBranchId = 'blr_01';
        assignedBranchName = 'Bengaluru Tech Park';
        userName = 'Rahul Sharma';
        userDesignation = 'Software Specialist';
        userAvatar = '/assets/img/modern-ai-image/user-1.jpg';
      }

      const token = `jwt_session_${selectedRole}_${Date.now()}`;

      dispatch(
        setCredentials({
          token,
          user: {
            id: `usr_${Date.now()}`,
            name: userName,
            email: email.toLowerCase(),
            role: selectedRole,
            employeeCode: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
            branchId: assignedBranchId,
            branchName: assignedBranchName,
            designation: userDesignation,
            department: selectedRole === 'employee' ? 'Engineering' : 'Management',
            avatarUrl: userAvatar,
          },
        })
      );

      dispatch(setSelectedBranch(assignedBranchId));
      setIsLoading(false);

      if (selectedRole === 'employee') {
        navigate('/portal/dashboard', { replace: true });
      } else {
        navigate('/app/dashboard', { replace: true });
      }
    }, 500);
  };

  return (
    <div className="worksync-signin-viewport w-100 position-relative d-flex align-items-center justify-content-center">
      {/* Background Ambient Violet Glow */}
      <div className="glow-sphere glow-sphere-1"></div>
      <div className="glow-sphere glow-sphere-2"></div>

      <div className="container position-relative z-index-2 py-1" style={{ maxWidth: '1040px' }}>
        <div className="row justify-content-center align-items-center g-3 g-lg-4">
          
          {/* Left Column: Real Working Office Team Photo */}
          <div className="col-12 col-lg-6 d-none d-lg-block">
            <div className="glass-showcase-card shadow-2xl p-3 p-xl-4 h-100 d-flex flex-column justify-content-between">
              <div>
                {/* Brand Header */}
                <div className="d-flex align-items-center mb-3" style={{ gap: '14px' }}>
                  <div className="worksync-brand-icon flex-shrink-0">
                    <i className="bi bi-layers-fill"></i>
                  </div>
                  <div>
                    <h5 className="mb-0 fw-bold d-flex align-items-center" style={{ lineHeight: 1.2, color: '#ffffff' }}>
                      <span style={{ color: '#ffffff', fontWeight: 800 }}>Work</span>
                      <span style={{ color: '#C084FC', fontWeight: 800 }}>Sync</span>
                    </h5>
                    <p className="small mb-0" style={{ color: '#c4b5fd', fontSize: '11px', fontWeight: 500 }}>
                      Unified Workforce &amp; HRMS
                    </p>
                  </div>
                </div>

                {/* Real Corporate Office Working Photo Frame */}
                <div className="hero-img-frame mb-3 position-relative overflow-hidden rounded-3">
                  <img
                    src="/assets/img/worksync-office-team.jpg"
                    alt="Corporate Employees Working in Modern Office"
                    className="w-100 h-auto object-fit-cover rounded-3"
                    style={{ maxHeight: '200px' }}
                  />
                  <div className="hero-img-overlay"></div>
                  
                  {/* Floating Live Badges */}
                  <div className="floating-metric-badge badge-attendance">
                    <i className="bi bi-patch-check-fill text-emerald-400 me-1"></i>
                    <span>Real-time Attendance</span>
                  </div>
                  <div className="floating-metric-badge badge-quota">
                    <i className="bi bi-people-fill text-cyan-300 me-1"></i>
                    <span>Multi-Branch Network</span>
                  </div>
                </div>
              </div>

              {/* Enterprise Features Checklist - Compact 2x2 Grid */}
              <div className="row g-2 text-white small">
                <div className="col-6">
                  <div className="feature-pill flex-nowrap">
                    <i className="bi bi-shield-lock-fill text-purple-400 me-2 flex-shrink-0"></i>
                    <span className="strict-nowrap">Role-Based (RBAC)</span>
                  </div>
                </div>
                <div className="col-6">
                  <div className="feature-pill flex-nowrap">
                    <i className="bi bi-geo-alt-fill text-pink-400 me-2 flex-shrink-0"></i>
                    <span className="strict-nowrap">Auto-Branch Detect</span>
                  </div>
                </div>
                <div className="col-6">
                  <div className="feature-pill flex-nowrap">
                    <i className="bi bi-cash-stack text-amber-400 me-2 flex-shrink-0"></i>
                    <span className="strict-nowrap">Loans &amp; EMI Deduct</span>
                  </div>
                </div>
                <div className="col-6">
                  <div className="feature-pill flex-nowrap">
                    <i className="bi bi-phone-fill text-cyan-400 me-2 flex-shrink-0"></i>
                    <span className="strict-nowrap">Mobile Expo Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Pixel-Perfect Aligned Glassmorphic Login Box */}
          <div className="col-12 col-md-9 col-lg-6 col-xl-5">
            <div className="glass-login-box p-3 p-sm-4 rounded-4 shadow-2xl">
              {/* Header Title (Clean, no redundant logo as requested) */}
              <div className="text-center mb-3">
                <h4 className="fw-bold mb-1" style={{ color: '#ffffff', letterSpacing: '-0.3px' }}>
                  <span style={{ color: '#ffffff', fontWeight: 700 }}>Welcome Back</span>
                </h4>
                <p className="small mb-0" style={{ color: '#c4b5fd', fontSize: '12.5px' }}>
                  Sign in to access your enterprise workforce portal
                </p>
              </div>

              {/* Role Selection Tabs - Perfectly Proportioned */}
              <div className="role-switch-container mb-3 p-1 rounded-3">
                <div className="row g-1 text-center m-0 flex-nowrap">
                  {ROLE_OPTIONS.map((config) => {
                    const isActive = selectedRole === config.role;
                    return (
                      <div className="col-4 p-0" key={config.role}>
                        <button
                          type="button"
                          className={`btn-role-tab w-100 ${isActive ? 'active' : ''}`}
                          onClick={() => handleRoleTabClick(config)}
                        >
                          <i className={`bi ${config.icon} d-block fs-6 mb-1`}></i>
                          <span style={{ fontSize: '11.5px' }} className="fw-semibold strict-nowrap">{config.label}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Branch Selection when Branch Admin Role is selected */}
                {selectedRole === 'branch_admin' && (
                  <div className="mt-2.5 p-2 rounded-3 text-start" style={{ background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.16)' }}>
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <label className="text-white small fw-bold mb-0 d-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                        <i className="bi bi-geo-alt-fill text-warning"></i>
                        <span>Select Admin Branch Assignment:</span>
                      </label>
                      <span className="badge bg-warning text-dark small px-1.5 py-0.5 fw-bold" style={{ fontSize: '9.5px' }}>
                        LOCKED SCOPE
                      </span>
                    </div>
                    <select
                      className="form-select form-select-sm text-dark fw-medium border-0"
                      value={selectedBranchAdminEmail}
                      onChange={(e) => {
                        const chosenEmail = e.target.value;
                        setSelectedBranchAdminEmail(chosenEmail);
                        const match = branchAdminOptions.find((item) => item.adminEmail === chosenEmail);
                        if (match) {
                          setBranchAdminBranch(match.branchId);
                          setEmail(match.adminEmail);
                        }
                      }}
                      style={{ fontSize: '12px' }}
                    >
                      {branchAdminOptions.map((item) => (
                        <option key={`${item.branchId}-${item.adminEmail}`} value={item.adminEmail}>
                          🏢 {item.branchName} ({item.adminName})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div className="alert alert-danger py-1 px-2 small rounded-2 mb-2" role="alert" style={{ fontSize: '11px' }}>
                  <i className="bi bi-exclamation-triangle-fill me-1"></i>
                  {errorMessage}
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit}>
                {/* Work Email Address */}
                <div className="form-group mb-2.5">
                  <label className="text-white small fw-medium mb-1 d-block" style={{ fontSize: '12px' }}>
                    Work Email
                  </label>
                  <div className="glass-input-wrapper d-flex align-items-center">
                    <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                      <i className="bi bi-envelope text-purple-300 fs-6"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control border-0 bg-transparent text-white shadow-none ps-2 py-2"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      style={{ fontSize: '13px', paddingLeft: '12px' }}
                    />
                  </div>
                </div>

                {/* Password with Perfectly Centered Eye Icon */}
                <div className="form-group mb-3">
                  <label className="text-white small fw-medium mb-1 d-block" style={{ fontSize: '12px' }}>
                    Password
                  </label>
                  <div className="glass-input-wrapper d-flex align-items-center">
                    <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                      <i className="bi bi-lock text-purple-300 fs-6"></i>
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-control border-0 bg-transparent text-white shadow-none ps-2 py-2"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{ fontSize: '13px', paddingLeft: '12px' }}
                    />
                    {/* Centered Eye Toggle Button inside Flex Container */}
                    <button
                      type="button"
                      className="btn btn-link p-0 pe-3 text-decoration-none shadow-none d-flex align-items-center justify-content-center"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                      title={showPassword ? 'Hide Password' : 'Show Password'}
                      style={{ color: '#c4b5fd', minWidth: '32px', height: '100%' }}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'} fs-6`}></i>
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password - Cleanly Aligned */}
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <label className="d-flex align-items-center gap-2 cursor-pointer text-white-50 small mb-0" style={{ fontSize: '11.5px' }}>
                    <input
                      type="checkbox"
                      className="form-check-input glass-checkbox m-0"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <Link to="/auth/forgot-password" className="text-purple-300 hover-purple-100 small text-decoration-none" style={{ fontSize: '11.5px' }}>
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn-vibrant-purple w-100 py-2 rounded-3 fw-bold text-white shadow-md d-flex align-items-center justify-content-center gap-2"
                  disabled={isLoading}
                  style={{ height: '42px', fontSize: '14px' }}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to WorkSync</span>
                      <i className="bi bi-arrow-right"></i>
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Clean Note */}
              <div className="text-center mt-3 pt-2 border-top border-purple-800/40">
                <p className="text-purple-300 small mb-0" style={{ fontSize: '11px' }}>
                  <i className="bi bi-shield-check text-warning me-1"></i>
                  Branch permissions are automatically resolved from your user ID
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded High-End Glassmorphism Styles (Strict Alignment & Zero Scroll) */}
      <style>{`
       .worksync-signin-viewport {
          height: calc(100vh - 86px);
          max-height: calc(100vh - 86px);
          overflow: hidden;
          background: transparent;
        }

       .glow-sphere {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          pointer-events: none;
          z-index: 1;
        }
       .glow-sphere-1 {
          width: 420px;
          height: 420px;
          top: -80px;
          left: -80px;
          background: rgba(147, 51, 234, 0.45);
        }
       .glow-sphere-2 {
          width: 380px;
          height: 380px;
          bottom: -80px;
          right: -60px;
          background: rgba(99, 102, 241, 0.4);
        }

       .glass-showcase-card {
          background: rgba(30, 27, 75, 0.7);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(167, 139, 250, 0.3);
          border-radius: 20px;
          box-shadow: 0 20px 40px rgba(2, 6, 23, 0.7);
        }

       .worksync-brand-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: linear-gradient(135deg, #6366F1, #8B5CF6);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 19px;
          color: #fff;
          box-shadow: 0 6px 18px rgba(99, 102, 241, 0.5);
        }

       .hero-img-frame {
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(167, 139, 250, 0.3);
        }
       .hero-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, transparent 60%);
        }

       .floating-metric-badge {
          position: absolute;
          padding: 5px 12px;
          border-radius: 50px;
          font-size: 11px;
          font-weight: 500;
          color: #fff;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
        }
       .badge-attendance {
          top: 10px;
          left: 10px;
          background: rgba(15, 23, 42, 0.85);
        }
       .badge-quota {
          bottom: 10px;
          right: 10px;
          background: rgba(91, 33, 182, 0.9);
        }

       .feature-pill {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(167, 139, 250, 0.25);
          padding: 7px 11px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          font-size: 11.5px;
          transition: all 0.2s ease;
        }
       .feature-pill:hover {
          background: rgba(124, 58, 237, 0.25);
          border-color: rgba(167, 139, 250, 0.55);
          transform: translateY(-1px);
        }

       .glass-login-box {
          background: rgba(23, 23, 56, 0.88);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(167, 139, 250, 0.4);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6), 0 0 35px rgba(99, 102, 241, 0.25);
        }

       .glass-login-box h4,
       .glass-login-box h4 span,
       .glass-login-box.h4,
       .glass-login-box h5,
       .glass-login-box h6 {
          color: #ffffff!important;
        }
       .glass-showcase-card h5,
       .glass-showcase-card h5 span {
          color: #ffffff!important;
        }
       .glass-login-box p,
       .glass-showcase-card p {
          color: #c4b5fd!important;
        }

       .role-switch-container {
          background: rgba(15, 23, 42, 0.8);
          border: 1px solid rgba(167, 139, 250, 0.3);
        }
       .btn-role-tab {
          background: transparent;
          border: none;
          color: #a78bfa;
          padding: 8px 6px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
       .btn-role-tab:hover {
          color: #fff;
          background: rgba(124, 58, 237, 0.15);
        }
       .btn-role-tab.active {
          color: #fff;
          background: linear-gradient(135deg, #7C3AED, #6366F1);
          box-shadow: 0 4px 14px rgba(124, 58, 237, 0.45);
        }

        /* Glass Input Wrapper (Flex Container with Zero Misalignment) */
       .glass-input-wrapper {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(167, 139, 250, 0.25);
          border-radius: 10px;
          height: 42px;
          transition: all 0.25s ease;
          overflow: hidden;
        }
       .glass-input-wrapper:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(167, 139, 250, 0.55);
        }
       .glass-input-wrapper:focus-within {
          background: rgba(45, 18, 99, 0.55);
          border-color: #8B5CF6;
          box-shadow: 0 0 15px rgba(139, 92, 246, 0.45);
        }
       .glass-input-wrapper input {
          color: #ffffff!important;
        }
       .glass-input-wrapper input::placeholder {
          color: rgba(255, 255, 255, 0.4)!important;
        }

       .glass-checkbox {
          background-color: rgba(255, 255, 255, 0.1);
          border-color: rgba(167, 139, 250, 0.4);
          width: 14px;
          height: 14px;
        }
       .glass-checkbox:checked {
          background-color: #7C3AED;
          border-color: #7C3AED;
        }

       .btn-vibrant-purple {
          background: linear-gradient(135deg, #6366F1 0%, #7C3AED 50%, #5B21B6 100%);
          border: 1px solid rgba(255, 255, 255, 0.15);
          letter-spacing: 0.3px;
          transition: all 0.25s ease;
        }
       .btn-vibrant-purple:hover {
          background: linear-gradient(135deg, #7C3AED 0%, #6366F1 50%, #4338CA 100%);
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(124, 58, 237, 0.5)!important;
        }

       .text-purple-200 { color: #ddd6fe!important; }
       .text-purple-300 { color: #c4b5fd!important; }
       .text-purple-400 { color: #a78bfa!important; }
       .hover-purple-100:hover { color: #ffffff!important; }
      `}</style>

      <SciFiFaceScannerModal
        open={faceModalOpen}
        mode="verify"
        title="Web Login AI Face Verification"
        subtitle="Scan your face to match your enrolled employee profile"
        onClose={() => setFaceModalOpen(false)}
        onSuccess={async ({ faceDescriptor }) => {
          const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: email.trim().toLowerCase(),
              password,
              expectedRole: selectedRole,
              expectedBranchId: selectedRole === 'branch_admin' ? branchAdminBranch : undefined,
              faceDescriptor,
            }),
          });
          const resData = await response.json();
          if (!response.ok || !resData.success || !resData.user) {
            throw new Error(resData.message || 'Face verification failed.');
          }
          const dbUser = resData.user;
          if (dbUser.role !== selectedRole) {
            const roleLabels: Record<string, string> = {
              super_admin: 'Super Admin',
              branch_admin: 'Branch Admin',
              employee: 'Employee',
            };
            const actualLabel = roleLabels[dbUser.role] || dbUser.role;
            throw new Error(
              `Wrong Portal Tab! This account is registered as "${actualLabel}". Please select the "${actualLabel}" tab to sign in.`
            );
          }
          dispatch(apiSlice.util.resetApiState());
          dispatch(
            setCredentials({
              token: resData.token,
              user: {
                id: dbUser._id || dbUser.id,
                name: dbUser.name,
                email: dbUser.email,
                role: dbUser.role,
                employeeCode: dbUser.employeeCode,
                branchId: dbUser.branchId,
                branchName: dbUser.branchName,
                designation: dbUser.designation,
                department: dbUser.department,
                avatarUrl: dbUser.avatar || '/assets/img/modern-ai-image/user-1.jpg',
              },
            })
          );
          dispatch(setSelectedBranch(dbUser.branchId || 'all'));
          setFaceModalOpen(false);
          navigate(dbUser.role === 'employee' ? '/portal/dashboard' : '/app/dashboard', { replace: true });
        }}
      />
    </div>
  );
};

export default Signin;
