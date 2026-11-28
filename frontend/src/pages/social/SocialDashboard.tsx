import React from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import AreaChart from '../../components/charts/AreaChart';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import VectorMap from '../../components/charts/VectorMap';



// Learning pages
const SocialDashboard: React.FC = () => {


    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Social Dashboard</h5>
                        <p className="text-secondary small">Digital Marketing Analytics Dashboard</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Social</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                {/* statistics summary */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-sm-6 col-md-6 col-lg-6 col-xl-3 col-xxl-2">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-instagram h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-pink rounded"></i>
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
                                        <h6>1.5M <small className="fs-14 text-secondary fw-normal">Follower</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="height-90 mb-3">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7']} datasets={[{ data: [8, 12, 10, 14, 16, 12, 15], color: '#f72aa5' },
                                    { data: [10, 15, 12, 18, 20, 15, 22], color: 'rgba(255, 67, 161, 0.4)' }]} height={90} />
                                </div>
                                <div className="row gx-2">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Post Likes</p>
                                        <h6>55.15k</h6>
                                    </div>
                                    <div className="col text-end mb-3">
                                        <p className="text-secondary small mb-0">Shares</p>
                                        <h6>11.2k</h6>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Reach</p>
                                        <h6>1.5M</h6>
                                    </div>
                                    <div className="col text-end mb-3">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>60.01k</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-md-6 col-lg-6 col-xl-3 col-xxl-2">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-facebook h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-blue rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row gx-0">
                                            <div className="col">
                                                <p className="small text-secondary">Facebook</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-green">+1%</p>
                                            </div>
                                        </div>
                                        <h6>1.5M <small className="fs-14 text-secondary fw-normal">Likes</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="height-90 mb-3">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7']} datasets={[{ data: [10, 15, 12, 18, 20, 15, 22], color: '#0d6efd' }, { data: [8, 12, 10, 14, 16, 12, 18], color: 'rgba(13, 110, 253, 0.5)' }]} height={90} />
                                </div>
                                <div className="row gx-2">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Post Likes</p>
                                        <h6>65.35K</h6>
                                    </div>
                                    <div className="col text-end mb-3">
                                        <p className="text-secondary small mb-0">Shares</p>
                                        <h6>12.5K</h6>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Reach</p>
                                        <h6>1.75M</h6>
                                    </div>
                                    <div className="col text-end mb-3">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>85.01K</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-dribbble h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-pink rounded"></i>
                                    </div>
                                    <div className="col-auto">
                                        <div className="row gx-0">
                                            <div className="col">
                                                <p className="small text-secondary">Dribbble</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-green">+1%</p>
                                            </div>
                                        </div>
                                        <h6>1.5M <small className="fs-14 text-secondary fw-normal">Follower</small></h6>
                                    </div>
                                    <div className="col-4 ms-auto">
                                        <div className="height-40">
                                            <BarChart labels={['1', '2', '3', '4', '5']} datasets={[{ data: [8, 12, 10, 14, 16], color: '#f72aa5' }, { data: [10, 14, 12, 16, 18], color: 'rgba(255, 67, 161, 0.4)' }]} height={40} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-2">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Post Likes</p>
                                        <h6>65.35K</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Shares</p>
                                        <h6>12.5K</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Reach</p>
                                        <h6>1.75M</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>85.01K</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-youtube h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col-auto">
                                        <div className="row gx-0">
                                            <div className="col">
                                                <p className="small text-secondary">Youtube</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-green">+2%</p>
                                            </div>
                                        </div>
                                        <h6>1.75M <small className="fs-14 text-secondary fw-normal">Subscriber</small></h6>
                                    </div>
                                    <div className="col-4 ms-auto">
                                        <div className="height-40">
                                            <BarChart labels={['1', '2', '3', '4', '5']} datasets={[{ data: [10, 14, 12, 16, 18], color: '#dc3545' }, { data: [8, 11, 10, 13, 15], color: 'rgba(220, 53, 69, 0.5)' }]} height={40} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-2">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Post Likes</p>
                                        <h6>65.35K</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Shares</p>
                                        <h6>12.5K</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Reach</p>
                                        <h6>1.75M</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>85.01K</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-12 col-xxl-4">
                        {/* Social card */}
                        <div className="card adminuiux-card bg-theme-r-gradient text-white mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Popular Post</h6>
                                        <p className="opacity-75">21 October 2021</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body ">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-4 col-md-3 col-lg-3 col-xl-3 col-xxl-4 mb-3">
                                        <figure className="coverimg rounded w-100 height-120 mb-0">
                                            <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" className="mw-100" />
                                        </figure>
                                    </div>
                                    <div className="col mb-3">
                                        <h6 className="mb-2">Learn about software and Framework. All Design and Usability practices</h6>
                                        <p className="opacity-75 small mb-1">We have represented best product and template with great user experience</p>
                                    </div>
                                </div>

                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <p className="opacity-75 mb-1">Engaged Audience</p>
                                        <h6>2,545,05</h6>
                                    </div>
                                    <div className="col-auto ms-auto">
                                        <Link to="/app/blogs" className="btn btn-link text-white">Read More</Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Big chart traffic flow */}
                <div className="card adminuiux-card mb-3 mb-lg-4">
                    <div className="card-header">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto mb-3 mb-lg-0">
                                <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                            </div>
                            <div className="col mb-3 mb-lg-0">
                                <h6 className="mb-0">Server</h6>
                                <p className="small text-secondary">Uptime 100%</p>
                            </div>
                            <div className="col-12 col-md-6 col-lg-4">
                                <select className="choices w-100" multiple data-placeholder="Select Account">
                                    <optgroup label="Social">
                                        <option value="Facebook">Facebook</option>
                                        <option>Instagram</option>
                                        <option>Twitter</option>
                                    </optgroup>
                                    <optgroup label="Feed">
                                        <option>Dribbble</option>
                                        <option>Youtube</option>
                                        <option>Behance</option>
                                        <option>Blogs</option>
                                    </optgroup>
                                    <option>Referral</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="card-body pb-0">
                        <div className="tab-content" id="myTabContent">
                            <div className="tab-pane fade show active" id="trafic1" role="tabpanel" aria-labelledby="trafic1-tab">
                                <div className="row gx-3">
                                    <div className="col-12 col-md-12 col-lg-7 col-xl-9 mb-3 mb-lg-0">
                                        <div className="height-180">
                                            <AreaChart
                                                labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                                                datasets={[
                                                    { data: [10, 30, 15, 25, 22, 30, 28, 35, 32, 20, 38, 45], color: '#dc3545', fillColor: 'rgba(220, 53, 69, 0.85)' },
                                                    { data: [40, 38, 45, 43, 50, 15, 25, 20, 30, 28, 35, 33,], color: '#0d6efd', fillColor: 'rgba(13, 110, 253, 0.85)' }
                                                ]}
                                                height={180}
                                                scalesx={true}
                                                scalesy={true}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-12 col-lg-5 col-xl-3">
                                        <div className="row gx-3">
                                            <div className="col-12 col-md-6 col-lg-12 mb-3">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="avatar avatar-10 rounded bg-red"></i>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-1">2021 total Traffic</h6>
                                                        <div className="row small">
                                                            <div className="col text-secondary">Share</div>
                                                            <div className="col-auto text-theme-1 theme-green">10.15%</div>
                                                        </div>
                                                        <div className="row small">
                                                            <div className="col text-secondary">Likes</div>
                                                            <div className="col-auto text-theme-1 theme-red">5.63%</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 col-md-6 col-lg-12">
                                                <div className="row gx-3">
                                                    <div className="col-auto">
                                                        <i className="avatar avatar-10 rounded bg-theme-1 theme-blue"></i>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-1">2022 total Traffic</h6>
                                                        <div className="row small">
                                                            <div className="col text-secondary">Share</div>
                                                            <div className="col-auto text-theme-1 theme-green">10.15%</div>
                                                        </div>
                                                        <div className="row small">
                                                            <div className="col text-secondary">Likes</div>
                                                            <div className="col-auto text-theme-1 theme-red">5.63%</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="tab-pane fade" id="trafic2" role="tabpanel" aria-labelledby="trafic2-tab">...</div>
                            <div className="tab-pane fade" id="trafic3" role="tabpanel" aria-labelledby="trafic3-tab">...</div>
                        </div>
                    </div>
                    <div className="card-footer pb-0">
                        <ul className="nav nav-underline" id="myTab" role="tablist">
                            <li className="nav-item" role="presentation">
                                <button className="nav-link active px-0 px-lg-3" id="trafic1-tab" data-bs-toggle="tab" data-bs-target="#trafic1" type="button" role="tab" aria-controls="trafic1" aria-selected="true">
                                    <small className="text-secondary d-block mb-1">Engagement</small>
                                    <span>254.0M <small className="text-theme-1 theme-green">(0.73%)</small></span>
                                </button>
                            </li>
                            <li className="nav-item" role="presentation">
                                <button className="nav-link px-0 px-lg-3" id="trafic2-tab" data-bs-toggle="tab" data-bs-target="#trafic2" type="button" role="tab" aria-controls="trafic2" aria-selected="false">
                                    <small className="text-secondary d-block mb-1">Clicks</small>
                                    <span>1.55M <small className="text-theme-1 theme-green">(10.61%)</small></span>
                                </button>
                            </li>
                            <li className="nav-item" role="presentation">
                                <button className="nav-link px-0 px-lg-3" id="trafic3-tab" data-bs-toggle="tab" data-bs-target="#trafic3" type="button" role="tab" aria-controls="trafic3" aria-selected="false">
                                    <small className="text-secondary d-block mb-1">Shares</small>
                                    <span>1.845M <small className="text-theme-1 theme-green">(1.73%)</small></span>
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* Tweet stats card */}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card bg-theme-r-gradient text-white mb-4">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-binoculars h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Attraction</h6>
                                        <p className="opacity-75">This year</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto mb-3">
                                        <i className="bi bi-twitter h1 avatar avatar-70 bg-cyan rounded mb-0">
                                        </i>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="opacity-75 small mb-1">Engaged Audience</p>
                                        <h5 className="mb-0">2,545,05</h5>
                                        <p className="small">(1.83%)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-newspaper h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Boosted Post</h6>
                                        <p className="text-secondary small">Best reached</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-4 col-md-3 col-lg-4 col-xl-4 col-xxl-5 mb-3">
                                        <figure className="coverimg rounded w-100 height-70 mb-0">
                                            <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" className="mw-100" />
                                        </figure>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Boosted Post</p>
                                        <h5 className="mb-1">2,545,05</h5>
                                        <p className="text-secondary small">People Reached</p>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Likes</p>
                                        <h6>65.35 k</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Retweet</p>
                                        <h6>12.5 k</h6>
                                    </div>
                                    <div className="col mb-3">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>85.01 k</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* charts category summary */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-linkedin h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-blue rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row gx-3 mb-0">
                                            <div className="col">
                                                <p className="text-secondary small">Linkedin</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-red">-1.58%</p>
                                            </div>
                                        </div>
                                        <h6>1.8M <small>Connections</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-5">
                                        <div className="height-80 mb-3">
                                            <AreaChart height={80} color="#0d6efd" />
                                        </div>
                                    </div>
                                    <div className="col-7">
                                        <div className="row gx-2">
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Likes</p>
                                                <h6>65.35K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Shares</p>
                                                <h6>12.5K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Reach</p>
                                                <h6>1.75M</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Clicks</p>
                                                <h6>85.01K</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-twitter h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-cyan rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row mb-0">
                                            <div className="col">
                                                <p className="text-secondary small">Linkedin</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="small text-theme-1 theme-green">2.15%</p>
                                            </div>
                                        </div>
                                        <h6>1.8M <small>Connections</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">

                                <div className="row gx-3 align-items-center">
                                    <div className="col-5">
                                        <div className="height-100 mb-2">
                                            <AreaChart height={100} color="#0dc0f6" />
                                        </div>
                                    </div>
                                    <div className="col-7">
                                        <div className="row gx-2">
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Likes</p>
                                                <h6>65.35K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Shares</p>
                                                <h6>12.5K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Reach</p>
                                                <h6>1.75K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Clicks</p>
                                                <h6>85.01K</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* offers and events */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <h6 className="mb-0">Social Media Management</h6>
                                <p className="text-secondary small">Go with trend, Protect your future</p>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-2 mb-2">
                                        <i className="bi bi-calendar-event avatar avatar-40 h5 text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col-8 mb-2">
                                        <h6 className="mb-1">25-01-2021, 9:30 AM</h6>
                                        <p className="text-secondary text-truncated small">1409 Main St, La Crosse, KS 67548,US</p>
                                    </div>
                                </div>

                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto avatar-group">
                                        <div className="avatar avatar-30 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-30 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-30 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5>1525K</h5>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-sm btn-theme" >Joined</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="row mx-0">
                                <div className="col-6 bg-theme-1 text-center py-4 z-index-1">
                                    <div className="position-relative">
                                        <h4 className="mb-2">15% OFF</h4>
                                        <p className="opacity-75 small mb-3">Price including with our launch offer get 5% Extra</p>
                                        <button className="copy-text btn btn-sm btn-rounded btn-outline-dashed text-white border-white mb-1">GOREELDRIVE</button>
                                    </div>
                                </div>
                                <div className="col-6 position-relative">
                                    <figure className="coverimg position-absolute w-100 h-100 start-0 top-0">
                                        <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="mw-100" alt="" />
                                    </figure>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* mangers updates */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-blue rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Manager</h6>
                                        <p className="text-secondary small">3 Admins</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="height-80 mb-3">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7']} datasets={[{ data: [12, 18, 14, 20, 22, 18, 24], color: '#0d6efd' }, { data: [10, 15, 12, 17, 19, 16, 21], color: 'rgba(13, 110, 253, 0.5)' }]} height={80} />
                                </div>
                                <p className="text-secondary small mb-0">Campaign Created</p>
                                <h5>5281 <small className="fw-normal">This year</small></h5>
                            </div>
                            <div className="card-footer p-0">
                                <ul className="list-group list-group-flush border-0 bg-none">
                                    <li className="list-group-item">
                                        <div className="row gx-3">
                                            <div className="col-auto align-self-center">
                                                <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col px-0 align-self-center">
                                                <p className="mb-0">David Warner</p>
                                                <p className="small text-secondary">$ 410.00</p>
                                            </div>
                                            <div className="col-auto ps-0 align-self-center">
                                                <i className="bi bi-chevron-right text-muted small vm"></i>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3">
                                            <div className="col-auto align-self-center">
                                                <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col px-0 align-self-center">
                                                <p className="mb-0">Shelvey Doe</p>
                                                <p className="small text-secondary">$ 180.00</p>
                                            </div>
                                            <div className="col-auto ps-0 align-self-center">
                                                <i className="bi bi-chevron-right text-muted small vm"></i>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3">
                                            <div className="col-auto align-self-center">
                                                <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col px-0 align-self-center">
                                                <p className="mb-0">Julia D'Souza</p>
                                                <p className="small text-secondary">$ 163.00</p>
                                            </div>
                                            <div className="col-auto ps-0 align-self-center">
                                                <i className="bi bi-chevron-right text-muted small vm"></i>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Special <span className="text-gradient">Widgets</span> flexible & elastic</h4>
                        <p className="text-secondary">Pick the best which is useful to your customer</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-12 col-xl-8">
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
                                <VectorMap height={250} />
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3">
                                    <div className="col mb-3 mb-md-0">
                                        <p className="text-secondary small mb-1">Users</p>
                                        <h5>5.1K <small className="text-green"><i className=" bi bi-arrow-up vm small"></i> 12%</small></h5>
                                    </div>
                                    <div className="col mb-3 mb-md-0">
                                        <p className="text-secondary small mb-1">Sessions</p>
                                        <h5>6.8K <small className="text-green"><i className=" bi bi-arrow-up vm small"></i> 2.1%</small></h5>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Bounce Rate</p>
                                        <h5>3.18% <small className="text-red"><i className=" bi bi-arrow-up vm small"></i> -4.2%</small></h5>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Session Duration</p>
                                        <h5>1m 16s <small className="text-green"><i className=" bi bi-arrow-up vm small"></i> 3.7%</small></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-4 position-relative column-set">
                        {/* Chart traffic */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-gender-ambiguous h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col-auto align-self-center">
                                        <h6 className="mb-0">Traffic by Genders</h6>
                                        <p className="text-secondary small">114586 users visited</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="width-200 position-relative text-center mb-3 mb-lg-4 mx-auto">
                                    <DoughnutChart data={[10000, 13568]} labels={['Male', 'Female']} colors={['#0d6efd', '#dc3545']} height={200} />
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

                    {/* Subscribe upgrade plan */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-award h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Subscribe PRO account</h6>
                                        <p className="text-secondary small">60 USD per year</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <ul className="list-group list-group-flush border-0 bg-none">
                                    <li className="list-group-item text-secondary">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto">
                                                Unlimited Send Money
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item text-secondary">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto">
                                                Multiple Currencies Support
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item text-secondary">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <i className="bi bi-check-circle text-muted"></i>
                                            </div>
                                            <div className="col-auto">
                                                Unlimited Send Money
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-6">
                                        <div className="form-check form-check-circle">
                                            <input className="form-check-input" type="radio" name="priceupgrade" id="priceupgrade1 " defaultChecked />
                                            <label className="form-check-label" htmlFor="priceupgrade1">
                                                <span className="h5">251.00 <small>USD</small></span><br />
                                                <span className="text-secondary small">5 Years <span className="text-theme-1 theme-green">13% Off</span></span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="form-check form-check-circle">
                                            <input className="form-check-input" type="radio" name="priceupgrade" id="priceupgrade2" />
                                            <label className="form-check-label" htmlFor="priceupgrade2">
                                                <span className="h5">108.00 <small>USD</small></span><br />
                                                <span className="text-secondary small">2 Years <span className="text-theme-1 theme-green">10% Off</span></span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3">
                                    <div className="col">
                                        <div className="input-group ">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-tag h5"></i></span>
                                            <input type="text" className="form-control" placeholder="Coupon Code" defaultValue={"13DISCNEW21"} />
                                            <span className="input-group-text text-theme-1 theme-green"><i className="bi bi-patch-check h5"></i></span>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-theme" >Pay Now</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Income green chart card */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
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
                                <h5 className="mb-0">2,545 <small className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i> 108(0.73%)</small></h5>
                                <p className="mb-3 mb-lg-4"><span className="text-secondary">Age range:</span> 26-55</p>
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
                        </div>
                    </div>
                    {/* Expense red chart card */}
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
                                <h5 className="mb-0">4,101 <small className="text-theme-1 theme-green"><i className="bi bi-arrow-up"></i> 108 (1.83%)</small></h5>
                                <p className="mb-3 mb-lg-4"><span className="text-secondary">Age range:</span> 26-55</p>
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
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default SocialDashboard;
