// Inventory pages
import React, { useState, useMemo } from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import DoughnutChart from '../../components/charts/DoughnutChart';


DataTable.use(DT);
DataTable.use(Responsive);

const InventoryOrders: React.FC = () => {
    const [dtApi, setDtApi] = useState<any>(null);

    const options = useMemo(() => ({
        responsive: true,
        pageLength: 6,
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
                        <h5 className="mb-0">Product Orders</h5>
                        <p className="text-secondary small">Order tracking and Customer statistics review</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/inventory-dashboard">Inventory</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Orders</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">

                {/* Orders */}
                <div className="card adminuiux-card mb-3 mb-lg-4">
                    <div className="card-body">
                        <div className="row mb-3">
                            <div className="col-auto">
                                <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                            </div>
                            <div className="col-auto align-self-center">
                                <h6 className="mb-0">Orders</h6>
                                <p className="text-secondary small">All in orders items</p>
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
                            <div className="col-auto">
                                <div className="dropdown d-inline-block">
                                    <a className="btn btn-square btn-link text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                        <i className="bi bi-three-dots-vertical"></i>
                                    </a>
                                    <ul className="dropdown-menu dropdown-menu-end">
                                        <li><a className="dropdown-item" >Edit</a></li>
                                        <li><a className="dropdown-item" >Move</a></li>
                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <DataTable options={options} className="table mb-3" id="dataTable">
                            <thead>
                                <tr>
                                    <th className="all">Product</th>
                                    <th className="desktop">Category</th>
                                    <th className="desktop">Price</th>
                                    <th className="none">Order by</th>
                                    <th className="desktop">Date</th>
                                    <th className="tablet desktop">Status</th>
                                    <th className="none" data-title="Details">Details</th>
                                    <th className="desktop">Payment</th>
                                    <th className="all">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="dt-hasChild dtr-expanded">
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <Link to="/app/inventory-order-details" className="col style-none">
                                                <p className="mb-0">Young Shoes</p>
                                                <p className="text-secondary small">2 items, SKUID: SH02521...</p>
                                            </Link>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Accessories</p>
                                        <p className="text-secondary small">Men Shoes</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">123.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center my-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Jenny Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        On the way
                                    </td>
                                    <td>
                                        <div className="row gx-3 gx-lg-4 mt-3">
                                            <div className="col-12 col-md-5 col-lg-4 col-xl-3">
                                                <div className="card adminuiux-card bg-transparent border text-center mb-3 mb-lg-4">
                                                    <div className="card-body">
                                                        <div className="row gx-3 align-items-center">
                                                            <div className="col-12">
                                                                <figure className="avatar avatar-100 mb-0 coverimg rounded-circle mx-auto mb-3">
                                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                                </figure>
                                                            </div>
                                                            <div className="col-12">
                                                                <h5>Jenny Johnson</h5>
                                                                <p className="text-secondary mb-1"><a href="mailto:john@gmailtestid.com">john@gmailtestid.com</a></p>
                                                                <p className="text-secondary">+52 598689523959</p>
                                                                <h6><i className="bi bi-star-fill text-yellow"></i> 1250 points</h6>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card adminuiux-card bg-transparent border mb-3 mb-lg-4">
                                                    <div className="card-header">
                                                        <div className="row gx-3 align-items-center">
                                                            <div className="col-auto">
                                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                                    <i className="bi bi-geo-alt h5"></i>
                                                                </div>
                                                            </div>
                                                            <div className="col">
                                                                <h6 className="mb-0">Address</h6>
                                                                <p className="small text-secondary">Saved addresses</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="card-body">
                                                        <p className="mb-1"><b>Home:</b></p>
                                                        <p className="mb-3 small text-secondary">Test data 103909 Witamer CR, Niagara Falls, NY 14305, United States</p>

                                                        <p className="mb-1"><b>Office:</b></p>
                                                        <p className="mb-3 small text-secondary">Test data 103909 Witamer CR, Niagara Falls, NY 14305, United States</p>
                                                    </div>
                                                </div>
                                                <div className="card adminuiux-card bg-transparent border mb-3 mb-lg-4">
                                                    <div className="card-header">
                                                        <div className="row gx-3 align-items-center">
                                                            <div className="col-auto">
                                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                                                    <i className="bi bi-coin h5"></i>
                                                                </div>
                                                            </div>
                                                            <div className="col">
                                                                <h6 className="mb-0">Payment Method</h6>
                                                                <p className="small text-secondary">Used for payment</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="card-body">
                                                        <p className="mb-1"><b>Net Banking:</b></p>
                                                        <p className="mb-1">AmericaSpice Bank</p>
                                                        <p className="text-secondary small mb-1">A/C no: 200525XXXXXX5524</p>
                                                        <p className="text-secondary small mb-3 ">Last used: 250 USD transaction made on 26 December 2021</p>

                                                        <p className="mb-1"><b>Credit Card:</b></p>
                                                        <p className="mb-1">Ausis Gold Card</p>
                                                        <p className="text-secondary small mb-1">Card no: 2005 XXXX XXXX 5524</p>
                                                        <p className="text-secondary small mb-3 ">Last used: 125 USD transaction made on 28 December 2021</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 col-md-7 col-lg-8 col-xl-9">
                                                <div className="card adminuiux-card bg-transparent border mb-3 mb-lg-4">
                                                    {/* data user */}
                                                    <div className="card-body py-0">
                                                        {/* circular chart statistic user */}
                                                        <div className="row gx-3">
                                                            {/* Ordered */}
                                                            <div className="col-12 col-md-6 col-lg-6 col-xxl-3 py-3 mb-3 mb-xl-0">
                                                                <div className="row gx-3 align-items-center mb-3">
                                                                    <div className="col-auto">
                                                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                                            <i className="bi bi-bag-check h5"></i>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col">
                                                                        <h6 className="mb-0">Ordered</h6>
                                                                        <p className="small text-secondary">Last 12 month</p>
                                                                    </div>
                                                                </div>
                                                                <h5 className="">3 <small>Units</small></h5>
                                                                <div className="row gx-3">
                                                                    <div className="col">
                                                                        <p className="text-secondary small">152 <small>USD</small></p>
                                                                    </div>
                                                                    <div className="col-auto">
                                                                        <p className="text-secondary small">12.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i>4.15%</span></p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {/* Delivered */}
                                                            <div className="col-12 col-md-6 col-lg-3 col-xxl-3 border-start py-3 mb-3 mb-xl-0">
                                                                <div className="row gx-3 align-items-center mb-3">
                                                                    <div className="col-auto">
                                                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-purple">
                                                                            <i className="bi bi-truck h5"></i>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col">
                                                                        <h6 className="mb-0">Delivered</h6>
                                                                        <p className="small text-secondary">Last 12 month</p>
                                                                    </div>
                                                                </div>
                                                                <h5 className="">16 <small>Units</small></h5>
                                                                <div className="row gx-3">
                                                                    <div className="col">
                                                                        <p className="text-secondary small">500 <small>USD</small></p>
                                                                    </div>
                                                                    <div className="col-auto">
                                                                        <p className="text-secondary small">16.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i>4.15%</span></p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {/* Rejected */}
                                                            <div className="col-12 col-md-6 col-lg-6 col-xxl-3 border-start py-3 mb-3 mb-xl-0">
                                                                <div className="row gx-3 align-items-center mb-3">
                                                                    <div className="col-auto">
                                                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-pink">
                                                                            <i className="bi bi-star h5"></i>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col">
                                                                        <h6 className="mb-0">Cashback Points</h6>
                                                                        <p className="small text-secondary">Last 12 month</p>
                                                                    </div>
                                                                </div>
                                                                <h5 className="">800 <small>Points</small></h5>
                                                                <div className="row gx-3">
                                                                    <div className="col">
                                                                        <p className="text-secondary small">350 <small>USD</small></p>
                                                                    </div>
                                                                    <div className="col-auto">
                                                                        <p className="text-secondary small">20.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i>4.15%</span></p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {/* Cashback */}
                                                            <div className="col-12 col-md-6 col-lg-6 col-xxl-3 border-start py-3 mb-3 mb-xl-0">
                                                                <div className="row gx-3 align-items-center mb-3">
                                                                    <div className="col-auto">
                                                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                                            <i className="bi bi-cart-x h5"></i>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col">
                                                                        <h6 className="mb-0">Cancelled</h6>
                                                                        <p className="small text-secondary">Last 12 month</p>
                                                                    </div>
                                                                </div>
                                                                <h5 className="">5 <small>Units</small></h5>
                                                                <div className="row gx-3">
                                                                    <div className="col">
                                                                        <p className="text-secondary small">2510 <small>USD</small></p>
                                                                    </div>
                                                                    <div className="col-auto">
                                                                        <p className="text-secondary small">21.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i>4.15%</span></p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                {/* title products */}
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                            <i className="bi bi-cart h5"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Current Orders</h6>
                                                        <p className="small text-secondary">1 Order 2 items</p>
                                                    </div>
                                                </div>
                                                {/* Product timeline*/}
                                                <div className="card adminuiux-card bg-transparent border mb-3 z-index-1">
                                                    <div className="card-body">
                                                        <div className="row gx-3 align-items-center">
                                                            <div className="col-auto">
                                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                                    <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                                </figure>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">Shoes</p>
                                                                <p className="text-secondary small">1 item - SKUID: SH02521...</p>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">80.00</p>
                                                                <p className="text-secondary small">USD</p>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">Status</p>
                                                                <p className=""><span className="badge badge-light badge-sm text-bg-theme-1">Shipped</span></p>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">Payment</p>
                                                                <p><span className="badge badge-sm text-bg-theme-1 theme-green">Paid</span></p>
                                                            </div>
                                                            <div className="col-auto">
                                                                <div className="dropdown d-inline-block">
                                                                    <a className="text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                                        <i className="bi bi-three-dots"></i>
                                                                    </a>
                                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                                        <li><a className="dropdown-item" >Move</a></li>
                                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                                    </ul>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="card-footer border-top">
                                                        <ul className="progress-stepbar">
                                                            <li className="completed"><span>Order Placed</span></li>
                                                            <li className="stop"><span>Accepted</span></li>
                                                            <li className=""><span>Ready to Ship</span></li>
                                                            <li className=" "><span>Shipped</span></li>
                                                            <li><span>Delivered</span></li>
                                                        </ul>
                                                    </div>
                                                </div>

                                                <div className="card adminuiux-card bg-transparent border mb-3">
                                                    <div className="card-body">
                                                        <div className="row gx-3 align-items-center">
                                                            <div className="col-auto">
                                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                                    <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                                                                </figure>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">Titan Watch</p>
                                                                <p className="text-secondary small">1 item - SKUID: SH02631...</p>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">43.00</p>
                                                                <p className="text-secondary small">USD</p>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">Status</p>
                                                                <p className=""><span className="badge badge-light badge-sm text-bg-theme-1">Invoiced</span></p>
                                                            </div>
                                                            <div className="col">
                                                                <p className="mb-0">Payment</p>
                                                                <p><span className="badge badge-sm text-bg-theme-1 theme-green">Paid</span></p>
                                                            </div>
                                                            <div className="col-auto">
                                                                <div className="dropdown d-inline-block">
                                                                    <a className="text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                                        <i className="bi bi-three-dots"></i>
                                                                    </a>
                                                                    <ul className="dropdown-menu dropdown-menu-end">
                                                                        <li><a className="dropdown-item" >Edit</a></li>
                                                                        <li><a className="dropdown-item" >Move</a></li>
                                                                        <li><a className="dropdown-item text-danger" >Delete</a></li>
                                                                    </ul>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="card-footer border-top">
                                                        <ul className="progress-stepbar">
                                                            <li className="completed"><span>Order Placed</span></li>
                                                            <li className="stop"><span>Accepted</span></li>
                                                            <li className=""><span>Ready to Ship</span></li>
                                                            <li className=" "><span>Shipped</span></li>
                                                            <li><span>Delivered</span></li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 ">
                                            <div className="col-12 text-center">
                                                <Link to="/app/inventory-order-details" className="btn btn-link">View more details</Link>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-green">Paid</span>
                                    </td>
                                    <td className="z-index-5">
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-square btn-link no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Timex 0214 Watch</p>
                                                <p className="text-secondary small">1 items, SKUID: SH02631</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Accessories</p>
                                        <p className="text-secondary small">Watch</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">154.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">10:05 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-green">Paid</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-3.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">FOGG</p>
                                                <p className="text-secondary small">1 items, SKUID: SH03560</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Extras</p>
                                        <p className="text-secondary small">Men Deo</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">100.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-theme-1 theme-blue">Waiting</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Room Heater Hewells</p>
                                                <p className="text-secondary small">1 items, SKUID: RH03674</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Appliances</p>
                                        <p className="text-secondary small">Room Heater</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">658.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-red">Cancelled</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Shoes</p>
                                                <p className="text-secondary small">1 items, SKUID: SH06581</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Accessories</p>
                                        <p className="text-secondary small">Men Shoes</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">685.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-yellow">Processing</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Shoes</p>
                                                <p className="text-secondary small">1 items, SKUID: SH06581</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Accessories</p>
                                        <p className="text-secondary small">Men Shoes</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">685.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-yellow">Processing</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Shoes</p>
                                                <p className="text-secondary small">1 items, SKUID: SH02521</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Accessories</p>
                                        <p className="text-secondary small">Men Shoes</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">123.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-green">Paid</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Timex 0214 Watch</p>
                                                <p className="text-secondary small">1 items, SKUID: SH02631</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Accessories</p>
                                        <p className="text-secondary small">Watch</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">154.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">10:05 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-green">Paid</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-3.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">FOGG</p>
                                                <p className="text-secondary small">1 items, SKUID: SH03560</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Extras</p>
                                        <p className="text-secondary small">Men Deo</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">100.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-theme-1 theme-blue">Waiting</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">Room Heater Hewells</p>
                                                <p className="text-secondary small">1 items, SKUID: RH03674</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">Appliances</p>
                                        <p className="text-secondary small">Room Heater</p>
                                    </td>
                                    <td>
                                        <p className="mb-0">658.00</p>
                                        <p className="text-secondary small">USD</p>
                                    </td>
                                    <td>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <p className="mb-0">20-1-2022</p>
                                        <p className="text-secondary small">9:00 am</p>
                                    </td>
                                    <td>
                                        Delivered
                                    </td>
                                    <td>
                                        <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                        <p className="text-secondary small">This can be a map also</p>
                                    </td>
                                    <td>
                                        <span className="badge badge-sm bg-red">Cancelled</span>
                                    </td>
                                    <td>
                                        <Link to="/app/inventory-order-details" className="btn btn-square btn-link mx-1"><i className="bi bi-eye"></i></Link>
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

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Be ready to give <span className="text-gradient">Customer support</span> as and when needed</h4>
                        <p className="text-secondary">Whenever customer reach to you for support, treat them as king and provide relevant information with resolution. </p>
                    </div>
                </div>

                {/* suppliers and categories demanded */}
                <div className="row gx-3 gx-lg-4">
                    {/* Sent money */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-receipt h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Pay bill</h6>
                                        <p className="small text-secondary">Supplier payments</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="input-group input-group-md rounded mb-2">
                                    <span className="input-group-text text-theme-1"><i className="bi bi-person-lines-fill"></i></span>
                                    <input className="form-control" type="search" placeholder="Search Supplier" />
                                </div>
                                <input className="form-control form-control-lg fs-2 fw-bold text-center mb-2" type="number" placeholder="0.00" />
                                <div className="row gx-3 align-items-center">
                                    <div className="col-12 mb-2">
                                        <div className="input-group input-group-md rounded">
                                            <span className="input-group-text text-theme-1 px-2"><i className="bi bi-cash"></i></span>
                                            <select className="form-select">
                                                <option>Wallet</option>
                                                <option >Bank</option>
                                                <option>Crypto</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <div className="input-group input-group-md rounded">
                                            <span className="input-group-text text-theme-1 px-2"><i className="bi bi-bank"></i></span>
                                            <select className="form-control simplechosen">
                                                <option>CA Bank</option>
                                                <option>Larson Bank</option>
                                                <option>Truelance Bank</option>
                                                <option >Cabilian Bank</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-secondary small text-center mb-3">Balance: 966800.00 USD</p>
                                <button className="btn btn-outline-theme w-100">Payout now</button>
                            </div>
                        </div>
                    </div>

                    {/* Top Suppliers */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-building h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-purple rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Supplier</h6>
                                        <p className="small text-secondary">Stock providers</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body px-0 py-1">
                                <ul className="list-group border-0 bg-none">
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Larsons Ltd.</p>
                                                <p className="text-secondary small">1258 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">11,070.77 <small>USD</small></h6>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Devines Boxes</p>
                                                <p className="text-secondary small">1150 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">10,030.77 <small>USD</small></h6>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Firoscas</p>
                                                <p className="text-secondary small">1100 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">16,530.77 <small>USD</small></h6>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Bonds</p>
                                                <p className="text-secondary small">900 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">4048.24 <small>USD</small></h6>
                                                <p className="small text-secondary">1.20 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Jackson Pvt. Ltd.</p>
                                                <p className="text-secondary small">800 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">3750.00 <small>USD</small></h6>
                                                <p className="small text-secondary">74.00<span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-2.09%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Top buyers */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-pink rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Buyers</h6>
                                        <p className="small text-secondary">Our Product Buyers</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body px-0 py-1">
                                <ul className="list-group border-0 bg-none">
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">AdminUIUX</p>
                                                <p className="text-secondary small">250 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">1,070.77 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Jenny D'Souza</p>
                                                <p className="text-secondary small">140 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">1,030.77 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Almandra</p>
                                                <p className="text-secondary small">120 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">1,530.77 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Monty Alberto</p>
                                                <p className="text-secondary small">100 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">848.24 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Jackson Pvt. Ltd.</p>
                                                <p className="text-secondary small">800 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">3750.00 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Demanded Categories */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-star h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Categories</h6>
                                        <p className="small text-secondary">Popular in selling</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="height-160 w-100 position-relative mb-2 text-center">
                                    <div className="position-absolute bottom-0 mx-auto start-50 translate-middle mb-3">
                                        <p className="text-secondary small mb-0">Total Expense</p>
                                        <h5>5.4k <small>USD</small></h5>
                                    </div>
                                    <div className="width-200 height-140 d-inline-flex justify-content-center align-items-center position-relative">
                                        <DoughnutChart
                                            labels={['Food', 'Entertainment', 'Travel', 'Shopping', 'Others']}
                                            data={[30, 25, 20, 15, 10]}
                                            colors={['#0d6efd', '#08a046', '#ffc107', '#dc3545', '#c1c8cfff']}
                                            cutout="80%"
                                            rotation={-90}
                                            height={180}
                                            circumference={180}
                                        />
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6 mb-4">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                    <i className="bi bi-bicycle h4"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">40</h6>
                                                <p className="small text-secondary">Kids Play</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-4">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-tools h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">10</h6>
                                                <p className="small text-secondary">Tools</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-pc-display-horizontal h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">15</h6>
                                                <p className="small text-secondary">Electronics</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                                    <i className="bi bi-house h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">25</h6>
                                                <p className="small text-secondary">Decorative</p>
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
export default InventoryOrders;

