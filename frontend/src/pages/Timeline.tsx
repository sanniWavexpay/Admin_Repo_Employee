import React from 'react';
import DateRangePicker from '../components/DateRangePicker';
import { Link } from 'react-router-dom';

const Timeline: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Timeline</h5>
                        <p className="text-secondary small">OUr company's journey towards growth</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page"> Timeline</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container-fluid mt-3" id="main-content">
                {/* title */}
                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Our company's <span className="text-gradient">Timeline</span> & milestone</h4>
                        <p className="text-secondary">We are working hard to make it possible and inspires a thousands of people</p>
                    </div>
                </div>

                {/* Timeline starts */}

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3 col-xxl theme-yellow mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100 bg-l-gradient-light">
                            <div className="card-body">
                                <div className="row h-100 align-items-end">
                                    <div className="col-12">
                                        <div className="avatar avatar-50 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-lg-4">
                                            <i className="bi bi-lightbulb h4"></i>
                                        </div>
                                        <h1 className="text-theme-1">2019</h1>
                                        <h6>Journey has been started</h6>
                                        <p className="text-secondary mb-3">We have started our journey after 7th month of 2019 and its just a concept and idea for services better designs.</p>

                                        <figure className="mb-0 coverimg rounded height-150">
                                            <img src={asset('assets/img/modern-ai-image/bus-3.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3 col-xxl theme-green mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100 bg-l-gradient-light">
                            <div className="card-body">
                                <div className="row h-100 align-items-end">
                                    <div className="col-12">
                                        <div className="avatar avatar-50 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-lg-4">
                                            <i className="bi bi-building h4"></i>
                                        </div>
                                        <h1 className="text-theme-1">2020</h1>
                                        <h6 className="mb-3">We established company</h6>
                                        <figure className="mb-3 coverimg rounded height-150">
                                            <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} alt="" />
                                        </figure>
                                        <p className="text-secondary">We have started our journey after 7th month of 2019 and its just a concept and idea for services better designs.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3 col-xxl theme-blue mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100 bg-l-gradient-light">
                            <div className="card-body">
                                <div className="row h-100 align-items-end">
                                    <div className="col-12">
                                        <div className="avatar avatar-50 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-lg-4">
                                            <i className="bi bi-balloon-heart h4"></i>
                                        </div>
                                        <h1 className="text-theme-1">2021</h1>
                                        <h6>We grow our company to 10</h6>
                                        <p className="text-secondary mb-3">We have started our journey after 7th month of 2019 and its just a concept and idea for services better designs.</p>

                                        <figure className="mb-0 coverimg rounded height-150">
                                            <img src={asset('assets/img/modern-ai-image/tree-6.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3 col-xxl theme-purple mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100 bg-l-gradient-light">
                            <div className="card-body">
                                <div className="row h-100 align-items-end">
                                    <div className="col-12">
                                        <div className="avatar avatar-50 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-lg-4">
                                            <i className="bi bi-boxes h4"></i>
                                        </div>
                                        <h1 className="text-theme-1">2022</h1>
                                        <h6 className="mb-3">We achieved 100+ completion</h6>
                                        <figure className="mb-3 coverimg rounded height-150">
                                            <img src={asset('assets/img/modern-ai-image/PET-2.jpg')} alt="" />
                                        </figure>
                                        <p className="text-secondary">We have started our journey after 7th month of 2019 and its just a concept and idea for services better designs.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3 col-xxl theme-pink mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100 bg-l-gradient-light">
                            <div className="card-body">
                                <div className="row h-100 align-items-end">
                                    <div className="col-12">
                                        <div className="avatar avatar-50 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-lg-4">
                                            <i className="bi bi-people h4"></i>
                                        </div>
                                        <h1 className="text-theme-1">2023</h1>
                                        <h6 className="mb-3">We will be of 100+ people</h6>
                                        <p className="text-secondary mb-3">We have started our journey after 7th month of 2019 and its just a concept and idea for services better designs.</p>
                                        <figure className="mb-0 coverimg rounded height-150">
                                            <img src={asset('assets/img/modern-ai-image/team-sq-2.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="container">

                <div className="card adminuiux-card text-center mb-3 mb-lg-4 rounded">
                    <div className="card-body p-4 p-md-5">
                        <h4>Our Goal and Vision</h4>
                        <p className="text-secondary">We believe to create best ethics practices around the design corner. We always comes with futuristic approach to solve customers problem.
                            We evaluate progress day by day and our vision is to make beautiful, usable, creative and good user experienced design.</p>
                        <br />
                        <h4 className="mb-3 mb-lg-4">Winners don't do different things, <br /><span className="text-gradient">they do things differently</span></h4>
                        <p className="text-secondary">Shiv Khera <cite title=" Source Title">You Can Win: A Step by Step Tool for Top Achievers</cite></p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 text-center">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4 rounded">
                            <div className="card-body p-4 p-md-5">
                                <i className="bi bi-bullseye h1 avatar avatar-80 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-md-4"></i>
                                <h4 className="mb-2 mb-md-3">Our Mission</h4>
                                <p className="text-secondary">Our mission is to provide great UI UX design with flexibility of development at the reliable cost. This will give you best by saving time and money. So, for our customer its all about the Win Win situation.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 text-center">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4 rounded">
                            <div className="card-body p-4 p-md-5">
                                <i className="bi bi-window-stack h1 avatar avatar-80 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-md-4"></i>
                                <h4 className="mb-2 mb-md-3">What we do</h4>
                                <p className="text-secondary">We do best creative and usable digital products for web and mobile devices, website and universal app development. We create HTML templates and starter kits with different technologies like Angular, React, Laravel etc.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 text-center">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4 rounded">
                            <div className="card-body p-4 p-md-5">
                                <i className="bi bi-lightbulb h1 avatar avatar-80 bg-theme-1-subtle text-theme-1 rounded-circle mb-3 mb-md-4"></i>
                                <h4 className="mb-2 mb-md-3">Our strength</h4>
                                <p className="text-secondary">We do our best to achieve creative designs to a HTML product with other technology. We are solving... Industries biggest challenge is UI integration and we make it easy with useful flexibility of expansion at any time.</p>
                            </div>
                        </div>
                    </div>
                </div>
                {/* recent news */}
                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Get the <span className="text-gradient">Latest courses</span> with courage</h4>
                        <p className="text-secondary">Keep yourself updated, No matter how much workload is.</p>
                    </div>
                </div>
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-6">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="row gx-3">
                                <div className="col-6">
                                    <div className="h-100 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/user-5.jpg')} className="mw-100" alt="" />
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="card-body">
                                        <p className="mb-3">
                                            <span className="badge badge-lg badge-light text-bg-theme-1 theme-green">Course</span>
                                        </p>
                                        <h5>Getting job seriously may helps you to become the best entrepreneur in the world.</h5>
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
                                        <button className="btn btn-link text-theme">Join Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 mb-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="row gx-3">
                                <div className="col-6">
                                    <div className="h-100 w-100 coverimg">
                                        <img src={asset('assets/img/modern-ai-image/user-6-kid.jpg')} className="mw-100" alt="" />
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="card-body">
                                        <p className="mb-3">
                                            <span className="badge badge-lg badge-light text-bg-theme-1 theme-green">Course</span>
                                        </p>
                                        <h5>Communicate with right spirit and with the right people to make your space.</h5>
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
                                        <button className="btn btn-link text-theme">Join Now <i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Timeline;
