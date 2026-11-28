// Inventory pages
import React, { useState, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import { Link } from 'react-router-dom';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';

DataTable.use(DT);
DataTable.use(Responsive);

const InventoryStock: React.FC = () => {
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
                        <h5 className="mb-0">Inventory Stock</h5>
                        <p className="text-secondary small">Take care of Transactions and Investments</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/inventory-dashboard">Inventory</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Stock</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Right time comes by <span className="text-gradient">taking right decision</span> or make it right decision</h4>
                        <p className="text-secondary">Deliver on time because all you know about universal problem of need it right now behaviors of people.</p>
                    </div>
                </div>

                {/* Orders and status summary*/}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 col-xxl mb-3 mb-lg-4">
                        <div className="card adminuiux-card">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                            <i className="bi bi-bag-check h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">On hand</p>
                                        <h4 className="fw-medium">523 <small>Units</small></h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xxl mb-3 mb-lg-4">
                        <div className="card adminuiux-card">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-cyan">
                                            <i className="bi bi-bag-check h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Manufacturing</p>
                                        <h4 className="fw-medium">245 <small>Units</small></h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xxl mb-3 mb-lg-4">
                        <div className="card adminuiux-card">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                            <i className="bi bi-clipboard-check h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Processed</p>
                                        <h4 className="fw-medium">135 <small>Units</small></h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xxl mb-3 mb-lg-4">
                        <div className="card adminuiux-card">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                            <i className="bi bi-geo-alt h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Delivered</p>
                                        <h4 className="fw-medium">6521 <small>Units</small></h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xxl mb-3 mb-lg-4">
                        <div className="card adminuiux-card">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                            <i className="bi bi-cart-x h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Rejected/Cancelled</p>
                                        <h4 className="fw-medium">13 <small>Units</small></h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* sales chart */}
                <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                    <div className="card-header">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <i className="bi bi-boxes h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                            </div>
                            <div className="col">
                                <h6 className="mb-0">Sales and Profit</h6>
                                <p className="small text-secondary">Purchase Statistics</p>
                            </div>

                        </div>
                    </div>
                    <div className="card-body p-0">
                        <div className="height-250 w-100">
                            <AreaChart
                                labels={['Jan-15', 'Jan-30', 'Feb-15', 'Feb-30', 'Mar-15', 'Mar-30', 'Apr-15', 'Apr-30', 'May-15', 'May-30', 'Jun-15', 'Jun-30', 'Jul-15', 'Jul-30', 'Aug-15', 'Aug-30']}
                                datasets={[
                                    {
                                        data: [15, 10, 20, 15, 25, 20, 15, 10, 30, 15, 10, 20, 15, 25, 20, 30],
                                        label: 'Income',
                                        color: '#f3b519',
                                        fillColor: 'rgba(243, 181, 25, 0.5)'
                                    },
                                    {
                                        data: [8, 15, 12, 18, 14, 22, 18, 22, 18, 8, 15, 12, 18, 14, 22, 18],
                                        label: 'Expenses',
                                        color: '#dc3545',
                                        fillColor: 'rgba(220, 53, 69, 0.3)'
                                    },
                                    {
                                        data: [10, 5, 15, 10, 20, 18, 25, 11, 10, 20, 9, 12, 10, 21, 13, 22],
                                        label: 'Investments',
                                        color: '#0d6efd',
                                        fillColor: 'rgba(13, 110, 253, 0.5)'
                                    },
                                ]}
                                tension={0}
                                height={250}
                            />
                        </div>
                    </div>
                    <div className="card-footer px-2 py-0">
                        <div className="row gx-3">
                            {/* To be packaged */}
                            <div className="col-12 col-md-6 col-xl-3 border-top p-3 bg-l-gradient-light theme-blue">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-box h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">To be Packaged</h6>
                                        <p className="small text-secondary">No.of Products in stock</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto mx-auto mb-2">
                                        <div className="avatar avatar-80 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <h5 className="text-center">152 <small>Units</small></h5>
                                        <div className="row gx-3">
                                            <div className="col">
                                                <p className="text-secondary">1652 <small>USD</small></p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary">12.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>4.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* To be shipped */}
                            <div className="col-12 col-md-6 col-xl-3 border-start border-top p-3 bg-l-gradient-light theme-yellow">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                            <i className="bi bi-truck h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">To be Shipped</h6>
                                        <p className="small text-secondary">We will get products</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto mx-auto mb-2">
                                        <div className="avatar avatar-80 rounded-circle">
                                            <CircleProgress percentage={65} color="#fabd21ff" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <h5 className="text-center">154 <small>Units</small></h5>
                                        <div className="row gx-3">
                                            <div className="col">
                                                <p className="text-secondary">1560 <small>USD</small></p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary">16.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>4.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* To Be invoiced */}
                            <div className="col-12 col-md-6 col-xl-3 border-start border-top p-3 bg-l-gradient-light theme-pink">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-pink">
                                            <i className="bi bi-receipt-cutoff h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">To be Invoiced</h6>
                                        <p className="small text-secondary">People are noticing</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto mx-auto mb-2">
                                        <div className="avatar avatar-80 rounded-circle">
                                            <CircleProgress percentage={75} color="#f31998" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <h5 className="text-center">102 <small>Units</small></h5>
                                        <div className="row gx-3">
                                            <div className="col">
                                                <p className="text-secondary">6580 <small>USD</small></p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary">20.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>4.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* To be delivered */}
                            <div className="col-12 col-md-6 col-xl-3 border-start border-top p-3 bg-l-gradient-light theme-red">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                            <i className="bi bi-house h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">To be delivered</h6>
                                        <p className="small text-secondary">Performance of referrals</p>
                                    </div>
                                </div>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto mx-auto mb-2">
                                        <div className="avatar avatar-80 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <h5 className="text-center">205 <small>Units</small></h5>
                                        <div className="row gx-3">
                                            <div className="col">
                                                <p className="text-secondary">2510 <small>USD</small></p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary">21.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>4.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trending products */}
                <div className="row gx-3 align-items-center mb-3 mb-lg-4">
                    <div className="col-auto">
                        <i className="bi bi-star h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                    </div>
                    <div className="col">
                        <h6 className="mb-0">Trending Product Stock</h6>
                        <p className="small text-secondary">Sharpen details on trending products</p>
                    </div>
                </div>
                {/* Swiper */}
                <div className="overflow-hidden">
                    <Swiper
                        modules={[Pagination]}
                        pagination={false}
                        slidesPerView="auto"
                        spaceBetween={20}
                        className="swipernav mb-3 mb-lg-4 overflow-visible"
                    >
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">PUMA Shoes</p>
                                    <h5 className="fw-medium">13 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">Titan Watch</p>
                                    <h5 className="fw-medium">16 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-3.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">FOGG</p>
                                    <h5 className="fw-medium">16 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-4.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">Havells Appliances</p>
                                    <h5 className="fw-medium">13 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-5.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">MSI Computers</p>
                                    <h5 className="fw-medium">18 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-6.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">Gear</p>
                                    <h5 className="fw-medium">20 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-8.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">Apple</p>
                                    <h5 className="fw-medium">18 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                        <SwiperSlide className="w-auto">
                            <div className="card adminuiux-card width-200 text-center mb-1">
                                <div className="card-body">
                                    <div className="coverimg avatar w-100 height-180 rounded mb-3">
                                        <img src={asset('assets/img/adminux/product-9.jpg')} alt="" />
                                    </div>
                                    <p className="text-secondary small mb-1">AdminUIUX</p>
                                    <h5 className="fw-medium">6 <small>Units</small></h5>
                                    <button type="button" className="btn btn-outline-theme btn-sm w-100">Increase stock</button>
                                </div>
                            </div>
                        </SwiperSlide>
                    </Swiper>
                </div>

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Understand <span className="text-gradient">Devices & Human Behaviors</span> to change widget orders</h4>
                        <p className="text-secondary">Proximity and Expectation of users will be best combination to make everything productive.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* Orders */}
                    <div className="col-12 col-md-12 position-relative">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col-auto align-self-center">
                                        <h6 className="mb-0">Orders</h6>
                                        <p className="text-secondary small">All in orders items</p>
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
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="btn btn-square btn-link text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                <DataTable options={options} className="table" id="dataTable">
                                    <thead>
                                        <tr className="text-muted">
                                            <th className="w-12"></th>
                                            <th className="all">Product</th>
                                            <th className="desktop">Category</th>
                                            <th className="desktop">Price</th>
                                            <th className="none">Order by</th>
                                            <th className="desktop">Date</th>
                                            <th className="tablet desktop">Status</th>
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Shoes</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH02521</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Accessories</p>
                                                <p className="text-secondary small">Men Shoes</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">123.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                John Johnson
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Timex 0214 Watch</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH02631</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Accessories</p>
                                                <p className="text-secondary small">Watch</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">154.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Mirae Jackson</p>
                                                <p className="text-secondary small">mirae@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">10:05 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                Mirae Jackson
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">FOGG</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH03560</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Extras</p>
                                                <p className="text-secondary small">Men Deo</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">100.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Millie Danial</p>
                                                <p className="text-secondary small">millie@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                Mark Danial
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-theme-1 theme-blue">Waiting</span>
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Room Heater Hewells</p>
                                                        <p className="text-secondary small">1 items, SKUID: RH03674</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Appliances</p>
                                                <p className="text-secondary small">Room Heater</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">658.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Nick Vedhaa</p>
                                                <p className="text-secondary small">vedhaa@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                Micky Nick
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Cancelled</span>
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Shoes</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH06581</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Accessories</p>
                                                <p className="text-secondary small">Men Shoes</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">685.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                John Johnson
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-yellow">Processing</span>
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Shoes</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH06581</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Accessories</p>
                                                <p className="text-secondary small">Men Shoes</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">685.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                John Johnson
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-yellow">Processing</span>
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Shoes</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH02521</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Accessories</p>
                                                <p className="text-secondary small">Men Shoes</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">123.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">John Johnson</p>
                                                <p className="text-secondary small">john@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                John Johnson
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Timex 0214 Watch</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH02631</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Accessories</p>
                                                <p className="text-secondary small">Watch</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">154.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Mirae Jackson</p>
                                                <p className="text-secondary small">mirae@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">10:05 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                Mirae Jackson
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">FOGG</p>
                                                        <p className="text-secondary small">1 items, SKUID: SH03560</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Extras</p>
                                                <p className="text-secondary small">Men Deo</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">100.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Millie Danial</p>
                                                <p className="text-secondary small">millie@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                Mark Danial
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-theme-1 theme-blue">Waiting</span>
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
                                                        <figure className="avatar avatar-50 border mb-0 coverimg rounded">
                                                            <img src={asset('assets/img/adminux/product-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Room Heater Hewells</p>
                                                        <p className="text-secondary small">1 items, SKUID: RH03674</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Appliances</p>
                                                <p className="text-secondary small">Room Heater</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">658.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Nick Vedhaa</p>
                                                <p className="text-secondary small">vedhaa@gmailtestid.com</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-green">Delivered</span>
                                            </td>
                                            <td>
                                                Micky Nick
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Cancelled</span>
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
                </div>

            </div>
        </>
    )
};

export default InventoryStock;