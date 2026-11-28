import React from 'react';

const PrivacyPolicy: React.FC = () => {
    return (
        <>
            <div className="container-fluid py-3">
                <div className="row gx-3 gx-lg-4 align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Privacy Policy</h5>
                        <p className="text-secondary small">Our privacy policy</p>
                    </div>
                </div>
            </div>

            <div className="container mt-3" id="main-content">
                <div className="card adminuiux-card">
                    <div className="card-body">
                        <h6>Privacy Policy</h6>
                        <p className="text-secondary">Privacy policy content will be displayed here.</p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PrivacyPolicy;
