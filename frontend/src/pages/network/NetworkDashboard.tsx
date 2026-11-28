import React, { useState, useMemo } from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import { Link } from 'react-router-dom';
import BarChart from '../../components/charts/BarChart';

DataTable.use(DT);
DataTable.use(Responsive);

// Network pages
const NetworkDashboard: React.FC = () => {
    const [dtApi3, setDtApi3] = useState<any>(null);

    const options1 = useMemo(() => ({
        responsive: true,
        pageLength: 5,
        lengthChange: false,
        searching: false,
        paging: true,
        info: false,
    }), []);

    const options2 = useMemo(() => ({
        responsive: true,
        pageLength: 5,
        lengthChange: false,
        searching: false,
        paging: true,
        info: false,
    }), []);

    const options3 = useMemo(() => ({
        responsive: true,
        pageLength: 5,
        lengthChange: false,
        searching: true,
        dom: 'rtip',
        initComplete: (settings: any) => {
            const api = new DT.Api(settings);
            setDtApi3(api);
        }
    }), []);

    const options4 = useMemo(() => ({
        responsive: true,
        pageLength: 6,
        lengthChange: false,
        searching: false,
        paging: true,
        info: false,
    }), []);
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Network Dashboard</h5>
                        <p className="text-secondary small">Potential with Income and Expense Tracking</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/dashboard">AdminUX</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Network Dashboard</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                {/* summary blocks */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle rounded-circle">
                                                <i className="bi bi-pc-display-horizontal"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Connected Devices</p>
                                        <h5>70250</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">New Users</p>
                                        <h6>5 <small className="fs-12 fw-light text-secondary">This week</small></h6>
                                    </div>
                                    <div className="col-6 border-start text-end">
                                        <p className="text-secondary small mb-1">Total Users</p>
                                        <h6>65826</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={65} color="#08a046" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle rounded-circle theme-green">
                                                <i className="bi bi-people"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Online Users</p>
                                        <h5>25486</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">New Device</p>
                                        <h6>2 <small className="fs-12 fw-light text-secondary">This week</small></h6>
                                    </div>
                                    <div className="col-6 border-start text-end">
                                        <p className="text-secondary small mb-1">Total Device</p>
                                        <h6>71521</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle rounded-circle theme-yellow">
                                                <i className="bi bi-speedometer"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Internet Speed</p>
                                        <h5>60 <small>Mbps <span className="fw-normal small text-secondary">2hr Avg</span></small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">Hathway</p>
                                        <h6>55.68 Mbps</h6>
                                    </div>
                                    <div className="col-6 border-start text-end">
                                        <p className="text-secondary small mb-1">AT&T</p>
                                        <h6>70.75 Mbps</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle rounded-circle theme-red">
                                                <i className="bi bi-bug"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <div className="row gx-0">
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Tickets</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary small mb-1">This week</p>
                                            </div>
                                        </div>
                                        <h5>521</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">Resolved</p>
                                        <h6 className="text-theme-1 theme-green">421</h6>
                                    </div>
                                    <div className="col-6 border-start text-end">
                                        <p className="text-secondary small mb-1">In Progress</p>
                                        <h6 className="text-theme-1 theme-yellow">50</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* network server card */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-hdd-stack h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Server</h6>
                                        <p className="small text-secondary">Uptime 100%</p>
                                    </div>
                                    <div className="col-4 col-md-5 col-lg-4 col-xl-3 col-xxl-2">
                                        <select className="form-select">
                                            <optgroup label="USA">
                                                <option>New York</option>
                                                <option>Maxico</option>
                                            </optgroup>
                                            <optgroup label="UK">
                                                <option>England</option>
                                                <option>Scotland</option>
                                            </optgroup>
                                            <optgroup label="Asia">
                                                <option>China</option>
                                                <option>India</option>
                                            </optgroup>
                                            <option>Australia</option>
                                            <option>Dubai</option>
                                        </select>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-12 col-md-12 col-lg-7 col-xl-8 mb-3 mb-lg-0">
                                        <div className="height-300 w-100">
                                            <AreaChart
                                                labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                                                data={[10, 15, 12, 18, 20, 15, 22, 25, 20, 28, 25, 30]}
                                                color="#0d6efd"
                                                fillColor="rgba(13, 110, 253, 0.85)"
                                                height={300}
                                                tension={0}
                                                scalesx={true}
                                                scalesy={true}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-12 col-lg-5 col-xl-4">
                                        <div className="row gx-3">
                                            <div className="col-12 col-md-6 col-lg-12 mb-3">
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-4">
                                                        <div className="border rounded">
                                                            <div className="height-50 mb-2">
                                                                <AreaChart height={50} color="#0d6efd" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <h5 className="mb-1">Memory</h5>
                                                        <p className="text-secondary small">31.5/32 GB</p>
                                                    </div>
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded-circle">
                                                            <CircleProgress percentage={85} color="#0d6efd" size={50} fillText={true} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 col-md-6 col-lg-12 mb-3">
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-4">
                                                        <div className="border rounded">
                                                            <div className="height-50 mb-2">
                                                                <AreaChart height={50} color="#08a046" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <h5 className="mb-1">CPU</h5>
                                                        <p className="text-secondary small">45% 3.2GHz</p>
                                                    </div>
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded-circle">
                                                            <CircleProgress percentage={65} color="#08a046" size={50} fillText={true} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 col-md-6 col-lg-12 mb-3">
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-4">
                                                        <div className="border rounded">
                                                            <div className="height-50 mb-2">
                                                                <AreaChart height={50} color="#ffc107" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <h5 className="mb-1">Network</h5>
                                                        <p className="text-secondary small">6 Gbps</p>
                                                    </div>
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded-circle">
                                                            <CircleProgress percentage={75} color="#ffc107" size={50} fillText={true} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 col-md-6 col-lg-12">
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-4">
                                                        <div className="border rounded">
                                                            <div className="height-50 mb-2">
                                                                <AreaChart height={50} color="#dc3545" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <h5 className="mb-1">WiFi-Hathway</h5>
                                                        <p className="text-secondary small">S: 25.00 R: 60.00 in Mbps</p>
                                                    </div>
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded-circle">
                                                            <CircleProgress percentage={35} color="#dc3545" size={50} fillText={true} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">

                    {/* Devices installation and access */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-shield-check h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Secure Surfing</h6>
                                        <p className="text-secondary small">Limited Category Access</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-body py-0">
                                <DataTable options={options1} className="table" id="dataTable1">
                                    <thead className="d-none">
                                        <tr>
                                            <th className="width-10"></th>
                                            <th className="">Connection</th>
                                            <th className="none width-80">Devices</th>
                                            <th className="none">Status</th>
                                            <th className="none" data-title="Description">Description</th>
                                            <th className="none" data-title="Users">Users</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-green">Active</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>10</b> <small className="text-secondary">No Jobs, Ads Blocker</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-success">Active</span>
                                            </td>
                                            <td>
                                                This is located at first floor near B201 room. Assigned for 25-30 employees.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi1 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi1"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Conference 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-red">Inactive</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>4</b> <small className="text-secondary">Portfolio, Internal portal</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-red">Inactive</span>
                                            </td>
                                            <td>
                                                This is located at 2nd floor Conference room. Assigned for 4 employees who are in meeting.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi2" />
                                                    <label className="form-check-label" htmlFor="tableactionwifi2"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 2</p>
                                                        <p className="text-secondary small">
                                                            1.05 GHz | <span className="text-theme-1 theme-yellow">Idle</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>5</b> <small className="text-secondary">No Jobs, Ads Blocker</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-yellow">Idle</span>
                                            </td>
                                            <td>
                                                Waiting room area open network low speed connectivity or visitors.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi3 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi3"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 4</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-green">Active</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>10</b> <small className="text-secondary">No Jobs, Ads Blocker</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-success">Active</span>
                                            </td>
                                            <td>
                                                This is located at first floor near B201 room. Assigned for 25-30 employees.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi4 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi4"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-green">Active</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>10</b> <small className="text-secondary">No Jobs, Ads Blocker</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-success">Active</span>
                                            </td>
                                            <td>
                                                This is located at first floor near B201 room. Assigned for 25-30 employees.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi5 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi5"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Conference 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-red">Inactive</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>4</b> <small className="text-secondary">Portfolio, Internal portal</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-red">Inactive</span>
                                            </td>
                                            <td>
                                                This is located at 2nd floor Conference room. Assigned for 4 employees who are in meeting.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi6 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi6"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 2</p>
                                                        <p className="text-secondary small">
                                                            1.05 GHz | <span className="text-theme-1 theme-yellow">Idle</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100"><b>5</b> <small className="text-secondary">No Jobs, Ads Blocker</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-yellow">Idle</span>
                                            </td>
                                            <td>
                                                Waiting room area open network low speed connectivity or visitors.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi7 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi7"></label>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </DataTable>
                            </div>
                        </div>
                    </div>

                    {/*charts category summary*/}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card theme-green mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-arrow-up-right h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Cost for devices</p>
                                        <h6>1542 <small>USD</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body px-0">
                                <div className="height-120 w-100 mb-1">
                                    <AreaChart
                                        labels={['1', '2', '3', '4', '5', '6', '7', '8']}
                                        data={[10, 15, 12, 18, 20, 15, 22, 18]}
                                        color="#08a046"
                                        fillColor="rgba(8, 160, 70, 0.85)"
                                        height={120}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card theme-red mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-arrow-up-right h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Cost for Internet</p>
                                        <h6>1522 <small>USD</small></h6>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body px-0">
                                <div className="height-120 w-100 mb-1">
                                    <AreaChart
                                        labels={['1', '2', '3', '4', '5', '6', '7', '8']}
                                        data={[15, 10, 18, 12, 22, 18, 15, 20]}
                                        color="#dc3545"
                                        fillColor="rgba(220, 53, 69, 0.85)"
                                        height={120}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Devices installation and access */}
                    <div className="col-12 col-xxl-5">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-wifi h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-purple rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">WiFi Router</h6>
                                        <p className="text-secondary small">5 Active | 1 Inactive</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-body py-0">
                                <DataTable options={options2} className="table" id="dataTable2">
                                    <thead className="d-none">
                                        <tr>
                                            <th className="width-12"></th>
                                            <th className="all">Router </th>
                                            <th className="desktop">Password</th>
                                            <th className="none">Connected</th>
                                            <th className="none">Status</th>
                                            <th className="none" data-title="Description">Description</th>
                                            <th className="none" data-title="Users">Users</th>
                                            <th className="width-80">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-green">Active</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> *********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0"><b>6525</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">6120 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge bg-success">Active</span>
                                            </td>
                                            <td>
                                                This is located at first floor near B201 room. Assigned for 25-30 employees.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi11 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi11"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Conference 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-red">Inactive</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100 mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> *********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100 mb-0"><b>3652</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">2142 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-danger">Inactive</span>
                                            </td>
                                            <td>
                                                This is located at 2nd floor Conference room. Assigned for 4 employees who are in meeting.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi21" />
                                                    <label className="form-check-label" htmlFor="tableactionwifi21"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Cafeteria </p>
                                                        <p className="text-secondary small">
                                                            1.05 GHz | <span className="text-theme-1 theme-yellow">Idle</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100 mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> *********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100 mb-0"><b>4251</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">3500 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-warning">Idle</span>
                                            </td>
                                            <td>
                                                Waiting room area open network low speed connectivity or visitors.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi31 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi31"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated w-100">Meeting Room 4</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-green">Active</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100 mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> **********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated w-100 mb-0"><b>6525</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">6120 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-success">Active</span>
                                            </td>
                                            <td>
                                                This is located at first floor near B201 room. Assigned for 25-30 employees.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi41 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi41"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated">Meeting Room 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-green">Active</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> **********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0"><b>6525</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">6120 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-success">Active</span>
                                            </td>
                                            <td>
                                                This is located at first floor near B201 room. Assigned for 25-30 employees.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi51 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi51"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated">Conference 1</p>
                                                        <p className="text-secondary small">
                                                            2.4 GHz | <span className="text-theme-1 theme-red">Inactive</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> **********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0"><b>6525</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">6120 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-danger">Inactive</span>
                                            </td>
                                            <td>
                                                This is located at 2nd floor Conference room. Assigned for 4 employees who are in meeting.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi61 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi61"></label>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="width-10"></td>
                                            <td className="width-200">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-wifi avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-1 text-truncated">Meeting Room 2</p>
                                                        <p className="text-secondary small">
                                                            1.05 GHz | <span className="text-theme-1 theme-yellow">Idle</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0">getWindoor1</p>
                                                <p className="text-secondary small"><i className="bi bi-eye vm"></i> **********</p>
                                            </td>
                                            <td>
                                                <p className="text-truncated mb-0"><b>6525</b> <small className="text-secondary">Devices</small></p>
                                                <p className="small">6120 <small className="text-secondary">Desktop</small>, 150 <small className="text-secondary">Laptops</small></p>
                                            </td>
                                            <td>
                                                <span className="badge text-bg-warning">Idle</span>
                                            </td>
                                            <td>
                                                Waiting room area open network low speed connectivity or visitors.
                                            </td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto avatar-group">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="mb-0">18+ users</p>
                                                        <p className="text-secondary small">Connected</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi71 " defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi71"></label>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </DataTable>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4><span className="text-gradient">Responsibility</span> comes with Reputed Job & <span className="text-gradient">remain attached</span></h4>
                        <p className="text-secondary">Along with giving permission you have to track it and think about data security.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">

                    {/* Ticket Resolution track */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={80} color="#0d6efd" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-blue position-absolute start-50 top-50 translate-middle rounded-circle">
                                                <i className="bi bi-patch-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Ticket Resolution</h6>
                                        <p className="text-secondary small">Last 6 Months</p>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                                <h5 className="mb-2">115824 <small className="small fw-normal text-theme-1 theme-green">18.71 (0.73%)</small></h5>
                                <div className="height-70 mb-1">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7', '8']} datasets={[{ data: [8, 12, 10, 14, 16, 12, 15, 13], color: 'rgba(56, 134, 250, 0.45)' }, { data: [10, 15, 12, 18, 20, 15, 22, 18], color: '#0d6efd' }]} height={70} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Server space */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cloud-download h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Azure server</h6>
                                        <p className="text-secondary small">Accessed Data</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h5>105 Gb <small className="fw-normal text-theme-1 theme-green">of 150 Gb</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small">1548k Files</p>
                                    </div>
                                </div>
                                <div className="progress height-30 bg-theme-1-subtle my-3">
                                    <div className="progress-bar bg-theme-1 theme-blue w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-yellow w-25" role="progressbar" aria-valuenow={10} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-red w-25" role="progressbar" aria-valuenow={5} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <div className="row gx-2 gx-lg-3">
                                    <p className="col-auto text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-blue me-1"></span>HTML</p>
                                    <p className="col-auto text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-yellow me-1"></span>CSS</p>
                                    <p className="col-auto text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-red me-1"></span>JS</p>
                                    <p className="col-auto text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1-subtle me-1"></span>Other</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Shared Drive */}
                    <div className="col-12 col-md-12 col-lg-12 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4 bg-theme-1 theme-yellow">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-folder h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Shared Drive</h6>
                                        <p className="opacity-75 small">Documents and Files </p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h5>105 Gb <small className="fw-normal opacity-75">of 150 Gb</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <p className="opacity-75 small">1548k Files</p>
                                    </div>
                                </div>
                                <div className="progress height-30 bg-white-opacity my-3">
                                    <div className="progress-bar bg-theme-1 theme-blue w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-green w-25" role="progressbar" aria-valuenow={10} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-red w-25" role="progressbar" aria-valuenow={5} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <div className="row gx-2 gx-lg-3">
                                    <p className="col-auto opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-blue me-1"></span>HTML</p>
                                    <p className="col-auto opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-green me-1"></span>CSS</p>
                                    <p className="col-auto opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-red me-1"></span>JS</p>
                                    <p className="col-auto opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-white-opacity me-1"></span>Other</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="row gx-3 gx-lg-4">

                    {/* Grid table*/}
                    <div className="col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-8 position-relative">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto mb-3 mb-lg-0">
                                        <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col-9 col-md-10 col-lg align-self-center mb-3 mb-lg-0">
                                        <h6 className="mb-0">Tickets Raised</h6>
                                        <p className="text-secondary small">All Open Tickets</p>
                                    </div>
                                    <div className="col-6 col-md-6 col-lg-auto mb-lg-0">
                                        <select className="form-select w-100">
                                            <option>All Categories</option>
                                            <optgroup label="Food">
                                                <option>- Work</option>
                                                <option>- Home</option>
                                            </optgroup>
                                            <optgroup label="Children">
                                                <option>- Fees</option>
                                                <option>- Enjoyment</option>
                                            </optgroup>
                                            <optgroup label="Transportation">
                                                <option>- Personal</option>
                                                <option>- Work</option>
                                            </optgroup>
                                            <optgroup label="Home">
                                                <option>- Rent</option>
                                                <option>- Maintenance</option>
                                            </optgroup>
                                            <option>Personal</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div className="col-6 col-md-6 col-lg-auto mb-lg-0">
                                        <div className="input-group ">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-search"></i></span>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search..."
                                                onChange={(e) => dtApi3?.search(e.target.value).draw()}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pt-0">
                                <DataTable options={options3} className="table mb-3" id="dataTable">
                                    <thead>
                                        <tr>
                                            <th className="all">ID</th>
                                            <th className="all">Raised By</th>
                                            <th className="none">Contact Details</th>
                                            <th className="desktop">Assigned To</th>
                                            <th className="tablet desktop">Status</th>
                                            <th className="tablet desktop">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>2054ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">David Warner</p>
                                                        <p className="text-secondary small">United Kingdom</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">david@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Jr. Sing</p>
                                                <p className="text-secondary small">Technical Helpdesk</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-yellow">Pending</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>105ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Winnie John</p>
                                                        <p className="text-secondary small">Australia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">winnie@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Brett Lee</p>
                                                <p className="text-secondary small">Assi. Server Expert</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-theme-1 theme-blue">Waiting</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>058ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Alicia Smith</p>
                                                        <p className="text-secondary small">United States</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">alicia@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Gal Seddist</p>
                                                <p className="text-secondary small">Finance Head</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Complete</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>500ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jr. Chen Li</p>
                                                        <p className="text-secondary small">United Kingdom</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">cheli@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Tech Guruji</p>
                                                <p className="text-secondary small">Product Manager</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Rejected</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>2054ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">David Warner</p>
                                                        <p className="text-secondary small">United Kingdom</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">david@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Jr. Sing</p>
                                                <p className="text-secondary small">Technical Helpdesk</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-yellow">Pending</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>105ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Winnie John</p>
                                                        <p className="text-secondary small">Australia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">winnie@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Brett Lee</p>
                                                <p className="text-secondary small">Assi. Server Expert</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-theme-1 theme-blue">Waiting</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>058ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Alicia Smith</p>
                                                        <p className="text-secondary small">United States</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">alicia@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Gal Seddist</p>
                                                <p className="text-secondary small">Finance Head</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Complete</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <td>500ID</td>
                                            <td>
                                                <div className="row gx-3 flex-nowrap align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-50 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jr. Chen Li</p>
                                                        <p className="text-secondary small">United Kingdom</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">cheli@sales..core.com</p>
                                                <p className="text-secondary small">+44 8466585****1154</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Tech Guruji</p>
                                                <p className="text-secondary small">Product Manager</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Rejected</span>
                                            </td>
                                            <td>
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-link btn-square dropdown-toggle no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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

                    {/* Shared drive files */}
                    <div className="col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-folder h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Shared Drive</h6>
                                        <p className="text-secondary small">Documents and Files</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-link btn-square text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                            </div>
                            <div className="card-body py-0">
                                <DataTable options={options4} className="table mb-0" id="dataTable">
                                    <thead className="d-none">
                                        <tr>
                                            <th className="">File</th>
                                            <th className="">Shared with</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-card-image avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Presentation</p>
                                                        <p className="text-secondary small">200 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-file-earmark-word avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Project Requirement</p>
                                                        <p className="text-secondary small">150 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-file-earmark-spreadsheet avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Timesheet</p>
                                                        <p className="text-secondary small">120 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-file-earmark-slides avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Presentation</p>
                                                        <p className="text-secondary small">350 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-card-image avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Presentation</p>
                                                        <p className="text-secondary small">200 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-card-image avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Preview</p>
                                                        <p className="text-secondary small">210 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-card-image avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Preview</p>
                                                        <p className="text-secondary small">210 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="bi bi-file-earmark-word avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                                    </div>
                                                    <div className="col" style={{ maxWidth: "calc(100% - 60px)" } as React.CSSProperties}>
                                                        <p className="mb-0 text-truncated w-100">Project Requirement</p>
                                                        <p className="text-secondary small">150 kb</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-end px-3">
                                                <p className="mb-0">15+ </p>
                                                <p className="text-secondary small mb-0">Shared</p>
                                            </td>
                                        </tr >
                                    </tbody >
                                </DataTable>
                            </div >
                        </div >
                    </div >

                </div >
            </div >
        </>
    )
};
export default NetworkDashboard;
