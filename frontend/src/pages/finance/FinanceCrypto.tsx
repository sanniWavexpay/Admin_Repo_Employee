import React, { useState, useMemo } from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import BarChart from '../../components/charts/BarChart';


DataTable.use(DT);
DataTable.use(Responsive);

const FinanceCrypto: React.FC = () => {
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
                        <h5 className="mb-0">Crypto Dashboard</h5>
                        <p className="text-secondary small">Potential with Income and Expense Tracking</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Crypto</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4 align-items-center">
                    {/* Balance message */}
                    <div className="col-12 col-md py-2 py-lg-3 mb-3 mb-lg-4">
                        <h5 className="mb-2 fw-normal text-secondary">Current Balance,</h5>
                        <h1 className="mb-0 text-gradient">256240.03 $</h1>
                        <h5>46124.28 <small className="text-success">18.0% <i className="bi bi-arrow-up"></i></small></h5>
                    </div>

                    {/* current holding */}
                    <div className="col-12 col-md-6 py-2 py-lg-3 mb-3 mb-lg-4">
                        <Swiper
                            modules={[Pagination]}
                            pagination={false}
                            slidesPerView="auto"
                            spaceBetween={20}
                            className="swipernav"
                        >
                            <SwiperSlide className="pb-1 width-240">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-60 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <h4><span>1200</span> <small className="h6">USD</small></h4>
                                                <p className="text-secondary small mb-0">0.000051 BTC</p>
                                                <p className="small">30.0365 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="pb-1 width-240">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-60 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company7.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <h4><span>4721</span> <small className="h6">USD</small></h4>
                                                <p className="text-secondary small mb-0">1.1541 ETH</p>
                                                <p className="small">125.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="pb-1 width-240">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-60 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <h4><span>5268</span> <small className="h6">USD</small></h4>
                                                <p className="text-secondary small mb-0">25.45 XMR</p>
                                                <p className="small">89.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="pb-1 width-240">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-60 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <h4><span>4352</span> <small className="h6">USD</small></h4>
                                                <p className="text-secondary small mb-0">113258k SHIB</p>
                                                <p className="small">300.0365 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>4.29%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        </Swiper>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* charts category summary */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-50 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/company7.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h4 className="mb-0">1.1541 <small className="h6">ETH</small></h4>
                                        <p className="small">30.0365 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-70 w-100 mb-2">
                                    <AreaChart height={70} color="#0d6efd" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-50 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/company10.png')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h4 className="mb-0">12541 <small className="h6">ETC</small></h4>
                                        <p className="small">120.0365 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={65} color="#08a046" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-70 w-100 mb-2">
                                    <AreaChart height={70} color="#08a046" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-50 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h4 className="mb-0">25.45 <small className="h6">XMR</small></h4>
                                        <p className="small">141.00 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-down fs-10"></i>4.13%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-70 w-100 mb-2">
                                    <AreaChart height={70} color="#ffc107" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <figure className="avatar avatar-50 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                        </figure>
                                    </div>
                                    <div className="col">
                                        <h4 className="mb-0">1132k <small className="h6">SHIB</small></h4>
                                        <p className="small">11.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.05%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={50} fillText={true} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-70 w-100 mb-2">
                                    <AreaChart height={70} color="#dc3545" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="row gx-3 gx-lg-4">
                    {/* Sent money */}
                    <div className="col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-6">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-arrow-up-right h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Sent Money</h6>
                                        <p className="small text-secondary">Targeted Total: 1405 USD </p>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-12 col-md-6 col-lg-5">

                                        <BarChart labels={["1", "2", "3", "4", "5", "6", "7"]}
                                            datasets={
                                                [{
                                                    data: [10, 5, 15, 10, 20, 18],
                                                    label: 'Investments',
                                                    color: 'rgba(13, 110, 253,0.25)',
                                                    fillColor: 'rgba(13, 110, 253, 0.25)',
                                                    borderRadius: 15
                                                }, {
                                                    data: [12, 8, 11, 8, 16, 11],
                                                    label: 'Investments',
                                                    color: '#0d6efd',
                                                    fillColor: 'rgba(13, 110, 253, 0.5)',
                                                    borderRadius: 15
                                                }]
                                            } height={200} />

                                        <div className="row gx-3 align-items-center mb-4 mb-md-1">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded-circle">
                                                    <CircleProgress percentage={80} color="#0d6efd" size={50} fillText={true} />
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Transaction</p>
                                                <h5>1024 $</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-7 border-start">
                                        <div className="row gx-3 align-items-center mb-3">
                                            <div className="col">
                                                <h6 className="text-theme-1 mb-1">Transfer now</h6>
                                                <p className="small text-secondary">1 DOGE : 135.00 USD </p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="input-group input-group-md rounded w-150">
                                                    <span className="input-group-text text-theme-1 px-2"><i className="bi bi-coin"></i></span>
                                                    <select className="form-select">
                                                        <option>LTC</option>
                                                        <option>BTC</option>
                                                        <option>ETH</option>
                                                        <option>DOGE</option>
                                                        <option>SHIB</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                        <input className="form-control amount-input text-center mb-2" type="text" placeholder="0.00" />
                                        <div className="input-group input-group-md rounded mb-3">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-person-lines-fill"></i></span>
                                            <input className="form-control" type="search" placeholder="Send Money to..." />
                                        </div>
                                        <h6>Recent Transactions: </h6>
                                        <ul className="list-group list-group-flush bg-none">
                                            <li className="list-group-item rounded">
                                                <div className="row gx-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-40 rounded-circle coverimg vm">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col align-self-center">
                                                        <p className="mb-0">David Warner</p>
                                                        <p className="small text-secondary">410.00 USD</p>
                                                    </div>
                                                    <div className="col-auto align-self-center">
                                                        <a className="btn btn-link btn-square">
                                                            <i className="bi bi-send"></i>
                                                        </a>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* crypto Trending card */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-bar-chart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Favorite Crypto</h6>
                                        <p className="small text-secondary">Top 5 Favorite</p>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <ul className="list-group list-group-flush bg-none">
                                    <li className=" list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">51,070.77 $</p>
                                                <p className="small text-secondary">-20.17 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-12"></i>-0.04%</span></p>
                                            </div>
                                            <div className="col-auto">
                                                <button className="btn btn-sm btn-square btn-link theme-green"><i className="bi bi-arrow-down-left"></i></button>
                                                <button className="btn btn-sm btn-square btn-link theme-red"><i className="bi bi-arrow-up-right"></i></button>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company7.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">4048.24 $</p>
                                                <p className="small text-secondary">1.20 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>0.04%</span></p>
                                            </div>
                                            <div className="col-auto">
                                                <button className="btn btn-sm btn-square btn-link theme-green"><i className="bi bi-arrow-down-left"></i></button>
                                                <button className="btn btn-sm btn-square btn-link theme-red"><i className="bi bi-arrow-up-right"></i></button>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 gx-lg-4 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">0.00003750 $</p>
                                                <p className="small text-secondary">0.00019<span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-12"></i>-2.09%</span></p>
                                            </div>
                                            <div className="col-auto">
                                                <button className="btn btn-sm btn-square btn-link theme-green"><i className="bi bi-arrow-down-left"></i></button>
                                                <button className="btn btn-sm btn-square btn-link theme-red"><i className="bi bi-arrow-up-right"></i></button>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">212 $</p>
                                                <p className="small text-secondary">20.17 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>5.13%</span></p>
                                            </div>
                                            <div className="col-auto">
                                                <button className="btn btn-sm btn-square btn-link theme-green"><i className="bi bi-arrow-down-left"></i></button>
                                                <button className="btn btn-sm btn-square btn-link theme-red"><i className="bi bi-arrow-up-right"></i></button>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 rounded-circle coverimg">
                                                    <img src={asset('assets/img/modern-ai-image/company10.png')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col">
                                                <p className="mb-0">38 $</p>
                                                <p className="small text-secondary">20.17 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>0.26%</span></p>
                                            </div>
                                            <div className="col-auto">
                                                <button className="btn btn-sm btn-square btn-link theme-green"><i className="bi bi-arrow-down-left"></i></button>
                                                <button className="btn btn-sm btn-square btn-link theme-red"><i className="bi bi-arrow-up-right"></i></button>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* crypto carousel card */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        {/* Crypto card */}
                        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cash h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Asset Expenses</h6>
                                        <p className="small text-secondary">Recently Used</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                {/* Credit cards carousel card */}
                                <Swiper
                                    modules={[Pagination]}
                                    pagination={false}
                                    slidesPerView="auto"
                                    spaceBetween={18}
                                    className="swipernav overflow-visible"
                                >
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card mb-2 theme-orange bg-theme-r-gradient overflow-hidden">
                                            <div className="coverimg top-0 start-0 h-100 w-100 position-absolute z-index-0 opacity-25">
                                                <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} alt="" style={{ display: "none" }} />
                                            </div>
                                            <div className="card-body position-relative z-index-1">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-30 rounded-circle coverimg">
                                                            <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col text-end">
                                                        <p className="fs-12">
                                                            <span className="opacity-75 small">Monero</span><br />
                                                            <span className="">XMR</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="fw-medium h6 mb-3">
                                                    XXX-DXXX000000146598
                                                </p>
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col-auto fs-12">
                                                        <p className="mb-0 opacity-50 small">Balance</p>
                                                        <p>25.45</p>
                                                    </div>
                                                    <div className="col text-end fs-12">
                                                        <p className="mb-0 opacity-50 small">USD Value</p>
                                                        <p>5268</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row amount-data mb-3">
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Expense</p>
                                                <p>4.00 <small className="text-success">18.0% <i className="bi bi-arrow-up"></i></small></p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <p>14.00</p>
                                            </div>
                                        </div>
                                        <div className="row amount-data align-items-center">
                                            <div className="col">
                                                <p className="opacity-75 small mb-1">This month</p>
                                                <p>4.5 <small>XMR</small></p>
                                            </div>
                                            <div className="col-auto avatar-group">
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card mb-2 theme-green bg-theme-r-gradient overflow-hidden">
                                            <div className="coverimg top-0 start-0 h-100 w-100 position-absolute z-index-0 opacity-25">
                                                <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} alt="" style={{ display: "none" }} />
                                            </div>
                                            <div className="card-body position-relative z-index-1">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-30 rounded-circle coverimg">
                                                            <img src={asset('assets/img/modern-ai-image/company10.png')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col text-end">
                                                        <p className="fs-12">
                                                            <span className="small">Ethereum Classic</span><br />
                                                            <span className="">ETC</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="fw-medium h6 mb-3">
                                                    XXX-DXXX000000146598
                                                </p>
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col-auto fs-12">
                                                        <p className="mb-0 small">Balance</p>
                                                        <p>12541</p>
                                                    </div>
                                                    <div className="col text-end fs-12">
                                                        <p className="mb-0 small">USD Value</p>
                                                        <p>46000</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row amount-data mb-3">
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Expense</p>
                                                <p>24.00 <small className="text-danger">3.0% <i className="bi bi-arrow-down"></i></small></p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <p>100.00</p>
                                            </div>
                                        </div>
                                        <div className="row amount-data align-items-center">
                                            <div className="col">
                                                <p className="opacity-75 small mb-1">This month</p>
                                                <p>14.0 <small>ETC</small></p>
                                            </div>
                                            <div className="col-auto avatar-group">
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Preview Purpose">
                                                    <img src={asset('assets/img/modern-ai-image/company7.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card mb-2 bg-r-gradient theme-orange overflow-hidden">
                                            <div className="card-body position-relative z-index-1">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto align-self-center">
                                                        <figure className="avatar avatar-30 rounded-circle coverimg">
                                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col text-end">
                                                        <p className="fs-12">
                                                            <span className="opacity-75 small">Shiba Inu</span><br />
                                                            <span className="">SHIB</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="fw-medium h6 mb-3">
                                                    XXX-DXXX000000146598
                                                </p>
                                                <div className="row gx-3 gx-lg-4">
                                                    <div className="col-auto fs-12">
                                                        <p className="mb-0 opacity-50 small">Balance</p>
                                                        <p>113258k</p>
                                                    </div>
                                                    <div className="col text-end fs-12">
                                                        <p className="mb-0 opacity-50 small">USD Value</p>
                                                        <p>4352</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row amount-data mb-3">
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Expense</p>
                                                <p>1500.00 <small className="text-success">18.0 <i className="bi bi-arrow-up"></i></small></p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <p>13500.00</p>
                                            </div>
                                        </div>
                                        <div className="row amount-data align-items-center">
                                            <div className="col">
                                                <p className="opacity-75 small mb-1">This month</p>
                                                <p>12000.00 <small>SHIB</small></p>
                                            </div>
                                            <div className="col-auto avatar-group">
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                                    <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                                    <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg overlay-ms-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                                    <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                </figure>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                </Swiper>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>More & More <span className="text-gradient">Personalize</span> like a part of life</h4>
                        <p className="text-secondary">Time & Trend never stops for anyone. So lets accept the change & make these your own.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* summary blog */}
                    <div className="col-12 col-lg-12 col-xl-12 col-xxl-3">
                        <div className="row gx-3 gx-lg-4">
                            <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-12">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <div className="row gx-3 gx-lg-4 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded-circle">
                                                    <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 rounded-circle position-absolute start-50 top-50 translate-middle">
                                                        <i className="bi bi-receipt"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Total Bills</p>
                                                <h5>25.486k $</h5>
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
                            <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-12">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <div className="row gx-3 gx-lg-4 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded-circle">
                                                    <CircleProgress percentage={75} color="#ffc107" size={60} />
                                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 rounded-circle position-absolute start-50 top-50 translate-middle theme-yellow">
                                                        <i className="bi bi-credit-card"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Paid Bills</p>
                                                <h5>12550 $</h5>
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
                            <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-12">
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded-circle">
                                                    <CircleProgress percentage={35} color="#dc3545" size={60} />
                                                    <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 rounded-circle position-absolute start-50 top-50 translate-middle theme-red">
                                                        <i className="bi bi-receipt-cutoff"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Unpaid Bills</p>
                                                <h5>1525<small>k</small></h5>
                                            </div>
                                            <div className="col-auto avatar-group">
                                                <figure className="avatar avatar-30 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Just Demo">
                                                    <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Preview Purpose">
                                                    <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                                </figure>
                                                <figure className="avatar avatar-30 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="to look real">
                                                    <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                                </figure>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-12">
                                <div className="card adminuiux-card bg-theme-1 mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded-circle">
                                                    <CircleProgress percentage={85} color="#ffffff" size={60} />
                                                    <div className="avatar avatar-40 h5 bg-white-opacity text-white rounded-circle position-absolute start-50 top-50 translate-middle">
                                                        <i className="bi bi-envelope-check"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="opacity-75 small mb-1">Sent Money</p>
                                                <h5>1545 <small>k USD</small></h5>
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
                    </div>

                    {/* Buy sell convert */}
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header pb-0">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col-auto">
                                        <i className="bi bi-newspaper h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Trendingline</h6>
                                        <p className="text-secondary small">Crypto news</p>
                                    </div>
                                </div>
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col align-self-center">
                                        <ul className="nav nav-pills nav-fill" id="buysellconvert" role="tablist">
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link active" id="buy-tab" data-bs-toggle="tab" data-bs-target="#buy" type="button" role="tab" aria-controls="buy" aria-selected="true">Buy</button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link" id="sell-tab" data-bs-toggle="tab" data-bs-target="#sell" type="button" role="tab" aria-controls="sell" aria-selected="false">Sell</button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link" id="convert-tab" data-bs-toggle="tab" data-bs-target="#convert" type="button" role="tab" aria-controls="convert" aria-selected="false">Convert</button>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="tab-content" id="nav-buysellconvert">
                                    <div className="tab-pane fade show active" id="buy" role="tabpanel" aria-labelledby="buy-tab">
                                        <div className="input-group input-group-md rounded mb-3">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-coin"></i></span>
                                            <select className="form-select">
                                                <option>LTC - Litecoin</option>
                                                <option>BTC - Bitcoin</option>
                                                <option>ETH - Ethereum</option>
                                                <option>DOGE - Doge Coin</option>
                                                <option>SHIB Shiba Inu</option>
                                            </select>
                                        </div>
                                        <input className="form-control form-control-lg fw-bold fs-2 text-center mb-2" type="text" placeholder="00" defaultValue={5000} />
                                        <div className="row small mb-3">
                                            <div className="col">1:5.26</div>
                                            <div className="col-auto">5000 USD: <span className="text-theme-1">26306.97 DOGE</span></div>
                                        </div>
                                        <p className="text-secondary small text-center">The final amount will be change according to market status and conditions. </p>
                                        <div className="row mt-4">
                                            <div className="col"><button className="btn btn-outline-secondary border">Reset</button></div>
                                            <div className="col-auto">
                                                <button className="btn btn-theme mnw-100">Buy</button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="tab-pane fade" id="sell" role="tabpanel" aria-labelledby="sell-tab">
                                        <div className="input-group input-group-md rounded mb-3">
                                            <span className="input-group-text text-theme-1"><i className="bi bi-coin"></i></span>
                                            <select className="form-select">
                                                <option>LTC - Litecoin</option>
                                                <option>BTC - Bitcoin</option>
                                                <option>ETH - Ethereum</option>
                                                <option>DOGE - Doge Coin</option>
                                                <option>SHIB Shiba Inu</option>
                                            </select>
                                        </div>
                                        <input className="form-control form-control-lg fw-bold fs-2 text-center mb-2" type="text" placeholder="00" defaultValue={20} />
                                        <div className="row small mb-2">
                                            <div className="col">1:0.19</div>
                                            <div className="col-auto">20 DOGE: <span className="text-theme-1">3.80 USD</span></div>
                                        </div>
                                        <p className="text-secondary small text-center">The final amount will be change according to market status and conditions. </p>
                                        <div className="row mt-4">
                                            <div className="col"><button className="btn btn-outline-secondary border">Reset</button></div>
                                            <div className="col-auto">
                                                <button className="btn btn-theme mnw-100">Sell</button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="tab-pane fade" id="convert" role="tabpanel" aria-labelledby="convert-tab">
                                        <input className="form-control form-control-lg fw-bold fs-2 text-center mb-3" type="text" placeholder="00" defaultValue={5000} />
                                        <div className="mb-1">
                                            <div className="input-group rounded position-relative">
                                                <select className="form-select">
                                                    <option>LTC - Litecoin</option>
                                                    <option>BTC - Bitcoin</option>
                                                    <option>ETH - Ethereum</option>
                                                    <option>DOGE - Doge Coin</option>
                                                    <option>SHIB Shiba Inu</option>
                                                </select>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-theme"><i className="bi bi-arrow-down-up"></i></div>
                                            </div>
                                            <div className="input-group rounded position-relative">
                                                <select className="form-select">
                                                    <option>LTC - Litecoin</option>
                                                    <option>BTC - Bitcoin</option>
                                                    <option>ETH - Ethereum</option>
                                                    <option>DOGE - Doge Coin</option>
                                                    <option>SHIB Shiba Inu</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="row small mb-2">
                                            <div className="col-12">5000 DOGE: <span className="text-theme-1"> 25,579,482.010000 SHIB</span></div>
                                        </div>
                                        <div className="row mt-4">
                                            <div className="col"><button className="btn btn-outline-secondary border">Reset</button></div>
                                            <div className="col-auto">
                                                <button className="btn btn-theme mnw-100">Buy</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* news blog */}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-6 col-xxl-3 mb-4 ">
                        <div className="card adminuiux-card bg-theme-r-gradient text-white theme-green">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-newspaper h5 me-1 avatar avatar-40 bg-white-opacity text-white rounded me-2"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Trendingline</h6>
                                        <p className="text-secondary small">Crypto news</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="coverimg w-100 height-200 position-relative">
                                <div className="position-absolute bottom-0 start-0 w-100 mb-3 px-3 z-index-1">
                                    <div className="row gx-3 gx-lg-4">
                                        <div className="col">
                                            <button className="btn btn-sm btn-theme btn-rounded">Share this</button>
                                        </div>
                                        <div className="col-auto">
                                            <div className="dropup d-inline-block">
                                                <a className="btn btn-square btn-sm rounded-circle btn-theme no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                    <i className="bi bi-three-dots-vertical"></i>
                                                </a>
                                                <ul className="dropdown-menu dropdown-menu-end">
                                                    <li><a className="dropdown-item" ><i className="bi bi-hand-thumbs-up me-1 text-theme-1 theme-green"></i> Recommendation this</a></li>
                                                    <li><a className="dropdown-item" ><i className="bi bi-hand-thumbs-down me-1 text-danger"></i> Don't recommend</a></li>
                                                    <li><a className="dropdown-item" ><i className="bi bi-star text-yellow"></i> Add to favorite</a></li>
                                                    <li><a className="dropdown-item text-danger" >Report this</a></li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <h5 className="mb-1 text-truncated">Bitcoin at record high all level crossed</h5>
                                <p className="text-secondary small">We have added useful, widgets, flexible. If you still reading this, you are in love with this design.</p>
                                <Link to="/app/blog-4" className="btn btn-link text-white">Read more</Link>
                            </div>
                        </div>
                    </div>

                    {/* Support */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header pb-0">
                                <div className="row align-items-center mb-2">
                                    <div className="col-auto d-block d-lg-none"><button className="btn btn-link btn-square innersidebar-btn"><i className="bi bi-layout-sidebar h5 align-middle"></i></button></div>
                                    <div className="col">
                                        <div className="row gx-2 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-40 coverimg rounded-circle">
                                                    <img src={asset('assets/img/logo.png')} alt="" />
                                                </figure>
                                            </div>
                                            <div className="col align-self-center">
                                                <h6 className="mb-0"><span className="position-relative">Admin Support <span className="position-absolute top-50 start-100 translate-middle p-1 bg-success rounded-circle mx-2"><span className="visually-hidden">New alerts</span></span></span></h6>
                                                <p className="text-secondary small">We are with you</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-link btn-square" data-bs-toggle="collapse" data-bs-target="#searchchat" aria-expanded="false" aria-controls="searchchat">
                                            <i className="bi bi-search"></i>
                                        </button>

                                        <div className="dropdown d-inline-block">
                                            <button className="btn btn-square btn-link caret-none" type="button" id="statuschat2" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false">
                                                <i className="bi bi-three-dots-vertical"></i>
                                            </button>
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
                            <div className="card-body overflow-y-auto chat-list height-dynamic" style={{ "--h-dynamic": "316px" } as React.CSSProperties}>
                                <div className="row no-margin left-chat">
                                    <div className="col-12">
                                        <div className="chat-block">
                                            <div className="row gx-3 gx-lg-4">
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
                                            <div className="row gx-3 gx-lg-4">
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
                                            <div className="row gx-3 gx-lg-4">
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
                                            <div className="row gx-3 gx-lg-4">
                                                <div className="col">
                                                    <div className="position-relative mb-0 d-block">
                                                        <div className="position-absolute end-0 top-0">
                                                            <button className="btn btn-square btn-theme m-2"><i className="bi bi-download"></i></button>
                                                        </div>
                                                        <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} alt="" className="mw-100" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="row no-margin right-chat">
                                    <div className="col-12">
                                        <div className="chat-block">
                                            <div className="row gx-3 gx-lg-4">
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
                                            <div className="row gx-3 gx-lg-4">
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
                                            <div className="row gx-3 gx-lg-4">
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
                                            <div className="row gx-3 gx-lg-4">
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
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* Transactions */}
                    <div className="col-12 col-md-12">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 gx-lg-4">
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
                            <div className="card-body py-0">
                                <DataTable options={options} className="table table-borderless" id="dataTable" data-show-toggle="true">
                                    <thead>
                                        <tr>
                                            <th className="width-10"></th>
                                            <th className="all">Expense</th>
                                            <th className="tablet">Amount</th>
                                            <th className="desktop">Category</th>
                                            <th className="tablet desktop">Status</th>
                                            <th className="desktop">Deliver to</th>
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
                                                <p className="mb-0">0.0365</p>
                                                <p className="text-secondary small">XRP</p>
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
                                                <p className="mb-0">0.0365</p>
                                                <p className="text-secondary small">XRP</p>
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
                                                <p className="mb-0">0.00252</p>
                                                <p className="text-secondary small">XMR</p>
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
                                                <p className="mb-0">0.00252</p>
                                                <p className="text-secondary small">DOGE</p>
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
                                                <p className="mb-0">0.00146</p>
                                                <p className="text-secondary small">XRP</p>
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
                                                <p className="mb-0">0.000152</p>
                                                <p className="text-secondary small">XRP</p>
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
                                                <p className="mb-0">0.000152</p>
                                                <p className="text-secondary small">XRP</p>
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
                                                <p className="mb-0">0.00146</p>
                                                <p className="text-secondary small">XRP</p>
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
export default FinanceCrypto;