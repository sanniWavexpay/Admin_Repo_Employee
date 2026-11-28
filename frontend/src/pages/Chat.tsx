import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';



const Chat: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Chat Messages</h5>
                        <p className="text-secondary small">Let's make communication much faster</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page"> Chat Messages</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="inner-sidebar-wrap overflow-visible">
                    <div className="inner-sidebar py-0 height-dynamic bg-none overflow-visible" style={{ "--h-dynamic": "calc(100vh - 250px)" } as React.CSSProperties}>
                        <div className="card adminuiux-card overflow-hidden h-100">
                            <div className="card-header ">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto d-block d-lg-none"><button className="btn btn-link btn-square innersidebar-btn"><i className="bi bi-layout-sidebar h5 align-middle"></i></button></div>
                                    <div className="col">
                                        <div className="input-group">
                                            <input className="form-control border-0" placeholder="Search contact... " />
                                            <div className="dropdown input-group-text border-0 p-0">
                                                <button className="btn btn-square btn-link caret-none" type="button" id="statuschat" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false"><i className="bi bi-three-dots-vertical"></i></button>
                                                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="statuschat">
                                                    <li><a className="dropdown-item" ><span className="align-middle me-1 bg-success rounded-circle d-inline-block p-1"></span> Online</a></li>
                                                    <li><a className="dropdown-item" ><span className="align-middle me-1 bg-warning rounded-circle d-inline-block p-1"></span> Away</a></li>
                                                    <li><a className="dropdown-item" ><span className="align-middle me-1 bg-danger rounded-circle d-inline-block p-1"></span> Offline</a></li>
                                                    <li><a className="dropdown-item" ><span className="align-middle me-1 bg-secondary rounded-circle d-inline-block p-1"></span> Disabled</a></li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body overflow-y-auto p-1">
                                <ul className="list-group adminuiux-list-group list-group-flush chat-list-contacts bg-none rounded-0">
                                    <li className="list-group-item active px-2">
                                        <div className="row flex-nowrap">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-7.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">UX Design Group</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check"></i> 2:00 am</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item new px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle bg-theme-1"><span className="h6 align-middle">JM</span></figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Mr. Jack Mario</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all"></i> 2:00 am</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item new px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Roberto Carlos</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all text-info"></i> 2:00 am</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">The Adminuiux</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all text-success"></i> 2 days</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle bg-warning text-white"><span className="h6 align-middle">JC</span></figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Ms. Jully CTO</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all"></i> 4 days</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2" data-bs-toggle="modal" data-bs-target="#chatmodalwindow">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle bg-success text-white"><span className="h6 align-middle">JC</span></figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Aswatthma D-Plan</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check"></i> 1 mo</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle bg-theme-1">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Adminuiux Support</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check"></i> 2:00 am</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Thank you for connecting</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle bg-theme-1"><span className="h6 align-middle">JM</span></figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Mr. Jack Mario</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all"></i> 2:00 am</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Rubby Carlos</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all text-info"></i> 2:00 am</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">The Adminuiux</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all text-success"></i> 2 days</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle bg-warning text-white"><span className="h6 align-middle">JC</span></figure>
                                            </div>
                                            <div className="col-9 align-self-center ps-0">
                                                <div className="row g-0">
                                                    <div className="col-8">
                                                        <p className="text-truncate mb-0">Ms. Jully CTO</p>
                                                    </div>
                                                    <div className="col-4 text-end"><small className="opacity-50 fs-10 mb-1"><i className="bi bi-check-all"></i> 4 days</small></div>
                                                </div>
                                                <p className="opacity-75 small text-truncate">Spread love and spread this template</p>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div className="inner-sidebar-content h-100 overflow-visible">
                        <div className="row gx-3 h-100 mx-0">
                            <div className="col-12 col-md-6 col-lg-12 col-xl-7 col-xxl-8 height-dynamic mb-4 mb-xl-0" style={{ "--h-dynamic": "calc(100vh - 250px)" } as React.CSSProperties}>
                                <div className="card adminuiux-card h-100 mb-3">
                                    <div className="card-header pb-0">
                                        <div className="row align-items-center gx-2 mb-3">
                                            <div className="col-auto d-block d-lg-none"><button className="btn btn-link btn-square innersidebar-btn"><i className="bi bi-layout-sidebar h5 align-middle"></i></button></div>
                                            <div className="col-auto">
                                                <div className="row align-items-center gx-2 gx-lg-3">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 coverimg rounded">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col align-self-center">
                                                        <h6 className="mb-0"><span className="position-relative">UX Design Group <span className="position-absolute top-50 start-100 translate-middle p-1 bg-success rounded-circle mx-2"><span className="visually-hidden">New alerts</span></span></span></h6>
                                                        <p className="text-secondary small">35 members, 10 online</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-auto"><button type="button" className="btn btn-link btn-square text-success" data-bs-toggle="modal" data-bs-target="#callmodal"><i className="bi bi-camera-video text-success"></i></button></div>
                                            <div className="col"></div>
                                            <div className="col-auto"><button className="btn btn-link btn-square" data-bs-toggle="collapse" data-bs-target="#searchchat" aria-expanded="false" aria-controls="searchchat"><i className="bi bi-search"></i></button></div>
                                            <div className="col-auto">
                                                <div className="dropdown"><button className="btn btn-square btn-link caret-none" type="button" id="statuschat2" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false"><i className="bi bi-three-dots-vertical"></i></button>
                                                    <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="statuschat2">
                                                        <li><a className="dropdown-item" >Clear Chat</a></li>
                                                        <li><a className="dropdown-item" >Delete</a></li>
                                                        <li><a className="dropdown-item theme-red" >Report</a></li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="collapse" id="searchchat">
                                            <div className="d-block pb-3">
                                                <input type="search" className="form-control d-block" placeholder="Search in chat... " />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card-body overflow-y-auto chat-list">
                                        <div className="row gx-0 left-chat">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">
                                                            <p className="small mb-2"><a className="style-none">Alex Smith</a></p>
                                                            <p>Hi!</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12">
                                                <p className="text-secondary small time"><i className="bi bi-check"></i> 9:00 pm</p>
                                            </div>
                                        </div>
                                        <div className="row no-margin right-chat">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">Hi!<br />Yes please tell us your query.</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 text-end">
                                                <p className="text-secondary small time"><i className="bi bi-check"></i> 9:10 pm</p>
                                            </div>
                                        </div>
                                        <div className="row justify-content-center text-center">
                                            <div className="col-auto text-center">
                                                <div className="alert alert-light mx-auto small px-2 py-0 mb-3">26 November 2025</div>
                                            </div>
                                        </div>
                                        <div className="row no-margin left-chat">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">
                                                            <p className="small mb-2"><a className="style-none">Mr. Jack Mario</a></p>Adminuiux is amazing and we thank you. How can we buy?
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12">
                                                <p className="text-secondary small time"><i className="bi bi-check-all text-primary"></i> 8:00 pm</p>
                                            </div>
                                        </div>
                                        <div className="row no-margin right-chat first">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">
                                                            <div className="position-relative mb-0 d-block">
                                                                <div className="position-absolute end-0 top-0">
                                                                    <button className="btn btn-square btn-theme m-2"><i className="bi bi-download"></i></button>
                                                                </div>
                                                                <img src={asset('assets/img/modern-ai-image/image-1.jpg')} alt="" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row no-margin right-chat">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">Thank you too. You can buy it from preview page and click on buy now.</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 text-end">
                                                <p className="text-secondary small time"><i className="bi bi-check-all text-primary"></i> 8:00 pm</p>
                                            </div>
                                        </div>
                                        <div className="row justify-content-center text-center">
                                            <div className="col-auto text-center">
                                                <div className="alert alert-light mx-auto small px-2 py-0 mb-3">27 November 2024</div>
                                            </div>
                                        </div>
                                        <div className="row no-margin left-chat first">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">
                                                            <p className="small mb-2"><a className="style-none">Ms. Jully CTO</a></p>
                                                            <div className="position-relative figure"><video src="https://adminuiux.com/adminuiux/adminuiux.mp4" preload="none"></video></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row no-margin left-chat">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">We also love this small presentation.</div>
                                                    </div>
                                                </div>
                                                <div className="col-12">
                                                    <p className="text-secondary small time"><i className="bi bi-check-all text-primary"></i> 8:00 pm</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row no-margin right-chat">
                                            <div className="col-12">
                                                <div className="chat-block">
                                                    <div className="row gx-3">
                                                        <div className="col">
                                                            <p>Ohh... Thats great. Adminuiux is HTML template can be used in various business domains like SAAS, CRM, Content Management, Manufacturing, inventory, IT, administration etc.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-12 text-end">
                                                <p className="text-secondary small time"><i className="bi bi-check-all text-primary"></i> 8:00 pm</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="card-footer bg-none border-top">
                                        <div className="input-group">
                                            <button className="btn btn-square btn-link border"><i className="bi bi-emoji-smile"></i></button>
                                            <button className="btn btn-square btn-link border"><i className="bi bi-paperclip"></i></button>
                                            <input className="form-control bg-none" placeholder="Type your message... " />
                                            <button className="btn btn-square btn-link border" type="button"><i className="bi bi-send"></i></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-6 col-lg-12 col-xl-5 col-xxl-4">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-header">
                                        <h6>Media Details</h6>
                                    </div>
                                    <div className="card-body p-1">
                                        <div className="accordion adminuiux-accordion" id="detailaccord">
                                            <div className="accordion-item bg-none">
                                                <p className="accordion-header">
                                                    <button className="accordion-button collapsed p-2" type="button" data-bs-toggle="collapse" data-bs-target="#detail1" aria-expanded="false" aria-controls="detail1">
                                                        <i className="bi bi-image me-2"></i> 365 Photos</button>
                                                </p>
                                                <div id="detail1" className="accordion-collapse collapsed collapse bg-none" data-bs-parent="#detailaccord">
                                                    <div className="accordion-body p-3">
                                                        <Swiper
                                                            modules={[Pagination]}
                                                            pagination={false}
                                                            slidesPerView="auto"
                                                            spaceBetween={10}
                                                            className="swipernav"
                                                        >
                                                            <SwiperSlide className="w-auto">
                                                                <figure className="avatar avatar-80 coverimg rounded">
                                                                    <img src={asset('assets/img/modern-ai-image/image-1.jpg')} alt="" />
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="w-auto">
                                                                <figure className="avatar avatar-80 coverimg rounded">
                                                                    <img src={asset('assets/img/modern-ai-image/image-2.jpg')} alt="" />
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="w-auto">
                                                                <figure className="avatar avatar-80 coverimg rounded">
                                                                    <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" />
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="w-auto">
                                                                <figure className="avatar avatar-80 coverimg rounded">
                                                                    <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} alt="" />
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="w-auto">
                                                                <div className="avatar hegiht-80 width-80 rounded bg-theme-1-subtle text-theme-1 text-center">
                                                                    <div className="py-3">
                                                                        <p className="h5 mb-0">150+</p>
                                                                        <p className="opacity-75 small">More files</p>
                                                                    </div>
                                                                </div>
                                                            </SwiperSlide>
                                                        </Swiper>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="accordion-item bg-none">
                                                <p className="accordion-header">
                                                    <button className="accordion-button p-2 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#detail2" aria-expanded="false" aria-controls="detail2">
                                                        <i className="bi bi-camera-reels me-2"></i> 235 Videos</button>
                                                </p>
                                                <div id="detail2" className="accordion-collapse collapse bg-none overflow-hidden" data-bs-parent="#detailaccord">
                                                    <div className="accordion-body p-3">
                                                        <Swiper
                                                            modules={[Pagination]}
                                                            pagination={false}
                                                            slidesPerView={'auto'}
                                                            spaceBetween={10}
                                                            className="swipernav overflow-visible"
                                                        >
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex justify-content-center align-items-center">
                                                                    <img src={asset('assets/img/modern-ai-image/image-1.jpg')} alt="" />
                                                                    < i className="bi bi-play text-white fs-4 rounded-circle avatar avatar-40 bg-theme-1 theme-red d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex justify-content-center align-items-center">
                                                                    <img src={asset('assets/img/modern-ai-image/image-2.jpg')} alt="" />
                                                                    < i className="bi bi-play text-white fs-4 rounded-circle avatar avatar-40 bg-theme-1 theme-red d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex justify-content-center align-items-center">
                                                                    <img src={asset('assets/img/modern-ai-image/PET-2.jpg')} alt="" />
                                                                    < i className="bi bi-play text-white fs-4 rounded-circle avatar avatar-40 bg-theme-1 theme-red d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex justify-content-center align-items-center">
                                                                    <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} alt="" />
                                                                    < i className="bi bi-play text-white fs-4 rounded-circle avatar avatar-40 bg-theme-1 theme-red d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <div className="bg-theme-1-subtle text-theme-1 height-80 w-100 rounded text-center">
                                                                    <div className="py-3">
                                                                        <p className="h5 mb-0">150+</p>
                                                                        <p className="opacity-75 small">More files</p>
                                                                    </div>
                                                                </div>
                                                            </SwiperSlide>
                                                        </Swiper>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="accordion-item bg-none">
                                                <p className="accordion-header">
                                                    <button className="accordion-button p-2 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#detail3" aria-expanded="false" aria-controls="detail3">
                                                        <i className="bi bi-globe me-2"></i> 11 Links</button>
                                                </p>
                                                <div id="detail3" className="accordion-collapse collapse bg-none" data-bs-parent="#detailaccord">
                                                    <div className="accordion-body p-3">
                                                        <p>
                                                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">Youtube Channel <i className="bi bi-box-arrow-up-right ms-1"></i></a>
                                                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">adminuiux.com <i className="bi bi-box-arrow-up-right ms-1"></i></a>
                                                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">best mobile template <i className="bi bi-box-arrow-up-right ms-1"></i></a>
                                                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">Read to care <i className="bi bi-box-arrow-up-right"></i></a>
                                                            <a className="badge badge-lg badge-light text-bg-theme-1 me-1 mb-1">6+ more..</a>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="accordion-item bg-none">
                                                <p className="accordion-header">
                                                    <button className="accordion-button collapsed p-2" type="button" data-bs-toggle="collapse" data-bs-target="#detail4" aria-expanded="false" aria-controls="detail4">
                                                        <i className="bi bi-music-note-beamed me-2"></i> 12 Music Files</button>
                                                </p>
                                                <div id="detail4" className="accordion-collapse collapse bg-none" data-bs-parent="#detailaccord">
                                                    <div className="accordion-body p-3">
                                                        <Swiper
                                                            modules={[Pagination]}
                                                            pagination={false}
                                                            slidesPerView={'auto'}
                                                            spaceBetween={10}
                                                            className="swipernav"
                                                        >
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex align-items-center justify-content-center text-center">
                                                                    <img src={asset('assets/img/modern-ai-image/bus-3.jpg')} alt="" />
                                                                    < i className="bi bi-music-note-beamed text-white fs-5 rounded-circle avatar avatar-40 bg-theme-1 theme-yellow d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex align-items-center justify-content-center text-center">
                                                                    <img src={asset('assets/img/modern-ai-image/peacoke-3.jpg')} alt="" />
                                                                    < i className="bi bi-music-note-beamed text-white fs-5 rounded-circle avatar avatar-40 bg-theme-1 theme-yellow d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex align-items-center justify-content-center text-center">
                                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                                    < i className="bi bi-music-note-beamed text-white fs-5 rounded-circle avatar avatar-40 bg-theme-1 theme-yellow d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <figure className="coverimg height-80 w-100 rounded d-flex align-items-center justify-content-center text-center">
                                                                    <img src={asset('assets/img/modern-ai-image/user5-kid.jpg')} alt="" />
                                                                    < i className="bi bi-music-note-beamed text-white fs-5 rounded-circle avatar avatar-40 bg-theme-1 theme-yellow d-block mx-auto" ></i>
                                                                </figure>
                                                            </SwiperSlide>
                                                            <SwiperSlide className="width-100">
                                                                <div className="bg-theme-1-subtle text-theme-1 height-80 w-100 rounded text-center">
                                                                    <div className="py-3">
                                                                        <p className="h5 mb-0">150+</p>
                                                                        <p className="opacity-75 small">More files</p>
                                                                    </div>
                                                                </div>
                                                            </SwiperSlide>
                                                        </Swiper>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div >
                                </div >
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-header">
                                        <h6>23 Team Members</h6>
                                    </div>
                                    <div className="card-body p-1">
                                        <div className="overflow-y-auto height-dynamic" style={{ "--h-dynamic": "226px" } as React.CSSProperties}>
                                            <ul className="list-group adminuiux-list-group list-group-flush chat-list-contacts bg-none rounded-0">
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 coverimg rounded-circle">
                                                                <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                            </figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">The Adminuiux</p>
                                                            <p className="small text-secondary text-truncate">Admin, admin@tstgmail.com</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 rounded-circle bg-warning text-white"><span className="h6 align-middle">JC</span></figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">Ms. Jully CTO</p>
                                                            <p className="small text-secondary text-truncate">admin, +56598511A4562</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item" data-bs-toggle="modal" data-bs-target="#chatmodalwindow">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 rounded-circle bg-success text-white"><span className="h6 align-middle">JC</span></figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">Aswatthma D-Plan</p>
                                                            <p className="small text-secondary text-truncate">+3698550015</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 coverimg rounded-circle bg-theme-1">
                                                                <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                            </figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">Adminuiux Support</p>
                                                            <p className="small text-secondary text-truncate">support@tsestmai.com</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 rounded-circle bg-theme-1"><span className="h6 align-middle">JM</span></figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">Mr. Jack Mario</p>
                                                            <p className="small text-secondary text-truncate">jackma@gmailtest.com</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 coverimg rounded-circle">
                                                                <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                            </figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">Rubby Carlos</p>
                                                            <p className="small text-secondary text-truncate">+79946469852A00</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 coverimg rounded-circle">
                                                                <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                            </figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">The Adminuiux</p>
                                                            <p className="small text-secondary text-truncate">hello@adminuiux.co</p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li className="list-group-item">
                                                    <div className="row gx-3">
                                                        <div className="col-auto">
                                                            <figure className="avatar avatar-40 rounded-circle bg-warning text-white"><span className="h6 align-middle">JC</span></figure>
                                                        </div>
                                                        <div className="col-9 align-self-center ps-0">
                                                            <p className="text-truncate mb-0">Ms. Jully CTO</p>
                                                            <p className="small text-secondary text-truncate">+9589621510A00</p>
                                                        </div>
                                                    </div>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div >
                        </div >
                    </div >
                </div >
            </div >
        </>
    );
};

export default Chat;
