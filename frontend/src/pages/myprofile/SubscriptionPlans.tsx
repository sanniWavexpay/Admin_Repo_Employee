// Simple placeholder pages for My Profile section
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';

const SubscriptionPlans: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Subscription Plans</h5>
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
                        <li className="breadcrumb-item bi"><Link to="/app/my-subscription"> Subscription</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page"> Plans</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body px-xl-4">
                                <div className="text-center mb-4">
                                    <span className="badge badge-light text-bg-success">Active</span>
                                </div>
                                <div className="row mb-4">
                                    <div className="col-auto">
                                        <i className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 h4 bi bi-person vm"></i>
                                    </div>
                                    <div className="col">
                                        <h4>Personal</h4>
                                        <p className="text-secondary">Perfect for the individuals</p>
                                    </div>
                                </div>
                                <div className="row align-items-center mb-4">
                                    <div className="col-auto">
                                        <h1 className="display-4"><span className="text-secondary">$</span>50</h1>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary">per license</p>
                                    </div>
                                </div>
                                <h6>Basic includes:</h6>
                                <ul className="list-group adminuiux-list-group">
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> All demo access</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> Unlimited Download</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> No Contact list</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> 10 transactions per day</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> 24/7 Customer Support</li>
                                </ul>
                            </div>
                            <div className="card-footer text-center">
                                <button className="btn btn-theme">Buy Now!</button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card adminuiux-card bg-l-gradient-light border border-theme-1 mb-3 mb-lg-4">
                            <div className="card-body px-xl-4">
                                <div className="text-center mb-4">
                                    <span className="badge badge-light text-bg-theme-1">Recommended</span>
                                </div>
                                <div className="row mb-4">
                                    <div className="col-auto">
                                        <i className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 h4 bi bi-people vm"></i>
                                    </div>
                                    <div className="col">
                                        <h4 className="mb-1">Business</h4>
                                        <p className="text-secondary">Multiple team &amp; customer</p>
                                    </div>
                                </div>
                                <div className="row align-items-center mb-4">
                                    <div className="col-auto">
                                        <h1 className="display-4"><span className="text-secondary">$</span>100</h1>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary">per license</p>
                                    </div>
                                </div>
                                <h6>Basic includes:</h6>
                                <ul className="list-group adminuiux-list-group">
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> All demo access</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> Unlimited Download</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> No Contact list</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> 10 transactions per day</li>
                                    <li className="list-group-item text-secondary"><i className="bi bi-check-circle vm me-1"></i> 24/7 Customer Support</li>
                                </ul>
                            </div>
                            <div className="card-footer text-center">
                                <button className="btn btn-theme">Buy Now!</button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4 bg-theme-1">
                            <div className="card-body px-xl-4">
                                <div className="text-center mb-4">
                                    <span className="badge badge-light bg-white-opacity text-white">Best</span>
                                </div>
                                <div className="row mb-4">
                                    <div className="col-auto">
                                        <i className="avatar avatar-60 rounded bg-white-opacity text-white h4 bi bi-building vm"></i>
                                    </div>
                                    <div className="col">
                                        <h4 className="mb-1">Ultra Pro</h4>
                                        <p className="opacity-75">Multiple Application</p>
                                    </div>
                                </div>
                                <div className="row align-items-center mb-4">
                                    <div className="col-auto">
                                        <h1 className="display-4"><span className="opacity-75">$</span>150</h1>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75">per license</p>
                                    </div>
                                </div>
                                <h6>Basic includes:</h6>
                                <ul className="list-group adminuiux-list-group">
                                    <li className="list-group-item text-white"><i className="bi bi-check-circle vm me-1"></i> All demo access</li>
                                    <li className="list-group-item text-white"><i className="bi bi-check-circle vm me-1"></i> Unlimited Download</li>
                                    <li className="list-group-item text-white"><i className="bi bi-check-circle vm me-1"></i> No Contact list</li>
                                    <li className="list-group-item text-white"><i className="bi bi-check-circle vm me-1"></i> 10 transactions per day</li>
                                    <li className="list-group-item text-white"><i className="bi bi-check-circle vm me-1"></i> 24/7 Customer Support</li>
                                </ul>
                            </div>
                            <div className="card-footer bg-none text-center">
                                <button className="btn btn-light">Buy Now!</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};

export default SubscriptionPlans;

