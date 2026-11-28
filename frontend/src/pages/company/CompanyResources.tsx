// Company pages
import React from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';


const CompanyResources: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Company Resources</h5>
                        <p className="text-secondary small">Get addicted to learning for the best future</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/company-profile"> Company</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Resources</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Learning is life, <span className="text-gradient">Explore more and Rewrite</span> an lessons you have learn't</h4>
                        <p className="text-secondary">You should learn and explore opportunities. If there is obstacles, try to remove it and improvise.</p>
                    </div>
                </div>

                <p className="mb-2 text-center">
                    <span className="vm me-1 mb-1">Tags: </span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mb-1 active">Course</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-blue me-1 mb-1 active">Reading</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-purple me-1 mb-1 active">Article</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-yellow me-1 mb-1">Updates</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-pink me-1 mb-1">Beauty</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-teal me-1 mb-1">Technology</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mb-1">Learning</span>
                </p>

                <p className="mb-4 mb-lg-5 text-center">
                    <span className="vm me-1 mb-1">Type: </span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1 active">Digital</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">Video</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">Webinar</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">Event</span>
                    <span className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1 active">Web</span>
                </p>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-green">Course</span>
                                </p>
                                <h5>Getting older earlier.</h5>
                                <p className="text-secondary">When you get older many people will listen you carefully, no matter if its correct discussion or not.</p>

                                <button className="btn btn-sm btn-link">Join Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1">Reading</span>
                                </p>
                                <h5>Tell best at worst time.</h5>
                                <p className="text-secondary">There is nothing can be hear clearly until some people pass through worst time of his/her life.</p>

                                <button className="btn btn-sm btn-link">Read Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-purple">Article</span>
                                </p>
                                <h5>Being rich is not the goal.</h5>
                                <p className="text-secondary">Keep your target goal as much clear as crystal. Don't just be rich, care each lives human and animals.</p>

                                <button className="btn btn-sm btn-link">Read Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-yellow">Course</span>
                                </p>
                                <h5>Home is your soul image.</h5>
                                <p className="text-secondary">Most of the people don't like to see their home dirty. Agree? Yes, never make your soul dirty. Keep it clean.</p>

                                <button className="btn btn-sm btn-link">Join Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/flamingo-4.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-green">Course</span>
                                </p>
                                <h5>Getting older earlier.</h5>
                                <p className="text-secondary">When you get older many people will listen you carefully, no matter if its correct discussion or not.</p>

                                <button className="btn btn-sm btn-link">Join Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1">Reading</span>
                                </p>
                                <h5>Tell best at worst time.</h5>
                                <p className="text-secondary">There is nothing can be hear clearly until some people pass through worst time of his/her life.</p>

                                <button className="btn btn-sm btn-link">Read Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/user-6-kid.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-purple">Article</span>
                                </p>
                                <h5>Being rich is not the goal.</h5>
                                <p className="text-secondary">Keep your target goal as much clear as crystal. Don't just be rich, care each lives human and animals.</p>

                                <button className="btn btn-sm btn-link">Read Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="height-150 w-100 coverimg">
                                <img src={asset('assets/img/modern-ai-image/user-7.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <p className="mb-3">
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-yellow">Course</span>
                                </p>
                                <h5>Home is your soul image.</h5>
                                <p className="text-secondary">Most of the people don't like to see their home dirty. Agree? Yes, never make your soul dirty. Keep it clean.</p>

                                <button className="btn btn-sm btn-link">Join Now <i className="bi bi-arrow-right"></i></button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Find the best <span className="text-gradient">Resource</span></h4>
                        <p className="text-secondary">Learn about advices, tricks, work style and approach.<br />User experience is the best key to success.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-12 col-xxl-4">
                        {/* targets and course progress */}
                        <div className="card adminuiux-card mb-3 mb-lg-4 position-relative">
                            <div className="coverimg position-absolute end-0 top-0 h-100 w-50 rounded">
                                <img src={asset('assets/img/modern-ai-image/user5-kid.jpg')} alt="" className="mw-100" />
                            </div>
                            <div className="row gx-3">
                                <div className="col-9">
                                    <div className="card adminuiux-card bg-white shadow-none">
                                        <div className="card-body">
                                            <div className="row gx-3">
                                                <div className="col align-self-center">
                                                    <p className="small text-secondary mb-0">Business Model</p>
                                                    <p>Data communication & signal strength</p>
                                                    <div className="mt-3">
                                                        <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                                            <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                                        </div>
                                                    </div>
                                                    <p className="small text-secondary">Targeted <span className="float-end">27 June 2022</span></p>
                                                </div>
                                                <div className="col-auto">
                                                    <div className="rounded bg-theme-1 text-white h-100 p-3">
                                                        <p className="opacity-75 small mb-1">
                                                            Java<br />Language
                                                        </p>
                                                        <p>152 hrs</p>
                                                        <p>Start <i className="bi bi-play vm"></i></p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col align-self-center">
                                        <div className="row gx-3">
                                            <div className="col-12 col-lg">
                                                <p className="text-secondary small mb-0">Subscribed</p>
                                                <p>Create HTML to Angular template with ease</p>
                                            </div>
                                            <div className="col-12 col-lg-auto text-start text-xl-end">
                                                <p className="text-secondary small mb-0">Author:</p>
                                                <p>AdminUIUX</p>
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                                <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                            </div>
                                        </div>
                                        <p className="small text-secondary">Targeted<span className="float-end">23 June 2022</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="rounded bg-theme-1 text-white p-3">
                                            <p className="opacity-75 small mb-1">
                                                Angular<br />UI Kit
                                            </p>
                                            <p>100 hrs</p>
                                            <p>Start <i className="bi bi-play vm"></i></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4 theme-cyan">
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <div className="rounded bg-theme-1 text-white p-3">
                                            <p className="opacity-75 small mb-1">
                                                HTML<br />Template
                                            </p>
                                            <p>125 hrs</p>
                                            <p>Start <i className="bi bi-play vm"></i></p>
                                        </div>
                                    </div>
                                    <div className="col align-self-center">
                                        <div className="row gx-3">
                                            <div className="col-12 col-lg">
                                                <p className="text-secondary small mb-0">Free Course</p>
                                                <p>Easily making money via blockchain</p>
                                            </div>
                                            <div className="col-12 col-lg-auto text-start text-xl-end">
                                                <p className="text-secondary small mb-0">Author:</p>
                                                <p>AdminUIUX</p>
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                                <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                            </div>
                                        </div>
                                        <p className="small text-secondary">Targeted<span className="float-end">23 June 2022</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* courses summary */}
                <div className="row gx-3 gx-lg-4">
                    {/* courses summary */}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-0 order-xxl-0">
                        <div className="card adminuiux-card mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Data communication and signal strength</h6>
                                <p className="text-secondary small">Network to Internet making Intranet</p>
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
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#0d6efd" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">3</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">2</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">3</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">2</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-1 order-xxl-1">
                        <div className="card adminuiux-card mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/flamingo-4.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Easily making money via blockchain networks</h6>
                                <p className="text-secondary small">All you need to work about blockchain</p>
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
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#08a046" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">4</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">6</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">13</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">21</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-2 order-xxl-2">
                        <div className="card adminuiux-card mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/tree-5.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Home furnishing & appliance Management</h6>
                                <p className="text-secondary small">Design and Adjust space around</p>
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
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#ffc107" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">4</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">5</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">4</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">3</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-3 order-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Be a good and create good Presentations</h6>
                                <p className="text-secondary small">How to convince viewer</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">178 <small className="h6">Joined</small></h4>
                                        <p className="small">18 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#dc3545" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">8</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">6</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">5</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">6</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-6">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="row gx-0">
                                <div className="col-6">
                                    <div className="h-100 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} className="mw-100" alt="" />
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="card-body">
                                        <p className="mb-3">
                                            <span className="badge badge-light text-bg-theme-1 theme-green">Course</span>
                                        </p>
                                        <h5>Getting older earlier.</h5>
                                        <p className="text-secondary mb-4">When you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                        <div className="row gx-3 mb-3">
                                            <div className="col-auto align-self-center">
                                                <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col align-self-center">
                                                <p className="mb-0">David Warner</p>
                                                <p className="small text-secondary">London, UK</p>
                                            </div>
                                        </div>
                                        <button className="btn btn-sm btn-link">Join Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="row gx-0">
                                <div className="col-6">
                                    <div className="h-100 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/user-5.jpg')} className="mw-100" alt="" />
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="card-body">
                                        <p className="mb-3">
                                            <span className="badge badge-light text-bg-theme-1 theme-green">Course</span>
                                        </p>
                                        <h5>Getting older earlier.</h5>
                                        <p className="text-secondary mb-4">When you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                        <div className="row gx-3 mb-3">
                                            <div className="col-auto align-self-center">
                                                <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                    <img src={asset('assets/img/modern-ai-image/user-7.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col align-self-center">
                                                <p className="mb-0">David Warner</p>
                                                <p className="small text-secondary">London, UK</p>
                                            </div>
                                        </div>
                                        <button className="btn btn-sm btn-link">Join Now <i className="bi bi-arrow-right"></i></button>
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
export default CompanyResources;
