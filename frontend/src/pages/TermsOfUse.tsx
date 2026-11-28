import React from 'react';

const TermsOfUse: React.FC = () => {
    return (
        <>
            <div className="container-fluid py-3">
                <div className="row gx-3 gx-lg-4 align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Terms of Use</h5>
                        <p className="text-secondary small">Our terms and conditions</p>
                    </div>
                </div>
            </div>

            <div className="container mt-3" id="main-content">
                <div className="card adminuiux-card">
                    <div className="card-body">
                        <h6>Terms of Use</h6>
                        <p className="text-secondary">Terms of use content will be displayed here.</p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default TermsOfUse;
