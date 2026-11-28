// Finance pages
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


const ForumDetails: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Forum Details</h5>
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
                        <li className="breadcrumb-item bi"><Link to="/app/forum"> Forum</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page"> Forum Details</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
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

                {/* questions and answer*/}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-8 col-lg-9 col-xl-9">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h4>How to create admin dashboard for Finance Application?</h4>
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
                                    <div className="col-auto text-end">
                                        <p className="small text-secondary mb-0">Modified</p>
                                        <p className="mb-0">8 min ago</p>
                                    </div>
                                </div>
                                <p className="text-secondary">You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.</p>
                                <p>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mt-1">Support</span>
                                    <span className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mt-1">Development</span>
                                </p>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center mb-3">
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
                                </div>
                                <div className="input-group">
                                    <input type="text" className="form-control border" placeholder="Your comment here..." />
                                    <button className="btn btn-light border" type="button">Comment</button>
                                </div>
                            </div>
                        </div>

                        {/* posted answer */}
                        <h5 className="title">Answers</h5>
                        <div className="card adminuiux-card bg-l-gradient-light theme-green mb-3 mb-lg-4">
                            <div className="card-body">
                                <p><span className="badge badge-lg text-bg-theme-1">Correct Answer</span></p>
                                <p className="text-secondary">I found a solution to your problem. <br />
                                    The installer works fine once I removed it out of my cluttered download folder<br />
                                    I ran various tests and I'm pretty sure that i found the root to the problem.<br />
                                    You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.
                                </p>

                                <div className="row gx-3 align-items-center mt-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Answer by</p>
                                        <p className="mb-0">Jack Manelia <small className="text-secondary">30 min ago</small></p>
                                    </div>
                                    <div className="col-auto text-end">
                                        <p className="small text-secondary mb-0">Modified</p>
                                        <p className="mb-0">8 min ago</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Mark as Correct</a></li>
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="btn btn-theme theme-red btn-square rounded-circle">
                                            <i className="bi bi-heart-fill h5"></i>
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
                                </div>
                                <div className="input-group">
                                    <input type="text" className="form-control border" placeholder="Your comment here..." />
                                    <button className="btn btn-light border" type="button">Comment</button>
                                </div>

                                {/* answer comments */}
                                <div className="row gx-3 mt-3">
                                    <a className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle vm shadow-sm">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </a>
                                    <div className="col">
                                        <p className="mb-1"><a >Jack Lee</a> <span className="text-secondary d-inline-block ms-2 small">2 min ago</span></p>
                                        <p>This works for me</p>
                                        <div className="mt-2">
                                            <a className="btn btn-sm btn-link text-theme">
                                                <i className="bi bi-heart vm"></i> Like <small className="ms-2">3</small>
                                            </a>

                                            <a className="btn btn-sm btn-link theme-yellow ms-2">
                                                <i className="bi bi-chat-right-text vm small"></i> Reply <small className="ms-2">5</small>
                                            </a>
                                        </div>

                                        {/* nested post */}
                                        <div className="row gx-3 mt-3">
                                            <a className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle vm shadow-sm">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </a>
                                            <div className="col">
                                                <p className="mb-1"><a >Kavyaa Johnson</a> <span className="text-secondary d-inline-block ms-2 small">2 min ago</span></p>
                                                <p>Yes I did it too.</p>
                                                <div className="mt-2">
                                                    <a className="btn btn-sm btn-link text-theme">
                                                        <i className="bi bi-heart vm"></i> Like <small className="ms-2">3</small>
                                                    </a>

                                                    <a className="btn btn-sm btn-link theme-yellow ms-2">
                                                        <i className="bi bi-chat-right-text vm small"></i> Reply <small className="ms-2">5</small>
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <p className="text-secondary">I found a solution to your problem. <br />
                                    The installer works fine once I removed it out of my cluttered download folder<br />
                                    I ran various tests and I'm pretty sure that i found the root to the problem.<br />
                                    You can easily find template for UI with best customize facility named "GetAdminUX". AdminUX just because every home with windows needs door. everWhen you get older many people will listen you carefully, no matter if its correct discussion or not.
                                </p>

                                <div className="row gx-3 align-items-center mt-3">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-0">Answer by</p>
                                        <p className="mb-0">Jack Manelia <small className="text-secondary">30 min ago</small></p>
                                    </div>
                                    <div className="col-auto text-end">
                                        <p className="small text-secondary mb-0">Modified</p>
                                        <p className="mb-0">8 min ago</p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown">
                                            <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical vm"></i>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end ">
                                                <li><a className="dropdown-item" >Mark as Correct</a></li>
                                                <li><a className="dropdown-item" >Hide from Timeline</a></li>
                                                <li><a className="dropdown-item" >Report</a></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 align-items-center mb-3">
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
                                </div>
                                <div className="input-group">
                                    <input type="text" className="form-control border" placeholder="Your comment here..." />
                                    <button className="btn btn-light border" type="button">Comment</button>
                                </div>
                            </div>
                        </div>

                        {/* advertisement */}
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="card-body position-relative bg-l-gradient-light">
                                <div className="coverimg w-75 h-100 end-0 top-0 position-absolute cover-right-center-img">
                                    <img src={asset(' assets/img/adminux/offer-1.png')} className="w-100" alt="" />
                                </div>
                                <div className="row align-items-center justify-content-center h-100">
                                    <div className="col-10 py-3 py-xl-5">
                                        <h3 className="text-theme mb-1">Refer &amp; Earn 20%</h3>
                                        <h5 className="fw-medium">Make your wallet even bigger</h5>
                                        <p className="text-secondary">Share your referral code to your friends and earn flat 20% amount.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <a className="btn btn-link ">Learn more <i className="bi bi-arrow-right"></i></a>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col-auto">
                                        <p className="mb-0">20+ Contacts</p>
                                        <p className="text-secondary small">Already Refereed</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* post answer */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h5 className="mb-3 mb-lg-4">Your Answer</h5>
                                <div className="FroalaEditor"></div>
                                <p className="text-secondary my-3"><span className="badge bg-yellow fw-medium me-1 vm">Froala Editor Demo</span> Awesome features & pricing <a href="https://cart.froala.com/" target="_blank">Read more</a></p>
                                <div className="row gx-3 mb-3 mb-lg-4">
                                    <div className="col-auto">
                                        <button className="btn btn-sm btn-outline-theme" type="button"><i className="bi bi-paperclip me-0 me-md-2"></i> <span className="d-none d-md-inline-block">Attachment</span></button>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-sm btn-outline-theme" type="button"><i className="bi bi-link"></i> <span className="d-none d-md-inline-block">Insert Link</span></button>
                                    </div>
                                </div>

                                <div className="row gx-3">
                                    <div className="col">
                                        <button className="btn btn-theme" type="button"><i className="bi bi-send me-2"></i> Send</button>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-link theme-red" type="button"><i className="bi bi-trash h4 me-2"></i> Discard</button>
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
            <div className="container mt-3">
                <div className="card adminuiux-card mb-3">
                    <div className="card-header">
                        <h5 className="mb-0">How to optimize React performance?</h5>
                        <p className="text-secondary small mb-0">Posted by John Doe • 2 hours ago</p>
                    </div>
                    <div className="card-body">
                        <p>I'm working on a large React application and noticing some performance issues. What are the best practices for optimizing React performance?</p>
                    </div>
                </div>
                <div className="card adminuiux-card">
                    <div className="card-header"><h6 className="mb-0">Replies (24)</h6></div>
                    <div className="card-body">
                        {[
                            { author: 'Jane Smith', reply: 'Use React.memo for component memoization and useMemo/useCallback hooks.', time: '1 hour ago' },
                            { author: 'Mike Johnson', reply: 'Consider code splitting and lazy loading for better initial load times.', time: '30 minutes ago' }
                        ].map((comment, idx) => (
                            <div key={idx} className="mb-3 pb-3 border-bottom">
                                <div className="d-flex align-items-start">
                                    <div className="avatar avatar-40 bg-theme-1-subtle rounded-circle me-3"></div>
                                    <div className="flex-grow-1">
                                        <p className="mb-1"><strong>{comment.author}</strong> <span className="text-secondary small">• {comment.time}</span></p>
                                        <p className="mb-0">{comment.reply}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                        <div className="mt-3">
                            <textarea className="form-control" rows={3} placeholder="Write your reply..."></textarea>
                            <button className="btn btn-theme mt-2">Post Reply</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default ForumDetails;
