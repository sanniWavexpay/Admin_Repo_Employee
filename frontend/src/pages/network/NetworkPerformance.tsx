import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import BarChart from '../../components/charts/BarChart';
import VectorMap from '../../components/charts/VectorMap';
import HorizontalBarChart from '../../components/charts/HorizontalBarChart';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';


DataTable.use(DT);
DataTable.use(Responsive);

const NetworkPerformance: React.FC = () => {
    const options1 = useMemo(() => ({
        responsive: true,
        pageLength: 5,
        lengthChange: false,
        searching: false,
        paging: true,
        info: true,
        dom: 'rtip',
    }), []);

    const options2 = useMemo(() => ({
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
                        <h5 className="mb-0">Network Performance</h5>
                        <p className="text-secondary small">Track performance of your hardware and server</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/network-dashboard">Network</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Performance</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row mb-3 mb-lg-4">
                    <div className="col text-center">
                        <h4>Every customer is <span className="text-gradient">as Important as</span> your business to you</h4>
                        <p className="text-secondary">Make sure your servers & hardware are up and running well. Do not lose your customers.</p>
                    </div>
                </div>

                {/* network server performance */}
                <div className="height-200 mb-3 mb-lg-4">
                    <AreaChart
                        labels={['00:00', '00:05', '00:10', '00:15', '00:20', '00:25', '00:30', '00:35', '00:40', '00:45', '00:50', '00:55', '01:00',
                            '01:05', '01:10', '01:15', '01:20', '01:25', '01:30']}
                        data={[10, 20, 12, 18, 20, 11, 25, 20, 24, 28, 22, 30, 20, 11, 25, 20, 24, 20, 11, 25, 20,]}
                        color="#0d6efd"
                        fillColor="rgba(13, 110, 253, 0.85)"
                        height={200}
                        tension={0}
                        scalesx={true}
                        scalesy={true}
                    />
                </div>

                {/* summary blocks */}
                <div className="row gx-3 gx-lg-4">

                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-hdd-stack h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Storage</h6>
                                        <p className="small text-secondary">Perform Good</p>
                                    </div>
                                    <div className="col-auto ms-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-3">
                                        <div className="border rounded">
                                            <div className="height-50 w-100 mb-2">
                                                <AreaChart height={50} color="#0d6efd" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1">R/W 5.5/6 GB</h5>
                                        <p className="text-secondary small">1TB Sumsung Evo SSD</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-speedometer h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col-auto">
                                        <h6 className="mb-0">CPU</h6>
                                        <p className="small text-secondary">Uptime 100%</p>
                                    </div>
                                    <div className="col-auto ms-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-3">
                                        <div className="border rounded">
                                            <div className="height-50 mb-2">
                                                <AreaChart height={50} color="#08a046" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1">45% 4.6GHz</h5>
                                        <p className="text-secondary small">Core i7 11548, Octa core</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={65} color="#08a046" size={60} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cpu h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col-auto">
                                        <h6 className="mb-0">Internet</h6>
                                        <p className="small text-secondary">Uptime 90%</p>
                                    </div>
                                    <div className="col-auto ms-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-3">
                                        <div className="border rounded">
                                            <div className="height-50 mb-2">
                                                <AreaChart height={50} color="#dc3545" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1"><i className="bi bi-arrow-up-right text-theme-1 theme-red"></i> 65.0 <i className="bi bi-arrow-down-left text-theme-1 theme-green"></i> 100.0 </h5>
                                        <p className="text-secondary small">AT & T (Speed in Mbps)</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} fillText={true} />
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
                        <div className="card adminuiux-card bg-l-gradient-light theme-yellow mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h6 className="mb-0">Virus Alert</h6>
                                        <p className="text-secondary small">Possible Threat Detected</p>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 h5 bg-theme-1-subtle text-theme-1 theme-orange rounded">
                                            <i className="bi bi-exclamation-triangle"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary mb-1">Recently below virus/threat detected</p>
                                        <h6><i className="bi bi-bug text-red me-2"></i> trojonhorse-11-582ID-24</h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <a className="btn btn-link">View full list</a>
                            </div>
                        </div>
                    </div>
                    {/*charts category summary*/}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-green mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Cost of Maintenance</p>
                                        <h6>1542 <small>USD/Month</small></h6>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col">
                                        <h5>15284.00<br /><small className="fw-light">USD/Month</small></h5>
                                    </div>
                                    <div className="col-auto text-end">
                                        <p className="text-secondary">Revenue generated<br />by this server</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-60 w-100 mb-1">
                                    <AreaChart height={50} color="#08a046" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-red mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Cost for Internet</p>
                                        <h6>1022 <small>USD</small></h6>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col">
                                        <h5>62.30<br /><small className="fw-light">USD/Month</small></h5>
                                    </div>
                                    <div className="col-auto text-end">
                                        <p className="text-secondary">Average Maintenance <br />for this server</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-60 w-100 mb-1">
                                    <AreaChart height={50} color="#dc3545" />
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="row mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Digitization is not just <span className="text-gradient">Global Connectivity Medium</span> for interaction between humans</h4>
                        <p className="text-secondary">Now a days, We can sent commands/orders to a machine which can be anywhere in this UNIVERSE.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-8">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Traffic Source</h6>
                                        <p className="text-secondary small">Visitors/Users around the <b>Earth</b></p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <VectorMap height={300} />
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3">
                                    <div className="col-6 col-md-3 col-lg-2 mb-3 mb-md-0">
                                        <p className="text-secondary small mb-1">Users</p>
                                        <h5>5.1k <small className="text-green fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> 12%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-3 col-lg-2 mb-3 mb-md-0">
                                        <p className="text-secondary small mb-1">Sessions</p>
                                        <h5>6.8k <small className="text-green fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> 2.1%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-3 col-lg-2">
                                        <p className="text-secondary small mb-1">Bounce Rate</p>
                                        <h5>3.18% <small className="text-red fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> -4.2%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-3 col-lg-2">
                                        <p className="text-secondary small mb-1">Session Duration</p>
                                        <h5>1m 16s <small className="text-green fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> 3.7%</small></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-globe h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Country</h6>
                                        <p className="text-secondary small">Visitors/Users around the <b>Earth</b></p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="height-300 w-100">
                                    <HorizontalBarChart
                                        labels={['USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'India', 'Japan']}
                                        datasets={[
                                            {
                                                data: [45, 38, 32, 28, 25, 22, 18, 15],
                                                label: 'Current Month',
                                                color: '#0d6efd',
                                                barThickness: 12
                                            },
                                            {
                                                data: [40, 35, 30, 25, 22, 20, 16, 12],
                                                label: 'Previous Month',
                                                color: 'rgba(13, 110, 253, 0.3)',
                                                barThickness: 12
                                            }
                                        ]}
                                        height={300}
                                        scalesy={true}
                                    />
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3">
                                    <div className="col-6 col-md-4 mb-3 mb-md-0">
                                        <p className="text-secondary small mb-1">Users</p>
                                        <h5>5.1k <small className="text-green fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> 12%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-4 mb-3 mb-md-0">
                                        <p className="text-secondary small mb-1">Sessions</p>
                                        <h5>6.8k <small className="text-green fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> 2.1%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-4">
                                        <p className="text-secondary small mb-1">Bounce Rate</p>
                                        <h5>3.18% <small className="text-red fw-light fs-12"><i className=" bi bi-arrow-up vm"></i> -4.2%</small></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* Ticket Resolution track */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={65} color="#0d6efd" size={50} />
                                            <div className="avatar avatar-30 h6 bg-theme-1-subtle text-theme-1 theme-blue position-absolute start-50 top-50 translate-middle rounded-circle">
                                                <i className="bi bi-patch-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Ticket Resolution</h6>
                                        <p className="text-secondary small">Last 6 Months</p>
                                    </div>
                                </div>

                                <h5>115824 <small className="fw-normal text-theme-1 theme-green">18.71 (0.73%)</small></h5>
                                <div className="height-80">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7', '8']} datasets={[{ data: [8, 12, 10, 14, 16, 12, 15, 13], color: 'rgba(56, 134, 250, 0.45)' }, { data: [10, 15, 12, 18, 20, 15, 22, 18], color: '#0d6efd' }]} height={80} />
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
                                <div className="progress bg-theme-1-subtle text-theme-1 height-30 my-3">
                                    <div className="progress-bar bg-theme-1 theme-yellow w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-green w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-red w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1-subtle text-theme-1 w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <div className="row gx-3">
                                    <p className="col text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-yellow me-1"></span>HTML</p>
                                    <p className="col text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-green me-1"></span>CSS</p>
                                    <p className="col text-secondary small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-red me-1"></span>JS</p>
                                    <p className="col text-secondary small mb-2"><span className="avatar avatar-10 bg-white-opacity text-white me-1"></span>Other</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Shared Drive */}
                    <div className="col-12 col-md-12 col-lg-12 col-xxl-4 mb-3 mb-lg-4">
                        <div className="card adminuiux-card bg-theme-1 theme-blue">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-folder h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Shared Drive</h6>
                                        <p className="opacity-75 small">Documents and Files </p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h5>105 Gb <small className="fw-normal opacity-50">of 150 Gb</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <p className="opacity-75 small">1548k Files</p>
                                    </div>
                                </div>
                                <div className="progress bg-white-opacity text-white height-30 my-3">
                                    <div className="progress-bar bg-theme-1 theme-yellow w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-green w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-red w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-white-opacity text-white w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <div className="row gx-3">
                                    <p className="col opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-yellow me-1"></span>HTML</p>
                                    <p className="col opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-green me-1"></span>CSS</p>
                                    <p className="col opacity-75 small mb-2"><span className="avatar avatar-20 rounded-2 bg-theme-1 theme-red me-1"></span>JS</p>
                                    <p className="col opacity-75 small mb-2"><span className="avatar avatar-10 bg-white-opacity text-white me-1"></span>Other</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-8 position-relative mb-3 mb-lg-4">
                        {/* Grid table*/}
                        <div className="card adminuiux-card">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto mb-3 mb-md-0">
                                        <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col-9 col-md align-self-center mb-3 mb-md-0">
                                        <h6 className="mb-0">Tickets</h6>
                                        <p className="text-secondary small">All Open Tickets</p>
                                    </div>
                                    <div className="col-6 col-md-auto col-lg-4 col-xl-4 col-xxl-3">
                                        <select className="form-select">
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
                                    <div className="col-6 col-md-auto">
                                        <div className="input-group ">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-search"></i></span>
                                            <input type="text" className="form-control" placeholder="Search..." />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pt-0">
                                <DataTable options={options1} className="table mb-2" id="dataTable1">
                                    <thead>
                                        <tr>
                                            <th className="all width-10"></th>
                                            <th className="all">ID</th>
                                            <th className="all">Raised By</th>
                                            <th className="none">Contact Details</th>
                                            <th className="desktop">Assigned To</th>
                                            <th className="tablet desktop">Status</th>
                                            <th className="all">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td></td>
                                            <td>2054ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>105ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>058ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>500ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>2054ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>105ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>058ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                                            <td>500ID</td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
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
                    {/* Shared drive files */}
                    <div className="col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-4 mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100">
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
                                <DataTable options={options2} className="table" id="dataTable2">
                                    <thead className="d-none">
                                        <tr>
                                            <th className="width-180">File</th>
                                            <th className="all width-80">Shared with</th>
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
                                                <p className="mb-0">13+ </p>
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
                                                <p className="mb-0">5+ </p>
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
                                </DataTable >
                            </div >
                        </div >
                    </div >
                </div >
            </div >
        </>
    )
};
export default NetworkPerformance;

