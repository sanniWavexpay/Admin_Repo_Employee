import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForgotPasswordMutation, useResetPasswordMutation } from '../../store/api/apiSlice';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [forgotPasswordApi, { isLoading: isSendingOtp }] = useForgotPasswordMutation();
  const [resetPasswordApi, { isLoading: isResetting }] = useResetPasswordMutation();

  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Email, 2: OTP & New Password, 3: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (!email.trim()) {
      setErrorMessage('Please enter your registered corporate email.');
      return;
    }

    try {
      const res = await forgotPasswordApi({ email: email.trim().toLowerCase() }).unwrap();
      if (res.success) {
        setGeneratedOtp(res.otp || null);
        setInfoMessage(res.message || 'Verification OTP code has been generated.');
        setStep(2);
      }
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || 'Failed to find account. Please verify email address.';
      setErrorMessage(msg);
    }
  };

  // Step 2: Verify OTP & Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!otp.trim()) {
      setErrorMessage('Please enter the 6-digit verification code (OTP).');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters in length.');
      return;
    }

    if (newPassword!== confirmPassword) {
      setErrorMessage('New password and confirmation password do not match.');
      return;
    }

    try {
      const res = await resetPasswordApi({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword,
      }).unwrap();

      if (res.success) {
        setStep(3);
        setTimeout(() => {
          navigate('/auth/signin');
        }, 3000);
      }
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || 'Password reset failed. Invalid or expired OTP.';
      setErrorMessage(msg);
    }
  };

  return (
    <div className="container-fluid d-flex align-items-center justify-content-center p-3 worksync-auth-viewport">
      {/* Background Ambient Glow Spheres */}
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
                <i className="bi bi-shield-lock-fill text-white fs-4"></i>
              </div>
              <h4 className="mb-0 fw-bold d-flex align-items-center justify-content-center" style={{ letterSpacing: '-0.3px', lineHeight: 1.2, color: '#ffffff' }}>
                <span style={{ color: '#ffffff', fontWeight: 800 }}>Work</span>
                <span style={{ color: '#C084FC', fontWeight: 800 }}>Sync</span>
                <span className="badge rounded-pill bg-purple-subtle text-purple-200 border border-purple-subtle ms-2" style={{ fontSize: '10px', padding: '2px 8px' }}>
                  SECURITY
                </span>
              </h4>
              <p className="text-purple-200 small mb-0 mt-1" style={{ fontSize: '12.5px' }}>
                Enterprise Password Recovery &amp; Reset
              </p>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2" role="alert" style={{ fontSize: '12px' }}>
                <i className="bi bi-exclamation-triangle-fill text-danger flex-shrink-0"></i>
                <div>{errorMessage}</div>
              </div>
            )}

            {/* STEP 1: Enter Corporate Email */}
            {step === 1 && (
              <form onSubmit={handleRequestOtp}>
                <div className="mb-3">
                  <label className="text-white small fw-medium mb-1.5 d-block" style={{ fontSize: '12.5px' }}>
                    Corporate Work Email
                  </label>
                  <div className="glass-input-wrapper d-flex align-items-center">
                    <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                      <i className="bi bi-envelope text-purple-300 fs-6"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control border-0 bg-transparent text-white shadow-none ps-0 py-2"
                      placeholder="e.g. rahul.sharma@worksync.io"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoFocus
                      style={{ fontSize: '13.5px' }}
                    />
                  </div>
                  <small className="text-purple-300 d-block mt-1" style={{ fontSize: '11px' }}>
                    Enter the email registered with your WorkSync HRMS profile.
                  </small>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn-vibrant-purple w-100 py-2.5 rounded-3 fw-bold text-white shadow-md d-flex align-items-center justify-content-center gap-2 mb-3"
                  disabled={isSendingOtp}
                  style={{ height: '44px', fontSize: '14px' }}
                >
                  {isSendingOtp ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Verifying Corporate ID...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Verification Code (OTP)</span>
                      <i className="bi bi-arrow-right"></i>
                    </>
                  )}
                </button>

                <div className="text-center pt-2 border-top border-purple-800/40">
                  <Link to="/auth/signin" className="text-purple-300 hover-purple-100 text-decoration-none small d-inline-flex align-items-center gap-1.5" style={{ fontSize: '12px' }}>
                    <i className="bi bi-arrow-left"></i>
                    <span>Back to Sign In</span>
                  </Link>
                </div>
              </form>
            )}

            {/* STEP 2: Enter OTP & New Password */}
            {step === 2 && (
              <form onSubmit={handleResetPassword}>
                {/* Active OTP Notification Banner */}
                {generatedOtp && (
                  <div className="p-2.5 rounded-3 mb-3 border d-flex align-items-center justify-content-between" style={{ background: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.4)' }}>
                    <div>
                      <span className="text-success small fw-bold d-block" style={{ fontSize: '11px' }}>
                        <i className="bi bi-shield-check me-1"></i>Security Verification Code:
                      </span>
                      <strong className="text-white font-monospace fs-5 letter-spacing-1">{generatedOtp}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-success rounded-pill px-2.5 py-1 small"
                      style={{ fontSize: '11px' }}
                      onClick={() => setOtp(generatedOtp)}
                    >
                      Auto-Fill OTP
                    </button>
                  </div>
                )}

                {/* OTP Input */}
                <div className="mb-2.5">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="text-white small fw-medium mb-0" style={{ fontSize: '12px' }}>
                      6-Digit Security OTP
                    </label>
                    <span className="text-purple-300 small" style={{ fontSize: '11px' }}>
                      Sent to: <strong className="text-white">{email}</strong>
                    </span>
                  </div>
                  <div className="glass-input-wrapper d-flex align-items-center">
                    <span className="input-icon-box d-flex align-items-center justify-content-center ps-3 pe-2">
                      <i className="bi bi-key-fill text-warning fs-6"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-0 bg-transparent text-white shadow-none ps-0 py-2 font-monospace fw-bold letter-spacing-2"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      autoFocus
                      style={{ fontSize: '15px' }}
                    />
                  </div>
                </div>

                {/* New Password */}
                <div className="mb-2.5">
                  <label className="text-white small fw-medium mb-1 d-block" style={{ fontSize: '12px' }}>
                    New Password (Min. 6 Characters)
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

                {/* Confirm Password */}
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

                {/* Submit Reset Button */}
                <button
                  type="submit"
                  className="btn btn-vibrant-purple w-100 py-2.5 rounded-3 fw-bold text-white shadow-md d-flex align-items-center justify-content-center gap-2 mb-2.5"
                  disabled={isResetting}
                  style={{ height: '44px', fontSize: '14px' }}
                >
                  {isResetting ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Updating Database...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-shield-check"></i>
                      <span>Reset &amp; Save New Password</span>
                    </>
                  )}
                </button>

                <div className="d-flex align-items-center justify-content-between pt-2 border-top border-purple-800/40">
                  <button
                    type="button"
                    className="btn btn-link text-purple-300 p-0 text-decoration-none small"
                    onClick={() => setStep(1)}
                    style={{ fontSize: '12px' }}
                  >
                    &larr; Change Email
                  </button>
                  <Link to="/auth/signin" className="text-purple-300 hover-purple-100 text-decoration-none small" style={{ fontSize: '12px' }}>
                    Cancel &amp; Sign In
                  </Link>
                </div>
              </form>
            )}

            {/* STEP 3: Password Reset Successful */}
            {step === 3 && (
              <div className="text-center py-3">
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow"
                  style={{ background: 'linear-gradient(135deg, #10B981, #059669)', width: 64, height: 64 }}
                >
                  <i className="bi bi-check-lg fs-1 text-white"></i>
                </div>
                <h5 className="fw-bold text-white mb-1">Password Reset Successfully!</h5>
                <p className="text-purple-200 small mb-3" style={{ fontSize: '13px' }}>
                  Your new password has been securely encrypted and saved. Redirecting to login page...
                </p>
                <div className="progress mb-3 bg-body-secondary" style={{ height: '4px' }}>
                  <div className="progress-bar bg-success progress-bar-striped progress-bar-animated" style={{ width: '100%' }}></div>
                </div>
                <Link to="/auth/signin" className="btn btn-vibrant-purple w-100 py-2 rounded-3 fw-bold text-white shadow-md">
                  Proceed to Sign In Now &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Embedded High-End Glassmorphism Styles */}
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
       .letter-spacing-1 { letter-spacing: 2px; }
       .letter-spacing-2 { letter-spacing: 3px; }
      `}</style>
    </div>
  );
};

export default ForgotPassword;
