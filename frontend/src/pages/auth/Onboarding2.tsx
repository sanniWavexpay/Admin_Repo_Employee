import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';


const Onboarding2: React.FC = () => {
    const navigate = useNavigate();
    const [timer, setTimer] = useState(10);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prevTimer) => {
                if (prevTimer <= 1) {
                    clearInterval(interval);
                    navigate('/app/dashboard'); // Redirect to dashboard
                    return 0;
                }
                return prevTimer - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [navigate]);

    return (
        <div className="row gx-3 gx-lg-4 justify-content-center minheight-dynamic" style={{ '--mih-dynamic': `calc(100vh - 145px - env(safe-area-inset-bottom) - env(safe-area-inset-top))` } as React.CSSProperties}>
            <div className="col-12 col-md-11 col-lg-10 col-xl-9 col-xxl-8 maxwidth-dynamic" style={{ '--mw-dynamic': '1000px' } as React.CSSProperties}>
                <div className="row gx-3 gx-lg-4 h-100 py-3 px-md-3 align-items-center">
                    <div className="col-12">
                        <div className="card adminuiux-card">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                    </div>
                                    <div className="col-auto mx-auto align-self-center text-center">
                                        <a className="navbar-brand d-block vm" >
                                            <div className="row gx-3">
                                                <div className="col-auto"><img src={asset('assets/img/logo-512.png')} className="avatar avatar-50 rounded-circle" alt="" /></div>
                                                < div className="col align-self-center" >
                                                    <h5 className="mb-0">AdminUX</h5>
                                                    <p className="small text-secondary">Admin App UI</p>
                                                </div>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                {/* content */}
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-12 col-md-6 text-left position-relative d-none d-md-block">
                                        <img src={asset('assets/img/adminux/onboardingsummary.png')} alt="" className="mw-100" />
                                    </div>
                                    <div className="col-12 col-md-6 align-self-center p-4 p-lg-5">
                                        <h2 className="text-theme-1">Thank you!</h2>
                                        <h4 className="mb-3 mb-lg-4">Taking you to the Dashboard</h4>
                                        <p className="text-secondary mb-3 mb-lg-4">You have done smart selection for your project. You can now customize color scheme, font, sidebar, header style and content styles from our creative customizer from dashboard inner pages. You can skip waiting by <a onClick={(e) => { e.preventDefault(); navigate('/'); }} id="redirecttolink">Clicking Here</a></p>
                                    </div>
                                </div>
                                {/* content ends */}
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3">
                                    <div className="col-auto align-self-center">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" id="userimage" />
                                                </div>
                                            </div>
                                            <div className="col ps-0 align-self-center">
                                                <p className="mb-0 text-theme-1" id="usernamedisplay">AdminUIUX</p>
                                                <p className="small text-secondary">United States</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col align-self-center">

                                    </div>
                                    <div className="col-auto">
                                        <div className="row gx-3 text-end">
                                            <div className="col align-self-center">
                                                <p className="mb-0"><a onClick={(e) => { e.preventDefault(); navigate('/'); }} className="style-none text-theme-1">Please wait</a></p>
                                                <p className="small text-secondary">Preparing greatest...</p>
                                            </div>
                                            <div className="col-auto align-self-center">
                                                {/* waiting loader */}
                                                <div className="d-block z-index-0 position-relative">
                                                    <div className="loader8 d-block mx-auto z-index-0"> </div>
                                                    <p className="position-absolute start-50 top-50 translate-middle small text-secondary text-center z-index-1" id="timer">0:{timer < 10 ? `0${timer}` : timer}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding2;
