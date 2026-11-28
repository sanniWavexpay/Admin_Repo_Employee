// Simple placeholder pages for My Profile section
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


const MySubscription: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">My Subscription</h5>
                        <p className="text-secondary small">Lets make it open environment to get helped</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/my-profile"> My Profile</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page"> My Subscription</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-lg-5 col-xl-4">

                        {/* profile details */}
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <figure className="height-150 w-100 coverimg z-index-0 blur-overlay blur-theme">
                                <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                            </figure>

                            <div className="card-body pt-0">
                                <div className="mt--100 text-center position-relative z-index-0 mb-3 mb-lg-4">
                                    <figure className="avatar avatar-180 coverimg rounded-circle mx-auto z-index-1">
                                        <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                    </figure>
                                </div>
                                <p className="text-secondary mb-2"><i className="bi bi-people me-2 align-middle text-theme-1"></i> <span className="align-middle">Admin</span></p>
                                <p className="text-secondary mb-2"><i className="bi bi-question-circle me-2 align-middle text-theme-1"></i> <span className="align-middle">happy@adminuiuxi.com</span></p>
                                <p className="text-secondary mb-2"><i className="bi bi-telephone me-2 align-middle text-theme-1"></i> <span className="align-middle">+91 9856225A588</span></p>
                                <p className="text-secondary mb-2"><i className="bi bi-cake me-2 align-middle text-theme-1"></i> <span className="align-middle">15/09/2000</span></p>
                                <p className="text-secondary mb-2"><i className="bi bi-calendar-event me-2 align-middle text-theme-1"></i> <span className="align-middle">Member since 2023</span></p>
                                <p className="text-secondary d-flex"><i className="bi bi-geo-alt me-2 align-middle text-theme-1"></i> <span className="align-middle">13th Street. 47 W 13th St, New York, NY 10011, USA.</span></p>
                            </div>
                        </div>

                    </div>
                    <div className="col-12 col-lg-7 col-xl-8">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <h6>Current plan </h6>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-12 col-md-12 col-lg-6 col-xl-4 mb-4 mb-lg-0">
                                        <div className="card adminuiux-card border mb-3 mb-lg-4">
                                            <div className="coverimg height-100 w-100 rounded">
                                                <img src={asset('assets/img/modern-ai-image/flamingo-4.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                            </div>
                                            <div className="card-body text-center mt--50">
                                                <figure className="avatar avatar-60 mb-3 mx-auto mtop-35 rounded">
                                                    <img src={asset('assets/img/logo-512.png')} className="mw-100" alt="" />
                                                </figure>
                                                <h4 className="mb-0">Business</h4>
                                                <p className="text-secondary">Annual Plan</p>
                                            </div>
                                            <div className="card-footer text-center">
                                                <h4>$ 250.00</h4>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 mb-3 mb-lg-4">
                                        <h6>Plan Features</h6>
                                        <p className="text-secondary mb-4">Including features of basic plan</p>
                                        <div className="row mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-secondary"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Free Shipping
                                            </div>
                                        </div>
                                        <div className="row mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-secondary"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Unlimited Send Money
                                            </div>
                                        </div>
                                        <div className="row mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-secondary"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Multiple Currencies Support
                                            </div>
                                        </div>
                                        <div className="row mb-4">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-secondary"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Unlimited Send Money
                                            </div>
                                        </div>
                                        <a className="btn btn-link">More details</a>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-12 col-xl-4 mb-3 mb-lg-4">
                                        <h6>Payment Method</h6>
                                        <p className="text-secondary mb-4">1 Credit Card is saved</p>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-credit-card text-theme-1"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Visa ending ****<b>25480</b>
                                            </div>
                                        </div>
                                        <div className="row mb-4">
                                            <div className="col-auto">
                                                <i className="bi bi-calendar-event text-theme-1"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Next Due <b>22-June-2026</b>
                                            </div>
                                        </div>
                                        <div>
                                            <button className="btn btn-link">Change Card</button>
                                            <button className="btn btn-link theme-red mx-2">Cancel</button>
                                        </div>
                                    </div>
                                </div>

                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <Link to="/app/subscription-plans" className="btn btn-theme">Change Plan <i className="bi bi-arrow-right"></i></Link>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h4>Best way to work fast and east to use.<br />Stay tracked and also committed with priorities.</h4>
                                <p className="text-secondary mb-4">Get involved in the race of technology and digitization. Win the
                                    heart not the war. Go beyond of imagination but not far from your loved ones.</p>

                                <div className="row gx-3">
                                    <div className="col-12 col-md-12 col-lg-6">
                                        <h5>Creators of statements</h5>
                                        <p className="text-secondary mb-4">All the export functionalities are available for your reports and email to
                                            any person around the world.</p>
                                        <div className="row mb-4">
                                            <div className="col-auto">
                                                <i className="bi bi-filetype-pdf fs-4 me-1 avatar avatar-40 bg-danger-subtle text-danger-emphasis rounded"></i>
                                            </div>
                                            <div className="col">
                                                <h6>PDF export</h6>
                                                <p className="text-secondary">Pdf export functionalities available for all kind of reports including
                                                    charts and
                                                    background images.</p>
                                            </div>
                                        </div>
                                        <div className="row mb-4">
                                            <div className="col-auto">
                                                <i className="bi bi-filetype-xlsx fs-4 me-1 avatar avatar-40 bg-success-subtle text-success-emphasis rounded"></i>
                                            </div>
                                            <div className="col">
                                                <h6>Excel export</h6>
                                                <p className="text-secondary">Excel export functionalities available for all kind of reports including
                                                    charts.
                                                </p>
                                            </div>
                                        </div>
                                        <button className="btn btn-link">Buy now</button>
                                    </div>

                                    <div className="col-12 col-md-12 col-lg-6">
                                        <h5>Analytics Stronger</h5>
                                        <p className="text-secondary mb-4">Keep the eye on your visitors and users. Downloads, Clicked,shared with
                                            region, gender and people.</p>
                                        <div className="row mb-4">
                                            <div className="col-auto">
                                                <i className="bi bi-bar-chart fs-4 me-1 avatar avatar-40 bg-purple-subtle text-purple-emphasis rounded"></i>
                                            </div>
                                            <div className="col">
                                                <h6>Reporting</h6>
                                                <p className="text-secondary">Subscription and manage features as per your need. More advance
                                                    designs available to customize.</p>
                                            </div>
                                        </div>
                                        <div className="row mb-4">
                                            <div className="col-auto">
                                                <i className="bi bi-pie-chart fs-4 me-1 avatar avatar-40 bg-pink-subtle text-pink-emphasis rounded"></i>
                                            </div>
                                            <div className="col">
                                                <h6>Sharing Domain</h6>
                                                <p className="text-secondary">Now you can able to track more resource availability and share
                                                    with users.
                                                </p>
                                            </div>
                                        </div>
                                        <button className="btn btn-link">Buy now</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card adminuiux-card bg-l-gradient-light mb-3 mb-lg-4 theme-red">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-star me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Previous plan </h6>
                                        <p className="text-secondary">Cancelled Recent plan</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-square btn-link dd-arrow-none" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                <i className="bi bi-three-dots-vertical"></i>
                                            </a>
                                            <ul className="dropdown-menu dropdown-menu-end">
                                                <li><a className="dropdown-item" >Subscribe</a></li>
                                                <li><a className="dropdown-item" >Raise issue</a></li>
                                                <li><a className="dropdown-item text-danger" >Delete</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-12 col-md-12 col-lg-6 col-xl-4 mb-4 mb-lg-0">
                                        <div className="card adminuiux-card border shadow-none overflow-hidden">
                                            <div className="coverimg height-120 w-100">
                                                <img src={asset('assets/img/modern-ai-image/lion-2.jpg')} alt="" />
                                            </div>
                                            <div className="card-body text-center">
                                                <figure className="avatar avatar-60 mb-3 mx-auto mt--25 bg-light rounded p-1 border">
                                                    <img src={asset('assets/img/logo-512.png')} className="mw-100" alt="" />
                                                </figure>
                                                <h4 className="mb-0">Basic</h4>
                                                <p className="fw-normal text-secondary">Annual Plan</p>
                                            </div>
                                            <div className="card-footer text-center">
                                                <h4 className="mb-0">$ 250.00</h4>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 mb-4 mb-lg-0">
                                        <h6 className="mb-1">Plan Features</h6>
                                        <p className="text-secondary mb-4">Including features of Free plan</p>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Free Shipping
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Unlimited Send Money
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Multiple Currencies Support
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Unlimited Send Money
                                            </div>
                                        </div>
                                        <br />
                                        <a className="btn btn-link">More details</a>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-12 col-xl-4">
                                        <h6 className="mb-1">Payment Method</h6>
                                        <p className="text-secondary mb-4">1 Credit Card is saved</p>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-credit-card text-muted"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                Visa ending ****<b>25480</b>
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-2">
                                            <div className="col-auto">
                                                <i className="bi bi-calendar-event text-muted"></i>
                                            </div>
                                            <div className="col-auto ps-0">
                                                This plan is cancelled on<br /><b>14-June-2021</b>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};

export default MySubscription;
