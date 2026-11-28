import React, { useState, useMemo } from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import { Link } from 'react-router-dom';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';


DataTable.use(DT);
DataTable.use(Responsive);

const LearningDashboard: React.FC = () => {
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
                        <h5 className="mb-0">Learning Dashboard</h5>
                        <p className="text-secondary small">Checkout potential courses and institutes to grow more</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Learning</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-xl-4 order-1 order-xl-1">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="coverimg w-100 height-110 rounded">
                                <img src={asset('assets/img/background-image/backgorund-image-8.jpg')} className="w-100" alt="" />
                            </div>
                            <div className="card-body text-center pt-0">
                                <div className="mt--50 z-index-1 mb-3 text-center">
                                    <div className="card shadow-sm avatar avatar-120 rounded-circle">
                                        <div className="card-body h-100 w-100 p-1">
                                            <figure className="h-100 w-100 rounded-circle coverimg mb-0">
                                                <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                            </figure>
                                        </div>
                                    </div>
                                </div>
                                <h5 className="mb-1">AdminUIUX</h5>
                                <p className="text-secondary mb-4"><i className="bi bi-geo-alt"></i> New York, USA</p>

                                <div className="row gx-3">
                                    <div className="col mnw-100 text-center">
                                        <i className="bi bi-trophy h4 avatar avatar-60 bg-theme-1-subtle text-theme-1 theme-orange text-orange rounded-circle mb-2"></i>
                                        <h5 className="mb-0">2586</h5>
                                        <p className="small text-secondary">Level 3</p>
                                    </div>
                                    <div className="col mnw-100 text-center">
                                        <i className="bi bi-award h4 avatar avatar-60 bg-theme-1-subtle text-theme-1 theme-green rounded-circle mb-2"></i>
                                        <h5 className="mb-0">1583</h5>
                                        <p className="small text-secondary">Your Rank</p>
                                    </div>
                                    <div className="col mnw-100 text-center">
                                        <i className="bi bi-clipboard-check h4 avatar avatar-60 bg-theme-1-subtle text-theme-1 theme-yellow rounded-circle mb-2"></i>
                                        <h5 className="mb-0">1356</h5>
                                        <p className="small text-secondary">Tasks Done</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-lg-12 col-xl-4 order-3 order-xl-2">
                        <div className="row gx-3 gx-lg-4">
                            <div className="col-6">
                                <div className="card adminuiux-card bg-theme-r-gradient text-white text-center mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <i className="bi bi-book avatar avatar-60 bg-white-opacity text-white rounded-circle h4 mb-3"></i>
                                        <h4 className="mb-1">24</h4>
                                        <p className="opacity-75 small">Courses</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="card adminuiux-card bg-theme-r-gradient text-white text-center theme-yellow mb-3 mb-lg-4">
                                    <div className="card-body bg-none py-3">
                                        <i className="bi bi-trophy avatar avatar-60 bg-white-opacity text-white rounded-circle h4 mb-3"></i>
                                        <h4 className="mb-1">15</h4>
                                        <p className="opacity-75 small">Certification</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="card-body position-relative">
                                <div className="coverimg w-75 h-100 end-0 top-0 position-absolute cover-right-center-img">
                                    <img src={asset(' assets/img/adminux/offer-1.png')} className="w-100" alt="" />
                                </div>
                                <div className="row align-items-center h-100">
                                    <div className="col-9 col-xxl-8 py-2">
                                        <h4 className="text-theme-1 mb-1">Earn 20%</h4>
                                        <h5 className="mb-3">Make your wallet even bigger</h5>
                                        <p className="text-secondary">Share your referral code to your friends and earn flat 20% amount.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xl-4 order-2 order-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <figure className="coverimg rounded w-100 height-160 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/PET-2.jpg')} className="w-100" alt="" />
                                </figure>
                                <h5 className="mb-1">Business Development Module</h5>
                                <p className="text-secondary mb-3">A-Z of business structure and startups</p>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-book avatar avatar-30 rounded-circle me-1"></i> 30 Lessons</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clock avatar avatar-30 rounded-circle me-1"></i> 24 hrs/week</p>
                                    </div>
                                </div>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle me-1"></i> 30 Exams</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle me-1"></i> 2 Projects</p>
                                    </div>
                                </div>

                                <div className="row gx-3 align-items-center">
                                    <div className="col py-2">
                                        <h6 className="text-theme">80% <span className="fw-normal text-secondary">Done</span></h6>
                                    </div>
                                    <div className="col-auto">
                                        <button type="button" className="btn btn-sm btn-link">Continue <i className="bi bi-play"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={80} color="#0d6efd" size={50} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">IT Data Modal</h6>
                                        <p className="small">Prof. John Jackson</p>
                                    </div>
                                </div>
                                <p className="text-secondary small mb-0">You have completed 2/9 chapters</p>
                                <p className="text-secondary small mb-0">You have passed 2/10 assignment</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={70} color="#08a046" size={50} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Bio Management</h6>
                                        <p className="small">Prof. Jinjo Min</p>
                                    </div>
                                </div>
                                <p className="text-secondary small mb-0">2/9 chapters completed</p>
                                <p className="text-secondary small mb-0">8 assignments left</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4 mb-3"><i className="bi bi-journal-check"></i></div>
                                    </div>
                                    <div className="col mb-3">
                                        <h6 className="mb-0">Assignment 3</h6>
                                        <p className="small">IT Data Modal</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="text-secondary small mb-0">30 MCQs 1 Project</p>
                                        <p className="text-secondary small">25 hours 15min</p>
                                    </div>
                                    <div className="col-auto"><button className="btn btn-link btn-sm">Start <i className="bi bi-play"></i></button></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 coverimg rounded mb-3"><img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" /></div>
                                    </div>
                                    <div className="col mb-3">
                                        <h6 className="mb-0">Eco-Sensativity</h6>
                                        <p className="small">Jenelia</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="text-secondary small mb-0">9 chapters 25hr 15mi</p>
                                        <p className="text-secondary small">Professional Certificate</p>
                                    </div>
                                    <div className="col-auto"><button className="btn btn-link btn-sm">Buy <i className="bi bi-cart"></i></button></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* track users and courses */}
                    <div className="col-12 col-md-12 col-lg-12 col-xl-8 col-xxl-9">

                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-arrow-up-right h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Courses Activity</h6>
                                        <p className="small text-secondary">Total Joined this month 5215 </p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body px-0">
                                <div className="height-230">
                                    <AreaChart
                                        labels={['Jan-15', 'Jan-30', 'Feb-15', 'Feb-30', 'Mar-15', 'Mar-30', 'Apr-15', 'Apr-30']}
                                        datasets={[
                                            {
                                                data: [15, 10, 20, 15, 25, 20, 15, 10],
                                                label: 'Income',
                                                color: '#08a046',
                                                fillColor: 'rgba(8, 160, 70, 0.5)'
                                            },
                                            {
                                                data: [8, 15, 12, 18, 14, 22, 18, 22],
                                                label: 'Expenses',
                                                color: '#dc3545',
                                                fillColor: 'rgba(220, 53, 69, 0.3)'
                                            },
                                            {
                                                data: [10, 5, 15, 10, 20, 18, 25, 11],
                                                label: 'Investments',
                                                color: '#0d6efd',
                                                fillColor: 'rgba(13, 110, 253, 0.5)'
                                            },
                                        ]}
                                        height={250}
                                    />
                                </div>
                            </div>
                            <div className="card-footer pb-0">
                                <div className="row gx-3">
                                    <div className="col-12 col-md-4 col-lg-4 col-xl-3 mb-3">
                                        <div className="row gx-2 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded-circle">
                                                    <CircleProgress percentage={85} color="#0d6efd" size={60} fillText={true} />
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Involved</p>
                                                <h5>1024 <small>students</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 col-md-4 col-lg-4 col-xl-3 mb-3">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-cast h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Course Material</p>
                                                <h5 className="text-dark mb-0">1652 <small className="h6">videos</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 col-md-4 col-lg-4 col-xl-3 mb-3">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-people h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Students Joined</p>
                                                <h5 className="text-dark mb-0">1251 <small className="h6 text-secondary">125 referral</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* useful support */}
                    <div className="col-12 col-md-12 col-lg-12 col-xl-4 col-xxl-3">
                        <div className="row gx-3 gx-lg-4">
                            <div className="col-12 col-md-6 col-lg-6 col-xl-12 mb-3 mb-lg-4">
                                {/* consultations */}
                                <div className="card adminuiux-card bg-l-gradient-light theme-red h-100">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center mb-3">
                                            <div className="col-auto">
                                                <i className="bi bi-life-preserver h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">Get Mentorship</h6>
                                                <p className="small text-secondary">Guide better</p>
                                            </div>
                                        </div>

                                        <p className="small">Free & flexibility of mentorship allows to understand better needs and direction</p>
                                        <a className="btn btn-sm btn-link">Try now!</a>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-6 col-lg-6 col-xl-12 mb-3 mb-lg-4">
                                {/* Targets */}
                                <div className="card adminuiux-card bg-l-gradient-light theme-yellow">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center mb-3">
                                            <div className="col-auto">
                                                <i className="bi bi-bullseye h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">Life's Goal</h6>
                                                <p className="small text-secondary">Target should be visible</p>
                                            </div>
                                        </div>
                                        <h5 className="text-theme mb-1">Get Mentorship</h5>
                                        <p className="text-secondary small">Free & flexibility of mentorship allows to understand better needs and direction</p>
                                        <p><a className="btn btn-sm btn-link">Set now</a></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* joined people summary*/}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">1542 <small className="h6">students</small></h4>
                                        <p className="small">11 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <figure className="coverimg rounded w-100 height-150 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="w-100" alt="" />
                                </figure>
                                <h5 className="mb-1">Data communication and signal strength</h5>
                                <p className="text-secondary text-truncated mb-3">Network to Internet making Intranet</p>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-book avatar avatar-30 rounded-circle me-1"></i> 30 Lessons</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clock avatar avatar-30 rounded-circle me-1"></i> 24 hrs/week</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle me-1"></i> 30 Exams</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle me-1"></i> 2 Projects</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-1">
                                    <AreaChart height={70} color="#0d6efd" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">325 <small className="h6">Joined</small></h4>
                                        <p className="small">12 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={65} color="#08a046" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <figure className="coverimg rounded w-100 height-150 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/peacoke-3.jpg')} className="w-100" alt="" />
                                </figure>
                                <h5 className="mb-1">Easily making money via blockchain</h5>
                                <p className="text-secondary text-truncated mb-3">All you need to work about blockchain</p>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-book avatar avatar-30 rounded-circle me-1"></i> 30 Lessons</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clock avatar avatar-30 rounded-circle me-1"></i> 24 hrs/week</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle me-1"></i> 30 Exams</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle me-1"></i> 2 Projects</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-1">
                                    <AreaChart height={70} color="#08a046" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">2015 <small className="h6">In groups</small></h4>
                                        <p className="small">62 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <figure className="coverimg rounded w-100 height-150 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} className="w-100" alt="" />
                                </figure>
                                <h5 className="mb-1">Home furnishing & appliance Management</h5>
                                <p className="text-secondary text-truncated mb-3">Design and Adjust space around</p>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-book avatar avatar-30 rounded-circle me-1"></i> 30 Lessons</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clock avatar avatar-30 rounded-circle me-1"></i> 24 hrs/week</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle me-1"></i> 30 Exams</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle me-1"></i> 2 Projects</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-1">
                                    <AreaChart height={70} color="#ffc107" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 d-block d-xl-none d-xxl-block">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">178 <small className="h6">Joined</small></h4>
                                        <p className="small">18 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={40} color="#dc3545" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <figure className="coverimg rounded w-100 height-150 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/user-7.jpg')} className="w-100" alt="" />
                                </figure>
                                <h5 className="mb-1">Be a good and create good Presentations</h5>
                                <p className="text-secondary text-truncated mb-3">How to convince viewer</p>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-book avatar avatar-30 rounded-circle me-1"></i> 30 Lessons</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clock avatar avatar-30 rounded-circle me-1"></i> 24 hrs/week</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle me-1"></i> 30 Exams</p>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <p className="text-secondary"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle me-1"></i> 2 Projects</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-1">
                                    <AreaChart height={70} color="#dc3545" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row mb-4 py-2">
                    <div className="col text-center">
                        <h4>Learning is life, <span className="text-gradient">Explore more and Rewrite</span> an lessons you have learn't</h4>
                        <p className="text-secondary">You should learn and explore opportunities. If there is obstacles, try to remove it and improvise.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-theme-1 theme-blue rounded-circle">
                                                <i className="bi bi-people"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Total Users</p>
                                        <h5 className="fw-medium">125.15 m</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-theme-1 theme-yellow rounded-circle">
                                                <i className="bi bi-credit-card"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Amount Received</p>
                                        <h5 className="fw-medium">1255.00 m <small>USD</small></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-theme-1 theme-red rounded-circle">
                                                <i className="bi bi-receipt-cutoff"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Subscription</p>
                                        <h5 className="fw-medium">1525 <small>k USD</small></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card bg-theme-1 theme-blue mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 position-relative rounded-circle">
                                            <CircleProgress percentage={90} color="#ffffff" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-white-opacity text-white rounded-circle">
                                                <i className="bi bi-envelope-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">New Authors</p>
                                        <h5>15</h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="row gx-3 gx-lg-4">
                    {/* Users and Transaction */}
                    <div className="col-12 col-lg-12 col-xl-8 col-xxl-9 mb-4 position-relative column-set">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col-auto align-self-center">
                                        <h6 className="mb-0">Expense</h6>
                                        <p className="text-secondary small">All Transactions</p>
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
                                <DataTable options={options} className="table mb-3" id="dataTable">
                                    <thead>
                                        <tr className="text-muted">
                                            <th className="width-10"></th>
                                            <th className="all">User</th>
                                            <th className="tablet desktop">Course Name</th>
                                            <th className="desktop">Amount</th>
                                            <th className="desktop">Date</th>
                                            <th className="none">Status</th>
                                            <th className="none" data-title="Deliver to">Deliver to</th>
                                            <th className="none" data-title="Address">Address</th>
                                            <th className="none" data-title="Location">Location</th>
                                            <th className="desktop">Payment</th>
                                            <th className="all">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Janita Johnson</p>
                                                        <p className="text-secondary small">United Kingdom</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Laravel 53</p>
                                                <p className="text-secondary small">LaraWell University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Paid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jia Sen</p>
                                                        <p className="text-secondary small">Support</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Medical Science</p>
                                                <p className="text-secondary small">Yetti University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">12</p>
                                                <p className="text-secondary small">XMR</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">6:34 pm</p>
                                            </td>
                                            <td>
                                                Sent
                                            </td>
                                            <td>
                                                Self
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Paid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Limba Scollatia</p>
                                                        <p className="text-secondary small">United States</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Space Life Techsolution</p>
                                                <p className="text-secondary small">SpaxCE University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">216.00</p>
                                                <p className="text-secondary small">DOGE</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">6:11 pm</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Johnson Will</p>
                                                        <p className="text-secondary small">Australia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Jivakala Science</p>
                                                <p className="text-secondary small">Yetti University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">0.25</p>
                                                <p className="text-secondary small">ETH</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">4:05 pm</p>
                                            </td>
                                            <td>
                                                Received
                                            </td>
                                            <td>
                                                Self
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Paid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jack Manjrekar </p>
                                                        <p className="text-secondary small">India</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Clarity of life</p>
                                                <p className="text-secondary small">Sunmoon University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">180.00</p>
                                                <p className="text-secondary small">USDT</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">11:35 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Unpaid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Sunita Vaidya</p>
                                                        <p className="text-secondary small">Brazil</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Twin Techsolution</p>
                                                <p className="text-secondary small">Pancham University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Paid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Max John</p>
                                                        <p className="text-secondary small">Tesla City</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">HTML CSS JS</p>
                                                <p className="text-secondary small">Courserra Cart</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Celvina Prisma</p>
                                                        <p className="text-secondary small">Meal</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Medical Science</p>
                                                <p className="text-secondary small">Yetti University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Paid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jarden Smith</p>
                                                        <p className="text-secondary small">Round Trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Tripod Future</p>
                                                <p className="text-secondary small">Attas University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Simpson Devid</p>
                                                        <p className="text-secondary small">Indonesia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">AI Code development</p>
                                                <p className="text-secondary small">Googles University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-green">Paid</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Brett Layna</p>
                                                        <p className="text-secondary small">England</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Alexa Remote work</p>
                                                <p className="text-secondary small">Parthiv Shah</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">6.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                <div className="row gx-3 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Limba Simba</p>
                                                        <p className="text-secondary small">Russia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Computer basics</p>
                                                <p className="text-secondary small">Jummla University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">180.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Unpaid</span>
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
                    {/* news blog */}
                    <div className="col-12 col-lg-12 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-newspaper h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded me-2"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Trending line</h6>
                                        <p className="text-secondary small">Learningnews</p>
                                    </div>
                                </div>
                            </div>
                            <div className="coverimg w-100 height-200 position-relative overlay-gradiant z-index-1">
                                <div className="position-absolute bottom-0 start-0 w-100 mb-3 px-3 z-index-5">
                                    <div className="row gx-3">
                                        <div className="col">
                                            <button className="btn btn-sm btn-outline-light btn-rounded">Share this</button>
                                        </div>
                                        <div className="col-auto">
                                            <div className="dropup d-inline-block">
                                                <a className="btn btn-square btn-sm rounded-circle btn-outline-light no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                    <i className="bi bi-three-dots-vertical"></i>
                                                </a>
                                                <ul className="dropdown-menu dropdown-menu-end">
                                                    <li><a className="dropdown-item" ><i className="bi bi-hand-thumbs-up me-1 text-green"></i> Recommendation this</a></li>
                                                    <li><a className="dropdown-item" ><i className="bi bi-hand-thumbs-down me-1 text-danger"></i> Don't recommend</a></li>
                                                    <li><a className="dropdown-item" ><i className="bi bi-star text-yellow"></i> Add to favorite</a></li>
                                                    <li><a className="dropdown-item text-danger" >Report this</a></li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <h5>Marketing for business are not the same for all. </h5>
                                <p className="text-secondary">We have added useful, widgets, flexible. If you still reading this, you are in love with this design. <Link to="/app/blog">Read more...</Link> </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default LearningDashboard; 