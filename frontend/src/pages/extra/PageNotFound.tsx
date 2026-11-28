import React from 'react';
import { Link } from 'react-router-dom';

const PageNotFound: React.FC = () => {
    return (
        <div className="container-fluid mt-3" id="main-content">
            <div className="card adminuiux-card border-0 height-dynamic position-relative overflow-hidden bg-theme-1 theme-red" style={{ '--h-dynamic': 'calc(100vh - 2rem)' } as React.CSSProperties}>
                <video muted autoPlay loop className="m-0 position-absolute start-50 top-50 translate-middle w-100 coverimg opacity-50 d-block">
                    <source src={asset('/assets/img/adminux/video-4.mp4')} type="video/mp4" />
                </video>
                <div className="card-body z-index-1">
                    <div className="row align-items-center justify-content-center text-center text-white h-100">
                        <div className="col-auto">
                            <h1 className="fw-bold" style={{ fontSize: '140px' }}>4<i className="bi bi-wrench-adjustable-circle mx-2"></i>4</h1>
                            <h2 className="fw-bold mb-0">Something went wrong!</h2>
                            <h5 className="">Link is broken or page removed</h5>
                            <p className="small opacity-75">The page doesn't exist or removed.<br />Please check url or we suggest to go back home</p>

                            <Link to="/app/dashboard" className="btn btn-light">Back to home <i className="bi bi-arrow-right"></i></Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PageNotFound;
