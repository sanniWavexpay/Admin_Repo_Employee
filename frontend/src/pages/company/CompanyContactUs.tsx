// Company pages
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


const CompanyContactUs: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Contact us</h5>
                        <p className="text-secondary small">Do let your customer can communicate with you</p>
                    </div>
                    <div className="col-12 col-sm-auto order-3 order-sm-2">
                        <DateRangePicker />
                    </div>
                    <div className="col-auto ps-0 position-relative order-2 order-sm-3 mb-3 mb-sm-0">
                        <div className="dropdown d-inline-block">
                            <a className="btn btn-link btn-square no-caret dropdown-toggle" role="button" id="filterintitle" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                <i className="bi bi-filter"></i>
                            </a>
                            <div className="dropdown-menu width-300" aria-labelledby="filterintitle">
                                <div className="p-1 mb-2">
                                    <div className="input-group input-group-md rounded" style={{ "--mw-dynamic": "232px" } as React.CSSProperties}>
                                        <span className="input-group-text text-theme-1"><i className="bi bi-box"></i></span>
                                        <select className="form-control choices" id="titltfilterlist" defaultValue={["New York", "London"]} multiple={true}>
                                            <option value="San Francisco">San Francisco</option>
                                            <option value="New York">New York</option>
                                            <option value="London">London</option>
                                            <option value="Chicago">Chicago</option>
                                            <option value="India" >India</option>
                                            <option value="Sydney">Sydney</option>
                                            <option value="Seattle">Seattle</option>
                                            <option value="Los Angeles">Los Angeles</option>
                                            <option value="Indonesia">Indonesia</option>
                                            <option value="Los Angeles">Los Angeles</option>
                                            <option value="Chicago">Chicago</option>
                                            <option value="India">India</option>
                                        </select>
                                    </div>
                                    <div className="invalid-feedback">You have already selected maximum option allowed. (This is Configurable)</div>
                                </div>
                                <div className="p-1">
                                    <h6 className="mb-0">Orders:</h6>
                                    <p className="text-secondary small">1256 orders last week</p>
                                </div>
                                <ul className="list-group list-group-flush bg-transparent border-0 mb-2">
                                    <li className="list-group-item">
                                        <div className="row gx-3 gx-lg-4">
                                            <div className="col">Online Orders</div>
                                            <div className="col-auto">
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="titleswitch1" />
                                                    <label className="form-check-label" htmlFor="titleswitch1"></label>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 gx-lg-4">
                                            <div className="col">Offline Orders</div>
                                            <div className="col-auto">
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="titleswitch2" defaultChecked />
                                                    <label className="form-check-label" htmlFor="titleswitch2"></label>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                                <div className="p-1">
                                    <div className="row gx-3 gx-lg-4">
                                        <div className="col"><button className="btn btn-link theme-red">Cancel</button></div>
                                        <div className="col-auto">
                                            <button className="btn btn-theme">Save</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Link to="/app/company-help-center" className="btn btn-link btn-square" data-bs-toggle="tooltip" data-bs-placement="top" id="stylise">
                            <i className="bi bi-life-preserver"></i>
                        </Link>
                        <a href="https://1.envato.market/7N7Br" target="_blank" className="btn btn-link btn-square" data-bs-toggle="tooltip" data-bs-placement="top">
                            <span className="bi bi-basket position-relative">
                                <span className="position-absolute top-0 start-100 p-1 bg-danger border border-light rounded-circle">
                                    <span className="visually-hidden">New alerts</span>
                                </span>
                            </span>
                        </a>
                    </div>
                </div>
                <nav aria-label="breadcrumb" className="breadcrumb-theme mt-3 rounded">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item bi"><Link to="/app/dashboard"><i className="bi bi-house-door me-2"></i> AdminUX</Link></li>
                        <li className="breadcrumb-item bi"><Link to="/app/company-profile"> Company</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Contact us</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">

                {/* contact us */}

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xl-8">
                        <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                            <div className="col-12 py-3">
                                <h2>We are <span className="text-gradient">Happy to Help you</span></h2>
                                <p className="text-secondary">Contact us now, we will be back to you as soon as possible</p>
                            </div>
                        </div>
                        {/* other contacts*/}
                        <div className="row gx-3 gx-lg-4 justify-content-center">
                            <div className="col-12 col-md-12 col-xl-6 mb-4 mb-lg-5">
                                <h5>Head Office</h5>
                                <p className="text-secondary">
                                    3778 Golden Street<br />
                                    Miami, Florida, 33179,<br />
                                    United States
                                </p>
                                <p className="text-secondary mb-2"><i className="bi bi-telephone me-1"></i> +1 305-655-59S8</p>
                                <p className="text-secondary"><i className="bi bi-calendar-week me-1"></i> Mon-Fri 9:00 am - 7:00 pm</p>
                            </div>
                            <div className="col-12 col-md-12 col-xl-6 mb-4 mb-lg-5">
                                <h5>Sales</h5>
                                <p className="text-secondary">
                                    3778 Golden Street<br />
                                    Miami, Florida, 33179,<br />
                                    United States
                                </p>
                                <p className="text-secondary mb-2"><i className="bi bi-telephone me-1"></i> +1 305-655-59S8</p>
                                <p className="text-secondary"><i className="bi bi-calendar-week me-1"></i> Mon-Fri 9:00 am - 7:00 pm</p>
                            </div>
                        </div>

                        {/* other contacts*/}
                        <div className="row gx-3 gx-lg-4 justify-content-center">
                            <div className="col-12 col-md-12 col-xl-6 mb-4 mb-lg-5">
                                <p className="h5">Technical problem</p>
                                <p className="text-secondary">If you have any type of technical challenges and would like to get help from us please drop an email at <a href="mailto:info@adminuiux.cos">tech@adminuiux.coms</a></p>
                            </div>
                            <div className="col-12 col-md-12 col-xl-6 mb-4 mb-lg-5">
                                <p className="h5">General Support</p>
                                <p className="text-secondary">If you have any type of challenges regarding products and would like to get help from us please drop an email at <a href="mailto:info@adminuiux.cos">sales@adminuiux.coms</a></p>
                            </div>
                        </div>

                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-12 col-lg-12 mb-2">
                                        <div className="form-group mb-3 position-relative check-valid">
                                            <div className="input-group input-group-lg"><span className="input-group-text text-theme-1"><i className="bi bi-person"></i></span>
                                                <div className="form-floating"><input placeholder="First Name" value="Max" required={true} className="form-control" /> <label>First Name</label></div>
                                                <div className="form-floating"><input placeholder="Last Name" value="Johnson" required={true} className="form-control" /> <label>last Name</label></div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data</div>
                                    </div>
                                    <div className="col-12 col-md-12 mb-2">
                                        <div className="form-group mb-3 position-relative">
                                            <div className="input-group input-group-lg"><span className="input-group-text text-theme-1"><i className="bi bi-envelope"></i></span>
                                                <div className="form-floating"><input type="email" placeholder="Email Address" required={true} className="form-control" /> <label>Email Address</label></div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data</div>
                                    </div>
                                    <div className="col-12 col-lg-12 mb-2">
                                        <div className="form-group mb-3 position-relative">
                                            <div className="input-group input-group-lg"><span className="input-group-text text-theme-1"><i className="bi bi-question-circle"></i></span>
                                                <div className="form-floating"><input placeholder="Subject" value="Johnson" required={true} className="form-control" /> <label>Subject</label></div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data</div>
                                    </div>
                                    <div className="col-12 col-md-12 mb-2">
                                        <div className="form-group mb-3 position-relative check-valid">
                                            <div className="input-group input-group-lg"><span className="input-group-text text-theme-1"><i className="bi bi-chat-right-text"></i></span>
                                                <div className="form-floating"><textarea placeholder="Message" className="form-control h-auto" rows={4}></textarea> <label>Message</label></div>
                                            </div>
                                        </div>
                                        <div className="invalid-feedback mb-3">Add valid data</div>
                                    </div>
                                </div>
                                <div className="text-center">
                                    <button type="button" className="btn btn-lg btn-theme">Submit Message</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* get support and join us */}
                <div className="py-4 py-lg-5 position-relative text-center rounded overflow-hidden mb-3 mb-lg-4 z-index-0 bg-theme-1">
                    <figure className="coverimg h-100 w-100 z-index-0 position-absolute top-0 start-0 m-0 opacity-25">
                        <img src={asset('assets/img/background-image/backgorund-image-3.jpg')} alt="" />
                    </figure>
                    <div className="row gx-3 justify-content-center z-index-1 position-relative">
                        <div className="col-12 col-md-8 col-lg-6">
                            <h4>We are always here</h4>
                            <p className="opacity-75">To help and to guide you!</p>
                        </div>
                    </div>
                </div>

                {/* quick links */}
                <div className="row gx-3 gx-lg-4 justify-content-center">
                    <div className="col-12 col-md-4 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <i className="bi bi-chat-right-dots avatar avatar-60 bg-theme-1-subtle text-theme-1 rounded h5 mb-3"></i><br />
                                <h5 className="mb-1">Communicate</h5>
                                <p className="text-secondary mb-2">You have live assistant with whom you can share your query &amp; get answered.</p>
                                <a className="btn btn-link">Watch Community</a>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-4 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <i className="bi bi-life-preserver avatar avatar-60 bg-theme-1-subtle text-theme-1 rounded h5 mb-3"></i><br />
                                <h5 className="mb-1">Get Support</h5>
                                <p className="text-secondary mb-2">Connect with our expert by submitting details with photos &amp; documents.</p>
                                <a className="btn btn-link">Create Ticket</a>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-4 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <i className="bi bi-person-video3 avatar avatar-60 bg-theme-1-subtle text-theme-1 rounded h5 mb-3"></i><br />
                                <h5 className="mb-1">Schedule a Demo</h5>
                                <p className="text-secondary mb-2">Get details of features and quick look on how it works. Schedule a demo.</p>
                                <a className="btn btn-link">Book Demo</a>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </>
    )
};
export default CompanyContactUs;
