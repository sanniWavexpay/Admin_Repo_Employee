// Finance pages
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


// Forum pages
const Forum: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Forum</h5>
                        <p className="text-secondary small">Lets make it open environment to get helped</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page"> Forum</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="card adminuiux-card bg-theme-r-gradient mb-3 mb-lg-4">
                    <div className="card-body">
                        <div className="row vh-50 py-3 py-xl-4 align-items-center justify-content-center">
                            <div className="col-12 col-md-10 col-lg-10 col-xl-9 col-xxl-8 text-center">
                                <h2 className="mb-3">The Place to find The right answers of your questions.</h2>
                                <p className="opacity-75 mb-3 mb-md-4">Ask questions, Build network, Connect with same tastes people, share your ideas and help other people by helping, votes and give advices.</p>
                                <button className="btn btn-light">Join Community <i className="bi bi-chevron-right"></i></button>
                                <button className="btn btn-link text-white ms-2">Watch Demo <i className="bi bi-camera-reels text-white"></i></button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* search */}
                <div className="row gx-3 gx-lg-4 align-items-center justify-content-center mb-3 mb-lg-4">
                    <div className="col-12 col-md mb-3 mb-md-0">
                        <div className="input-group input-group-lg shadow-sm rounded">
                            <span className="input-group-text text-theme-1 border-0"><i className="bi bi-search"></i></span>
                            <input className="form-control border-0" type="search" placeholder="Search your query here..." />
                        </div>
                    </div>
                    <div className="col-auto">
                        <button className="btn btn-lg btn-theme me-2">Ask Query</button>
                        <button className="btn btn-lg btn-theme">Write Post</button>
                    </div>
                </div>

                {/* summary of community */}
                <div className="row gx-3">
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle bg-theme-1 theme-purple shadow-sm text-white">
                                            <i className="bi bi-people h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1">100+ million</h5>
                                        <p className="small text-secondary">Monthly visitors & Words Exchanged</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle bg-theme-1 theme-orange shadow-sm text-white">
                                            <i className="bi bi-life-preserver h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1">45.1+ billion</h5>
                                        <p className="small text-secondary">People get helps and queries solved</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle bg-theme-1 theme-green shadow-sm text-white">
                                            <i className="bi bi-patch-check h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1">101% ROI</h5>
                                        <p className="small text-secondary">Customer used our premium product features</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle bg-theme-1 shadow-sm text-white">
                                            <i className="bi bi-globe h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-1">1000</h5>
                                        <p className="small text-secondary">Average new web application build per month.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="row gx-3 gx-lg-4 align-items-center">
                    <div className="col mb-3 mb-lg-4">
                        <h6>225 questions</h6>
                    </div>
                    <div className="col-auto mb-3 mb-lg-4">
                        <span className="me-2">Sort by:</span>
                        <div className="btn-group btn-group-sm" role="group" aria-label="Filter toggle">
                            <input type="radio" name="filterbox" className="btn-check" id="btncheck1filter " defaultChecked />
                            <label className="btn btn-outline-theme" htmlFor="btncheck1filter">Newest</label>

                            <input type="radio" name="filterbox" className="btn-check" id="btncheck2filter" />
                            <label className="btn btn-outline-theme" htmlFor="btncheck2filter">Active</label>

                            <input type="radio" name="filterbox" className="btn-check" id="btncheck3filter" />
                            <label className="btn btn-outline-theme" htmlFor="btncheck3filter">Unanswered</label>

                            <input type="radio" name="filterbox" className="btn-check" id="btncheck4filter" />
                            <label className="btn btn-outline-theme" htmlFor="btncheck4filter">Top Rated</label>
                        </div>
                    </div>
                </div>

                {/* questions and answer*/}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-8 col-lg-9 col-xl-9">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h4><Link to="/app/forum-details" className="style-none">How to create admin dashboard for Finance Application?</Link></h4>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Asked by</p>
                                        <p className="mb-0">David Warner <small className="text-secondary">1 hr ago</small></p>
                                    </div>
                                </div>
                                <p className="text-secondary">You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                <p>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mt-1">Support</span>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mt-1">Development</span>
                                </p>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="btn btn-outline-theme theme-red btn-square rounded-circle">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small mb-0">Liked by</p>
                                        <h5>1.2k</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Answered by</p>
                                        <h5>9+</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Views</p>
                                        <h5>152</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Watching</p>
                                        <h5>256</h5>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-theme btn-md" >Answer</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h4><Link to="/app/forum-details" className="style-none">Couldn't access my whatsapp on my laptop. Can anyone help me?</Link></h4>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Asked by</p>
                                        <p className="mb-0">David Warner <small className="text-secondary">1 hr ago</small></p>
                                    </div>
                                </div>
                                <p className="text-secondary">You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                <p>
                                    <span className="badge badge-light badge-lg text-bg-theme-1 theme-purple me-1 mb-1">Computer</span>
                                    <span className="badge badge-light badge-lg text-bg-theme-1 theme-yellow me-1 mb-1">General</span>
                                </p>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="btn btn-outline-theme theme-red btn-square rounded-circle active">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small mb-0">Liked by</p>
                                        <h5>1.2k</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Answered by</p>
                                        <h5>2+</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Views</p>
                                        <h5>152</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Watching</p>
                                        <h5>256</h5>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-theme btn-md" >Answer</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h4><Link to="/app/forum-details" className="style-none">Bamboo tree growing indoor tips and tricks.</Link></h4>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Asked by</p>
                                        <p className="mb-0">Junior Natu <small className="text-secondary">2 hr ago</small></p>
                                    </div>
                                </div>
                                <p className="text-secondary">You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                <p>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-teal me-1 mt-1">Nature</span>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-cyan me-1 mt-1">Environment</span>
                                </p>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="btn btn-outline-theme theme-red btn-square rounded-circle">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small mb-0">Liked by</p>
                                        <h5>1.2k</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Answered by</p>
                                        <h5>3+</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Views</p>
                                        <h5>152</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Watching</p>
                                        <h5>256</h5>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-theme btn-md" >Answer</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h4><Link to="/app/forum-details" className="style-none">Raja Ravi Varma is not king and don't have any kingdom. Why he called Raja(King)?</Link></h4>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Asked by</p>
                                        <p className="mb-0">Madhuvani <small className="text-secondary">10 hr ago</small></p>
                                    </div>
                                </div>
                                <p className="text-secondary">You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                <p>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-pink me-1 mt-1">Art</span>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-orange me-1 mt-1">History</span>
                                </p>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="btn btn-outline-theme theme-red btn-square rounded-circle">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small mb-0">Liked by</p>
                                        <h5>1.2k</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Answered by</p>
                                        <h5>9+</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Views</p>
                                        <h5>152</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Watching</p>
                                        <h5>256</h5>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-theme btn-md" >Answer</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h4><Link to="/app/forum-details" className="style-none">Which the best template for Admin and Dashboard Application?</Link></h4>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Asked by</p>
                                        <p className="mb-0">David Warner <small className="text-secondary">1 hr ago</small></p>
                                    </div>
                                </div>
                                <p className="text-secondary">You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                <p>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mt-1">Support</span>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mt-1">Development</span>
                                </p>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="btn btn-outline-theme theme-red btn-square rounded-circle active">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small mb-0">Liked by</p>
                                        <h5>30.2k</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle me-1">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Answered by</p>
                                        <h5>9+</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Views</p>
                                        <h5>152</h5>
                                    </div>
                                    <div className="col-auto text-center">
                                        <p className="small text-secondary mb-0">Watching</p>
                                        <h5>256</h5>
                                    </div>
                                    <div className="col-auto">
                                        <a className="btn btn-theme btn-md" >Answer</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-4 col-lg-3 col-xl-3">
                        <div className="card adminuiux-card bg-l-gradient-light mb-3 mb-lg-4">
                            <div className="card-header border-bottom">
                                <h6>Featured Questions</h6>
                            </div>
                            <div className="card-body p-0">
                                <div className="list-group list-group-flush bg-none">
                                    <Link to="/app/forum-details" className="list-group-item list-group-item-action">How to become most powerful development partner?</Link>
                                    <Link to="/app/forum-details" className="list-group-item list-group-item-action">The best way to get started with the getAdminUX</Link>
                                    <Link to="/app/forum-details" className="list-group-item list-group-item-action">I have found egyptian assets, What I should do with it?</Link>
                                    <Link to="/app/forum-details" className="list-group-item list-group-item-action">How long it will take to make world record for traveling?</Link>
                                    <Link to="/app/forum-details" className="list-group-item list-group-item-action ">I am disabled person by my hands. What is my career options?</Link>
                                </div>
                            </div>
                        </div>
                        {/* advertisement */}
                        <p className="text-secondary text-center small">Advertisement</p>
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="row gx-0">
                                <div className="col-6 bg-theme-1 text-white text-center p-3 z-index-1">
                                    <div className="position-relative">
                                        <h4 className="mb-2">15% OFF</h4>
                                        <p className="opacity-75 small mb-3">Price including with our launch offer get 5% Extra</p>
                                        <button className="copy-text btn btn-sm btn-rounded btn-outline-dashed text-white border-white">GOREELLAUNCH</button>
                                    </div>
                                </div>
                                <div className="col-6 position-relative">
                                    <figure className="coverimg position-absolute w-100 h-100 start-0 top-0 m-0">
                                        <img src={asset('assets/img/modern-ai-image/image-10.jpg')} className="mw-100" alt="" />
                                    </figure>
                                </div>
                            </div>
                        </div>
                        <h6 className="mb-3 mb-lg-4">Trending Tags</h6>
                        <div>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Android</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">iOS</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Windows11</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Fluent ui</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Win UI</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Template</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Dashboard</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Bootstrap</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Angular admin</a>
                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 my-1">Free Dashboard</a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default Forum;

