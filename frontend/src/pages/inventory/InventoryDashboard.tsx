// Inventory pages
import React, { useState, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';

import BarChart from '../../components/charts/BarChart';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import { Link } from 'react-router-dom';
import DoughnutChart from '../../components/charts/DoughnutChart';
import VectorMap from '../../components/charts/VectorMap';

DataTable.use(DT);
DataTable.use(Responsive);

const InventoryDashboard: React.FC = () => {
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
                        <h5 className="mb-0">Inventory Dashboard</h5>
                        <p className="text-secondary small">Keep your eyes on market demand and supply. Keep stock available.</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Inventory</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    {/* summary sales delivery stocks*/}
                    <div className="col-12 col-md-12 col-lg-6 ">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                            <i className="bi bi-bag h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Sales Summary</h6>
                                        <p className="small text-secondary">Sales this month</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 mb-3">
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-cyan">
                                                    <i className="bi bi-cart h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Total Sales</p>
                                                <h5>7258</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                    <i className="bi bi-bar-chart h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Revenue</p>
                                                <h5>50000 <small className="h6">USD</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-coin h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Cost</p>
                                                <h5>36850 <small className="h6">USD</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-arrow-up-right h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Profit</p>
                                                <h5>13158 <small className="h6">USD</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Orders and status summary*/}
                    <div className="col-12 col-md-12 col-lg-6 ">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                            <i className="bi bi-box h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Order Overview</h6>
                                        <p className="small text-secondary">Orders status and Rejections</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 mb-3">
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-cyan">
                                                    <i className="bi bi-bag-check h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Booked</p>
                                                <h5>523</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                    <i className="bi bi-clipboard-check h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Processed</p>
                                                <h5>135</h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-geo-alt h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Delivered</p>
                                                <h5>6521</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-cart-x h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="small text-secondary mb-0">Rejected/Cancelled</p>
                                                <h5>13</h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* sales chart */}
                <div className="card adminuiux-card mb-3 mb-lg-4">
                    <div className="card-header">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <i className="bi bi-boxes h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                            </div>
                            <div className="col">
                                <h6 className="mb-0">Sales and Profit</h6>
                                <p className="small text-secondary">Purchase Statistics</p>
                            </div>

                            {/* cost and profit */}
                            <div className="col-auto align-self-center">
                                <Swiper
                                    modules={[Pagination]}
                                    pagination={{ clickable: true }}
                                    slidesPerView="auto"
                                    spaceBetween={10}
                                    className="swipernav"
                                >
                                    <SwiperSlide className="width-160">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                    <i className="bi bi-bar-chart"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-0">Revenue</p>
                                                <h5 className="mb-0"><span className="increamentcount">50000</span> <small className="h6">USD</small></h5>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-160">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-coin"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-0">Cost</p>
                                                <h5 className="mb-0"><span className="increamentcount">35135</span> <small className="h6">USD</small></h5>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-160">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-arrow-up-right"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-0">Profit</p>
                                                <h5 className="mb-0"><span className="increamentcount">12500</span> <small className="h6">USD</small></h5>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                </Swiper>
                            </div>

                        </div>
                    </div>
                    <div className="card-body px-0">
                        <div className="height-200">
                            <BarChart
                                labels={['Jan-15', 'Jan-30', 'Feb-15', 'Feb-30', 'Mar-15', 'Mar-30', 'Apr-15', 'Apr-30', 'May-15', 'May-30', 'Jun-15', 'Jun-30', 'Jul-15', 'Jul-30', 'Aug-15', 'Aug-30']}
                                datasets={[
                                    {
                                        data: [15, 10, 20, 15, 25, 20, 15, 10, 30, 15, 10, 20, 15, 25, 20, 30],
                                        label: 'Income',
                                        color: '#08a046',
                                        fillColor: 'rgba(8, 160, 70, 0.5)',
                                        borderRadius: 15,
                                        barThickness: 25,
                                        gradient: { start: 'rgba(8, 160, 69, 0.0)', end: 'rgba(8, 160, 69, 1)' }
                                    },
                                    {
                                        data: [8, 15, 12, 18, 14, 22, 18, 22, 18, 8, 15, 12, 18, 14, 22, 18],
                                        label: 'Expenses',
                                        color: '#dc3545',
                                        fillColor: 'rgba(220, 53, 69, 0.3)',
                                        borderRadius: 15,
                                        barThickness: 25,
                                        gradient: { start: 'rgba(220, 53, 69, 0.0)', end: 'rgba(220, 53, 69, 1)' }
                                    },
                                    {
                                        data: [10, 5, 15, 10, 20, 18, 25, 11, 10, 20, 9, 12, 10, 21, 13, 22],
                                        label: 'Investments',
                                        color: '#fdb50d',
                                        fillColor: 'rgba(253, 181, 13, 0.5)',
                                        borderRadius: 15,
                                        barThickness: 25,
                                        gradient: { start: 'rgba(253, 181, 13, 0.0)', end: 'rgba(253, 181, 13, 1)' }
                                    },
                                ]}
                                height={200}
                                scalesx={true}
                            />
                        </div>
                    </div>
                </div>

                {/* sales summary */}
                <div className="row gx-3 gx-lg-4">
                    {/* in stock */}
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card bg-l-gradient-light theme-blue mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-boxes h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">In Stock</h6>
                                        <p className="small text-secondary">No.of Products in stock</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="fw-medium mb-0">750</h4>
                                        <p className="small">5 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* manufacture */}
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card bg-l-gradient-light theme-purple mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-purple">
                                            <i className="bi bi-tag h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Manufacturing</h6>
                                        <p className="small text-secondary">We will get products</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="fw-medium mb-0">320</h4>
                                        <p className="small">25 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={65} color="#471ca8" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* wishlist */}
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card bg-l-gradient-light theme-pink mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-pink">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Wishlist</h6>
                                        <p className="small text-secondary">People are noticing</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">1524</h4>
                                        <p className="small">124 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>4.13%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={75} color="#e50a8e" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* referral */}
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card bg-l-gradient-light theme-red mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                            <i className="bi bi-people h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Referral Earnings</h6>
                                        <p className="small text-secondary">Performance of referrals</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">25100 <small className="h6">USD</small></h4>
                                        <p className="small">530.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>4.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* suppliers and categories demanded */}
                <div className="row gx-3 gx-lg-4">
                    {/* Sent money */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-receipt h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Pay bill</h6>
                                        <p className="small text-secondary">Supplier payments</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="input-group input-group-md rounded mb-2">
                                    <span className="input-group-text text-theme-1"><i className="bi bi-person-lines-fill"></i></span>
                                    <input className="form-control" type="search" placeholder="Search Supplier" />
                                </div>
                                <input className="form-control form-control-lg fs-2 fw-bold text-center mb-2" type="number" placeholder="0.00" />
                                <div className="row gx-3 align-items-center">
                                    <div className="col-12 mb-2">
                                        <div className="input-group input-group-md rounded">
                                            <span className="input-group-text text-theme-1 px-2"><i className="bi bi-cash"></i></span>
                                            <select className="form-select">
                                                <option>Wallet</option>
                                                <option >Bank</option>
                                                <option>Crypto</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <div className="input-group input-group-md rounded">
                                            <span className="input-group-text text-theme-1 px-2"><i className="bi bi-bank"></i></span>
                                            <select className="form-control simplechosen">
                                                <option>CA Bank</option>
                                                <option>Larson Bank</option>
                                                <option>Truelance Bank</option>
                                                <option >Cabilian Bank</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-secondary small text-center mb-3">Balance: 966800.00 USD</p>
                                <button className="btn btn-outline-theme w-100">Payout now</button>
                            </div>
                        </div>
                    </div>

                    {/* Top Suppliers */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-building h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-purple rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Supplier</h6>
                                        <p className="small text-secondary">Stock providers</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body px-0 py-1">
                                <ul className="list-group border-0 bg-none">
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Larsons Ltd.</p>
                                                <p className="text-secondary small">1258 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">11,070.77 <small>USD</small></h6>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Devines Boxes</p>
                                                <p className="text-secondary small">1150 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">10,030.77 <small>USD</small></h6>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Firoscas</p>
                                                <p className="text-secondary small">1100 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">16,530.77 <small>USD</small></h6>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Bonds</p>
                                                <p className="text-secondary small">900 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">4048.24 <small>USD</small></h6>
                                                <p className="small text-secondary">1.20 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-10"></i>0.04%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <p className="mb-0">Jackson Pvt. Ltd.</p>
                                                <p className="text-secondary small">800 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">3750.00 <small>USD</small></h6>
                                                <p className="small text-secondary">74.00<span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-10"></i>-2.09%</span></p>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Top buyers */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-pink rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Buyers</h6>
                                        <p className="small text-secondary">Our Product Buyers</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body px-0 py-1">
                                <ul className="list-group border-0 bg-none">
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">AdminUIUX</p>
                                                <p className="text-secondary small">250 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">1,070.77 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Jenny D'Souza</p>
                                                <p className="text-secondary small">140 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">1,030.77 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Almandra</p>
                                                <p className="text-secondary small">120 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className=" mb-0">1,530.77 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Monty Alberto</p>
                                                <p className="text-secondary small">100 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">848.24 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} className="w-100" alt="" />
                                                </figure>
                                            </div>
                                            <div className="col-auto">
                                                <p className="mb-0">Jackson Pvt. Ltd.</p>
                                                <p className="text-secondary small">800 Units</p>
                                            </div>
                                            <div className="col ps-0 text-end">
                                                <h6 className="mb-0">3750.00 <small>USD</small></h6>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Demanded Categories */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-star h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Categories</h6>
                                        <p className="small text-secondary">Popular in selling</p>
                                    </div>

                                </div>
                            </div>
                            <div className="card-body">
                                <div className="mb-3 text-center">
                                    <DoughnutChart
                                        labels={['Food', 'Transport', 'Children', 'Home', 'Other']}
                                        data={[40, 10, 15, 25, 10]}
                                        colors={['#fcab16', '#08a046', '#c80036', '#0249e8', '#becede']}
                                        cutout="70%"
                                        height={156}
                                    />
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6 mb-4">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                    <i className="bi bi-bicycle h4"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">40</h6>
                                                <p className="small text-secondary">Kids Play</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-4">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-tools h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">10</h6>
                                                <p className="small text-secondary">Tools</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-pc-display-horizontal h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">15</h6>
                                                <p className="small text-secondary">Electronics</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                                    <i className="bi bi-house h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">25</h6>
                                                <p className="small text-secondary">Decorative</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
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
                                            <a className="btn btn-square btn-link no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                            <th className="tablet">Price</th>
                                            <th className="desktop">Order by</th>
                                            <th className="desktop">Date</th>
                                            <th className="tablet desktop">Status</th>
                                            <th className="none" data-title="Deliver to">Deliver to</th>
                                            <th className="none" data-title="Address">Address</th>
                                            <th className="none" data-title="Location">Location</th>
                                            <th className="tablet desktop">Payment</th>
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

                {/* summary */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-blue position-absolute start-50 top-50 translate-middle rounded-circle">
                                                <i className="bi bi-receipt"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Total Bills</p>
                                        <h5 className="fw-medium">25486.00 <small>USD</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-yellow position-absolute start-50 top-50 translate-middle rounded-circle">
                                                <i className="bi bi-credit-card"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Paid Bills</p>
                                        <h5 className="fw-medium">12550<small>USD</small></h5>
                                    </div>
                                    <div className="col-auto">
                                        <div className="dropdown d-inline-block">
                                            <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-red position-absolute start-50 top-50 translate-middle rounded-circle">
                                                <i className="bi bi-receipt-cutoff"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Unpaid Bills</p>
                                        <h5 className="fw-medium">1525<small>k</small></h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Just Demo">
                                            <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Preview Purpose">
                                            <img src={asset('assets/img/modern-ai-image/company7.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="to look real">
                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4 bg-theme-1">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#ffffff" size={60} />
                                            <div className="avatar avatar-40 h5 bg-white-opacity text-white position-absolute start-50 top-50 translate-middle rounded-circle">
                                                <i className="bi bi-envelope-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">In Orders</p>
                                        <h5 className="fw-medium">130 <small>Units</small></h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" className="w-100" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" className="w-100" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" className="w-100" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Offers assets average*/}
                <div className="row gx-3 gx-lg-4">
                    {/* offer */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3 order-2 order-xxl-1">
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="row mx-0">
                                <div className="col-6 theme-green bg-theme-1 text-center py-4 z-index-1">
                                    <div className="position-relative">
                                        <h3 className="mb-0">6.15%</h3>
                                        <p className="mb-2">Interest Rate</p>
                                        <p className="opacity-75 small">Business Loan are at cheaper rate</p>
                                    </div>
                                </div>
                                <div className="col-6 position-relative">
                                    <figure className="coverimg position-absolute w-100 h-100 start-0 top-0 m-0">
                                        <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="mw-100" alt="" />
                                    </figure>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="row mx-0">
                                <div className="col-6 pe-0 bg-theme-1 text-white half-circle-vertical text-center py-4 z-index-1">
                                    <div className="position-relative">
                                        <h2 className="mb-0">15<small>%</small></h2>
                                        <p className="mb-2">Discount</p>
                                        <p className="opacity-75 small">Buy more, Get more</p>
                                    </div>
                                </div>
                                <div className="col-6 position-relative">
                                    <figure className="coverimg position-absolute w-100 h-100 start-0 top-0 m-0">
                                        <img src={asset('assets/img/modern-ai-image/user5-kid.jpg')} className="mw-100" alt="" />
                                    </figure>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Top countries earning */}
                    <div className="col-12 col-md-12 col-lg-12 col-xxl-6 order-1 order-xxl-2 mb-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Global Country Performance</h6>
                                        <p className="small text-secondary">Last months</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-12 col-md-6">
                                        <VectorMap id="world-map-1" height={200} />
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <div className="row gx-3 mb-3">
                                            <div className="col-auto">
                                                <div className="rounded bg-theme-1 p-3">
                                                    <p className="opacity-75 small mb-1">Target<br />Income</p>
                                                    <h5>$2542</h5>
                                                </div>
                                            </div>
                                            <div className="col align-self-center">
                                                <div className="row gx-3 mb-3">
                                                    <div className="col">
                                                        <p className="text-secondary small mb-0">United States</p>
                                                        <p>New York</p>
                                                    </div>
                                                    <div className="col-auto text-end">
                                                        <p className="text-secondary small mb-0">New Sales</p>
                                                        <p>120 orders</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="progress height-10 mb-1 bg-theme-1-subtle text-theme-1">
                                                        <div className="progress-bar bg-theme-1 w-50" role="progressbar" aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                                    </div>
                                                </div>
                                                <p className="small text-secondary">Targeted Orders<span className="float-end">260</span></p>
                                            </div>
                                        </div>
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="rounded bg-purple text-white p-3">
                                                    <p className="opacity-75 small mb-1">Target<br />Income</p>
                                                    <h5>$2542</h5>
                                                </div>
                                            </div>
                                            <div className="col align-self-center">
                                                <div className="row gx-3 mb-3">
                                                    <div className="col">
                                                        <p className="text-secondary small mb-0">United States</p>
                                                        <p>New York</p>
                                                    </div>
                                                    <div className="col-auto text-end">
                                                        <p className="text-secondary small mb-0">New Sales</p>
                                                        <p>120 orders</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="progress height-10 mb-1 bg-theme-1-subtle text-theme-1 theme-purple">
                                                        <div className="progress-bar bg-theme-1 w-50" role="progressbar" aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                                    </div>
                                                </div>
                                                <p className="small text-secondary">Targeted Orders<span className="float-end">260</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Average Expenses */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3 order-3 mb-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Average Expenses</h6>
                                        <p className="small text-secondary">Last 3 months</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body text-center">
                                <div className="height-140 w-100 position-relative mb-2">
                                    <div className="position-absolute bottom-0 mx-auto start-50 translate-middle">
                                        <p className="text-secondary small mb-0">Total Expense</p>
                                        <h5>5.4k <small>USD</small></h5>
                                    </div>
                                    <div className="width-200 height-140 d-inline-flex justify-content-center align-items-center position-relative">
                                        <DoughnutChart
                                            labels={['Food', 'Entertainment', 'Travel', 'Shopping', 'Others']}
                                            data={[30, 25, 20, 15, 10]}
                                            colors={['#0d6efd', '#08a046', '#ffc107', '#dc3545', '#c1c8cfff']}
                                            cutout="80%"
                                            rotation={-90}
                                            height={180}
                                            circumference={180}
                                        />
                                    </div>
                                </div>
                                <p className="text-secondary">You have spend most on raw materials and have to look at order cancellation</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default InventoryDashboard;
