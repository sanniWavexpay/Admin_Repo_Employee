import React, { useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DateRangePicker from '../../components/DateRangePicker';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import { Link } from 'react-router-dom';

DataTable.use(DT);
DataTable.use(Responsive);

import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import BarChart from '../../components/charts/BarChart';

const NetworkSmartHome: React.FC = () => {

    const options1 = useMemo(() => ({
        responsive: true,
        pageLength: 5,
        lengthChange: false,
        searching: true,
        info: false,
        dom: 'rtip'
    }), []);

    const options2 = useMemo(() => ({
        responsive: true,
        pageLength: 5,
        lengthChange: false,
        searching: true,
        info: false,
        dom: 'rtip'
    }), []);


    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Smart Home</h5>
                        <p className="text-secondary small">Take control on connected devices to your network</p>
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
                                        <select className="form-control choices" id="titltfilterlist" multiple={true} defaultValue={["New York", "London"]}>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Devices (Automation) </li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                {/* devices chart connection*/}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-xl-8">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto mb-3 mb-lg-0">
                                        <i className="bi bi-building h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col mb-3 mb-lg-0">
                                        <h6 className="mb-0">Office Space</h6>
                                        <p className="text-secondary small">6 <span className="text-theme-1 theme-green">Active</span>, 1 <span className="text-theme-1 theme-red">Inactive</span> Device</p>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-6 col-xl-6">
                                        <div className="input-group z-index-1">
                                            <select className="choices" multiple={true} defaultValue={['1', '2']}>
                                                <option value="1">Office Space</option>
                                                <option value="2">Office two</option>
                                                <option value="3">Meeting Room 1</option>
                                                <option value="4">Kitchen 1</option>
                                                <option value="5">Gate 2</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body z-index-0 position-relative">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-12 col-md-12 col-lg-6 col-xl-6 col-xxl-7 mb-3 mb-xl-0">
                                        <div className="position-relative">
                                            <div className="position-absolute start-0 top-0 w-100 p-3 z-index-1">
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col">
                                                        <span className="btn btn-light btn-sm btn-rounded shadow-sm">
                                                            <span className="avatar avatar-10 rounded-circle bg-theme-1 theme-red me-1"></span> Live
                                                        </span>
                                                    </div>
                                                    <div className="col-auto">
                                                        <span className="btn btn-light btn-sm btn-square shadow-sm">
                                                            <i className="bi bi-fullscreen vm"></i>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="h-auto w-100 rounded border position-relative mb-3 overflow-hidden z-index-0 p-1">
                                                <video controls={false} className="position-relative w-100 d-block rounded" muted loop>
                                                    <source src={asset('assets/img/adminux/drive.mp4')} type="video/mp4" />
                                                </video>
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-1">
                                            <div className="col-6">
                                                <div className="position-relative">
                                                    <div className="position-absolute start-0 top-0 w-100 p-3">
                                                        <div className="row gx-3 gx-lg-4">
                                                            <div className="col">
                                                                <span className="btn btn-light btn-sm btn-rounded shadow-sm">
                                                                    <span className="avatar avatar-10 rounded-circle bg-theme-1 theme-red me-1"></span> Live
                                                                </span>
                                                            </div>
                                                            <div className="col-auto">
                                                                <span className="btn btn-light btn-sm btn-square shadow-sm">
                                                                    <i className="bi bi-fullscreen vm"></i>
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <figure className="height-150 w-100 rounded border coverimg mb-0">
                                                        <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} className="w-100" alt="" />
                                                    </figure>
                                                </div>
                                            </div>
                                            <div className="col-6">
                                                <div className="position-relative">
                                                    <div className="position-absolute start-0 top-0 w-100 p-3">
                                                        <div className="row gx-3 gx-lg-4">
                                                            <div className="col">
                                                                <span className="btn btn-light btn-sm btn-rounded shadow-sm">
                                                                    <span className="avatar avatar-10 rounded-circle bg-theme-1 theme-red me-1"></span> Live
                                                                </span>
                                                            </div>
                                                            <div className="col-auto">
                                                                <span className="btn btn-light btn-sm btn-square shadow-sm">
                                                                    <i className="bi bi-fullscreen vm"></i>
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <figure className="height-150 w-100 rounded border coverimg mb-0">
                                                        <img src={asset('assets/img/modern-ai-image/bus-3.jpg')} className="w-100" alt="" />
                                                    </figure>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-12 col-lg-6 col-xl-6 col-xxl-5">
                                        <div className="row gx-3 align-items-center mb-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 h5 bg-theme-1 theme-green rounded">
                                                    <i className="bi bi-thermometer-sun"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Temperature</p>
                                                <h5 className="fw-medium">45 <small><sup>0</sup>C, Office R-32</small></h5>
                                            </div>
                                        </div>
                                        <div className="row gx-3 text-center">
                                            <div className="col-3">
                                                <div className="card mb-3">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-theme-1 theme-yellow position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-fan height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card mb-3">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-theme-1 theme-red position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-snow2 height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card mb-3">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-laptop height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card mb-3">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-pc-display-horizontal height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card opacity-50 mb-3 disabled theme-red" aria-disabled="true">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-blue position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-printer height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card mb-3">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-cast height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card mb-3">
                                                    <div className="card-body px-3 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-music-player height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-3">
                                                <div className="card bg-theme-1-subtle text-theme-1">
                                                    <div className="card-body px-3 position-relative bg-none">
                                                        <i className="bi bi-plus height-30 h5 text-theme-1 my-1 d-block"></i>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <h6 className="mb-3">Lights</h6>
                                        <div className="row gx-3 gx-lg-4">
                                            <div className="col-4 text-center mb-3">
                                                <div className="card mb-2">
                                                    <div className="card-body px-2 position-relative pb-2">
                                                        <span className="avatar p-1 rounded-circle bg-theme-1 theme-yellow position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-lightbulb p-10 h4 text-theme-1 mb-3 d-block"></i>
                                                        <div className="row gx-0 align-items-center">
                                                            <div className="col">
                                                                <div className="form-check form-switch d-inline-block mx-auto">
                                                                    <input className="form-check-input" type="checkbox" role="switch" id="bulb1" />
                                                                    <label className="form-check-label mx-0" htmlFor="bulb1"></label>
                                                                </div>
                                                            </div>
                                                            <div className="col-auto">
                                                                <p className="fs-12 text-trucated text-secondary mb-1">9w</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="small text-trucated text-secondary">1-Main Room</p>
                                            </div>
                                            <div className="col-4 text-center mb-3">
                                                <div className="card mb-2">
                                                    <div className="card-body px-2 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-theme-1 theme-red position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-lamp p-10 h4 text-theme-1 mb-3 d-block"></i>
                                                        <div className="row gx-0 align-items-center">
                                                            <div className="col">
                                                                <div className="form-check form-switch d-inline-block mx-auto">
                                                                    <input className="form-check-input" type="checkbox" role="switch" id="bulb2" />
                                                                    <label className="form-check-label mx-0" htmlFor="bulb2"></label>
                                                                </div>
                                                            </div>
                                                            <div className="col-auto">
                                                                <p className="fs-12 text-trucated text-secondary mb-1">18w</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="small text-trucated text-secondary">2-MyRoom</p>
                                            </div>
                                            <div className="col-4 text-center mb-3">
                                                <div className="card mb-2">
                                                    <div className="card-body px-2 position-relative">
                                                        <span className="avatar p-1 rounded-circle bg-theme-1 theme-green position-absolute top-0 end-0 m-1"></span>
                                                        <i className="bi bi-lightbulb p-10 h4 text-theme-1 mb-3 d-block"></i>
                                                        <div className="row gx-0 align-items-center">
                                                            <div className="col">
                                                                <div className="form-check form-switch d-inline-block mx-auto">
                                                                    <input className="form-check-input" type="checkbox" role="switch" id="bulb3" defaultChecked />
                                                                    <label className="form-check-label mx-0" htmlFor="bulb3"></label>
                                                                </div>
                                                            </div>
                                                            <div className="col-auto">
                                                                <p className="fs-12 text-trucated text-secondary mb-1">9w</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="small text-trucated text-secondary">1-Outdoor</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3">
                                    <div className="col-6 col-lg-6 col-xl-auto mb-3 mb-lg-0">
                                        <div className="row flex-nowrap gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 h5 bg-theme-1-subtle text-theme-1 theme-yellow rounded">
                                                    <i className="bi bi-lightning"></i>
                                                </div>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary small mb-1">Power Consump...</p>
                                                <h5>30 Wph</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 col-lg-6 col-xl-auto mb-3 mb-xl-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 h5 bg-theme-1-subtle text-theme-1 theme-green rounded">
                                                    <i className="bi bi-sun"></i>
                                                </div>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary small mb-1">PV Generation</p>
                                                <h5>45 Wph</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 col-lg-6 col-xl-auto mb-xl-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 h5 bg-theme-1-subtle text-theme-1 theme-red rounded">
                                                    <i className="bi bi-wind"></i>
                                                </div>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary small mb-1">Wind</p>
                                                <h5>60 kmph</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 col-lg-6 col-xl-auto mb-xl-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 h5 bg-theme-1-subtle text-theme-1 theme-blue rounded">
                                                    <i className="bi bi-moisture"></i>
                                                </div>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary small mb-1">Moisture</p>
                                                <h5>30% </h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-xl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-building h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Meeting Room</h6>
                                        <p className="text-secondary small">6 <span className="text-theme-1 theme-green">Active</span>, 1 <span className="text-theme-1 theme-red">Inactive</span> Device</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <div className="position-relative">
                                    <div className="position-absolute start-0 top-0 w-100 p-3">
                                        <div className="row gx-3 gx-lg-4">
                                            <div className="col">
                                                <span className="btn btn-light btn-sm btn-rounded shadow-sm">
                                                    <span className="avatar avatar-20 rounded-circle bg-theme-1 theme-red me-1"></span> Live
                                                </span>
                                            </div>
                                            <div className="col-auto">
                                                <span className="btn btn-light btn-sm btn-rounded shadow-sm">
                                                    <i className="bi bi-fullscreen vm"></i>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <figure className="height-230 w-100 rounded border coverimg mb-3">
                                        <img src={asset('assets/img/modern-ai-image/kids-6.jpg')} className="w-100" alt="" />
                                    </figure>
                                </div>
                                <h6 className="fw-medium mb-3">Devices</h6>
                                <div className="row gx-3">
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-theme-1 theme-yellow position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-lightbulb avatar avatar-40 h4 text-secondary mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb12" />
                                                            <label className="form-check-label mx-0" htmlFor="bulb12"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-theme-1 theme-red position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-lamp avatar avatar-40 h4 text-secondary mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb22" />
                                                            <label className="form-check-label mx-0" htmlFor="bulb22"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-lightbulb avatar avatar-40 h4 text-theme-1 mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb32" defaultChecked />
                                                            <label className="form-check-label mx-0" htmlFor="bulb32"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-fan avatar avatar-40 h4 text-red mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb42" defaultChecked />
                                                            <label className="form-check-label mx-0" htmlFor="bulb42"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-theme-1 theme-yellow position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-snow2 avatar avatar-40 h4 text-secondary mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb52" />
                                                            <label className="form-check-label mx-0" htmlFor="bulb52"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-theme-1 theme-red position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-pc-display-horizontal avatar avatar-40 h4 text-secondary mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb62" />
                                                            <label className="form-check-label mx-0" htmlFor="bulb62"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-cast avatar avatar-40 h4 text-green mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb72" defaultChecked />
                                                            <label className="form-check-label mx-0" htmlFor="bulb72"></label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3 col-lg-2 col-xl-3 text-center">
                                        <div className="card mb-3">
                                            <div className="card-body position-relative pb-2">
                                                <span className="avatar p-1 rounded-circle bg-green position-absolute top-0 end-0 m-1"></span>
                                                <i className="bi bi-fan avatar avatar-40 h4 text-theme-1 mb-3 d-block rounded mx-auto"></i>
                                                <div className="row gx-0 align-items-center">
                                                    <div className="col-auto mx-auto">
                                                        <div className="form-check form-switch d-inline-block mx-auto px-0">
                                                            <input className="form-check-input mx-0" type="checkbox" role="switch" id="bulb82" defaultChecked />
                                                            <label className="form-check-label mx-0" htmlFor="bulb82"></label>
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

                {/* smart vehicles*/}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card bg-l-gradient-light overflow-hidden mb-3 mb-lg-4 theme-cyan">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <i className="bi bi-speedometer avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded-circle h5 theme-cyan"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">80<small className="fs-14 fw-medium">kmph</small></h6>
                                        <p className="small text-secondary">Speed</p>
                                    </div>
                                </div>
                            </div>
                            <div className="w-100 height-80">
                                <AreaChart
                                    labels={['1', '2', '3', '4', '5', '6', '7']}
                                    data={[10, 20, 12, 18, 20, 11, 25,]}
                                    color="#0dbdfd"
                                    fillColor="rgba(13, 189, 253, 0.5)"
                                    height={80}
                                />
                            </div>
                        </div>
                    </div>
                    {/* battery */}
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card bg-l-gradient-light overflow-hidden mb-3 mb-lg-4 theme-green">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle position-relative">
                                            <i className="bi bi-battery-half avatar avatar-30 bg-theme-1-subtle text-theme-1 rounded-circle h5 position-absolute start-50 top-50 translate-middle"></i>
                                            <CircleProgress percentage={70} color="#08a046" size={50} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">65<small className="fs-14 fw-medium">%</small></h6>
                                        <p className="small text-secondary">Battery</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <figure className="width-80 height-70 coverimg rounded">
                                            <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">2.00<small className="">km</small></h5>
                                        <p className="small text-secondary">Charging station</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* last ride */}
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card bg-l-gradient-light overflow-hidden mb-3 mb-lg-4 theme-orange">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-bicycle avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded-circle h5 theme-orange"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">150<small className="fs-14 fw-medium">km</small></h6>
                                        <p className="small text-secondary">Last Ride</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-0 pt-1">
                                <div className="position-relative">
                                    <div className="m-2 position-absolute top-0 end-0 z-index-1">
                                        <button className="btn btn-sm btn-square btn-light rounded"><i className="bi bi-camera"></i></button>
                                        <button className="btn btn-sm btn-square btn-theme rounded"><i className="bi bi-play"></i></button>
                                    </div>
                                    <div className="height-90 w-100 rounded position-relative overflow-hidden z-index-0">
                                        <video controls={false} className="position-absolute start-0 top-0 w-100" muted loop>
                                            <source src={asset('assets/img/adminux/drive.mp4')} type="video/mp4" />
                                        </video>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* total rides */}
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card bg-l-gradient-light overflow-hidden mb-3 mb-lg-4 theme-blue">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <i className="bi bi-globe avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded-circle h5 theme-blue"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">12102<small className="fs-14 fw-medium">km</small></h6>
                                        <p className="small text-secondary">Lifetime</p>
                                    </div>
                                </div>

                                <Swiper
                                    modules={[Pagination]}
                                    pagination={{ clickable: true }}
                                    slidesPerView="auto"
                                    spaceBetween={10}
                                    className="swipernav"
                                >
                                    <SwiperSlide className="width-80">
                                        <div className="w-100 height-80 text-center coverimg rounded">
                                            <img src={asset('assets/img/modern-ai-image/bus-3.jpg')} alt="" className="maxwidth-300 mx-auto my-4" />
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-80">
                                        <div className="w-100 height-80 text-center coverimg rounded">
                                            <img src={asset('assets/img/modern-ai-image/bus-7.jpg')} alt="" className="maxwidth-300 mx-auto my-4" />
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-80">
                                        <div className="w-100 height-80 text-center coverimg rounded">
                                            <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" className="maxwidth-300 mx-auto my-4" />
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-80">
                                        <div className="w-100 height-80 text-center coverimg rounded">
                                            <img src={asset('assets/img/modern-ai-image/tree-6.jpg')} alt="" className="maxwidth-300 mx-auto my-4" />
                                        </div>
                                    </SwiperSlide>
                                </Swiper>
                            </div>
                        </div>
                    </div>
                    {/* top ride */}
                    <div className="col-12 col-md-6 col-lg-6">
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="row gx-3">
                                <div className="col">
                                    <div className="card-body">
                                        <p>
                                            <span className="badge badge-light badge-sm text-bg-theme-1 theme-yellow"><i className="bi bi-star-fill"></i> Top Ride</span>
                                        </p>
                                        <div className="row gx-3">
                                            <div className="col-6 mb-3">
                                                <h5 className="mb-0">150<small className="fw-medium">km</small></h5>
                                                <p className="small text-secondary">Last Ride</p>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <h5 className="mb-0">1<small className="fw-medium">hr</small> 41<small className="fw-medium">min</small></h5>
                                                <p className="small text-secondary">Time Taken</p>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <h5 className="mb-0">112<small className="fw-medium">kmph</small></h5>
                                                <p className="small text-secondary">Top Speed</p>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <h5 className="mb-0">85<small className="fw-medium">%</small></h5>
                                                <p className="small text-secondary">Consumption</p>
                                            </div>
                                        </div>
                                        <p className="small text-theme-1"><i className="bi bi-geo-alt"></i> Eiffel Tower</p>
                                    </div>
                                </div>
                                <div className="col-4 col-lg-4 col-xl-3 align-self-center">
                                    <figure className="mw-100 rounded position-relative">
                                        <img src={asset('assets/img/adminux/vehicle-3.png')} alt="" className="w-100 my-3" />
                                    </figure>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* service */}
                    <div className="col-12 col-md-6 col-lg-6">
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-6 col-lg-5 col-xl-4">
                                        <figure className="w-100 h-100 coverimg rounded position-relative">
                                            <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" className="w-100" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="mb-3"><span className="badge badge-light badge-sm text-bg-theme-1"><i className="bi bi-gear"></i> Service</span></p>
                                        <h5 className="mb-0">151<small className="fw-medium">days</small></h5>
                                        <p className="small text-secondary mb-2">Last Service</p>

                                        <h5 className="mb-0">1<small className="fw-medium">day</small> <span className="text-secondary fw-medium">at</span> 12500<small className="fs-14 fw-medium">km</small></h5>
                                        <p className="small text-secondary mb-3">Upcoming Service</p>

                                        <button className="btn btn-sm btn-link"><i className="bi bi-geo-alt"></i> Get Direction</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* summary blocks */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body text-center">
                                <div className="avatar avatar-60 rounded-circle mx-auto mb-3">
                                    <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute start-50 top-50 translate-middle rounded-circle">
                                        <i className="bi bi-pc-display-horizontal"></i>
                                    </div>
                                </div>
                                <p className="text-secondary small mb-1">Connected Devices</p>
                                <h5 className="fw-medium">70250</h5>
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">New Users</p>
                                        <h5>5 <small className=" text-secondary">This week</small></h5>
                                    </div>
                                    <div className="col-6 border-left-dashed">
                                        <p className="text-secondary small mb-1">Total Users</p>
                                        <h5>65826</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body text-center">
                                <div className="avatar avatar-60 rounded-circle mx-auto mb-3">
                                    <CircleProgress percentage={65} color="#08a046" size={60} />
                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-green position-absolute start-50 top-50 translate-middle rounded-circle">
                                        <i className="bi bi-people"></i>
                                    </div>
                                </div>
                                <p className="text-secondary small mb-1">Online Users</p>
                                <h5 className="fw-medium">25486</h5>
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">New Device</p>
                                        <h5>2 <small className="text-secondary">This week</small></h5>
                                    </div>
                                    <div className="col-6 border-left-dashed">
                                        <p className="text-secondary small mb-1">Total Device</p>
                                        <h5>71521</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body text-center">
                                <div className="avatar avatar-60 rounded-circle mx-auto mb-3">
                                    <CircleProgress percentage={75} color="#ffc107" size={60} />
                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-yellow position-absolute start-50 top-50 translate-middle rounded-circle">
                                        <i className="bi bi-speedometer"></i>
                                    </div>
                                </div>
                                <p className="text-secondary small mb-1">Internet Speed</p>
                                <h5 className="fw-medium">60 <small>Mbps</small></h5>
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">Hathway</p>
                                        <h5>55.68 Mbps</h5>
                                    </div>
                                    <div className="col-6 border-left-dashed">
                                        <p className="text-secondary small mb-1">AT&T</p>
                                        <h5>70.75 Mbps</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body text-center">
                                <div className="avatar avatar-60 rounded-circle mx-auto mb-3">
                                    <CircleProgress percentage={35} color="#dc3545" size={60} />
                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-red position-absolute start-50 top-50 translate-middle rounded-circle">
                                        <i className="bi bi-bug"></i>
                                    </div>
                                </div>
                                <p className="text-secondary small mb-1">Ticket Created</p>
                                <h5 className="fw-medium">521</h5>
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-6">
                                        <p className="text-secondary small mb-1">Resolved</p>
                                        <h5 className="text-theme-1 theme-green">421</h5>
                                    </div>
                                    <div className="col-6 border-left-dashed">
                                        <p className="text-secondary small mb-1">In Progress</p>
                                        <h5 className="text-theme-1 theme-yellow">50</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Devices */}

                <div className="row gx-3 align-items-center mb-3 mb-lg-4">
                    <div className="col-auto">
                        <i className="bi bi-pc-display h5 avatar avatar-40 bg-theme-1-subtle text-theme-2 theme-red rounded"></i>
                    </div>
                    <div className="col">
                        <h6 className="mb-0">Device Listing</h6>
                        <p className="text-secondary small">Usage and Restrictions by Devices</p>
                    </div>
                    <div className="col-auto">

                    </div>
                </div>
                <div className="overflow-hidden">
                    <Swiper
                        slidesPerView="auto"
                        spaceBetween={24}
                        className="mb-3 mb-lg-4 overflow-visible"
                    >
                        <SwiperSlide className="w-auto pb-1">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">ID2584</h6>
                                            <p className="text-secondary small">John Doe</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="deviceslist1" defaultChecked />
                                                <label className="form-check-label" htmlFor="deviceslist1"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <i className="bi bi-laptop h1 d-block mb-3 text-theme-1 theme-red"></i>
                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Laptop</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-people"></i> Developers</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <p className="w-100 text-truncated">25 Department</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Uptime</p>
                                            <p>9:15 hrs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto pb-1">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">ID2658</h6>
                                            <p className="text-secondary small">John Doe</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="deviceslist7" defaultChecked />
                                                <label className="form-check-label" htmlFor="deviceslist7"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <i className="bi bi-laptop h1 d-block mb-3 text-theme-1 theme-red"></i>
                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Laptop</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-people"></i> Developers</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <p className="w-100 text-truncated">Lizaardius Team</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Uptime</p>
                                            <p>7:45 hrs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto pb-1">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">ID3658</h6>
                                            <p className="text-secondary small">John Doe</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="deviceslist2" />
                                                <label className="form-check-label" htmlFor="deviceslist2"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <i className="bi bi-pc-display-horizontal h1 d-block mb-3 text-theme-1 theme-red"></i>
                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Computer</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-people"></i> Designer</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <p className="w-100 text-truncated">Design setup</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Uptime</p>
                                            <p>7:5 hrs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto pb-1">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">ID2698</h6>
                                            <p className="text-secondary small">John Doe</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="deviceslist3" defaultChecked />
                                                <label className="form-check-label" htmlFor="deviceslist3"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <i className="bi bi-router h1 d-block mb-3 text-theme-1 theme-red"></i>
                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Router</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-people"></i> Meeting Room</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <p className="w-100 text-truncated">Meeting Room 1</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Uptime</p>
                                            <p>6:00 hrs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto pb-1">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">ID6584</h6>
                                            <p className="text-secondary small">John Doe</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="deviceslist4" defaultChecked />
                                                <label className="form-check-label" htmlFor="deviceslist4"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <i className="bi bi-printer h1 d-block mb-3 text-theme-1 theme-red"></i>
                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Printer</h6>
                                    <p className="text-secondary small">RDV20658</p>
                                    <p><i className="bi bi-people"></i> HR Team</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <p className="w-100 text-truncated">Meeting Room 1</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Uptime</p>
                                            <p>8:00 hrs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto pb-1">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">ID2584</h6>
                                            <p className="text-secondary small">John Doe</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="deviceslist5" defaultChecked />
                                                <label className="form-check-label" htmlFor="deviceslist5"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <i className="bi bi-laptop h1 d-block mb-3 text-theme-1 theme-red"></i>
                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Laptop</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-people"></i> Developers</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <p className="w-100 text-truncated">Meeting Room 1</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Uptime</p>
                                            <p>8:15 hrs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                    </Swiper>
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
                            <div className="card-body pt-0">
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi1" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi3" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi4" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi5" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi6" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi7" defaultChecked />
                                                    <label className="form-check-label" htmlFor="tableactionwifi7"></label>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </DataTable>
                            </div>
                        </div>
                    </div>
                    {/* Ticket Resolution track */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle position-relative">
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
                            </div>
                            <div className="card-body pb-0">
                                <div className="height-150 mb-3">
                                    <BarChart labels={['1', '2', '3', '4', '5', '6', '7', '8']} datasets={[{ data: [8, 12, 10, 14, 16, 12, 15, 13], color: 'rgba(56, 134, 250, 0.45)' }, { data: [10, 15, 12, 18, 20, 15, 22, 18], color: '#0d6efd' }]} height={150} />
                                </div>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h5>115824 <small className="fw-normal text-theme-1 theme-green">18.71 (0.73%)</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small">101 This week</p>
                                    </div>
                                </div>
                                <p className="text-secondary mb-3">18 member are into support of all queries. 25 Tech. Developers to resolve bugs on time.</p>
                                <div className="progress height-20 my-3">
                                    <div className="progress-bar bg-theme-1 theme-blue w-25" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-yellow w-25" role="progressbar" aria-valuenow={10} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1 theme-red w-25" role="progressbar" aria-valuenow={5} aria-valuemin={0} aria-valuemax={100}></div>
                                    <div className="progress-bar bg-theme-1-subtle theme-blue w-25" role="progressbar" aria-valuenow={5} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <div className="row gx-3">
                                    <p className="col-auto text-secondary small"><span className="avatar avatar-20 align-middle bg-theme-1 theme-blue me-2 rounded-circle"></span><span className="align-middle">Closed</span></p>
                                    <p className="col-auto text-secondary small"><span className="avatar avatar-20 align-middle bg-theme-1 theme-yellow me-2 rounded-circle"></span><span className="align-middle">Progress</span></p>
                                    <p className="col-auto text-secondary small"><span className="avatar avatar-20 align-middle bg-theme-1 theme-red me-2 rounded-circle"></span><span className="align-middle">Rejected</span></p>
                                    <p className="col-auto text-secondary small mb-3"><span className="avatar avatar-20 align-middle bg-theme-1-subtle theme-blue me-2 rounded-circle"></span><span className="align-middle">Other</span></p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Devices installation and access */}
                    <div className="col-12 col-xxl-4">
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
                            <div className="card-body pt-0">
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
                                            <th className="none width-80">Action</th>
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi11" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi31" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi41" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi51" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi61" defaultChecked />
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
                                                    <input className="form-check-input" type="checkbox" role="switch" id="tableactionwifi71" defaultChecked />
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

                <div className="row mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Best design can get user's <span className="text-gradient">Attention</span> & saves <span className="text-gradient">Time/Money</span></h4>
                        <p className="text-secondary">In this universe you may find lots of elements and designs. But serve best which user really need.</p>
                    </div>
                </div>

                {/* Users */}
                <div className="row gx-3 align-items-center mb-3 mb-lg-4">
                    <div className="col-auto">
                        <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                    </div>
                    <div className="col">
                        <h6 className="mb-0">Users Listing</h6>
                        <p className="text-secondary small">Usage and Restrictions applied to users</p>
                    </div>
                    <div className="col-auto">
                    </div>
                </div>
                <div className="overflow-hidden">
                    <Swiper
                        slidesPerView="auto"
                        spaceBetween={24}
                        className="mb-3 mb-lg-4 overflow-visible"
                    >
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">Developers</h6>
                                            <p className="text-secondary small">12 Restrictions</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="userlist1" defaultChecked />
                                                <label className="form-check-label" htmlFor="userlist1"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <figure className="avatar avatar-100 coverimg mb-3 rounded-circle">
                                        <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                    </figure>

                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> John Diode</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-laptop"></i> Laptop</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <h6 className="w-100 text-truncated">25 Department</h6>
                                        </div>
                                        <div className="col-5">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Session</p>
                                            <h6>9:15 hrs</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">Developers</h6>
                                            <p className="text-secondary small">12 Restrictions</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="userlist2" defaultChecked />
                                                <label className="form-check-label" htmlFor="userlist2"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <figure className="avatar avatar-100 coverimg mb-3 rounded-circle">
                                        <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                    </figure>

                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Mitali D'Souza</h6>
                                    <p className="text-secondary small">125.125.265.1</p>
                                    <p><i className="bi bi-laptop"></i> Laptop</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <h6 className="w-100 text-truncated">25 Department</h6>
                                        </div>
                                        <div className="col-5">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Session</p>
                                            <h6>9:15 hrs</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">Developers</h6>
                                            <p className="text-secondary small">12 Restrictions</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="userlist3" />
                                                <label className="form-check-label" htmlFor="userlist3"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <figure className="avatar avatar-100 coverimg mb-3 rounded-circle">
                                        <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                    </figure>

                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Alliana Captain</h6>
                                    <p className="text-secondary small">125.225.254.1</p>
                                    <p><i className="bi bi-pc-display-horizontal"></i> Computer</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <h6 className="w-100 text-truncated">21-Designer</h6>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Session</p>
                                            <h6>9:15 hrs</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">Developers</h6>
                                            <p className="text-secondary small">12 Restrictions</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="userlist4" defaultChecked />
                                                <label className="form-check-label" htmlFor="userlist4"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <figure className="avatar avatar-100 coverimg mb-3 rounded-circle">
                                        <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                    </figure>

                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Dr. Batista</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-pc"></i> Remote PC</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <h6 className="w-100 text-truncated">HR Team</h6>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Session</p>
                                            <h6>9:15 hrs</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">Developers</h6>
                                            <p className="text-secondary small">12 Restrictions</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="userlist5" />
                                                <label className="form-check-label" htmlFor="userlist5"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <figure className="avatar avatar-100 coverimg mb-3 rounded-circle">
                                        <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                    </figure>

                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> Terence Lewis</h6>
                                    <p className="text-secondary small">125.126.214.1</p>
                                    <p><i className="bi bi-pc-display"></i> Laptop</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <h6 className="w-100 text-truncated">25 Department</h6>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Session</p>
                                            <h6>9:15 hrs</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-250">
                                <div className="card-header">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col">
                                            <h6 className="mb-0">Developers</h6>
                                            <p className="text-secondary small">12 Restrictions</p>
                                        </div>
                                        <div className="col-auto">
                                            <div className="form-check form-switch">
                                                <input className="form-check-input" type="checkbox" role="switch" id="userlist6" defaultChecked />
                                                <label className="form-check-label" htmlFor="userlist6"></label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body text-center">
                                    <figure className="avatar avatar-100 coverimg mb-3 rounded-circle">
                                        <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                    </figure>

                                    <h6 className="mb-1"><span className="avatar avatar-10 bg-theme-1 theme-green me-1 rounded-circle vm"></span> John Diode</h6>
                                    <p className="text-secondary small">125.125.254.1</p>
                                    <p><i className="bi bi-laptop"></i> Laptop</p>
                                </div>
                                <div className="card-footer">
                                    <div className="row gx-3 align-items-center">
                                        <div className="col-7">
                                            <p className="text-secondary small mb-0"><i className="bi bi-wifi"></i> Connection</p>
                                            <h6 className="w-100 text-truncated">25 Department</h6>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-secondary small mb-0"><i className="bi bi-clock"></i> Session</p>
                                            <h6>9:15 hrs</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                    </Swiper>
                </div>

            </div >
        </>
    )
};
export default NetworkSmartHome;
