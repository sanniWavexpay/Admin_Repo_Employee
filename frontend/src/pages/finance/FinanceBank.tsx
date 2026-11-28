import React, { useState, useMemo } from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';
import AreaChart from '../../components/charts/AreaChart';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';

DataTable.use(DT);
DataTable.use(Responsive);

const FinanceBank: React.FC = () => {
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
                        <h5 className="mb-0">Banking Dashboard</h5>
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
                        <li className="breadcrumb-item bi"><Link to="/app/finance-dashboard">Finance</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Bank</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4 align-items-center">

                    {/* welcome message */}
                    <div className="col-12 col-md py-3">
                        <h5 className="mb-2 fw-normal text-secondary">Current Balance,</h5>
                        <h1 className="mb-0 text-gradient">256240.03 <small>USD</small></h1>
                        <h5>46124.28 <small className="text-success">18.0% <i className="bi bi-arrow-up"></i></small></h5>
                    </div>

                    {/* current holding */}
                    <div className="col-auto ms-auto align-self-center">
                        <Swiper
                            modules={[Pagination]}
                            pagination={{ clickable: true }}
                            slidesPerView="auto"
                            spaceBetween={10}
                            className="swipernav py-4"
                        >
                            <SwiperSlide className="p-1 width-220">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                            <i className="bi bi-arrow-down-left h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Income</p>
                                        <h4 className="mb-0"><span>52000</span> <small className="h6">USD</small></h4>
                                        <p className="small">36.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="p-1 width-220">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                            <i className="bi bi-arrow-up-right h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Expense</p>
                                        <h4 className="mb-0"><span>35135</span> <small className="h6">USD</small></h4>
                                        <p className="small">15.00 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-12"></i>-4.50%</span></p>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="p-1 width-220">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-arrow-down-left h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Investments</p>
                                        <h4 className="mb-0"><span>12500</span> <small className="h6">USD</small></h4>
                                        <p className="small">350.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>1.85%</span></p>
                                    </div>
                                </div>
                            </SwiperSlide>
                        </Swiper>
                    </div>
                </div>
            </div>
            <div className="container-fluid mb-4 overflow-hidden">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 px-0">
                        <div className="height-250 w-100 mb-3 mb-lg-4">
                            <AreaChart
                                labels={['Jan-15', 'Jan-30', 'Feb-15', 'Feb-30', 'Mar-15', 'Mar-30', 'Apr-15', 'Apr-30', 'May-15', 'May-30', 'Jun-15', 'Jun-30', 'Jul-15', 'Jul-30', 'Aug-15', 'Aug-30']}
                                datasets={[
                                    {
                                        data: [15, 10, 20, 15, 25, 20, 15, 10, 30, 15, 10, 20, 15, 25, 20, 30],
                                        label: 'Income',
                                        color: '#08a046',
                                        fillColor: 'rgba(8, 160, 70, 0.5)'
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
                                height={250}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* content */}
            <div className="container">
                <div className="row gx-3 gx-lg-4">
                    {/* balance division category summary */}
                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-cash h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Liquid Money</h6>
                                        <p className="small text-secondary">Cash on hand</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">1350 <small className="h6">USD</small></h4>
                                        <p className="small">36.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-purple">
                                            <i className="bi bi-bank h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Bank Balance</h6>
                                        <p className="small text-secondary">All accounts</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">2356800 <small className="h6">USD</small></h4>
                                        <p className="small">126.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={65} color="#471ca8" size={60} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                            <i className="bi bi-wallet2 h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Wallet Balance</h6>
                                        <p className="small text-secondary">All Wallets</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">56980 <small className="h6">USD</small></h4>
                                        <p className="small">141.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>4.13%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={75} color="#08a046" size={60} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                            <i className="bi bi-currency-bitcoin h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Crypto Assets</h6>
                                        <p className="small text-secondary">All Crypto</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">195600 <small className="h6">USD</small></h4>
                                        <p className="small">101.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.05%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* Sent money */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-arrow-up-right h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Sent Money</h6>
                                        <p className="small text-secondary">Transfer to Contacts </p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <input className="form-control form-control-lg fs-2 fw-bold text-center mb-3" type="number" placeholder="0.00" />
                                <div className="row gx-3 align-items-center mb-2">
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
                                            <select className="form-select">
                                                <option>CA Bank</option>
                                                <option>Larson Bank</option>
                                                <option>Truelance Bank</option>
                                                <option >Cabilian Bank</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-secondary small">Balance: 966800.00 USD</p>
                                <div className="input-group input-group-md rounded mb-3">
                                    <span className="input-group-text text-theme-1"><i className="bi bi-person-lines-fill"></i></span>
                                    <input className="form-control" type="search" placeholder="Send Money to..." />
                                </div>
                                <h6 className="mb-3">Sent Money to</h6>
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <button type="button" className="btn btn-square btn-link" data-bs-toggle="tooltip" data-bs-placement="top" title="Bank Account">
                                            <i className="bi bi-bank h5"></i>
                                        </button>
                                    </div>
                                    <div className="col-auto">
                                        <button type="button" className="btn btn-square btn-link" data-bs-toggle="tooltip" data-bs-placement="top" title="Wallet">
                                            <i className="bi bi-wallet2 h5"></i>
                                        </button>
                                    </div>
                                    <div className="col-auto">
                                        <button type="button" className="btn btn-square btn-link" data-bs-toggle="tooltip" data-bs-placement="top" title="Crypto Address">
                                            <i className="bi bi-currency-bitcoin h5"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Doughnut Expense Category */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-bar-chart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-purple rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Expense</h6>
                                        <p className="small text-secondary">Categories</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="height-180 width-180 position-relative mb-3 mb-lg-4 mx-auto z-index-0">
                                    <DoughnutChart
                                        labels={['Food', 'Entertainment', 'Travel', 'Shopping', 'Others']}
                                        data={[30, 25, 20, 15, 10]}
                                        colors={['#0d6efd', '#08a046', '#ffc107', '#dc3545', '#d7dce0ff']}
                                        cutout="80%"
                                        height={180}
                                    />
                                    <div className="avatar avatar-140 position-absolute top-50 start-50 translate-middle rounded-circle z-index-0">
                                        <div className="w-100 lh-20">
                                            <h4 className="mb-1">2,55.98K</h4>
                                            <p className="text-success small">18.71 (0.73%)</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <div className="col">
                                        <h6>Top Categories</h6>
                                    </div>
                                    <div className="col-auto">
                                        <p className="text-secondary small">Values in thousand</p>
                                    </div>
                                </div>
                                <div className="row gx-3">
                                    <div className="col-6 mb-3">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                                    <i className="bi bi-egg h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">40.00 <small className="fs-10">USD</small></h6>
                                                <p className="small text-secondary">Food</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-3">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-truck h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">10.15 <small className="fs-10">USD</small></h6>
                                                <p className="small text-secondary">Transport</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-people h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">15.05 <small className="fs-10">USD</small></h6>
                                                <p className="small text-secondary">Children</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6 mb-0">
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                                    <i className="bi bi-house h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h6 className="mb-0">25.35 <small className="fs-10">USD</small></h6>
                                                <p className="small text-secondary">Home</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Top Funds */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3 mb-4 ">
                        <div className="card adminuiux-card">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-bar-chart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Investment</h6>
                                        <p className="small text-secondary">Funds, Bonds, Shares</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="w-100 height-110 mb-3">
                                    <BarChart
                                        labels={['Jan', 'Feb', 'Mar', 'Apr', 'May']}
                                        data={[12, 19, 3, 5, 2]}
                                        color="#0d6efd"
                                        height={100}
                                        scalesx={true}
                                    />
                                </div>
                                <div className="row gx-3 mb-2">
                                    <div className="col">
                                        <h6>Details</h6>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-12 px-0">
                                        <ul className="list-group list-group-flush bg-none">
                                            <li className=" list-group-item">
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <p className="mb-0">Funds</p>
                                                        <p className="text-secondary small">SIP-16, 25-Fixed</p>
                                                    </div>
                                                    <div className="col ps-0 text-end">
                                                        <h6 className=" mb-0">51,070.77 <small>USD</small></h6>
                                                        <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-12"></i>-0.04%</span></p>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="list-group-item">
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <p className="mb-0">Bonds</p>
                                                        <p className="text-secondary small">Gov.Se-2, 4-Private</p>
                                                    </div>
                                                    <div className="col ps-0 text-end">
                                                        <h6 className="mb-0">4048.24 <small>USD</small></h6>
                                                        <p className="small text-secondary">1.20 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>0.04%</span></p>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="list-group-item">
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <p className="mb-0">Shares</p>
                                                        <p className="text-secondary small">18 Company</p>
                                                    </div>
                                                    <div className="col ps-0 text-end">
                                                        <h6 className="mb-0">3750.00 <small>USD</small></h6>
                                                        <p className="small text-secondary">74.00<span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-12"></i>-2.09%</span></p>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Expense by card */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        {/* bank card */}
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cash h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Card Expenses</h6>
                                        <p className="small text-secondary">Recently Used</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body pt-1">
                                {/* Credit cards carousel card */}
                                <Swiper
                                    modules={[Pagination]}
                                    pagination={false}
                                    slidesPerView="auto"
                                    spaceBetween={18}
                                    className="swipernav overflow-visible"
                                >
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card mb-2 theme-blue bg-theme-r-gradient overflow-hidden">
                                            <div className="coverimg top-0 start-0 h-100 w-100 position-absolute z-index-0 opacity-25">
                                                <img src={asset('assets/img/modern-ai-image/peacoke-2.jpg')} alt="" style={{ display: "none" }} />
                                            </div>
                                            <div className="card-body position-relative z-index-1">
                                                <div className="row gx-3 align-items-center mb-4">
                                                    <div className="col-auto align-self-center">
                                                        <i className="bi bi-amazon fs-4"></i>
                                                    </div>
                                                    <div className="col text-end">
                                                        <p className="fs-12">
                                                            <span className="opacity-50 small">City Bank</span><br />
                                                            <span className="">Credit Card</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="fw-medium h6 mb-3">
                                                    000 0000 0001 546598
                                                </p>
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col-auto fs-12">
                                                        <p className="mb-0 opacity-50 small">Expiry</p>
                                                        <p>09/023</p>
                                                    </div>
                                                    <div className="col text-end fs-12">
                                                        <p className="mb-0 opacity-50 small">Card Holder</p>
                                                        <p>AdminUIUX</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-3">
                                            <div className="col">
                                                <p className="opacity-50 small mb-1">Expense</p>
                                                <h6>1500.00 <small className="text-success">18.0% <i className="bi bi-arrow-up"></i></small></h6>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="opacity-50 small mb-1">Limit Remain</p>
                                                <h6>13500.00</h6>
                                            </div>
                                        </div>
                                        <div className="list-group list-group-flush border-0 bg-transparent">
                                            <a className="list-group-item">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" style={{ display: "none" }} />
                                                        </figure>
                                                    </div>
                                                    <div className="col px-0 align-self-center">
                                                        <p className="mb-0">David Warner</p>
                                                        <p className="small text-secondary">$ 410.00</p>
                                                    </div>
                                                    <div className="col-auto ps-0 align-self-center">
                                                        <i className="bi bi-chevron-right text-muted small vm"></i>
                                                    </div>
                                                </div>
                                            </a>
                                            <a className="list-group-item">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" style={{ display: "none" }} />
                                                        </figure>
                                                    </div>
                                                    <div className="col px-0 align-self-center">
                                                        <p className="mb-0">Shelvey Doe</p>
                                                        <p className="small text-secondary">$ 180.00</p>
                                                    </div>
                                                    <div className="col-auto ps-0 align-self-center">
                                                        <i className="bi bi-chevron-right text-muted small vm"></i>
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card theme-pink bg-theme-r-gradient mb-2 overflow-hidden">
                                            <div className="coverimg top-0 start-0 h-100 w-100 position-absolute z-index-0 opacity-25">
                                                <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" style={{ display: "none" }} />
                                            </div>
                                            <div className="card-body position-relative z-index-1">
                                                <div className="row gx-3 align-items-center mb-4">
                                                    <div className="col-auto align-self-center">
                                                        <i className="bi bi-apple fs-4"></i>
                                                    </div>
                                                    <div className="col text-end">
                                                        <p className="fs-12">
                                                            <span className="opacity-50 small">City Bank</span><br />
                                                            <span className="">Credit Card</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="fw-medium h6 mb-3">
                                                    000 0000 0001 546598
                                                </p>
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col-auto fs-12">
                                                        <p className="mb-0 opacity-50 small">Expiry</p>
                                                        <p>09/023</p>
                                                    </div>
                                                    <div className="col text-end fs-12">
                                                        <p className="mb-0 opacity-50 small">Card Holder</p>
                                                        <p>AdminUIUX</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-3">
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Expense</p>
                                                <h6>3650.00 <small className="text-danger">11.0% <i className="bi bi-arrow-down"></i></small></h6>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <h6>35500.00</h6>
                                            </div>
                                        </div>
                                        <ul className="list-group list-group-flush border-0 bg-transparent">
                                            <li className="list-group-item">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" style={{ display: "none" }} />
                                                        </figure>
                                                    </div>
                                                    <div className="col px-0 align-self-center">
                                                        <p className="mb-0">David Warner</p>
                                                        <p className="small text-secondary">$ 410.00</p>
                                                    </div>
                                                    <div className="col-auto ps-0 align-self-center">
                                                        <i className="bi bi-chevron-right text-muted small vm"></i>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="list-group-item">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" style={{ display: "none" }} />
                                                        </figure>
                                                    </div>
                                                    <div className="col px-0 align-self-center">
                                                        <p className="mb-0">Shelvey Doe</p>
                                                        <p className="small text-secondary">$ 180.00</p>
                                                    </div>
                                                    <div className="col-auto ps-0 align-self-center">
                                                        <i className="bi bi-chevron-right text-muted small vm"></i>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card theme-yellow bg-r-gradient mb-2">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-4">
                                                    <div className="col-auto align-self-center">
                                                        <i className="bi bi-amazon fs-4"></i>
                                                    </div>
                                                    <div className="col text-end">
                                                        <p className="fs-12">
                                                            <span className="opacity-50 small">City Bank</span><br />
                                                            <span className="">Credit Card</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="fw-medium h6 mb-3">
                                                    000 0000 0001 546598
                                                </p>
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col-auto fs-12">
                                                        <p className="mb-0 opacity-50 small">Expiry</p>
                                                        <p>09/023</p>
                                                    </div>
                                                    <div className="col text-end fs-12">
                                                        <p className="mb-0 opacity-50 small">Card Holder</p>
                                                        <p>AdminUIUX</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 mb-3">
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Expense</p>
                                                <h6>1500.00 <small className="text-success">18.0 <i className="bi bi-arrow-up"></i></small></h6>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <h6>13500.00</h6>
                                            </div>
                                        </div>
                                        <ul className="list-group list-group-flush border-0 bg-transparent">
                                            <li className="list-group-item">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" style={{ display: "none" }} />
                                                        </figure>
                                                    </div>
                                                    <div className="col px-0 align-self-center">
                                                        <p className="mb-0">David Warner</p>
                                                        <p className="small text-secondary">$ 410.00</p>
                                                    </div>
                                                    <div className="col-auto ps-0 align-self-center">
                                                        <i className="bi bi-chevron-right text-muted small vm"></i>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="list-group-item">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" style={{ display: "none" }} />
                                                        </figure>
                                                    </div>
                                                    <div className="col px-0 align-self-center">
                                                        <p className="mb-0">Shelvey Doe</p>
                                                        <p className="small text-secondary">$ 180.00</p>
                                                    </div>
                                                    <div className="col-auto ps-0 align-self-center">
                                                        <i className="bi bi-chevron-right text-muted small vm"></i>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </SwiperSlide>
                                </Swiper>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Make a <span className="text-gradient">Bold Move</span> to be special</h4>
                        <p className="text-secondary">Unless you make bold decisions, you can't be special. This is the right time.</p>
                    </div>
                </div>

                {/* Offers assets average */}
                <div className="row gx-3 gx-lg-4">
                    {/* offer */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="card adminuiux-card overflow-hidden mb-3">
                                    <div className="row mx-0">
                                        <div className="col-6 bg-theme-1 text-white half-circle-vertical text-center py-4 z-index-1 theme-green">
                                            <div className="position-relative">
                                                <h3 className="mb-0">6.15%</h3>
                                                <p className="mb-1">Interest Rate</p>
                                                <p className="text-secondary small">Business Loan are at cheaper rate</p>
                                            </div>
                                        </div>
                                        <div className="col-6 position-relative">
                                            <figure className="coverimg position-absolute w-100 h-100 start-0 top-0 m-0">
                                                <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="mw-100" alt="" />
                                            </figure>
                                        </div>
                                    </div>
                                </div>
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col">
                                        <h5 className="mb-0">12541M <small className="h6">USD</small></h5>
                                        <p className="text-secondary small">Released Total</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-sm btn-theme">Apply</button>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="w-100 height-70 mb-0">
                                    <AreaChart
                                        data={[10, 20, 15, 25, 18, 30, 22]}
                                        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
                                        color="#08a046"
                                        height={70}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* assets value */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">25.45 <small className="h6">XMR</small></h5>
                                        <p className="small">141.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>4.13%</span></p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="w-100 height-70 mb-2">
                                    <AreaChart
                                        data={[10, 20, 15, 25, 18, 30, 22]}
                                        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
                                        color="#ffc107"
                                        height={70}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">113258k <small className="h6">SHIB</small></h5>
                                        <p className="small">11.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.05%</span></p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="w-100 height-70 mb-2">
                                    <AreaChart
                                        data={[10, 20, 15, 25, 18, 30, 22]}
                                        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
                                        color="#dc3545"
                                        height={70}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* goals and target */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card position-relative mb-3 mb-lg-4">
                            <div className="coverimg position-absolute end-0 top-0 h-100 w-25 rounded">
                                <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} alt="" />
                            </div>
                            <div className="row gx-3">
                                <div className="col-9">
                                    <div className="card-body">
                                        <div className="row gx-2">
                                            <div className="col-auto">
                                                <div className="rounded bg-theme-1 text-white p-3">
                                                    <i className="bi bi-building mb-1"></i>
                                                    <p className="opacity-75 small mb-0">
                                                        Annual<br />Income
                                                    </p>
                                                    <p>$2542</p>
                                                </div>
                                            </div>
                                            <div className="col align-self-center">
                                                <p className="text-secondary small mb-0">United States</p>
                                                <p>New York</p>
                                                <div className="mt-4">
                                                    <div className="progress height-dynamic mb-1 bg-theme-1-subtle" style={{ "--h-dynamic": "5px" } as React.CSSProperties}>
                                                        <div className="progress-bar bg-theme w-25" role="progressbar" aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                                    </div>
                                                </div>
                                                <p className="small text-secondary">Target <span className="float-end">$ 1.16k</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card theme-green mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-2">
                                    <div className="col-auto">
                                        <div className="rounded bg-theme-1 text-white p-3">
                                            <i className="bi bi-bank mb-1"></i>
                                            <p className="opacity-75 small mb-0">
                                                Assets<br />Income
                                            </p>
                                            <p>$2542</p>
                                        </div>
                                    </div>
                                    <div className="col align-self-center">
                                        <div className="row gx-3">
                                            <div className="col">
                                                <p className="text-secondary small mb-0">United States</p>
                                                <p>New York</p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-0">New Sales</p>
                                                <p>120 orders</p>
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <div className="progress height-dynamic mb-1 bg-theme-1-subtle" style={{ "--h-dynamic": "5px" } as React.CSSProperties}>
                                                <div className="progress-bar bg-theme-1 w-50" role="progressbar" aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                            </div>
                                        </div>
                                        <p className="small text-secondary">Targeted Orders<span className="float-end">260</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* average expenses */}
                    <div className="col-12 col-md-6 col-xxl-3">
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
                                    <div className="width-200 height-200 d-inline-flex justify-content-center align-items-center mt--25 position-relative">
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
                                <p className="text-secondary small">You have spend most on Food and Your monthly average expense is</p>
                                <h4><span>5110</span> <small className="small fw-normal">USD/month</small></h4>

                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* summary */}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle rounded-circle">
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
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle theme-yellow rounded-circle">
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
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 position-absolute top-50 start-50 translate-middle theme-red rounded-circle">
                                                <i className="bi bi-receipt-cutoff"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Unpaid Bills</p>
                                        <h5 className="fw-medium">1525<small>k</small></h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Just Demo">
                                            <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Preview Purpose">
                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="to look real">
                                            <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card bg-theme-1 shadow-sm mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#ffffff" size={60} />
                                            <div className="avatar avatar-40 h5 bg-white-opacity text-white position-absolute top-50 start-50 translate-middle rounded-circle">
                                                <i className="bi bi-envelope-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Sent Money</p>
                                        <h5 className="fw-medium">1545 <small>k USD</small></h5>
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
                    {/* Transactions */}
                    <div className="col-12 col-md-12 position-relative">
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
                                <DataTable options={options} className="table table-borderless" id="dataTable" data-show-toggle="true">
                                    <thead>
                                        <tr>
                                            <th className="width-10"></th>
                                            <th className="all">Expense</th>
                                            <th className="xs">Amount</th>
                                            <th className="desktop">Category</th>
                                            <th className="tablet desktop">Status</th>
                                            <th className="dektop">Deliver to</th>
                                            <th className="none">Address</th>
                                            <th className="none">Location</th>
                                            <th className="desktop">Payment</th>
                                            <th className="all">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td></td>
                                            <td>
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-orange">
                                                            <i className="bi bi-currency-bitcoin"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">BitCoins</p>
                                                        <p className="text-secondary small">1 way trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Traveling</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/tree-5.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Starbucks</p>
                                                        <p className="text-secondary small">2 Coffee</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">6.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-green">
                                                            <i className="bi bi-cup-hot"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Starbucks</p>
                                                        <p className="text-secondary small">2 Coffee</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">6.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">PetMall</p>
                                                        <p className="text-secondary small">12 Items</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">180.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Grocery</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-red">Unpaid</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-cyan">
                                                            <i className="bi bi-basket"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">EasyMall</p>
                                                        <p className="text-secondary small">12 Items</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">180.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Grocery</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-red">Unpaid</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-red">
                                                            <i className="bi bi-flower1"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Zomaatos</p>
                                                        <p className="text-secondary small">Meal</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/lion-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">LeoCoin</p>
                                                        <p className="text-secondary small">1 way</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Traveling</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-primary">In-Progress</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-40 mb-0 coverimg rounded-circle bg-theme-1 theme-grey">
                                                            <i className="bi bi-car-front"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">UserCars</p>
                                                        <p className="text-secondary small">Round Trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Travelling</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/bus-7.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Bus Service</p>
                                                        <p className="text-secondary small">Round Trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Travelling</p>
                                                <p className="text-secondary small">Home</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-theme-1 theme-orange">Pending</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-theme-1 theme-blue">Waiting</span>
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
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Zomaatos</p>
                                                        <p className="text-secondary small">Meal</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">Food</p>
                                                <p className="text-secondary small">Work</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm badge-light text-bg-success">Delivered</span>
                                            </td>
                                            <td>
                                                John Doe
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge rounded-5 bg-green">Paid</span>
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
    );
};
export default FinanceBank;
