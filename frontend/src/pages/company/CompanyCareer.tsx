// Company pages
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


const CompanyCareer: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3 mt-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Career</h5>
                        <p className="text-secondary small">Find best career and Job offers</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Career</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Your first step is for <span className="text-gradient">Learning</span> & Next all are for <span className="text-gradient">Bright Future</span></h4>
                        <p className="text-secondary">You can be happy and make others also. Do good work and be good with good human beings.</p>
                    </div>
                </div>
                <div className="height-300 mb-3 mb-lg-4 position-relative text-center bg-theme-1 text-white rounded overflow-hidden">
                    <figure className="coverimg h-100 w-100 z-index-0 position-absolute top-0 start-0 m-0 opacity-25">
                        <img src={asset('assets/img/adminux/bg-21.jpg')} alt="" />
                    </figure>
                    <div className="row gx-3 gx-lg-4 h-100 z-index-1 align-items-center justify-content-center position-relative">
                        <div className="col-12 col-md-8 col-lg-6">
                            <h2>Team build with Trust &amp; Transparency</h2>
                            <p className="opacity-75 mb-3 mb-lg-4">We always prefer to have clear communication less headache and only creative thoughts in mind. That is why we prefer to have good working culture across the organization.</p>
                            <button className="btn btn-light">Contact us for more</button>
                        </div>
                    </div>
                </div>
                <div className="row gx-3 align-items-center">
                    <div className="col-12 col-md-auto py-3 mb-3 mb-lg-4">
                        <h2 className="mb-1">100+</h2>
                        <p className="text-secondary mb-3 mb-lg-4">Creative & Unique Pages</p>

                        <h2 className="mb-1">200+</h2>
                        <p className="text-secondary mb-3 mb-lg-4">Flexible & Elastic widgets</p>
                    </div>
                    <div className="col-12 col-md offset-md-1 py-3 mb-3 mb-lg-4">
                        <h2 className="mb-3">We are doing for great future<br />of web applications design.</h2>
                        <h5 className="mb-4">Change the way you see web applications.<br />Make it more Human friendly.</h5>
                        <p className="text-secondary">AdminUX is creative and multipurpose template. You can use it for CRM, Business application, Intranet Application, Portal service and Many more.
                            It comes with unlimited possibilities and 10+ predefined styles which you can also mix up and create new style. Do support and spread a word for us. </p>
                    </div>
                </div>
            </div>

            <div className="container-fluid bg-theme-1-subtle text-theme-1 py-3">
                <div className="text-center mb-3 mb-lg-4 py-3">
                    <h4 className="mb-1">Start your <span className="text-gradient">career</span> with us</h4>
                    <p className="text-secondary">Get your best job on right time</p>
                </div>
                <div className="row justify-content-center mt-3">
                    <div className="col-12 col-lg-11 col-xxl-10">
                        <div className="row gx-3">
                            <div className="col-12 col-md-4 col-lg-6 col-xl-3">
                                <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                                    <div className="height-150 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="mw-100" alt="" />
                                    </div>
                                    <div className="card-body">
                                        <h5 className="mb-1">Administrator</h5>
                                        <p className="mb-3">3-5 year experience</p>
                                        <p className="text-secondary">Administrator works with ground staffs and manage food, cleaning and office area decor. If you are good, having 3-5 years experience, do join us.</p>
                                        <button className="btn btn-sm btn-theme">Apply Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-6 col-xl-3">
                                <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                                    <div className="height-150 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="mw-100" alt="" />
                                    </div>
                                    <div className="card-body">
                                        <h5 className="mb-1">Sr. Manager</h5>
                                        <p className="mb-3">6+ year experience</p>
                                        <p className="text-secondary">Our rocking team needs a good senior manager who can work wih 10 people team for offshore client. We need good experience in healthcare domain.</p>
                                        <button className="btn btn-sm btn-theme">Apply Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-6 col-xl-3">
                                <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                                    <div className="height-150 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} className="mw-100" alt="" />
                                    </div>
                                    <div className="card-body">
                                        <h5 className="mb-1">Php Developer</h5>
                                        <p className="mb-3">4-6 year experience</p>
                                        <p className="text-secondary">We are looking for cost friendly developer in open-source technology like php and Laravel Yii3 to create and manage web/mobile applications.</p>
                                        <button className="btn btn-sm btn-theme">Apply Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-6 col-xl-3">
                                <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                                    <div className="height-150 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/flamingo-4.jpg')} className="mw-100" alt="" />
                                    </div>
                                    <div className="card-body">
                                        <h5>Front-end Developer</h5>
                                        <p className="mb-3">3-5 year experience</p>
                                        <p className="text-secondary">Developer who create clean like kitchen front-end apps integration with different frontend technologies. Apply now! If you wanted to work with us.</p>
                                        <button className="btn btn-sm btn-theme">Apply Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                <div className="row gx-3 align-items-center mt-3 mt-lg-4">
                    <div className="col-12 col-md-4 col-lg-4 col-xl-3 py-3 mb-3 mb-lg-4">
                        <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" className="mw-100 rounded" />
                    </div>
                    <div className="col-12 col-md py-3 mb-3 mb-lg-4">
                        <h2 className="mb-3">Our mission is to <br />serve good UI UX design.</h2>
                        <h5 className="mb-4">We do it by ourselves with the team in which you can be a part.</h5>
                        <p className="text-secondary">AdminUX is creative and multipurpose template. You can use it for CRM, Business application, Intranet Application, Portal service and Many more.
                            It comes with unlimited possibilities and 10+ predefined styles which you can also mix up and create new style. Do support and spread a word for us. </p>
                    </div>
                    <div className="col-12 col-md-auto offset-md-1 py-3 mb-3 mb-lg-4">
                        <h2 className="mb-1">4+</h2>
                        <p className="text-secondary mb-4">Different technology starter kit</p>

                        <h2 className="mb-1">15 + 2</h2>
                        <p className="text-secondary">Pre-defined colors + Layout modes </p>
                    </div>
                </div>

                <div className="py-4 py-lg-5 position-relative text-center rounded overflow-hidden mb-3 mb-lg-4 z-index-0 bg-theme-1">
                    <figure className="coverimg h-100 w-100 z-index-0 position-absolute top-0 start-0 m-0 opacity-50">
                        <img src={asset('assets/img/background-image/backgorund-image-6.jpg')} alt="" />
                    </figure>
                    <div className="row h-100 align-items-center justify-content-center position-relative z-index-1">
                        <div className="col-12 col-md-8 col-lg-7">
                            <h2>Team build with Trust &amp; Transparency</h2>
                            <p className="opacity-75">We always prefer to have clear communication less headache and only creative thoughts in mind. That is why we prefer to have good working culture across the organization.</p>
                            <br />
                            <h5 className="text-center">Wanted to experience adventure? Join us now!.</h5>
                            <p className="opacity-75 text-center mb-4">We will be happy to make ou part of our team. </p>

                            <button className="btn btn-theme">Apply now</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};

export default CompanyCareer;
