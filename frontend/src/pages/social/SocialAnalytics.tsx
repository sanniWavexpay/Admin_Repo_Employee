import React from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import AreaChart from '../../components/charts/AreaChart';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import HorizontalBarChart from '../../components/charts/HorizontalBarChart';
import VectorMap from '../../components/charts/VectorMap';

const SocialAnalytics: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Social Dashboard</h5>
                        <p className="text-secondary small">Social network growth and tracking</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/social-dashboard">Social</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Analytics</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">

                {/* Big chart traffic flow*/}
                <div className="row gx-3 gx-lg-4">

                    <div className="col-12 col-sm-12 col-lg-12 col-xl-6">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-globe h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Audience</h6>
                                        <p className="small text-secondary">All channels and source</p>
                                    </div>
                                    <div className="col-4 col-md-5 col-lg-5 col-xl-5 col-xxl-4">
                                        <select className="form-select w-100">
                                            <optgroup label="Social">
                                                <option>- Facebook</option>
                                                <option>- Instagram</option>
                                                <option>- Twitter</option>
                                            </optgroup>
                                            <optgroup label="Feed">
                                                <option>- Dribbble</option>
                                                <option>- Youtube</option>
                                                <option>- Behance</option>
                                                <option>- Blogs</option>
                                            </optgroup>
                                            <option>Referral</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="tab-content" id="myTabContent">
                                    <div className="tab-pane fade show active" id="trafic1" role="tabpanel" aria-labelledby="trafic1-tab">
                                        <div className="height-280">
                                            <AreaChart
                                                labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                                                datasets={[
                                                    { data: [10, 30, 15, 25, 22, 30, 28, 35, 32, 20, 38, 45], color: '#dc3545', fillColor: 'rgba(220, 53, 69, 0.0)', borderWidth: 2 },
                                                    { data: [40, 38, 45, 43, 50, 15, 25, 20, 30, 28, 35, 33], color: '#0d6efd', fillColor: 'rgba(13, 110, 253, 0.0)', borderWidth: 2 }
                                                ]}
                                                height={280}
                                                scalesx={true}
                                                scalesy={true}
                                            />
                                        </div>
                                    </div>
                                    <div className="tab-pane fade" id="trafic2" role="tabpanel" aria-labelledby="trafic2-tab">...</div>
                                    <div className="tab-pane fade" id="trafic3" role="tabpanel" aria-labelledby="trafic3-tab">...</div>
                                </div>
                            </div>
                            <div className="card-footer px-3 py-0 p-lg-0">
                                <ul className="nav nav-underline nav-fill" id="myTab" role="tablist">
                                    <li className="nav-item" role="presentation">
                                        <button className="nav-link active px-0 px-lg-2" id="trafic1-tab" data-bs-toggle="tab" data-bs-target="#trafic1" type="button" role="tab" aria-controls="trafic1" aria-selected="true">
                                            <small className="text-secondary d-block mb-1">Engagement</small>
                                            <span>2,545,05 <small className="text-theme-1 theme-green d-block d-sm-inline-block mt-1 mt-sm-0">(0.73%)</small></span>
                                        </button>
                                    </li>
                                    <li className="nav-item" role="presentation">
                                        <button className="nav-link px-0 px-lg-2" id="trafic2-tab" data-bs-toggle="tab" data-bs-target="#trafic2" type="button" role="tab" aria-controls="trafic2" aria-selected="false">
                                            <small className="text-secondary d-block mb-1">Clicks</small>
                                            <span>1,545,05 <small className="text-theme-1 theme-green d-block d-sm-inline-block mt-1 mt-sm-0">(10.61%)</small></span>
                                        </button>
                                    </li>
                                    <li className="nav-item" role="presentation">
                                        <button className="nav-link px-0 px-lg-2" id="trafic3-tab" data-bs-toggle="tab" data-bs-target="#trafic3" type="button" role="tab" aria-controls="trafic3" aria-selected="false">
                                            <small className="text-secondary d-block mb-1">Shares</small>
                                            <span>1,845,05 <small className="text-theme-1 theme-green d-block d-sm-inline-block mt-1 mt-sm-0">(1.73%)</small></span>
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-md-6 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card bg-theme-r-gradient text-white mb-3 mb-lg-4">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Realtime</h6>
                                        <p className="small opacity-75">Right now at this time</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="height-80 mb-3">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7']} datasets={[{ data: [12, 18, 14, 20, 22, 18, 24], color: '#ffffff' }, { data: [10, 15, 12, 17, 19, 16, 21], color: 'rgba(255, 255, 255, 0.5)' }]} height={80} />
                                </div>
                                <p className="opacity-75 small mb-0">Active Pages</p>
                                <h6>5 <small className="fw-normal">at the moment</small></h6>
                            </div>
                            <div className="card-footer p-0">
                                <ul className="list-group list-group-flush border-0 bg-none mb-2">
                                    <li className="list-group-item text-white">
                                        <div className="row gx-3">
                                            <div className="col align-self-center">
                                                <a className="style-none text-white">getAdminUX/home</a>
                                            </div>
                                            <div className="col-auto">
                                                30
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item text-white">
                                        <div className="row gx-3">
                                            <div className="col align-self-center">
                                                <a className="style-none text-white">dashboard/finance</a>
                                            </div>
                                            <div className="col-auto">
                                                8
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item text-white">
                                        <div className="row gx-3">
                                            <div className="col align-self-center">
                                                <a className="style-none text-white">network/devices</a>
                                            </div>
                                            <div className="col-auto">
                                                11
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item text-white">
                                        <div className="row gx-3">
                                            <div className="col align-self-center">
                                                <a className="style-none text-white">device/performance</a>
                                            </div>
                                            <div className="col-auto">
                                                12
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item text-white">
                                        <div className="row gx-3">
                                            <div className="col align-self-center">
                                                <a className="style-none text-white">getAdminUX/license</a>
                                            </div>
                                            <div className="col-auto">
                                                25
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-md-6 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-arrow-repeat h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Best traffic Channel</h6>
                                        <p className="small opacity-75">Increase sales </p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <div className="col-auto">
                                        <i className="bi bi-instagram h5 avatar avatar-40 border text-gradient rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row gx-0">
                                            <div className="col">
                                                <p className="small text-secondary">Instagram</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-green">+5%</p>
                                            </div>
                                        </div>
                                        <h6>1.5M <small className="text-normal text-secondary">Follower</small></h6>
                                    </div>
                                </div>
                                <div className="height-90 mb-3">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7']} datasets={[{ data: [8, 12, 10, 14, 16, 12, 15], color: '#f72aa5' }, { data: [10, 15, 12, 18, 20, 15, 22], color: 'rgba(255, 67, 161, 0.4)' }]} height={90} />
                                </div>
                                <div className="row text-center">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Post Likes</p>
                                        <h6>55.15 k</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Shares</p>
                                        <h6>11.2 k</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Reach</p>
                                        <h6>1.5 m</h6>
                                    </div>
                                </div>
                                <p>Your most popular traffic source is Instagram</p>
                                <p className="text-secondary small">You have 38% users comes from instagram and you should maintain your network thats our recommendations.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* statistics summary */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-xl-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-youtube h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row gx-0">
                                            <div className="col">
                                                <p className="small text-secondary">Youtube</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-green">+2%</p>
                                            </div>
                                        </div>
                                        <h6>1.75M <small className="text-secondary">Follower</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="height-60 mb-2">
                                    <BarChart labels={['1', '2', '3', '4', '5']} datasets={[{ data: [10, 14, 12, 16, 18], color: '#dc3545' }, { data: [8, 11, 10, 13, 15], color: 'rgba(220, 53, 69, 0.5)' }]} height={60} />
                                </div>

                                <div className="row gx-3">
                                    <div className="col-6 col-sm mb-3">
                                        <p className="text-secondary small mb-0">Likes</p>
                                        <h6>65.35K</h6>
                                    </div>
                                    <div className="col-6 col-sm mb-3">
                                        <p className="text-secondary small mb-0">Shares</p>
                                        <h6>12.5K</h6>
                                    </div>
                                    <div className="col-6 col-sm mb-3">
                                        <p className="text-secondary small mb-0">Reach</p>
                                        <h6>1.75M</h6>
                                    </div>
                                    <div className="col-6 col-sm mb-3">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>85.01K</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header ">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-linkedin h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-blue rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row mb-0">
                                            <div className="col">
                                                <p className="text-secondary small">Linkedin</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-red small">-1.58%</p>
                                            </div>
                                        </div>
                                        <h6>1.8M <small>Connections</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-12 col-sm-6">
                                        <div className="height-110 mb-3">
                                            <AreaChart height={110} color="#0d6efd" />
                                        </div>
                                    </div>
                                    <div className="col-12 col-sm-6">
                                        <div className="row gx-2">
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Likes</p>
                                                <h6>65.35K</h6>
                                            </div>
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Shares</p>
                                                <h6>12.5K</h6>
                                            </div>
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Reach</p>
                                                <h6>1.75M</h6>
                                            </div>
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Clicks</p>
                                                <h6>85.01K</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header ">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-twitter h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-cyan rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row mb-0">
                                            <div className="col">
                                                <p className="text-secondary small">Twitter</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-green small">2.15%</p>
                                            </div>
                                        </div>
                                        <h6>1.75M <small>Connections</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-12 col-sm-6">
                                        <div className="height-110 mb-3">
                                            <AreaChart height={110} color="#0dc0f6" />
                                        </div>
                                    </div>
                                    <div className="col-12 col-sm-6">
                                        <div className="row gx-2">
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Likes</p>
                                                <h6>65.35k</h6>
                                            </div>
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Shares</p>
                                                <h6>12.5k</h6>
                                            </div>
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Reach</p>
                                                <h6>1.75m</h6>
                                            </div>
                                            <div className="col col-sm-6 mb-3">
                                                <p className="text-secondary small mb-0">Clicks</p>
                                                <h6>85.01k</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Statistics helps to <span className="text-gradient">understand user's behavior</span> for better world</h4>
                        <p className="text-secondary">Whenever you thought of to create new feature and update SEO this data required the most.</p>
                    </div>
                </div>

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
                        </div>
                    </div>
                    <div className="card-body">
                        <div className="row gx-3">
                            <div className="col-12 col-md-12 col-lg-8">
                                <VectorMap height={300} />
                            </div>
                            <div className="col-12 col-md-12 col-lg-4">
                                <div className="height-300 w-100">
                                    <HorizontalBarChart
                                        labels={['USA', 'India', 'UK', 'Canada', 'Australia']}
                                        data={[45, 35, 25, 20, 15]}
                                        color="#0d6efd"
                                        height={300}
                                        scalesx={true}
                                        scalesy={true}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="card-footer">
                        <div className="row gx-3">
                            <div className="col-6 col-md col-lg-3 col-xl-2 mb-3 mb-md-0">
                                <p className="text-secondary small mb-1">Users</p>
                                <h5>5.1k <small className="text-green fw-linormal"><i className=" bi bi-arrow-up vm small"></i> 12%</small></h5>
                            </div>
                            <div className="col-6 col-md col-lg-3 col-xl-2 mb-3 mb-md-0">
                                <p className="text-secondary small mb-1">Sessions</p>
                                <h5>6.8k <small className="text-green fw-linormal"><i className=" bi bi-arrow-up vm small"></i> 2.1%</small></h5>
                            </div>
                            <div className="col-6 col-md col-lg-3 col-xl-2">
                                <p className="text-secondary small mb-1">Bounce Rate</p>
                                <h5>3.18% <small className="text-red fw-lignormal"><i className=" bi bi-arrow-up vm small"></i> -4.2%</small></h5>
                            </div>
                            <div className="col-6 col-md col-lg-3 col-xl-2">
                                <p className="text-secondary small mb-1">Session Duration</p>
                                <h5>1m 16s <small className="text-green fw-normal"><i className=" bi bi-arrow-up vm small"></i> 3.7%</small></h5>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-5 col-xl-4 col-xxl-4">
                        {/* Chart traffic */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-gender-ambiguous h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-purple rounded"></i>
                                    </div>
                                    <div className="col-auto align-self-center">
                                        <h6 className="mb-1">Traffic by Genders</h6>
                                        <p className="text-secondary small">114586 users visited</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="width-200 position-relative text-center mb-3 mb-lg-4 mx-auto">
                                    <DoughnutChart data={[14000, 13568]} labels={['Male', 'Female']} colors={['#0d6efd', '#dc3545']} height={200} />
                                    <div className="avatar avatar-140 position-absolute top-50 start-50 translate-middle shadow bg-white rounded-circle ">
                                        <div className="w-100 lh-20">
                                            <h5 className="mb-1">29.98K</h5>
                                            <p className="text-success small">18.71 (0.73%)</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6 text-end">
                                        <div className="row gx-3">
                                            <div className="col">
                                                <h6 className="text-dark mb-0">14000</h6>
                                                <p className="text-secondary small">Male Visitors</p>
                                            </div>
                                            <div className="col-auto">
                                                <span className="avatar avatar-40 bg-blue rounded text-white">
                                                    <i className="bi bi-gender-male h5"></i>
                                                </span>
                                            </div>
                                            <div className="col-12 mt-3">
                                                <div className="row gx-3">
                                                    <div className="col">
                                                        <p className="text-secondary small">Home</p>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="text-green small">55%</p>
                                                    </div>
                                                </div>
                                                <div className="row gx-3">
                                                    <div className="col">
                                                        <p className="text-secondary small">Work</p>
                                                    </div>
                                                    <div className="col-auto">
                                                        <p className="text-green small">45%</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <span className="avatar avatar-40 bg-theme-1 theme-red rounded text-white">
                                                    <i className="bi bi-gender-female h5"></i>
                                                </span>
                                            </div>
                                            <div className="col">
                                                <h6 className="text-dark mb-0">13568</h6>
                                                <p className="text-secondary small">Female Visitors</p>
                                            </div>
                                            <div className="col-12 mt-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <p className="text-green small">73%</p>
                                                    </div>
                                                    <div className="col">
                                                        <p className="text-secondary small">Home</p>
                                                    </div>
                                                </div>
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <p className="text-green small">27%</p>
                                                    </div>
                                                    <div className="col">
                                                        <p className="text-secondary small">Work</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Male Traffic card */}
                    <div className="col-12 col-md-6 col-lg-7 col-xl-8 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-gender-male h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-blue rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Male Traffics</h6>
                                        <p className="text-secondary small">Last 6 Months</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <h5 className="mb-1">2,545 <small className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i> 108(0.73%)</small></h5>
                                <p className="mb-3"><span className="text-secondary ">Age range:</span> 26-55</p>
                                <div className="height-160">
                                    <AreaChart
                                        labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
                                        data={[10, 20, 15, 25, 22, 30]}
                                        color="#08a046"
                                        fillColor="rgba(8, 160, 70, 0.85)"
                                        height={160}
                                        scalesx={true}
                                        scalesy={true}
                                    />
                                </div>
                            </div>
                            <div className="card-footer text-center">
                                <div className="row gx-3 justify-content-center">
                                    <div className="col-auto">
                                        <i className="bi bi-phone h5 mb-2 d-block"></i>
                                        <p className="text-secondary small mb-1">Mobile</p>
                                        <h6>5.1k <small className="text-green fw-normal"><i className=" bi bi-arrow-up vm small"></i> 12%</small></h6>
                                    </div>
                                    <div className="col-auto">
                                        <i className="bi bi-tablet-landscape h5 mb-2 d-block"></i>
                                        <p className="text-secondary small mb-1">Tablet</p>
                                        <h6>6.8k <small className="text-green fw-normal"><i className=" bi bi-arrow-up vm small"></i> 2.1%</small></h6>
                                    </div>
                                    <div className="col-auto">
                                        <i className="bi bi-laptop h5 mb-2 d-block"></i>
                                        <p className="text-secondary small mb-1">Laptop</p>
                                        <h6>3.18% <small className="text-red fw-normal"><i className=" bi bi-arrow-up vm small"></i> -4.2%</small></h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Female traffic card */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-gender-female h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Female Traffic</h6>
                                        <p className="text-secondary small">Last 6 Months</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <h5 className="mb-1">4,101 <small className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i> 108 (1.83%)</small></h5>
                                <p className="mb-3"><span className="text-secondary">Age range:</span> 26-55</p>
                                <div className="height-160">
                                    <AreaChart
                                        labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
                                        data={[12, 22, 18, 28, 25, 35]}
                                        color="#dc3545"
                                        fillColor="rgba(220, 53, 69, 0.85)"
                                        height={160}
                                        scalesx={true}
                                        scalesy={true}
                                    />
                                </div>
                            </div>
                            <div className="card-footer text-center">
                                <div className="row gx-3 justify-content-center">
                                    <div className="col-auto">
                                        <i className="bi bi-phone h5 mb-2 d-block"></i>
                                        <p className="text-secondary small mb-1">Mobile</p>
                                        <h6>5.1k <small className="text-green fw-normal"><i className=" bi bi-arrow-up vm small"></i> 12%</small></h6>
                                    </div>
                                    <div className="col-auto">
                                        <i className="bi bi-tablet-landscape h5 mb-2 d-block"></i>
                                        <p className="text-secondary small mb-1">Tablet</p>
                                        <h6>6.8k <small className="text-green fw-normal"><i className=" bi bi-arrow-up vm small"></i> 2.1%</small></h6>
                                    </div>
                                    <div className="col-auto">
                                        <i className="bi bi-laptop h5 mb-2 d-block"></i>
                                        <p className="text-secondary small mb-1">Laptop</p>
                                        <h6>3.18% <small className="text-red fw-normal"><i className=" bi bi-arrow-up vm small"></i> -4.2%</small></h6>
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
export default SocialAnalytics;