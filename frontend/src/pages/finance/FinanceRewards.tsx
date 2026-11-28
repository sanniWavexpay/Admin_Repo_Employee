import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';

const FinanceRewards: React.FC = () => {


    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">My Rewards</h5>
                        <p className="text-secondary small">Spend more and earn more</p>
                    </div>
                    <div className="col-12 col-sm-auto order-3 order-sm-2">
                        <DateRangePicker />
                    </div>
                    <div className="col-auto ps-0 position-relative order-2 order-sm-3 mb-3 mb-sm-0">
                        <div className="dropdown d-inline-block">
                            <a className="btn btn-link btn-square no-caret dropdown-toggle" role="button" id="filterintitle" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                                <i className="bi bi-filter"></i>
                            </a>
                            <div className="dropdown-menu widtheight-300" aria-labelledby="filterintitle">
                                <div className="p-1 mb-2">
                                    <div className="input-group input-group-md rounded" style={{ '--mw-dynamic': '232px' } as React.CSSProperties}>
                                        <span className="input-group-text text-theme-1"><i className="bi bi-box"></i></span>
                                        <select className="form-control choices" id="titltfilterlist" defaultValue={["New York", "London"]} multiple={true}>
                                            <option value="San Francisco">San Francisco</option>
                                            <option value="New York">New York</option>
                                            <option value="London">London</option>
                                            <option value="Chicago">Chicago</option>
                                            <option value="India">India</option>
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
                        <li className="breadcrumb-item bi"><Link to="/app/finance-dashboard">Finance</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Finance Dashboard</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3 overflow-hidden" id="main-content">
                <div className="row gx-3 gx-lg-4 align-items-center">
                    {/* welcome message */}
                    <div className="col-12 col-md-4 col-lg-3 mb-3 mb-lg-4">
                        <div className="row gx-3 align-items-center mb-3">
                            <div className="col">
                                <h1 className="text-gradient mb-0">AdminUIUX</h1>
                                <h5 className="mb-2 fw-normal text-secondary"><i className="bi bi-person-fill"></i> ID: 126683</h5>
                            </div>
                        </div>
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <i className="bi bi-star h6 avatar avatar-60 bg-theme-r-gradient theme-yellow text-white rounded-circle"></i>
                            </div>
                            <div className="col">
                                <p className="text-secondary mb-1">5000 to Level 4</p>
                                <div className=" progress height-dynamic bg-theme-1-subtle" style={{ '--h-dynamic': '10px' } as React.CSSProperties}>
                                    <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "25%" }} aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* rank and progress */}
                    <div className="col-12 col-md-auto ms-auto align-self-center">
                        <div className="row gx-3 gx-lg-4">
                            <div className="col col-md col-lg-auto mnw-100 text-center">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <i className="bi bi-trophy h5 avatar avatar-60 bg-theme-1-subtle text-theme-1 theme-orange rounded-circle mb-3"></i>
                                        <h4 className="increamentcount mb-0">2586</h4>
                                        <p className="small text-secondary">Level 3</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col col-md col-lg-auto mnw-100 text-center">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <i className="bi bi-award h4 avatar avatar-60 bg-theme-1-subtle text-theme-1 theme-green rounded-circle mb-3"></i>
                                        <h4 className="increamentcount mb-0">1583</h4>
                                        <p className="small text-secondary">Your Rank</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col col-md col-lg-auto mnw-100 text-center">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <i className="bi bi-clipboard-check h5 avatar avatar-60 bg-theme-1-subtle text-theme-1 rounded-circle mb-3"></i>
                                        <h4 className="increamentcount mb-0">1356</h4>
                                        <p className="small text-secondary">Tasks Done</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* summary blocks */}
                    <div className="col-12 col-sm-6 col-md-6 col-lg-3 col-xxl-3">
                        <div className="card adminuiux-card theme-blue bg-theme-r-gradient mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 h5 bg-white-opacity text-white rounded-circle">
                                            <i className="bi bi-calendar2-check"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Task Completed</p>
                                        <h5>60<small>%</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="text-white no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-md-6 col-lg-3 col-xxl-3">
                        <div className="card adminuiux-card theme-green bg-theme-r-gradient mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 h5 bg-white-opacity text-white rounded-circle">
                                            <i className="bi bi-thermometer-sun"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Savings</p>
                                        <h5>450 <small>USD</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="text-white no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-md-6 col-lg-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 theme-yellow bg-theme-r-gradient text-white">
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 h5 bg-white-opacity text-white rounded-circle">
                                            <i className="bi bi-star"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Points Earned</p>
                                        <h5 className="fw-medium">12550</h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="text-white no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-md-6 col-lg-3 col-xxl-3">
                        <div className="card adminuiux-card theme-red bg-theme-r-gradient mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 h5 bg-white-opacity text-white rounded-circle">
                                            <i className="bi bi-coin"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Redeemed</p>
                                        <h5 className="fw-medium">1525<small>k USD</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="text-white no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-6 mb-3 mb-lg-4 z-index-0">
                        <div className="card adminuiux-card overflow-hidden h-100">
                            <div className="card-body position-relative">
                                <div className="coverimg w-75 h-100 end-0 top-0 position-absolute cover-right-center-img">
                                    <img src={asset('assets/img/adminux/offer-1.png')} className="w-100" alt="" />
                                </div>
                                <div className="row align-items-center z-index-1 position-relative h-100">
                                    <div className="col-10 col-md-11 col-lg-7 py-2">
                                        <h4 className="text-theme-1 mb-1">Earn 20%</h4>
                                        <h5>Make your wallet even bigger</h5>
                                        <p className="text-secondary">Share your referral code to your friends and earn flat 20% amount.</p>
                                        <a className="btn btn-theme btn-sm" >REFJOIN550 <i className="bi bi-copy"></i></a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-6 mb-3 mb-lg-4">
                        <div className="card adminuiux-card theme-blue overflow-hidden">
                            <div className="card-body p-0">
                                <div className="row h-100">
                                    <div className="col bg-theme-1-subtle text-center py-4">
                                        <div className="height-120 width-120 mx-auto coverimg mb-2 rounded">
                                            <img src={asset('assets/img/adminuiux-qr.png')} alt="" className="w-100" />
                                        </div>
                                        <br />
                                        <Link className="btn btn-theme btn-sm" to="/app/payment">Scan to <i className="bi bi-star-fill me-1 fs-12"></i>250</Link>
                                    </div>
                                    <div className=" col position-relative text-white text-center">
                                        <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </div>
                                        <div className="row h-100">
                                            <div className="col-12 align-self-center">
                                                <h4 className="mb-0">50%</h4>
                                                <p>Instant Off</p>
                                                <p>Get most popular discounts with easy Google Pay. Just scan QR an pay it.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* best reward products */}
                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Best value of <span className="text-gradient">Earned Points</span> by Rewards here</h4>
                        <p className="text-secondary">You have done amazing choice & earned points. Now time to get rewarded.</p>
                    </div>
                </div>

                {/* redeem points for services global */}
                <div className="row gx-3 align-items-center mb-3 mb-lg-4">
                    <div className="col-auto">
                        <i className="bi bi-cart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                    </div>
                    <div className="col">
                        <h6 className="mb-0">Best Rewards </h6>
                        <p className="small text-secondary">Use earned points and get rewarded</p>
                    </div>
                </div>
                {/* Swiper */}
                <div className="text-center">
                    <Swiper className="swipernav mb-3 overflow-visible" slidesPerView="auto" spaceBetween={16}>
                        {[
                            { cat: 'Media Services', title: 'Get 1 Year free Youtube Premium', img: 'pet-3.jpg', logo: 'services-youtubelogo.png', price: 250 },
                            { cat: 'Entertainment', title: 'Get 3 Months Netflix Access*', img: 'taxi-1.jpg', logo: 'services-netflixlogo.png', price: 250 },
                            { cat: 'Financial Services', title: 'Get 1 Year free Paypal business free account', img: 'user-1-kid.jpg', logo: 'services-paypal.png', price: 0 },
                            { cat: 'Food', title: 'Get 1 Month free Swiggy One services', img: 'tree-2.jpg', logo: 'services-swiggy.png', price: 250 },
                            { cat: 'Entertainment', title: 'Get 1 Year free Amazon Prime services', img: 'bus-3.jpg', logo: 'services-amazon_Prime.png', price: 300 },
                            { cat: 'Media Services', title: 'Get 1 Year free Youtube Premium', img: 'pet-3.jpg', logo: 'services-youtubelogo.png', price: 250 },
                            { cat: 'Entertainment', title: 'Get 3 Months Netflix Access*', img: 'taxi-1.jpg', logo: 'services-netflixlogo.png', price: 250 },
                        ].map((item, index) => (
                            <SwiperSlide className="w-auto pb-3" key={index}>
                                <div className="card adminuiux-card text-white height-300 width-200 overflow-hidden mb-3">
                                    <div className="coverimg position-absolute end-0 top-0 w-100 h-100 overlay-gradiant">
                                        <img src={`assets/img/modern-ai-image/${item.img}`} alt="" />
                                    </div>
                                    <div className="card-body bg-none">
                                        <div className="overlay"></div>
                                        <div className="row h-100 z-index-1 position-relative">
                                            <div className="col-12 align-self-end">
                                                <p className="opacity-75 small mb-1">{item.cat}</p>
                                                <h6>{item.title}</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <img src={`assets/img/adminux/${item.logo}`} className="mw-100 mb-2" alt="" /><br />
                                <button type="button" className="btn btn-outline-theme btn-sm">Use <i className="bi bi-star-fill ms-1 fs-12 text-yellow"></i> {item.price}</button>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>

                {/* get points on product */}
                <div className="row gx-3 align-items-center mb-3 mb-lg-4">
                    <div className="col-auto">
                        <i className="bi bi-cart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                    </div>
                    <div className="col">
                        <h6 className="mb-0">Best Rewards </h6>
                        <p className="small text-secondary">Use earned points and get rewarded</p>
                    </div>
                    <div className="col-auto">

                    </div>
                </div>
                {/* Swiper */}
                <Swiper className="swipernav mb-3 mb-lg-4 overflow-visible" slidesPerView="auto" spaceBetween={16}>
                    {[
                        { img: 'product-1.jpg', title: 'PUMA Shoes', desc: 'Extra 1000 off on PUMA shoes', price: 250 },
                        { img: 'product-2.jpg', title: 'Titan Watch', desc: 'Extra 500 off on Titan Watch', price: 150 },
                        { img: 'product-3.jpg', title: 'FOGG', desc: 'Flat 10% on FOGG Scent Xtermo 50ml', price: 100 },
                        { img: 'product-4.jpg', title: 'Havells Appliances', desc: 'Extra 1500 off on HAVELLS Fan Heater', price: 350 },
                        { img: 'product-5.jpg', title: 'MSI Computers', desc: '10% off on MSI GF63 Core-i5 10th Gen', price: 500 },
                        { img: 'product-6.jpg', title: 'Gear', desc: 'Extra 100 off on Medium Backpack', price: 300 },
                        { img: 'product-8.jpg', title: 'Apple', desc: 'Flat 1000 on APPLE Watch SE GPS', price: 800 },
                        { img: 'product-9.jpg', title: 'AdminUIUX', desc: 'Extra 500 off on Office Chair', price: 150 },
                    ].map((item, index) => (
                        <SwiperSlide className="w-auto" key={index}>
                            <div className="card adminuiux-card width-200">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={`assets/img/adminux/${item.img}`} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">{item.title}</p>
                                    <h6 className="mb-3">{item.desc}</h6>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Use <i className="bi bi-star-fill ms-1 fs-12 text-yellow"></i> {item.price}</button>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>

                {/* trending deals */}
                <div className="card adminuiux-card mb-3 mb-lg-4 bg-gradient-theme-light">
                    <div className="card-header">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <i className="bi bi-bag h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                            </div>
                            <div className="col">
                                <h6 className="mb-0">Trending Deals </h6>
                                <p className="small text-secondary">Hurry! Stock limited</p>
                            </div>
                            <div className="col-auto">

                            </div>
                        </div>
                    </div>
                    <div className="card-body overflow-hidden">
                        {/* Swiper */}
                        <Swiper className="swipernav overflow-visible" slidesPerView="auto" spaceBetween={16}>
                            {[
                                { img: 'product-1.jpg', title: 'PUMA Shoes', desc: 'Extra 1000 off on PUMA shoes', price: 250, color: 'theme-green' },
                                { img: 'product-2.jpg', title: 'Titan Watch', desc: 'Extra 500 off on Titan Watch', price: 150, color: 'theme-red' },
                                { img: 'product-3.jpg', title: 'FOGG', desc: 'Flat 10% on FOGG Scent Xtermo 50ml', price: 100, color: 'theme-yellow' },
                                { img: 'product-4.jpg', title: 'Havells Appliances', desc: 'Extra 1500 off on HAVELLS Fan Heater', price: 350, color: 'theme-black' },
                                { img: 'product-5.jpg', title: 'MSI Computers', desc: '10% off on MSI GF63 Core-i5 10th Gen', price: 500, color: 'theme-pink' },
                                { img: 'product-6.jpg', title: 'Gear', desc: 'Extra 100 off on Medium Backpack', price: 300, color: 'theme-purple' },
                                { img: 'product-8.jpg', title: 'Apple', desc: 'Flat 1000 on APPLE Watch SE GPS', price: 800, color: 'theme-blue' },
                                { img: 'product-9.jpg', title: 'AdminUIUX', desc: 'Extra 500 off on Office Executive Chair', price: 150, color: 'theme-cyan' },
                            ].map((item, index) => (
                                <SwiperSlide className="w-auto" key={index}>
                                    <div className={`card adminuiux-card width-200 bg-theme-r-gradient ${item.color} text-white`}>
                                        <div className="card-body">
                                            <div className="coverimg w-100 avatar avatar-170 rounded mb-3">
                                                <img src={`assets/img/adminux/${item.img}`} alt="" />
                                            </div>
                                            <p className="opacity-75 small mb-1">{item.title}</p>
                                            <h6 className="mb-3">{item.desc}</h6>
                                            <button type="button" className="btn btn-outline-light btn-sm w-100">Use <i className="bi bi-star-fill ms-1 fs-12 text-yellow"></i> {item.price}</button>
                                        </div>
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                </div>

            </div>
        </>
    );
};
export default FinanceRewards;
