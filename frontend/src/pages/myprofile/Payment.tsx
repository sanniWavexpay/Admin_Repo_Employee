// Simple placeholder pages for My Profile section
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


const Payment: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Payout</h5>
                        <p className="text-secondary small">Track your Earning & Payment</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page"> Payouts</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-8 mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100">
                            <div className="card-body">
                                <h5 className="mb-4">Next Payout</h5>
                                <h3>1254.00 <small>USD</small></h3>
                                <p>to testmail@adminuiux.com via PayPal</p>
                            </div>
                            <div className="card-footer border-top">
                                <p className="small text-secondary">Your payout will be processed on March 15, 2022</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 mb-3 mb-lg-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-cyan">
                            <div className="card-body">
                                <h5 className="mb-4">Payout To</h5>
                                <img src={asset('assets/img/adminux/services-paypal.png')} alt="" className="mw-100 mb-2" />
                                <p>testmail@adminuiux.com</p>

                                <div className="text-end mt-2">
                                    <p className="text-secondary"><Link to="/app/account-setting" className="btn btn-sm btn-theme">Change Account</Link></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                    <div className="card-header">
                        <h6 className="fw-medium">Payment History</h6>
                    </div>
                    <div className="card-body p-0">
                        <table className="table table-striped mb-0">
                            <thead className="bg-theme">
                                <tr>
                                    <th>Date</th>
                                    <th>Payout to</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>
                                    <td>1 April 2022</td>
                                    <td>testmail@adminuiux.com</td>
                                    <td>$2000.99</td>
                                </tr>
                                <tr>
                                    <td>1 March 2022</td>
                                    <td>testmail@adminuiux.com</td>
                                    <td>$3585.00</td>
                                </tr>
                                <tr>
                                    <td>1 February 2022</td>
                                    <td>testmail@adminuiux.com</td>
                                    <td>$3155.00</td>
                                </tr>
                                <tr>
                                    <td>1 January 2022</td>
                                    <td>testmail@adminuiux.com</td>
                                    <td>$3015.00</td>
                                </tr>
                                <tr>
                                    <td>1 December 2021</td>
                                    <td>testmail@adminuiux.com</td>
                                    <td>$1657.50</td>
                                </tr>
                                <tr>
                                    <td>1 November 2021</td>
                                    <td>testmail@adminuiux.com</td>
                                    <td>$1057.50</td>
                                </tr>
                            </tbody>

                            <tfoot className="bg-light-theme">
                                <tr>
                                    <td className="border-0">Total</td>
                                    <td className="border-0">9</td>
                                    <td className="border-0">$14469.00</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div >
        </>
    )
};

export default Payment;
