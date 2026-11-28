import React from 'react';

const ContactUs: React.FC = () => {
    return (
        <>
            {/* content */}
            <div className="container mt-3" id="main-content">
                {/* get in touch with us form */}
                <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                    <div className="row gx-0">
                        <div className="col-12 col-md-4 col-lg-5 col-xl-6 ">
                            <figure className="h-100 mb-0 coverimg ">
                                <img src={asset('assets/img/modern-ai-image/pet-1.jpg')} alt="" />
                            </figure>
                        </div>
                        <div className="col-12 col-md-8 col-lg-7 col-xl-6 px-xl-4">
                            <div className="card-body py-4 py-lg-5">
                                <div className="text-center mb-3 mb-lg-4">
                                    <h2><span className="text-gradient">Get in touch</span> with us</h2>
                                    <p className="text-secondary">Contact us now, we will be back to you as soon as possible</p>
                                </div>
                                <div className="row mx-0">
                                    <div className="col-12 col-md-6 mb-2">
                                        <div className="form-group mb-3 position-relative check-valid">
                                            <div className="input-group input-group-lg">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-person"></i></span>
                                                <div className="form-floating">
                                                    <input type="text" placeholder="First Name" value="Max" required className="form-control" />
                                                    <label>First Name</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data </div>
                                    </div>
                                    <div className="col-12 col-md-6 mb-2">
                                        <div className="form-group mb-3 position-relative check-valid">
                                            <div className="input-group input-group-lg">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-person"></i></span>
                                                <div className="form-floating">
                                                    <input type="text" placeholder="Last Name" value="Johnson" required className="form-control" />
                                                    <label>last Name</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data </div>
                                    </div>

                                    <div className="col-12 col-md-12 mb-2">
                                        <div className="form-group mb-3 position-relative check-valid">
                                            <div className="input-group input-group-lg">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-envelope"></i></span>
                                                <div className="form-floating">
                                                    <input type="email" placeholder="Email Address" required className="form-control" />
                                                    <label>Email Address</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data </div>
                                    </div>

                                    <div className="col-12 col-md-12 mb-2">
                                        <div className="form-group mb-3 position-relative check-valid">
                                            <div className="input-group input-group-lg">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-chat-right-text"></i></span>
                                                <div className="form-floating">
                                                    <textarea placeholder="Message" className="form-control h-auto" rows={4}></textarea>
                                                    <label>Message</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data </div>
                                    </div>

                                </div>
                                <div className="text-center">
                                    <button type="button" className="btn btn-outline-theme">Submit Message</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* quick connect links */}
                <div className="row gx-3 gx-lg-4 justify-content-center text-center mb-3 mb-lg-4">
                    <div className="col-12 col-md-8 col-lg-7 col-xl-7 py-3">
                        <h4>There are other ways to get out from all other your trouble to simplify your view and remove confusion.</h4>
                        <p className="text-secondary">Its possible human made mistakes and possibly we may missed it. We are happy to assist you as well as upgrade our system. Do let us know your query, concern and feedback.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-4 col-lg-4">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body p-4">
                                <div className="avatar avatar-80 bg-theme-1-subtle text-theme-1 rounded-circle d-block mx-auto mb-3">
                                    <i className="bi bi-person-video3 h2 align-middle"></i><br />
                                </div>
                                <h4>Schedule a Demo</h4>
                                <p className="text-secondary">Get details of features and quick look on how it works. Schedule a demo now.</p>
                                <button className="btn btn-link">Book Demo</button>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-4 col-lg-4">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body p-4">
                                <div className="avatar avatar-80 bg-theme-1-subtle text-theme-1 rounded-circle d-block mx-auto mb-3">
                                    <i className="bi bi-chat-right-dots h2 align-middle"></i>
                                </div>
                                <h4>Communicate</h4>
                                <p className="text-secondary">You have live assistant with whom you can share your concern & get answered quickly.</p>
                                <button className="btn btn-link">Start Chat</button>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-4 col-lg-4">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body p-4">
                                <div className="avatar avatar-80 bg-theme-1-subtle text-theme-1 rounded-circle d-block mx-auto mb-3">
                                    <i className="bi bi-life-preserver h2 align-middle"></i>
                                </div>
                                <h4>Get Support</h4>
                                <p className="text-secondary">Connect with our expert by submitting details with photos and documents.</p>
                                <button className="btn btn-link">Raise Ticket</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* email communication */}
                <div className="row gx-3 gx-lg-4 justify-content-center">
                    <div className="col-12 col-md-6 col-xl-4 text-md-end mb-3 mb-lg-4">
                        <h5>Technical problem</h5>
                        <p className="text-mute">If you have any type of technical challenges and would like to get help from us please drop an email at <a href="mailto:info@adminuiux.coms">tech@adminuiux.coms</a>
                        </p>
                    </div>
                    <div className="col-12 col-md-6 col-xl-4 mb-3 mb-lg-4">
                        <h5>General Support</h5>
                        <p className="text-mute">If you have any type of challenges regarding products and would like to get help from us please drop an email at <a href="mailto:info@adminuiux.coms">sales@adminuiux.coms</a>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ContactUs;
