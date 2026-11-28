import React, { useEffect, useState } from 'react';

const MainFooter: React.FC = () => {
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            if (window.pageYOffset > 100) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };

        window.addEventListener('scroll', onScroll);

        return () => {
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            {/* Clean Minimal WorkSync Enterprise Footer */}
            <footer className="adminuiux-footer has-adminuiux-sidebar mt-auto py-3 border-top">
                <div className="container-fluid px-3 px-md-4">
                    <div className="row align-items-center justify-content-between g-2">
                        <div className="col-12 col-md-auto text-center text-md-start">
                            <span className="small text-secondary strict-nowrap">
                                Copyright &copy; 2026 <strong className="text-body">WorkSync Enterprise HRMS</strong> &bull; Multi-Branch &amp; Role-Based Platform
                            </span>
                        </div>
                        <div className="col-12 col-md-auto text-center text-md-end">
                            <span className="small text-secondary strict-nowrap">
                                <i className="bi bi-shield-check text-success me-1"></i> System Online &bull; v2.4.0
                            </span>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Quick Theming & Back-to-Top Floating Buttons */}
            <div className="position-fixed bottom-0 end-0 m-3 z-index-5 fixedbuttons" id="fixedbuttons">
                <button
                    className="btn btn-square btn-theme shadow rounded-circle"
                    type="button"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#theming"
                    aria-controls="theming"
                    title="Change Theme & Mode"
                >
                    <i className="bi bi-palette"></i>
                </button>
                <br />
                {showScrollTop && (
                    <button
                        onClick={scrollToTop}
                        className="btn btn-theme btn-square shadow mt-2 rounded-circle theme-black"
                        title="Scroll to Top"
                    >
                        <i className="bi bi-arrow-up"></i>
                    </button>
                )}
            </div>
        </>
    );
};

export default MainFooter;
