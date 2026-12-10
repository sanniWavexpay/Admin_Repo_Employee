import React, { useState, useMemo } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store';
import { logout } from '../store/slices/authSlice';
import {
    apiSlice,
    useGetEmployeesQuery,
    useGetPunchLogsQuery,
    useGetLeavesQuery,
    useGetLoansQuery,
    useGetTasksQuery,
    useGetLeaveBalanceQuery,
} from '../store/api/apiSlice';

const Sidebar: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const currentUser = useAppSelector((state) => state.auth.user);
    const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
    const branches = useAppSelector((state) => state.branch.branches);
    const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const isEmployee = currentUser?.role === 'employee';
    const isBranchAdmin = currentUser?.role === 'branch_admin';

    // Live MongoDB Atlas RTK Query hooks
    const { data: empData } = useGetEmployeesQuery(activeBranchId === 'all' ? undefined : { branchId: activeBranchId });
    const { data: punchData } = useGetPunchLogsQuery(activeBranchId === 'all' ? undefined : { branchId: activeBranchId });
    const { data: leavesData } = useGetLeavesQuery();
    const { data: loansData } = useGetLoansQuery();
    const { data: tasksData } = useGetTasksQuery();
    const { data: leaveBalanceData } = useGetLeaveBalanceQuery();

    // Dynamic branch-scoped sidebar metrics strictly computed from MongoDB Atlas
    const branchMetrics = useMemo(() => {
        const empList = empData?.data || [];
        const totalEmployees = empList.length;

        const punches = punchData?.data || [];
        const presentCount = punches.filter((p: any) => p.status === 'On Time' || p.status === 'Late Mark').length;
        const attPct = totalEmployees > 0 ? `${Math.round((presentCount / totalEmployees) * 100)}%` : (punches.length > 0 ? '100%' : '0%');

        const allLeaves = leavesData?.data || [];
        const branchLeaves = activeBranchId === 'all' ? allLeaves : allLeaves.filter((l: any) => l.branchId === activeBranchId);
        const pendingLeaves = branchLeaves.filter((l: any) => l.status === 'Pending').length;

        const allLoans = loansData?.data || [];
        const branchLoans = activeBranchId === 'all' ? allLoans : allLoans.filter((l: any) => l.branchId === activeBranchId);
        const activeLoans = branchLoans.filter((l: any) => l.status === 'Active').length;

        const allTasks = tasksData?.data || [];
        const branchTasks = activeBranchId === 'all' ? allTasks : allTasks.filter((t: any) => t.branchId === activeBranchId);
        const pendingTasks = branchTasks.filter((t: any) => t.status!== 'Completed').length;

        return {
            employeeCount: totalEmployees.toLocaleString(),
            attendance: attPct,
            leaves: `${pendingLeaves} New`,
            loans: `${activeLoans} EMIs`,
            tasks: `${pendingTasks}`,
        };
    }, [empData, punchData, leavesData, loansData, tasksData, activeBranchId]);

    const employeeLeavesRemaining = useMemo(() => {
        if (leaveBalanceData?.data?.totalRemaining!== undefined) {
            return `${leaveBalanceData.data.totalRemaining} Days`;
        }
        return '19 Days';
    }, [leaveBalanceData]);

    const employeePendingTasksCount = useMemo(() => {
        if (tasksData?.data) {
            const count = tasksData.data.filter((t: any) => t.status!== 'Completed').length;
            return `${count} Tasks`;
        }
        return '3 Tasks';
    }, [tasksData]);

    const closeSidebar = () => {
        const windowWidth = window.innerWidth;
        const body = document.body;

        if (windowWidth < 992) {
            body.classList.remove("sidebar-open");
            body.classList.add("sidebar-close");
        }
    };

    const toggleProfile = () => {
        setIsProfileOpen(!isProfileOpen);
    };

    const handleLogout = () => {
        dispatch(logout());
        dispatch(apiSlice.util.resetApiState());
        navigate('/auth/signin', { replace: true });
    };

    return (
        <div className="adminuiux-sidebar shadow-sm worksync-sidebar">
            <div className="adminuiux-sidebar-inner d-flex flex-column h-100">
                {/* Header User Badge */}
                <div className="px-3 not-iconic mt-2">
                    <div className="row gx-3 align-items-center">
                        <div className="col align-self-center menu-name">
                            <span className="badge rounded-pill px-2 py-1 small fw-semibold" style={{
                                background: isEmployee ? 'rgba(16, 185, 129, 0.15)' : 'rgba(124, 58, 237, 0.15)',
                                color: isEmployee ? '#10B981' : '#7C3AED',
                                border: `1px solid ${isEmployee ? 'rgba(16, 185, 129, 0.3)' : 'rgba(124, 58, 237, 0.3)'}`
                            }}>
                                <i className={`bi ${isEmployee ? 'bi-person-badge' : 'bi-shield-check'} me-1`}></i>
                                {currentUser?.role ? currentUser.role.replace('_', ' ').toUpperCase() : 'GUEST'}
                            </span>
                        </div>
                        <div className="col-auto">
                            <button
                                className={`btn btn-link btn-square ${isProfileOpen ? '' : 'collapsed'}`}
                                onClick={toggleProfile}
                                aria-expanded={isProfileOpen}
                                aria-controls="usersidebarprofile"
                                type="button"
                                title="View Profile"
                            >
                                <i className="bi bi-person-circle fs-5 text-purple-600"></i>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Collapsible User Profile Card */}
                <div className={`text-center not-iconic collapse ${isProfileOpen ? 'show' : ''}`} id="usersidebarprofile">
                    <div className="p-3 mx-2 my-2 rounded-4 text-center position-relative overflow-hidden shadow-sm" style={{
                        background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08), rgba(99, 102, 241, 0.08))',
                        border: '1px solid rgba(124, 58, 237, 0.2)'
                    }}>
                        <div className="avatar avatar-70 rounded-circle shadow-sm mb-2 mx-auto border border-2 border-purple-500 overflow-hidden">
                            <img
                                src={currentUser?.avatarUrl || '/assets/img/modern-ai-image/user-4.jpg'}
                                alt=""
                                className="w-100 h-100 object-fit-cover"
                            />
                        </div>
                        <h6 className="mb-0 fw-bold">{currentUser?.name || 'Administrator'}</h6>
                        <p className="text-secondary small mb-1" style={{ fontSize: '11px' }}>{currentUser?.designation || 'Specialist'}</p>
                        <span
                            className={`badge rounded-pill px-2.5 py-1 fw-bold ${isEmployee ? 'employee-branch-badge' : ''}`}
                            style={{
                                fontSize: '11px',
                               ...(isEmployee ? {} : {
                                    background: 'rgba(124, 58, 237, 0.15)',
                                    color: '#6D28D9',
                                    border: '1px solid rgba(124, 58, 237, 0.3)'
                                })
                            }}
                        >
                            {currentUser?.employeeCode || 'EMP-1027'} &bull; {activeBranch.city}
                        </span>
                        <div className="mt-2 pt-2 border-top">
                            <button className="btn btn-sm btn-outline-danger w-100 py-1" onClick={handleLogout}>
                                <i className="bi bi-power me-1"></i> Sign Out
                            </button>
                        </div>
                    </div>
                </div>

                {/* Section Title */}
                <div className="px-3 not-iconic mt-3 mb-1 pt-2">
                    <p className="text-uppercase small fw-bold text-secondary mb-0" style={{ fontSize: '10.5px', letterSpacing: '0.8px' }}>
                        {isEmployee ? 'Employee Self-Service' : 'Enterprise Workforce Management'}
                    </p>
                </div>

                {/* Navigation Menu Links */}
                <ul
                    className="nav flex-column menu-active-line flex-grow-1"
                    style={{ minHeight: 0, overflowY: 'auto', overflowX: 'hidden', flexWrap: 'nowrap' }}
                >
                    {/* ====== ADMIN / MANAGER NAVIGATION ====== */}
                    {!isEmployee && (
                        <>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/dashboard" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-speedometer2 text-purple-600"></i>
                                    <div className="col menu-name">Dashboard &amp; Analytics</div>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/company/management" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-people-fill text-indigo-600"></i>
                                    <div className="col menu-name">Employees Directory</div>
                                    <span className="sidebar-badge sidebar-badge-purple">{branchMetrics.employeeCount}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/company/user-roles" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-clock-history text-emerald-600"></i>
                                    <div className="col menu-name">Daily Attendance &amp; Punch</div>
                                    <span className="sidebar-badge sidebar-badge-green">{branchMetrics.attendance}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/company/leaves" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-calendar2-check-fill text-amber-500"></i>
                                    <div className="col menu-name">Leave Approvals</div>
                                    <span className="sidebar-badge sidebar-badge-amber">{branchMetrics.leaves}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/company/loans" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-cash-coin text-pink-600"></i>
                                    <div className="col menu-name">Loans &amp; Advances</div>
                                    <span className="sidebar-badge sidebar-badge-pink">{branchMetrics.loans}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/project/dashboard" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-kanban-fill text-blue-600"></i>
                                    <div className="col menu-name">Tasks &amp; Projects</div>
                                    <span className="sidebar-badge sidebar-badge-blue">{branchMetrics.tasks}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/finance/dashboard" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-wallet2 text-success"></i>
                                    <div className="col menu-name">Payroll &amp; Salaries</div>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/company/profile" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-buildings text-cyan-600"></i>
                                    <div className="col menu-name">{isBranchAdmin ? 'My Branch Profile' : 'Organization & Branches'}</div>
                                </NavLink>
                            </li>
                        </>
                    )}

                    {/* ====== EMPLOYEE SELF-SERVICE NAVIGATION ====== */}
                    {isEmployee && (
                        <>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/dashboard" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-house-door-fill text-emerald-600"></i>
                                    <div className="col menu-name">My Work Desk</div>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/attendance" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-stopwatch-fill text-indigo-600"></i>
                                    <div className="col menu-name">Live Punch Clock</div>
                                    <span className="sidebar-badge sidebar-badge-green">Clock In</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/leaves" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-airplane-engines text-amber-500"></i>
                                    <div className="col menu-name">My Leaves &amp; Quotas</div>
                                    <span className="sidebar-badge sidebar-badge-amber">{employeeLeavesRemaining}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/loans" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-cash-stack text-pink-600"></i>
                                    <div className="col menu-name">Apply Loan / Advance</div>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/tasks" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-check2-circle text-blue-600"></i>
                                    <div className="col menu-name">My Assigned Tasks</div>
                                    <span className="sidebar-badge sidebar-badge-blue">{employeePendingTasksCount}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/payslips" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-file-earmark-pdf-fill text-danger"></i>
                                    <div className="col menu-name">My Payslips (PDF)</div>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/holidays" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-calendar3 text-teal-600"></i>
                                    <div className="col menu-name">Holiday Calendar</div>
                                </NavLink>
                            </li>
                        </>
                    )}

                    {/* Branch Admin Personal Self-Service (Own Punch, Leaves, Loans, Payslips) */}
                    {isBranchAdmin && (
                        <>
                            <li className="nav-item mt-2 pt-2 border-top">
                                <span className="px-3 text-secondary fw-bold text-uppercase d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                    My Self-Service
                                </span>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/attendance" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-stopwatch-fill text-indigo-600"></i>
                                    <div className="col menu-name">My Punch Clock</div>
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/leaves" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-airplane-engines text-amber-500"></i>
                                    <div className="col menu-name">My Leaves</div>
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/loans" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-cash-stack text-pink-600"></i>
                                    <div className="col menu-name">My Loans</div>
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/portal/payslips" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-file-earmark-pdf-fill text-danger"></i>
                                    <div className="col menu-name">My Payslips</div>
                                </NavLink>
                            </li>
                        </>
                    )}

                    {/* Shared Settings & Holiday Calendar */}
                    {!isEmployee && (
                        <>
                            <li className="nav-item mt-2 pt-2 border-top">
                                <NavLink className="nav-link" to="/portal/holidays" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-calendar3 text-teal-600"></i>
                                    <div className="col menu-name">Holiday Calendar</div>
                                </NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/app/account-settings" onClick={closeSidebar}>
                                    <i className="menu-icon bi bi-gear-wide-connected text-primary"></i>
                                    <div className="col menu-name">Security &amp; Settings</div>
                                </NavLink>
                            </li>
                        </>
                    )}
                    <li className={`nav-item ${isEmployee ? 'mt-2 pt-2 border-top' : ''}`}>
                        <NavLink className="nav-link" to="/app/profile-professional" onClick={closeSidebar}>
                            <i className="menu-icon bi bi-person-badge text-purple-600"></i>
                            <div className="col menu-name">My Profile</div>
                        </NavLink>
                    </li>
                </ul>

                {/* Bottom Active Branch Pill Widget */}
                <div className="p-3 not-iconic mt-auto">
                    {isBranchAdmin ? (
                        <div className="p-3 rounded-4 shadow-sm" style={{
                            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(5, 150, 105, 0.12))',
                            border: '1px solid rgba(16, 185, 129, 0.35)'
                        }}>
                            <div className="d-flex align-items-center justify-content-between mb-1.5">
                                <span className="small fw-semibold text-success" style={{ fontSize: '11px' }}>Assigned Branch</span>
                                <span className="branch-pill-badge" style={{ background: '#059669' }}>{activeBranch.code}</span>
                            </div>
                            <p className="mb-1 fw-bold text-truncate small text-body d-flex align-items-center gap-1" style={{ fontSize: '12px' }}>
                                <i className="bi bi-building-lock text-success"></i>
                                <span className="text-truncate">{activeBranch.name}</span>
                            </p>
                            <span className="badge bg-success-subtle text-success small rounded-pill px-2 py-0.5" style={{ fontSize: '9.5px', letterSpacing: '0.3px' }}>
                                🔒 Branch-Locked Scope
                            </span>
                        </div>
                    ) : (
                        <div className="p-3 rounded-4 shadow-sm" style={{
                            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.12), rgba(99, 102, 241, 0.12))',
                            border: '1px solid rgba(124, 58, 237, 0.28)'
                        }}>
                            <div className="d-flex align-items-center justify-content-between mb-1.5">
                                <span className="small fw-semibold text-secondary" style={{ fontSize: '11px' }}>Current Branch</span>
                                <span className="branch-pill-badge">{activeBranch.code}</span>
                            </div>
                            <p className="mb-0 fw-bold text-truncate small text-body d-flex align-items-center gap-1" style={{ fontSize: '12px' }}>
                                <i className="bi bi-geo-alt-fill text-purple-600"></i>
                                <span className="text-truncate">{activeBranch.name}</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Custom Sidebar Hover, Badges & Active Transitions */}
            <style>{`
                .worksync-sidebar .adminuiux-sidebar-inner {
                    padding-top: 0.5rem;
                    padding-bottom: 0.75rem;
                    height: 100%;
                    overflow: hidden;
                }
                .worksync-sidebar .nav-link {
                    border-radius: 10px;
                    margin: 1.5px 8px;
                    padding: 7px 12px;
                    font-size: 13px;
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                    color: inherit;
                    display: flex;
                    align-items: center;
                }
                /* Soft light tint initially, deep rich purple/indigo on hover and active */
                .worksync-sidebar .nav-link:hover {
                    background: rgba(124, 58, 237, 0.1) !important;
                    color: #7C3AED !important;
                    transform: translateX(4px);
                }
                .worksync-sidebar .nav-link.active {
                    background: linear-gradient(135deg, #7C3AED 0%, #6366F1 100%) !important;
                    color: #ffffff !important;
                    box-shadow: 0 6px 18px rgba(124, 58, 237, 0.35);
                }
                .worksync-sidebar .nav-link.active .menu-icon,
                .worksync-sidebar .nav-link.active .menu-name {
                    color: #ffffff !important;
                }

                /* Vivid, High-Contrast Sidebar Badges */
                .worksync-sidebar .sidebar-badge {
                    font-size: 10.5px !important;
                    font-weight: 700 !important;
                    padding: 2.5px 8.5px !important;
                    border-radius: 20px !important;
                    letter-spacing: 0.3px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    line-height: 1.2;
                    flex-shrink: 0;
                    margin-left: auto;
                }

                /* Purple Pill (Employees) */
                .worksync-sidebar .sidebar-badge-purple {
                    background-color: #EDE9FE !important;
                    color: #6D28D9 !important;
                    border: 1px solid #DDD6FE !important;
                }

                /* Emerald Green Pill (Attendance) */
                .worksync-sidebar .sidebar-badge-green {
                    background-color: #D1FAE5 !important;
                    color: #047857 !important;
                    border: 1px solid #A7F3D0 !important;
                }

                /* Amber Orange Pill (Leaves) */
                .worksync-sidebar .sidebar-badge-amber {
                    background-color: #FEF3C7 !important;
                    color: #B45309 !important;
                    border: 1px solid #FDE68A !important;
                }

                /* Pink Pill (Loans) */
                .worksync-sidebar .sidebar-badge-pink {
                    background-color: #FCE7F3 !important;
                    color: #BE185D !important;
                    border: 1px solid #FBCFE8 !important;
                }

                /* Blue Pill (Tasks) */
                .worksync-sidebar .sidebar-badge-blue {
                    background-color: #DBEAFE !important;
                    color: #1D4ED8 !important;
                    border: 1px solid #BFDBFE !important;
                }

                /* Dark mode vibrant contrast */
                [data-bs-theme="dark"] .worksync-sidebar .sidebar-badge-purple {
                    background-color: rgba(109, 40, 217, 0.35) !important;
                    color: #DDD6FE !important;
                    border: 1px solid rgba(139, 92, 246, 0.5) !important;
                }
                [data-bs-theme="dark"] .worksync-sidebar .sidebar-badge-green {
                    background-color: rgba(4, 120, 87, 0.35) !important;
                    color: #A7F3D0 !important;
                    border: 1px solid rgba(16, 185, 129, 0.5) !important;
                }
                [data-bs-theme="dark"] .worksync-sidebar .sidebar-badge-amber {
                    background-color: rgba(180, 83, 9, 0.35) !important;
                    color: #FDE68A !important;
                    border: 1px solid rgba(245, 158, 11, 0.5) !important;
                }
                [data-bs-theme="dark"] .worksync-sidebar .sidebar-badge-pink {
                    background-color: rgba(190, 24, 93, 0.35) !important;
                    color: #FBCFE8 !important;
                    border: 1px solid rgba(236, 72, 153, 0.5) !important;
                }
                [data-bs-theme="dark"] .worksync-sidebar .sidebar-badge-blue {
                    background-color: rgba(29, 78, 216, 0.35) !important;
                    color: #BFDBFE !important;
                    border: 1px solid rgba(59, 130, 246, 0.5) !important;
                }

                /* When Nav Item is ACTIVE, badge flips to clean high-contrast translucent white */
                .worksync-sidebar .nav-link.active .sidebar-badge {
                    background-color: rgba(255, 255, 255, 0.25) !important;
                    color: #ffffff !important;
                    border: 1px solid rgba(255, 255, 255, 0.45) !important;
                    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15) !important;
                }

                /* Bottom Current Branch Pill Badge */
                .worksync-sidebar .branch-pill-badge {
                    background-color: #6D28D9 !important;
                    color: #FFFFFF !important;
                    font-size: 10.5px !important;
                    font-weight: 700 !important;
                    padding: 3px 9px !important;
                    border-radius: 999px !important;
                    box-shadow: 0 2px 6px rgba(109, 40, 217, 0.35) !important;
                    letter-spacing: 0.4px;
                    display: inline-flex;
                    align-items: center;
                }
            `}</style>
        </div>
    );
};

export default Sidebar;
