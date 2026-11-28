import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AuthHeader from '../components/AuthHeader';
import AuthFooter from '../components/AuthFooter';

const AuthLayout: React.FC = () => {
    useEffect(() => {
        // Ensure body has dark theme while on auth pages so light-theme global headings never override text to black
        const prevTheme = document.body.getAttribute('data-bs-theme');
        document.body.setAttribute('data-bs-theme', 'dark');
        document.body.classList.add('auth-theme-dark');

        return () => {
            if (prevTheme) {
                document.body.setAttribute('data-bs-theme', prevTheme);
            } else {
                document.body.removeAttribute('data-bs-theme');
            }
            document.body.classList.remove('auth-theme-dark');
        };
    }, []);

    return (
        <div 
            className="auth-layout-root d-flex flex-column vh-100 overflow-hidden" 
            data-bs-theme="dark"
            style={{ background: 'radial-gradient(ellipse at 50% -10%, #312e81 0%, #1e1b4b 35%, #0f172a 75%, #020617 100%)' }}
        >
            {/* Slim Seamless Translucent Header */}
            <header className="z-index-5 flex-shrink-0" style={{ background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(167, 139, 250, 0.18)' }}>
                <AuthHeader />
            </header>

            {/* Main Content Area - perfectly centered, zero scroll */}
            <main className="flex-grow-1 d-flex align-items-center justify-content-center overflow-hidden position-relative">
                <Outlet />
            </main>

            {/* Slim Seamless Footer */}
            <footer className="flex-shrink-0 z-index-1 py-1.5" style={{ background: 'rgba(2, 6, 23, 0.65)', borderTop: '1px solid rgba(167, 139, 250, 0.12)' }}>
                <AuthFooter />
            </footer>
        </div>
    );
};

export default AuthLayout;
