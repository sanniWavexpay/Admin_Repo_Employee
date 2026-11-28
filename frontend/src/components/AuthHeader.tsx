import React from 'react';
import { Link } from 'react-router-dom';

const AuthHeader: React.FC = () => {
    return (
        <nav className="navbar py-2 auth-header-nav">
            <div className="container-fluid px-3 px-md-4">
                {/* 100% Solid Visible Luminous Brand Logo */}
                <Link className="navbar-brand d-flex align-items-center text-decoration-none" to="/auth/signin" style={{ gap: '14px' }}>
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)',
                            width: 40,
                            height: 40,
                            boxShadow: '0 4px 18px rgba(99, 102, 241, 0.55)',
                            border: '1px solid rgba(255, 255, 255, 0.25)'
                        }}
                    >
                        <i className="bi bi-layers-fill fs-5 text-white"></i>
                    </div>
                    <div className="d-inline-block">
                        <div className="h4 mb-0 fw-bold d-flex align-items-center" style={{ letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                            <span style={{ color: '#ffffff', fontWeight: 800 }}>Work</span>
                            <span style={{ color: '#C084FC', fontWeight: 800 }}>Sync</span>
                            <span
                                className="badge rounded-pill bg-success-subtle text-success border border-success-subtle ms-2 d-none d-sm-inline-flex align-items-center gap-1"
                                style={{ fontSize: '10px', padding: '2px 7px' }}
                            >
                                <span className="spinner-grow spinner-grow-sm" style={{ width: '5px', height: '5px' }}></span>
                                2.0 Live
                            </span>
                        </div>
                        <p className="company-tagline mb-0 small" style={{ color: '#c4b5fd', fontSize: '10.5px', letterSpacing: '0.8px', fontWeight: 600 }}>
                            ENTERPRISE WORKFORCE &amp; HRMS
                        </p>
                    </div>
                </Link>

                {/* Right Badge (Replaced redundant Sign In button) */}
                <div className="ms-auto d-flex align-items-center gap-2">
                    <span
                        className="badge rounded-pill px-3 py-1.5 small d-none d-sm-inline-flex align-items-center gap-1.5"
                        style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#c4b5fd', border: '1px solid rgba(167, 139, 250, 0.25)', fontSize: '11px' }}
                    >
                        <i className="bi bi-shield-check text-success"></i>
                        <span>Secure Corporate Portal</span>
                    </span>
                </div>
            </div>
        </nav>
    );
};

export default AuthHeader;
