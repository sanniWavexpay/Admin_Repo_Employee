// Simple placeholder pages for My Profile section
import React, { useState, useMemo } from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import { Link } from 'react-router-dom';

DataTable.use(DT);
DataTable.use(Responsive);

const Statement: React.FC = () => {
    const [dtApi, setDtApi] = useState<any>(null);

    const options = useMemo(() => ({
        responsive: true,
        pageLength: 10,
        lengthChange: false,
        searching: true,
        dom: 'rtip',
        initComplete: (settings: any) => {
            const api = new DT.Api(settings);
            setDtApi(api);
        }
    }), []);
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Statement</h5>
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
                        <li className="breadcrumb-item bi active" aria-current="page"> statement</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-8 mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100">
                            <div className="card-header">
                                <h5 className="mb-1">Earnings</h5>
                                <p className="text-secondary">Your sales and earning in last 30 days</p>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-6 col-md-auto mb-3 mb-mb-4">
                                        <p className="text-secondary mb-1">My Balance</p>
                                        <h4>1254.00 <small className="fs-12">USD</small></h4>
                                    </div>
                                    <div className="col-6 col-md-auto mb-3 mb-mb-4">
                                        <p className="text-secondary mb-1">Earnings</p>
                                        <h4 className="text-success">+654.00 <small className="fs-12">USD</small></h4>
                                    </div>
                                    <div className="col-6 col-md-auto mb-3 mb-mb-4">
                                        <p className="text-secondary mb-1">Tax Applied</p>
                                        <h4>0.00 <small className="fs-12">USD</small></h4>
                                    </div>
                                    <div className="col-6 col-md-auto mb-3 mb-mb-4">
                                        <p className="text-secondary mb-1">Subscription</p>
                                        <h4 className="text-danger">-64.00 <small className="fs-12">USD</small></h4>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer border-top">
                                <p className="text-secondary">Your payout will be processed on March 15, 2022</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 mb-3 mb-lg-4">
                        <div className="card adminuiux-card">
                            <div className="card-header">
                                <h5>View Report</h5>
                            </div>
                            <div className="card-body">
                                <div className="form-floating mb-3">
                                    <select className="form-select" id="floatingSelect" aria-label="Floating label select example">
                                        <option >Select Duration</option>
                                        <option value="1">May 2022</option>
                                        <option value="2">April 2022</option>
                                        <option value="3">March 2022</option>
                                    </select>
                                    <label htmlFor="floatingSelect">Select Duration</label>
                                </div>
                                <div className="row gx-3 align-items-end">
                                    <div className="col">
                                        <p className="text-secondary mb-1">Download Invoices in </p>
                                        <p>
                                            <a className="btn btn-sm btn-theme theme-red me-1"><i className="bi bi-file-earmark-pdf vm me-1"></i> PDF</a>
                                            <a className="btn btn-sm btn-theme theme-green"><i className="bi bi-table vm me-1"></i> Excel</a>
                                        </p>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary"><a className="btn btn-sm btn-theme"><i className="bi bi-printer vm me-1"></i> Print</a></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <ul className="nav nav-pills overflow-x-auto w-100 flex-nowrap text-nowrap pb-3 pb-lg-4">
                    <li className="nav-item">
                        <a className="nav-link active" aria-current="page" >Last 30 days</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" >June 2022</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" >May 2022</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link">April 2022</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link">March 2022</a>
                    </li>
                </ul>

                {/* payout history */}
                <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                    <div className="card-header">
                        <div className="row align-items-center">
                            <div className="col">
                                <h5 className="fw-medium mb-1">Order statements</h5>
                                <p className="small text-secondary">All the orders and statements are in your Local timezone</p>
                            </div>
                            <div className="col-auto">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search..."
                                    onChange={(e) => dtApi?.search(e.target.value).draw()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="card-body pt-0">
                        <DataTable options={options} className="table mb-3" id="dataTable">
                            <thead className="bg-theme">
                                <tr>
                                    <th>Date</th>
                                    <th>Order ID</th>
                                    <th>Type</th>
                                    <th>Detail</th>
                                    <th>Price</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>13 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for included payment services charge</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>13 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for sale IP588000</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>13 May 2022</td>
                                    <td>3059337</td>
                                    <td>Sale</td>
                                    <td>
                                        <p className="mb-1">AdminUX HTML web and admin templates</p>
                                        <p className="text-secondary mb-0">Invoice: <a >IP588000</a></p>
                                    </td>
                                    <td>$100.00</td>
                                    <td className="text-success">$100.00</td>
                                </tr>
                                <tr>
                                    <td>13 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for included payment services charge</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>13 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for sale IP588000</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>13 May 2022</td>
                                    <td>3059337</td>
                                    <td>Sale</td>
                                    <td>
                                        <p className="mb-1">AdminUX HTML web and admin templates</p>
                                        <p className="text-secondary">Invoice: <a >IP588000</a></p>
                                    </td>
                                    <td>$100.00</td>
                                    <td className="text-success">$100.00</td>
                                </tr>
                                <tr>
                                    <td>12 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for included payment services charge</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>12 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for sale IP588000</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>12 May 2022</td>
                                    <td>3059337</td>
                                    <td>Sale</td>
                                    <td>
                                        <p className="mb-1">AdminUX HTML web and admin templates</p>
                                        <p className="text-secondary">Invoice: <a >IP588000</a></p>
                                    </td>
                                    <td>$100.00</td>
                                    <td className="text-success">$100.00</td>
                                </tr>
                                <tr>
                                    <td>11 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for included payment services charge</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>11 May 2022</td>
                                    <td>3059337</td>
                                    <td>Transaction Fee</td>
                                    <td>Transaction Fee for sale IP588000</td>
                                    <td>$5.00</td>
                                    <td className="text-danger">$-5.00</td>
                                </tr>
                                <tr>
                                    <td>11 May 2022</td>
                                    <td>3059337</td>
                                    <td>Sale</td>
                                    <td>
                                        <p className="mb-1">AdminUX HTML web and admin templates</p>
                                        <p className="text-secondary">Invoice: <a >IP588000</a></p>
                                    </td>
                                    <td>$100.00</td>
                                    <td className="text-success">$100.00</td>
                                </tr>
                            </tbody>
                        </DataTable>
                    </div>
                </div>
            </div>
        </>
    )
};
export default Statement;