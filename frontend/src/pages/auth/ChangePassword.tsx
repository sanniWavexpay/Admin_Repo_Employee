import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { logout } from '../../store/slices/authSlice';
import { useChangePasswordMutation, apiSlice } from '../../store/api/apiSlice';

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [changePasswordApi, { isLoading }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!isAuthenticated) {
      setErrorMessage('Please sign in first or use Forgot Password to reset your password.');
      return;
    }

    if (!currentPassword) {
      setErrorMessage('Please enter your current password.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters in length.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    try {
      await changePasswordApi({ currentPassword, newPassword }).unwrap();
      setSuccessMessage('Password updated successfully! Please sign in again with your new password.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        dispatch(logout());
        dispatch(apiSlice.util.resetApiState());
        navigate('/auth/signin', { replace: true });
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err?.data?.message || 'Unable to update password. Please check your current password.');
    }
  };

  return (
    <div className="container-fluid d-flex align-items-center justify-content-center p-3 worksync-auth-viewport">
      <div className="glow-sphere glow-sphere-1"></div>
      <div className="glow-sphere glow-sphere-2"></div>

      <div className="row justify-content-center w-100 z-index-2 position-relative" style={{ maxWidth: '480px' }}>
        <div className="col-12">
          <div className="glass-auth-box p-4 p-sm-5 rounded-4 shadow-2xl">
            {/* Brand Logo Header */}
            <div className="text-center mb-4">
              <div
                className="d-inline-flex align-items-center justify-content-center p-3 rounded-3 mb-2.5 shadow"
                style={{
                  background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)',
                  boxShadow: '0 8px 25px rgba(99, 102, 241, 0.55)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  width: 48,
                  height: 48,
                }}
              >
                <i className="bi bi-key-fill text-white fs-4"></i>
              </div>
              <h4 className="mb-0 fw-bold d-flex align-items-center justify-content-center" style={{ letterSpacing: '-0.3px', lineHeight: 1.2, color: '#ffffff' }}>
                <span style={{ color: '#ffffff', fontWeight: 800 }}>Work</span>
                <span style={{ color: '#C084FC', fontWeight: 800 }}>Sync</span>
                <span className="badge rounded-pill bg-purple-subtle text-purple-200 border border-purple-subtle ms-2" style={{ fontSize: '10px', padding: '2px 8px' }}>
                  SECURITY
                </span>
              </h4>
              <p className="text-purple-200 small mb-0 mt-1" style={{ fontSize: '12.5px' }}>
                Set New Account Password
              </p>
            </div>

            {errorMessage && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2" role="alert" style={{ fontSize: '12px' }}>
                <i className="bi bi-exclamation-triangle-fill text-danger flex-shrink-0"></i>
                <div>{errorMessage}</div>
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2" role="alert" style={{ fontSize: '12px' }}>
                <i className="bi bi-check-circle-fill text-success flex-shrink-0"></i>
                <div>{successMessage}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-2.5">
                <label className="text-white small fw-medium mb-1 d-block" style={{ fontSize: '12px' }}>
                  Current Password
                </label>
                <div className="glass-input-wrapper d-flex align-items-center">
                  <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                    <i className="bi bi-shield-lock-fill text-purple-300 fs-6"></i>
                  </span>
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    className="form-control border-0 bg-transparent text-white shadow-none ps-0 py-2"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    style={{ fontSize: '13px' }}
                  />
                  <button
                    type="button"
                    className="btn btn-link p-0 pe-3 text-decoration-none shadow-none d-flex align-items-center justify-content-center"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    tabIndex={-1}
                    style={{ color: '#c4b5fd', minWidth: '32px', height: '100%' }}
                  >
                    <i className={`bi ${showCurrentPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'} fs-6`}></i>
                  </button>
                </div>
              </div>

              <div className="mb-2.5">
                <label className="text-white small fw-medium mb-1 d-block" style={{ fontSize: '12px' }}>
                  New Password
                </label>
                <div className="glass-input-wrapper d-flex align-items-center">
                  <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                    <i className="bi bi-lock-fill text-purple-300 fs-6"></i>
                  </span>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    className="form-control border-0 bg-transparent text-white shadow-none ps-0 py-2"
                    placeholder="••••••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    style={{ fontSize: '13px' }}
                  />
                  <button
                    type="button"
                    className="btn btn-link p-0 pe-3 text-decoration-none shadow-none d-flex align-items-center justify-content-center"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    tabIndex={-1}
                    style={{ color: '#c4b5fd', minWidth: '32px', height: '100%' }}
                  >
                    <i className={`bi ${showNewPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'} fs-6`}></i>
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <label className="text-white small fw-medium mb-1 d-block" style={{ fontSize: '12px' }}>
                  Confirm New Password
                </label>
                <div className="glass-input-wrapper d-flex align-items-center">
                  <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                    <i className="bi bi-check2-circle text-purple-300 fs-6"></i>
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="form-control border-0 bg-transparent text-white shadow-none ps-0 py-2"
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    style={{ fontSize: '13px' }}
                  />
                  <button
                    type="button"
                    className="btn btn-link p-0 pe-3 text-decoration-none shadow-none d-flex align-items-center justify-content-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex={-1}
                    style={{ color: '#c4b5fd', minWidth: '32px', height: '100%' }}
                  >
                    <i className={`bi ${showConfirmPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'} fs-6`}></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-vibrant-purple w-100 py-2.5 rounded-3 fw-bold text-white shadow-md d-flex align-items-center justify-content-center gap-2 mb-3"
                style={{ height: '44px', fontSize: '14px' }}
              >
                <i className="bi bi-shield-check"></i>
                <span>{isLoading ? 'Updating Password...' : 'Save New Password'}</span>
              </button>

              <div className="text-center pt-2 border-top border-purple-800/40">
                <Link to="/auth/signin" className="text-purple-300 hover-purple-100 text-decoration-none small d-inline-flex align-items-center gap-1.5" style={{ fontSize: '12px' }}>
                  <i className="bi bi-arrow-left"></i>
                  <span>Back to Sign In</span>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style>{`
       .worksync-auth-viewport {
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

       .glass-auth-box {
          background: rgba(23, 23, 56, 0.88);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(167, 139, 250, 0.4);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6), 0 0 35px rgba(99, 102, 241, 0.25);
        }

       .glass-input-wrapper {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(167, 139, 250, 0.25);
          border-radius: 10px;
          height: 44px;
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
       .hover-purple-100:hover { color: #ffffff!important; }
      `}</style>
    </div>
  );
};

export default ChangePassword;
