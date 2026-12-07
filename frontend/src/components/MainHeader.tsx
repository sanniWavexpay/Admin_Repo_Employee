import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAppDispatch, useAppSelector } from '../store';
import { setSelectedBranch } from '../store/slices/branchSlice';
import { logout, setCredentials } from '../store/slices/authSlice';
import { apiSlice } from '../store/api/apiSlice';
import { useLiveNotifications } from './Notification';
import { buildDicebearAvatar } from './AvatarPicker';


const MainHeader: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { darkMode, setDarkMode } = useTheme();
    const [isSearchActive, setIsSearchActive] = useState(false);

    const currentUser = useAppSelector((state) => state.auth.user);
    const { selectedBranchId, branches } = useAppSelector((state) => state.branch);

    const activeBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];
    const { unreadCount: unreadNotificationsCount } = useLiveNotifications();

    const rawAvatar =
        (currentUser as any)?.avatarUrl ||
        (currentUser as any)?.avatar ||
        (currentUser as any)?.faceImageUrl ||
        '';
    const fallbackAvatar = buildDicebearAvatar(
        'avataaars',
        currentUser?.name || currentUser?.email || 'WorkSyncUser'
    );
    const resolvedAvatar = rawAvatar
        ? rawAvatar.startsWith('http') || rawAvatar.startsWith('data:')
            ? rawAvatar
            : asset(rawAvatar)
        : fallbackAvatar;

    // Guarantee that Branch Admin is permanently locked to their assigned branch
    useEffect(() => {
        if (currentUser?.role === 'branch_admin' && currentUser?.branchId && selectedBranchId!== currentUser.branchId) {
            dispatch(setSelectedBranch(currentUser.branchId));
        }
    }, [currentUser, selectedBranchId, dispatch]);

    const handleBranchChange = (branchId: string) => {
        dispatch(setSelectedBranch(branchId));
    };

    const handleSwitchRole = (role: 'super_admin' | 'branch_admin' | 'employee', branchId?: string) => {
        if (role === 'super_admin') {
            dispatch(
                setCredentials({
                    token: 'jwt_superadmin_session',
                    user: {
                        id: 'usr_superadmin_1',
                        name: 'Vikramaditya Roy',
                        email: 'superadmin@worksync.io',
                        role: 'super_admin',
                        employeeCode: 'EMP-ADM-001',
                        branchId: 'all',
                        branchName: 'All Branches (Consolidated)',
                        designation: 'VP of Global Operations',
                        department: 'Executive Management',
                        avatarUrl: '/assets/img/modern-ai-image/user-4.jpg'
                    }
                })
            );
            dispatch(setSelectedBranch('all'));
            navigate('/app/dashboard');
        } else if (role === 'branch_admin') {
            const bId = branchId || 'mum_01';
            const branch = branches.find((b) => b.id === bId) || branches[1];
            const profiles: Record<string, { name: string; email: string; code: string; title: string; avatar: string }> = {
                mum_01: { name: 'Priya Verma', email: 'priya.verma@worksync.io', code: 'EMP-MUM-012', title: 'Senior HR & Branch Manager', avatar: '/assets/img/modern-ai-image/user-2.jpg' },
                blr_01: { name: 'Amitabh Joshi', email: 'amitabh.joshi@worksync.io', code: 'EMP-BLR-004', title: 'Principal Architect & Branch Head', avatar: '/assets/img/modern-ai-image/user-5.jpg' },
                del_01: { name: 'Sneha Kulkarni', email: 'sneha.kulkarni@worksync.io', code: 'EMP-DEL-022', title: 'Regional Operations Admin', avatar: '/assets/img/modern-ai-image/user-3.jpg' },
                pun_01: { name: 'Rohan Deshmukh', email: 'rohan.deshmukh@worksync.io', code: 'EMP-PUN-019', title: 'Branch Operations Lead', avatar: '/assets/img/modern-ai-image/user-4.jpg' },
            };
            const profile = profiles[bId] || profiles['mum_01'];

            dispatch(
                setCredentials({
                    token: `jwt_branchadmin_${bId}_session`,
                    user: {
                        id: `usr_branchadmin_${bId}`,
                        name: profile.name,
                        email: profile.email,
                        role: 'branch_admin',
                        employeeCode: profile.code,
                        branchId: branch.id,
                        branchName: branch.name,
                        designation: profile.title,
                        department: 'Branch Management',
                        avatarUrl: profile.avatar
                    }
                })
            );
            dispatch(setSelectedBranch(branch.id));
            navigate('/app/dashboard');
        } else {
            dispatch(
                setCredentials({
                    token: 'jwt_employee_session',
                    user: {
                        id: 'usr_emp_001',
                        name: 'Rahul Sharma',
                        email: 'rahul.sharma@worksync.io',
                        role: 'employee',
                        employeeCode: 'EMP-1042',
                        branchId: 'blr_01',
                        branchName: 'Bengaluru Tech Park',
                        designation: 'Software Specialist',
                        department: 'Engineering',
                        avatarUrl: '/assets/img/modern-ai-image/user-1.jpg'
                    }
                })
            );
            dispatch(setSelectedBranch('blr_01'));
            navigate('/portal/dashboard');
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        dispatch(apiSlice.util.resetApiState());
        navigate('/auth/signin', { replace: true });
    };

    useEffect(() => {
        // Sidebar initialization
        openSidebar();
        window.addEventListener('resize', openSidebar);

        return () => {
            window.removeEventListener('resize', openSidebar);
        };
    }, []);

    const toggleSidebar = () => {
        const windowWidth = window.innerWidth;
        const body = document.body;

        if (windowWidth >= 992) {
            if (body.classList.contains("sidebar-close")) {
                body.classList.remove("sidebar-close");
                body.classList.add("sidebar-open");
            } else {
                body.classList.remove("sidebar-open");
                body.classList.add("sidebar-close");
            }
        } else {
            if (body.classList.contains("sidebar-close")) {
                body.classList.remove("sidebar-close");
                body.classList.add("sidebar-open");
            } else {
                body.classList.remove("sidebar-open");
                body.classList.add("sidebar-close");
            }
        }
    };

    const openSidebar = () => {
        const windowWidth = window.innerWidth;
        const body = document.body;
        if (windowWidth >= 992) {
            body.classList.add("sidebar-open");
            body.classList.remove("sidebar-close");
        } else {
            body.classList.add("sidebar-close");
            body.classList.remove("sidebar-open");
        }
    };

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
    };

    const toggleSearch = () => {
        setIsSearchActive(!isSearchActive);
    };

    return (
        <>
            {/* Fixed navbar */}
            <nav className="navbar navbar-expand-lg fixed-top">
                <div className="container-fluid">
                    {/* main sidebar toggle */}
                    <button className="btn btn-link btn-square sidebar-toggler" type="button" onClick={toggleSidebar}>
                        <i className="sidebar-svg bi bi-list"></i>
                    </button>

                    {/* logo */}
                    <Link className="navbar-brand d-flex align-items-center" to="/app/dashboard">
                        <div className="rounded-3 p-2 me-2 d-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', width: 34, height: 34 }}>
                            <i className="bi bi-layers-fill fs-5 text-white"></i>
                        </div>
                        <div className="">
                            <span className="h4 text-gradient mb-0 fw-bold">Work<span style={{ color: '#7C3AED' }}>Sync</span></span>
                            <p className="company-tagline small mb-0" style={{ fontSize: '10px' }}>ENTERPRISE HRMS</p>
                        </div>
                    </Link>

                    {/* Multi-Branch Selector Dropdown (Super Admin only) OR Static Branch Indicator (Branch Admin) */}
                    {currentUser?.role === 'super_admin' ? (
                        <div className="dropdown ms-2 d-none d-sm-block">
                            <button
                                className="btn btn-sm dropdown-toggle d-flex align-items-center gap-2 rounded-pill px-3 py-1 shadow-sm"
                                type="button"
                                id="branchSelectorDropdown"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                                style={{
                                    background: 'rgba(124, 58, 237, 0.08)',
                                    border: '1px solid rgba(124, 58, 237, 0.3)',
                                    color: '#7C3AED',
                                    fontSize: '13px',
                                    fontWeight: 500
                                }}
                            >
                                <i className="bi bi-geo-alt-fill"></i>
                                <span className="text-truncate" style={{ maxWidth: '200px' }}>
                                    {activeBranch.name}
                                </span>
                            </button>
                            <ul className="dropdown-menu shadow-lg py-2 rounded-3 border-0" aria-labelledby="branchSelectorDropdown" style={{ minWidth: '260px' }}>
                                <li className="px-3 py-1 text-muted small fw-semibold">
                                    <i className="bi bi-buildings me-1"></i> SWITCH BRANCH / LOCATION
                                </li>
                                <li><hr className="dropdown-divider my-1" /></li>
                                {branches.map((b) => (
                                    <li key={b.id}>
                                        <button
                                            type="button"
                                            className={`dropdown-item d-flex align-items-center justify-content-between py-2 ${selectedBranchId === b.id ? 'active fw-bold' : ''}`}
                                            onClick={() => handleBranchChange(b.id)}
                                        >
                                            <span>{b.name}</span>
                                            {selectedBranchId === b.id && <i className="bi bi-check-lg ms-2"></i>}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        /* Branch Admin: Static Pill - NO DROPDOWN, NO CARET, LOCKED TO ASSIGNED BRANCH */
                        <div className="ms-2 d-none d-sm-block">
                            <div
                                className="d-flex align-items-center gap-2 rounded-pill px-3 py-1 shadow-sm"
                                style={{
                                    background: 'rgba(16, 185, 129, 0.08)',
                                    border: '1px solid rgba(16, 185, 129, 0.35)',
                                    color: '#059669',
                                    fontSize: '12.5px',
                                    fontWeight: 600
                                }}
                                title="Branch Admin: Scoped strictly to your assigned branch"
                            >
                                <i className="bi bi-building-lock text-success fs-6"></i>
                                <span className="text-truncate" style={{ maxWidth: '220px' }}>
                                    {activeBranch.name}
                                </span>
                                <span className="badge bg-success text-white small rounded-pill px-1.5 py-0.5" style={{ fontSize: '9px', letterSpacing: '0.4px' }}>
                                    LOCKED
                                </span>
                            </div>
                        </div>
                    )}

            
                    {/* right icons button */}
                    <div className="ms-auto d-flex align-items-center gap-2 gap-sm-3">
                        {/* global search toggle */}
                        <button
                            className="btn btn-square btn-icon d-lg-none"
                            type="button"
                            onClick={toggleSearch}
                            style={{
                                width: 38,
                                height: 38,
                                borderRadius: 10,
                                background: darkMode ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
                                border: darkMode ? '1px solid rgba(255,255,255,0.14)' : '1px solid #CBD5E1',
                                color: darkMode ? '#F8FAFC' : '#0F172A',
                            }}
                        >
                            <i className="bi bi-search fs-6"></i>
                        </button>

                        {/* dark mode */}
                        <button
                            className={`btn btn-square btnsunmoon ${darkMode ? 'active' : ''}`}
                            id="btn-layout-modes-dark-page"
                            onClick={toggleDarkMode}
                            title="Toggle Light/Dark Mode"
                            style={{
                                width: 38,
                                height: 38,
                                borderRadius: 10,
                                background: darkMode ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
                                border: darkMode ? '1px solid rgba(255,255,255,0.14)' : '1px solid #CBD5E1',
                                color: darkMode ? '#FDE047' : '#0F172A',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <i className={`bi ${darkMode ? 'bi-sun-fill' : 'bi-moon-stars-fill'} fs-6`}></i>
                        </button>

                        {/* notification dropdown button */}
                        <button
                            className="btn btn-square btn-icon dropdown-toggle position-relative no-caret"
                            type="button"
                            data-bs-toggle="offcanvas"
                            data-bs-target="#notification"
                            aria-expanded="false"
                            title="Notifications"
                            style={{
                                width: 38,
                                height: 38,
                                borderRadius: 10,
                                background: darkMode ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
                                border: darkMode ? '1px solid rgba(255,255,255,0.14)' : '1px solid #CBD5E1',
                                color: darkMode ? '#F8FAFC' : '#0F172A',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <i className="bi bi-bell-fill fs-6"></i>
                            {unreadNotificationsCount > 0 && (
                                <span
                                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                                    style={{ fontSize: '10px', padding: '3px 6px' }}
                                >
                                    {unreadNotificationsCount}
                                    <span className="visually-hidden">unread messages</span>
                                </span>
                            )}
                        </button>

                        {/* profile dropdown */}
                        <div className="dropdown d-inline-block">
                            <a
                                className="dropdown-toggle btn style-none no-caret d-inline-flex align-items-center gap-2 px-2 py-1"
                                id="userprofiledd"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                                role="button"
                                style={{
                                    borderRadius: 12,
                                    background: darkMode ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
                                    border: darkMode ? '1px solid rgba(255,255,255,0.14)' : '1px solid #CBD5E1',
                                    color: darkMode ? '#F8FAFC' : '#0F172A',
                                }}
                            >
                                <img
                                    src={resolvedAvatar}
                                    alt={currentUser?.name || 'Profile'}
                                    id="userphotoonboarding2"
                                    onError={(e) => {
                                        const img = e.currentTarget;
                                        if (img.src !== fallbackAvatar) img.src = fallbackAvatar;
                                    }}
                                    style={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: '50%',
                                        objectFit: 'cover',
                                        display: 'block',
                                        border: '2px solid #2563EB',
                                        backgroundColor: '#E2E8F0',
                                    }}
                                />
                                <span className="d-none d-md-inline small fw-semibold" style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {currentUser?.name?.split(' ')[0] || 'Profile'}
                                </span>
                                <i className="bi bi-chevron-down small d-none d-md-inline" style={{ fontSize: 11 }}></i>
                            </a>
                            <div className="dropdown-menu dropdown-menu-end width-300 px-0 pt-0 shadow-lg border-0 rounded-4 overflow-hidden" aria-labelledby="userprofiledd">
                                <div className="p-3 text-white" style={{ background: 'linear-gradient(135deg, #4C1D95, #6D28D9)' }}>
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-auto">
                                            <img
                                                src={resolvedAvatar}
                                                alt={currentUser?.name || 'Profile'}
                                                onError={(e) => {
                                                    const img = e.currentTarget;
                                                    if (img.src !== fallbackAvatar) img.src = fallbackAvatar;
                                                }}
                                                style={{
                                                    width: 50,
                                                    height: 50,
                                                    borderRadius: '50%',
                                                    objectFit: 'cover',
                                                    display: 'block',
                                                    border: '2px solid #FFFFFF',
                                                    backgroundColor: '#E2E8F0',
                                                }}
                                            />
                                        </div>
                                        <div className="col align-self-center">
                                            <h6 className="mb-0 text-white fw-bold">{currentUser?.name || 'WorkSync User'}</h6>
                                            <span className="badge rounded-pill text-white small px-2 py-0.5" style={{ background: 'rgba(255, 255, 255, 0.25)', fontSize: '11px' }}>
                                                {currentUser?.role?.replace('_', ' ').toUpperCase()} &bull; {currentUser?.employeeCode || 'EMP-001'}
                                            </span>
                                            <p className="small text-white-50 mb-0 mt-1" style={{ fontSize: '11px' }}>{currentUser?.designation || 'Staff Member'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-2">
                                    <div>
                                        <Link className="dropdown-item py-2 rounded-2" to="/app/profile-professional">
                                            <i className="avatar avatar-24 rounded-circle me-2 bi bi-person-badge text-primary"></i> My Profile
                                        </Link>
                                    </div>
                                    <div>
                                        <Link className="dropdown-item py-2 rounded-2" to={currentUser?.role === 'employee' ? '/portal/dashboard' : '/app/dashboard'}>
                                            <i className="avatar avatar-24 rounded-circle me-2 bi bi-speedometer2 text-success"></i>
                                            {currentUser?.role === 'employee' ? 'My Work Desk' : 'Admin Operations'}
                                        </Link>
                                    </div>
                                    <div>
                                        <Link className="dropdown-item py-2 rounded-2" to="/app/account-settings">
                                            <i className="avatar avatar-24 rounded-circle me-2 bi bi-sliders text-secondary"></i> Security &amp; Settings
                                        </Link>
                                    </div>
                                    <hr className="my-1 dropdown-divider" />
                                    {/* Role Switcher for Demo Preview */}
                                    <div className="px-2 py-1">
                                        <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.4px' }}>
                                            ⚡ Quick Switch Role (Preview)
                                        </span>
                                        <div className="d-flex flex-column gap-1">
                                            <button
                                                type="button"
                                                className={`btn btn-sm text-start py-1 px-2 rounded-2 d-flex align-items-center justify-content-between ${currentUser?.role === 'super_admin' ? 'btn-primary text-white' : 'btn-light'}`}
                                                style={{ fontSize: '11.5px' }}
                                                onClick={() => handleSwitchRole('super_admin')}
                                            >
                                                <span><i className="bi bi-shield-check me-1.5 text-warning"></i>Super Admin (All Hubs)</span>
                                                {currentUser?.role === 'super_admin' && <i className="bi bi-check-lg"></i>}
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-sm text-start py-1 px-2 rounded-2 d-flex align-items-center justify-content-between ${currentUser?.role === 'branch_admin' && currentUser?.branchId === 'mum_01' ? 'btn-success text-white' : 'btn-light'}`}
                                                style={{ fontSize: '11.5px' }}
                                                onClick={() => handleSwitchRole('branch_admin', 'mum_01')}
                                            >
                                                <span><i className="bi bi-building-lock me-1.5 text-success"></i>Mumbai Admin (Priya)</span>
                                                {currentUser?.role === 'branch_admin' && currentUser?.branchId === 'mum_01' && <i className="bi bi-check-lg"></i>}
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-sm text-start py-1 px-2 rounded-2 d-flex align-items-center justify-content-between ${currentUser?.role === 'branch_admin' && currentUser?.branchId === 'blr_01' ? 'btn-success text-white' : 'btn-light'}`}
                                                style={{ fontSize: '11.5px' }}
                                                onClick={() => handleSwitchRole('branch_admin', 'blr_01')}
                                            >
                                                <span><i className="bi bi-building-lock me-1.5 text-success"></i>Bengaluru Admin (Amitabh)</span>
                                                {currentUser?.role === 'branch_admin' && currentUser?.branchId === 'blr_01' && <i className="bi bi-check-lg"></i>}
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-sm text-start py-1 px-2 rounded-2 d-flex align-items-center justify-content-between ${currentUser?.role === 'employee' ? 'btn-info text-white' : 'btn-light'}`}
                                                style={{ fontSize: '11.5px' }}
                                                onClick={() => handleSwitchRole('employee')}
                                            >
                                                <span><i className="bi bi-person-badge me-1.5 text-primary"></i>Employee Desk (Rahul Sharma)</span>
                                                {currentUser?.role === 'employee' && <i className="bi bi-check-lg"></i>}
                                            </button>
                                        </div>
                                    </div>
                                    <hr className="my-1 dropdown-divider" />
                                    <div>
                                        <button className="dropdown-item py-2 rounded-2 text-danger fw-semibold d-flex align-items-center" onClick={handleLogout}>
                                            <i className="avatar avatar-24 rounded-circle me-2 bi bi-power text-danger"></i> Sign Out
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* search global wrap */}
            <div className={`adminuiux-search-full ${isSearchActive ? 'active' : ''}`}>
                <div className="row gx-2 align-items-center">
                    <div className="col-auto">
                        {/* close global search toggle */}
                        <button className="btn btn-link btn-square " type="button" onClick={toggleSearch}>
                            <i className="bi bi-arrow-left"></i>
                        </button>
                    </div>
                    <div className="col">
                        <input className="form-control pe-0 border-0" type="search" placeholder="Type something here..." />
                    </div>
                    <div className="col-auto">
                        {/* filter dropdown */}
                        <div className="dropdown input-group-text border-0 p-0">
                            <button className="dropdown-toggle btn btn-link btn-square no-caret" type="button" id="searchfilter2" data-bs-toggle="dropdown" aria-expanded="false">
                                <i className="bi bi-sliders2"></i>
                            </button>
                            <div className="dropdown-menu dropdown-menu-end dropdown-dontclose width-300">
                                {/*... search filter tabs... */}
                                <ul className="nav adminuiux-nav" id="searchtab2" role="tablist">
                                    <li className="nav-item" role="presentation">
                                        <button className="nav-link active" id="searchall-tab2" data-bs-toggle="tab" data-bs-target="#searchall2" type="button" role="tab" aria-controls="searchall2" aria-selected="true">All</button>
                                    </li>
                                    {/*... other tabs... */}
                                </ul>
                                <div className="tab-content py-3" id="searchtabContent2">
                                    <div className="tab-pane fade active show" id="searchall2" role="tabpanel" aria-labelledby="searchall-tab2">
                                        <ul className="list-group adminuiux-list-group list-group-flush bg-none show">
                                            <li className="list-group-item">
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col">Search apps</div>
                                                    <div className="col-auto">
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" role="switch" id="searchswitch1" />
                                                            <label className="form-check-label" htmlFor="searchswitch1"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            {/*... other items... */}
                                        </ul>
                                    </div>
                                    {/*... other tab panes... */}
                                </div>
                                <div className="">
                                    <div className="row gx-3 gx-lg-4">
                                        <div className="col"><button className="btn btn-link">Reset</button></div>
                                        <div className="col-auto">
                                            <button className="btn btn-theme">Apply</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default MainHeader;
