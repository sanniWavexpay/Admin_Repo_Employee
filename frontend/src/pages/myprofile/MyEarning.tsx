import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import DateRangePicker from '../../components/DateRangePicker';
import AreaChart from '../../components/charts/AreaChart';
import DoughnutChart from '../../components/charts/DoughnutChart';


DataTable.use(DT);
DataTable.use(Responsive);

const MyEarning: React.FC = () => {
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
                        <h5 className="mb-0">Earning</h5>
                        <p className="text-secondary small">Earning summary helps you to grow more...</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page"> Earning</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">

                <div className="row gx-3 gx-lg-4">
                    <div className="col-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="avatar avatar-60 text-center rounded bg-info-subtle text-info-emphasis mb-3"><i className="bi bi-wallet h4"></i></div>
                                <h4 className="mb-0">$ 980.00</h4>
                                <p className="text-secondary small">Current Account Balance</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="avatar avatar-60 text-center rounded bg-success-subtle text-success-emphasis mb-3"><i className="bi bi-cash-stack h4"></i></div>
                                <h4 className="mb-0">$ 2820.00</h4>
                                <p className="text-secondary small">Total Total Earning <span className="text-success">4% <i className="bi bi-arrow-up"></i></span></p>
                            </div>
                        </div>
                    </div>
                    <div className="col-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="avatar avatar-60 text-center rounded bg-warning-subtle text-warning-emphasis mb-3"><i className="bi bi-hourglass-bottom h4"></i></div>
                                <h4 className="mb-0">$ 645.00</h4>
                                <p className="text-secondary small">Payment Pending</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="avatar avatar-60 text-center rounded bg-primary-subtle text-primary-emphasis mb-3"><i className="bi bi-calendar-week h4"></i></div>
                                <h4 className="mb-0">$ 980.00</h4>
                                <p className="text-secondary small">Next Payout on 2 July 2024</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-lg-9 mb-3 mb-lg-0">
                        <div className="card adminuiux-card overflow-hidden mb-4">
                            <div className="card-header">
                                <h6 className="mb-0">Earning Statistics</h6>
                                <p className="small"><span className="text-secondary">Total money received as income source</span></p>
                            </div>
                            <div className="card-body">
                                <div className="height-260 mb-3">
                                    <AreaChart
                                        labels={['Jan-15', 'Jan-30', 'Feb-15', 'Feb-30', 'Mar-15', 'Mar-30', 'Apr-15', 'Apr-30', 'May-15', 'May-30', 'Jun-15',]}
                                        datasets={[
                                            {
                                                data: [15, 10, 20, 15, 25, 20, 15, 10, 30, 15, 10,],
                                                label: 'Income',
                                                color: '#08a046',
                                                fillColor: 'rgba(8, 160, 70, 0.5)'
                                            },
                                            {
                                                data: [8, 15, 12, 18, 14, 22, 18, 22, 18, 8, 15,],
                                                label: 'Expenses',
                                                color: '#dc3545',
                                                fillColor: 'rgba(220, 53, 69, 0.3)'
                                            },
                                            {
                                                data: [10, 5, 15, 10, 20, 18, 25, 11, 10, 20, 9,],
                                                label: 'Investments',
                                                color: '#0d6efd',
                                                fillColor: 'rgba(13, 110, 253, 0.5)'
                                            },
                                        ]}
                                        height={260}
                                    />
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-6 col-md-6 col-lg-4 col-xl-3 mb-1">
                                        <h4 className="mb-1">$5560.50</h4>
                                        <p className="small text-secondary">Earning <span className="text-success"><i className="bi bi-arrow-up"></i> 11.5%</span></p>
                                    </div>
                                    <div className="col-6 col-md-6 col-lg-4 col-xl-3 mb-1">
                                        <h4 className="mb-1">$4146.50</h4>
                                        <p className="small text-secondary">Last Duration <span className="text-success"><i className="bi bi-arrow-up"></i> 3.65%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-lg-3">
                        <div className="card adminuiux-card overflow-hidden mb-4">
                            <div className="card-header">
                                <h6 className="mb-0">Expense by Category</h6>
                                <p className="small"><span className="text-secondary">Payments for bills and salaries</span></p>
                            </div>
                            <div className="card-body pb-0">
                                <div className="height-140 w-100 position-relative text-center mb-2">
                                    <div className="position-absolute bottom-0 mx-auto start-50 translate-middle">
                                        <p className="text-secondary small mb-0">Total Expense</p>
                                        <h5>5.4k <small>USD</small></h5>
                                    </div>
                                    <div className="width-200 height-200 d-inline-flex justify-content-center align-items-center mt--25 position-relative">
                                        <DoughnutChart
                                            labels={['Food', 'Entertainment', 'Travel', 'Shopping', 'Others']}
                                            data={[30, 25, 20, 15, 10]}
                                            colors={['#0d6efd', '#08a046', '#ffc107', '#dc3545', '#d7dce0ff']}
                                            cutout="80%"
                                            circumference={180}
                                            rotation={-90}
                                            height={180}
                                        />
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6 col-md-6 mb-4">
                                        <p className="text-secondary small mb-2"><span className="me-1 avatar avatar-10 rounded bg-green"></span> Salary</p>
                                        <h5 className="ps-3">$ 165.52k <span className="text-success fs-14 fw-normal"><i className="bi bi-caret-up-fill me-1 fs-14"></i> 25.30%</span></h5>
                                    </div>
                                    <div className="col-6 col-md-6 mb-4">
                                        <p className="text-secondary small mb-2"><span className="me-1 avatar avatar-10 rounded bg-yellow"></span> Electricity</p>
                                        <h5 className="ps-3">$ 265.85k <span className="text-success fs-14 fw-normal"><i className="bi bi-caret-up-fill me-1"></i> 21.42%</span></h5>
                                    </div>
                                    <div className="col-6 col-md-6 mb-4">
                                        <p className="text-secondary small mb-2"><span className="me-1 avatar avatar-10 rounded bg-orange"></span> Food</p>
                                        <h5 className="ps-3">$ 356.26k <span className="text-success fs-14 fw-normal"><i className="bi bi-caret-up-fill me-1"></i> 20.18%</span></h5>
                                    </div>
                                    <div className="col-6 col-md-6 mb-4">
                                        <p className="text-secondary small mb-2"><span className="me-1 avatar avatar-10 rounded bg-purple"></span> Maintanance</p>
                                        <h5 className="ps-3">$ 185.65 <span className="text-success fs-14 fw-normal"><i className="bi bi-caret-up-fill me-1"></i> 15.65%</span></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* Transactions */}
                    <div className="col-12 col-md-12 position-relative">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col-auto align-self-center">
                                        <h6 className="mb-0">Transactions</h6>
                                        <p className="text-secondary small">All transaction at one place</p>
                                    </div>
                                    <div className="col-auto ms-auto">
                                        <div className="input-group ">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-search"></i></span>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search..."
                                                onChange={(e) => dtApi?.search(e.target.value).draw()}
                                            />
                                        </div>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body pt-0">
                                <DataTable options={options} className="table table-borderless mb-3" id="dataTable" data-show-toggle="true">
                                    <thead>
                                        <tr>
                                            <th className="width-10"></th>
                                            <th className="all">Expense</th>
                                            <th className="xs">Amount</th>
                                            <th className="desktop">Category</th>
                                            <th className="tablet desktop">Status</th>
                                            <th className="dektop">Deliver to</th>
                                            <th className="none">Address</th>
                                            <th className="none">Location</th>
                                            <th className="desktop">Payment</th>
                                            <th className="all">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-orange">
                                                            <i className="bi bi-currency-bitcoin"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">BitCoins</p>
                                                        <p className="text-secondary small">1 way trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Traveling</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/tree-5.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Starbucks</p>
                                                        <p className="text-secondary small">2 Coffee</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">6.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-green">
                                                            <i className="bi bi-cup-hot"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Starbucks</p>
                                                        <p className="text-secondary small">2 Coffee</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">6.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">PetMall</p>
                                                        <p className="text-secondary small">12 Items</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">180.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Grocery</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-red">Unpaid</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-cyan">
                                                            <i className="bi bi-basket"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">EasyMall</p>
                                                        <p className="text-secondary small">12 Items</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">180.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Grocery</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-red">Unpaid</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-red">
                                                            <i className="bi bi-flower1"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Zomaatos</p>
                                                        <p className="text-secondary small">Meal</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/lion-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">LeoCoin</p>
                                                        <p className="text-secondary small">1 way</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Traveling</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-primary">In-Progress</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-grey">
                                                            <i className="bi bi-car-front"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">UserCars</p>
                                                        <p className="text-secondary small">Round Trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Travelling</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/bus-7.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Bus Service</p>
                                                        <p className="text-secondary small">Round Trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Travelling</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-orange">Pending</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Zomaatos</p>
                                                        <p className="text-secondary small">Meal</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                        <i className="bi bi-three-dots"></i>
                                                    </a>
                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                        <li><a className="dropdown-item" >Move</a></li>
                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                    </ul>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </DataTable>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default MyEarning;