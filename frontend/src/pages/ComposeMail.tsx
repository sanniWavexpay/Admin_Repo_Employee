import React from 'react';
import { useNavigate } from 'react-router-dom';

const ComposeMail: React.FC = () => {
    const navigate = useNavigate();

    return (
        <>
            <div className="container-fluid py-3">
                <div className="row gx-3 gx-lg-4 align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Compose Mail</h5>
                        <p className="text-secondary small">Send a new message</p>
                    </div>
                </div>
            </div>

            <div className="container mt-3" id="main-content">
                <div className="card adminuiux-card">
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label">To</label>
                            <input type="email" className="form-control" placeholder="recipient@example.com" />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Subject</label>
                            <input type="text" className="form-control" placeholder="Email subject" />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Message</label>
                            <textarea className="form-control" rows={10} placeholder="Type your message here..."></textarea>
                        </div>
                        <div className="d-flex gap-2">
                            <button className="btn btn-theme">Send</button>
                            <button className="btn btn-outline-secondary" onClick={() => navigate('/app/inbox')}>Cancel</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ComposeMail;
