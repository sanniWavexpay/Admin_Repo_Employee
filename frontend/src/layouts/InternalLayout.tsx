import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../store';
import MainHeader from '../components/MainHeader';
import Sidebar from '../components/Sidebar';
import MainFooter from '../components/MainFooter';
import Theming from '../components/Theming';
import Notification from '../components/Notification';
import AttendanceAlarmMonitor from '../components/AttendanceAlarmMonitor';

const InternalLayout: React.FC = () => {
    const location = useLocation();
    const { isAuthenticated, token, user } = useAppSelector((state) => state.auth);
    const storedToken = localStorage.getItem('worksync_token');
    const [routeAnimKey, setRouteAnimKey] = useState(0);

    useEffect(() => {
        setRouteAnimKey((k) => k + 1);
    }, [location.pathname]);

    // Strict Layout Guard: Immediately bounce unauthenticated sessions
    if (!isAuthenticated ||!token ||!user ||!storedToken) {
        return <Navigate to="/auth/signin" state={{ from: location }} replace />;
    }

    const isStandaloneGuide = location.pathname === '/app/admin-guide';

    const adjustPadding = () => {
        const headerElement = (document.querySelector(".adminuiux-header .navbar") || document.querySelector(".adminuiux-header")) as HTMLElement;
        const sidebarPadding = document.querySelector(".adminuiux-sidebar") as HTMLElement;
        const contentPadding = document.querySelector(".adminuiux-content") as HTMLElement;

        if (headerElement && contentPadding) {
            const headerHeight = headerElement.offsetHeight || 64;
            contentPadding.style.paddingTop = `${headerHeight}px`;
            if (sidebarPadding) {
                sidebarPadding.style.paddingTop = `${headerHeight}px`;
            }
        }

        const footerMobileElement = document.querySelector(".adminuiux-mobile-footer") as HTMLElement;
        if (footerMobileElement) {
            const footerMobileHeight = footerMobileElement.offsetHeight;
            document.body.style.paddingBottom = `calc(${footerMobileHeight}px + 10px + env(safe-area-inset-bottom) )`;
        } else {
            document.body.style.paddingBottom = "0";
        }
    };

    useEffect(() => {
        adjustPadding();
        const t = window.setTimeout(adjustPadding, 60);
        window.addEventListener('resize', adjustPadding);

        const onScroll = () => {
            const headerElement = document.querySelector(".adminuiux-header");
            if (headerElement) {
                if (window.pageYOffset > 30) {
                    headerElement.classList.add("active");
                } else {
                    headerElement.classList.remove("active");
                }
            }
        };
        window.addEventListener('scroll', onScroll);

        return () => {
            window.clearTimeout(t);
            window.removeEventListener('resize', adjustPadding);
            window.removeEventListener('scroll', onScroll);
        };
    }, [location.pathname]);

    const contentClick = () => {
        const windowWidth = window.innerWidth;
        const body = document.body;

        if (windowWidth < 992) {
            body.classList.remove("sidebar-open");
            body.classList.add("sidebar-close");
        }
    };

    return (

        <>
            {/* Top route-change & page-reload progress bar */}
            {routeAnimKey > 0 && <div key={routeAnimKey} className="ws-route-progress" />}

            {/* header */}
            <div className="adminuiux-header inner-page">
                <MainHeader />
            </div>

            <div className="adminuiux-wrap">
                {/* Hide main dashboard sidebar on standalone System Guide so it gets full 3-column docs width */}
                {!isStandaloneGuide && <Sidebar />}
                {/* page content */}
                <main
                    className={`adminuiux-content${isStandaloneGuide ? '' : ' has-sidebar'}`}
                    style={isStandaloneGuide ? { paddingLeft: 0, width: '100%' } : undefined}
                    onClick={contentClick}
                >
                    <Outlet />
                </main>
            </div>

            {/* color change pallette */}
            <div className="offcanvas offcanvas-end shadow border-0 width-280" tabIndex={-1} id="theming" data-bs-scroll="true" data-bs-backdrop="false" aria-labelledby="theminglabel">
                <Theming />
            </div>

            {/* notification offcanvas sidebar - generous comfortable width */}
            <div className="offcanvas offcanvas-end shadow border-0" style={{ width: '420px', maxWidth: '94vw' }} tabIndex={-1} id="notification" data-bs-scroll="true" data-bs-backdrop="false" aria-labelledby="notificationlabel">
                <Notification />
            </div>

            {/* standard footer (hidden on standalone full-viewport System Guide) */}
            {!isStandaloneGuide && <MainFooter />}

            {/* 10-min Punch-In Reminder Alarm (for unpunched Employee & Branch Admin) */}
            <AttendanceAlarmMonitor />
        </>
    );
};

export default InternalLayout;
