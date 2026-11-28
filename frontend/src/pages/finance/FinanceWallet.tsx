import React, { useState, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';
import DateRangePicker from '../../components/DateRangePicker';
import {
    BalanceChart,
    OffersChart,
    AssetsYellowChart,
    AssetsRedChart,
    AverageExpensesChart,
    InvestmentChart,
    SendMoneyCircle,
    PayBillsCircle,
    BookTicketCircle,
    PayPremiumsCircle,
    TotalBillsCircle,
    PaidBillsCircle,
    PendingBillsCircle,
    SentMoneyWhiteCircle,
} from '../../components/charts/FinanceWalletCharts';
import { Link } from 'react-router-dom';

DataTable.use(DT);
DataTable.use(Responsive);

const FinanceWallet: React.FC = () => {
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
                        <h5 className="mb-0">Wallet Dashboard</h5>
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
                                    <div className="input-group input-group-md rounded" style={{ '--mw-dynamic': '232px' } as React.CSSProperties}>
                                        <span className="input-group-text text-theme-1"><i className="bi bi-box"></i></span>
                                        <select className="form-control choices" id="titltfilterlist" defaultValue={["New York", "London"]} multiple={true}>
                                            <option value="San Francisco">San Francisco</option>
                                            <option value="New York">New York</option>
                                            <option value="London">London</option>
                                            <option value="Chicago">Chicago</option>
                                            <option value="India" defaultChecked>India</option>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Wallet</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4 align-items-center">
                    <div className="col-12 col-md-auto text-center text-md-start mb-3 mb-lg-4">
                        <figure className="avatar avatar-100 rounded-circle coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-6.jpg')} alt="" />
                        </figure>
                    </div>
                    {/* welcome message */}
                    <div className="col-12 col-md text-center text-md-start mb-3 mb-lg-4">
                        <h1 className="mb-0">AdminUIUX</h1>
                        <p className="text-secondary">New York, United States</p>
                    </div>

                    {/* Balance */}
                    <div className="col-12 col-md-auto ms-auto text-center text-md-end mb-3 mb-lg-4">
                        <div className="row gx-2 justify-content-center mb-2">
                            <div className="col d-none d-md-block"></div>
                            <div className="col-auto py-2">
                                <a className="btn btn-lg btn-square btn-link" data-bs-toggle="modal" data-bs-target="#qrcodemodal" title="Scan to pay"><i className="bi bi-qr-code"></i></a>
                            </div>
                            <div className="col-auto py-2">
                                <a className="btn btn-lg btn-square btn-link" data-bs-toggle="modal" data-bs-target="#sendmoneymodal" title="Send Money"><i className="bi bi-arrow-up-right"></i></a>
                            </div>
                            <div className="col-auto py-2">
                                <a className="btn btn-lg btn-square btn-link" data-bs-toggle="modal" data-bs-target="#receivemoneymodal" title="Receive Money"><i className="bi bi-arrow-down-left"></i></a>
                            </div>
                            <div className="col-auto py-2">
                                <a className="btn btn-lg btn-square btn-link" data-bs-toggle="modal" data-bs-target="#addmoneymodal" title="Add Money"><i className="bi bi-plus-lg"></i></a>
                            </div>
                        </div>
                        <h1 className="text-gradient mb-0">2562460.00 <small>USD</small></h1>
                        <p className="text-secondary">Wallet Balance</p>
                    </div>
                </div>
            </div>
            <div className="container-fluid position-relative overflow-hidden mb-3">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 px-0">
                        <div className="height-250">
                            <BalanceChart />
                        </div>
                    </div>
                </div>
            </div>
            <div className="container overflow-hidden mt--75">
                <div className="row gx-3 gx-lg-4 mb-4 justify-content-center">
                    {/* current holding */}
                    <div className="col-auto align-self-center ">
                        <Swiper
                            modules={[Pagination]}
                            pagination={{ clickable: true }}
                            className="swipernav overflow-visible"
                            slidesPerView="auto"
                            spaceBetween={20}
                        >
                            <SwiperSlide className="pb-1 width-250">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1">
                                                    <i className="bi bi-arrow-down-left h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Wallet Income</p>
                                                <h4 className="mb-0"><span>52000</span> <small className="h6">USD</small></h4>
                                                <p className="small">36.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="pb-1 width-250">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-arrow-up-right h4"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Shopping</p>
                                                <h4 className="mb-0"><span>35135</span> <small className="h6">USD</small></h4>
                                                <p className="small">15.00 <span className="text-theme-1 theme-red"><i className="bi bi-arrow-up fs-12"></i>-4.50%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="pb-1 width-250">
                                <div className="card adminuiux-card">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-arrow-down-up h4"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Money Transfer</p>
                                                <h4 className="mb-0"><span>12500</span> <small className="h6">USD</small></h4>
                                                <p className="small">350.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>1.85%</span></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        </Swiper>
                    </div>
                </div>
            </div>

            {/* content */}
            <div className="container">
                {/* actions bar*/}
                <div className="row gx-3 gx-lg-4">
                    {/* send money */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card bg-l-gradient-light mb-3 mb-lg-4 theme-blue">
                            <div className="card-header ">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-send h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Send Money</h6>
                                        <p className="small text-secondary">Across the platform</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#sendmoneymodal">
                                            <div className="card-body px-2">
                                                <i className="bi bi-phone h5 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Phone</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#sendmoneymodal">
                                            <div className="card-body px-2">
                                                <i className="bi bi-bank h5 avatar avatar-40 rounded text-theme-1 mb-2"></i>

                                                <p className="text-secondary small">Account</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#sendmoneymodal">
                                            <div className="card-body px-2">
                                                <i className="bi bi-at h4 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">UPI</p>
                                            </div>
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <SendMoneyCircle />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">1350 <small className="h6">USD</small></h5>
                                        <p className="small text-secondary">36.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span> spent</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Pay bills */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card bg-l-gradient-light mb-3 mb-lg-4 theme-green">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-receipt-cutoff h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Pay Bills</h6>
                                        <p className="small text-secondary">House Holds</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-4 text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#addmoneymodal">
                                            <div className="card-body px-2">
                                                <i className="bi bi-lamp h4 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small text-truncated">Electricity</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col-4 text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#addmoneymodal">
                                            <div className="card-body px-2">
                                                <i className="bi bi-router h4 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small text-truncated">Internet</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col-4 text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#addmoneymodal">
                                            <div className="card-body px-2">
                                                <i className="bi bi-droplet-half h4 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Water</p>
                                            </div>
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <PayBillsCircle />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">15282 <small className="h6">USD</small></h5>
                                        <p className="small">126.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.15%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Book ticket */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card bg-l-gradient-light mb-3 mb-lg-4 theme-red">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-ticket-perforated h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Book Ticket</h6>
                                        <p className="small text-secondary">Movie, Flight, Train etc.</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#ticketbookmovie">
                                            <div className="card-body px-2">
                                                <i className="bi bi-film h5 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Movie</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#ticketbookmovie">
                                            <div className="card-body px-2">
                                                <i className="bi bi-send h5 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Flight</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none" data-bs-toggle="modal" data-bs-target="#ticketbookmovie">
                                            <div className="card-body px-2">
                                                <i className="bi bi-truck h4 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Bus</p>
                                            </div>
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <BookTicketCircle />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">1960 <small className="h6">USD</small></h5>
                                        <p className="small">101.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>3.05%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Pay Premiums */}
                    <div className="col-12 col-md-6 col-xxl-3">
                        <div className="card adminuiux-card bg-l-gradient-light mb-3 mb-lg-4 theme-yellow">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-house-door h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Pay Premiums</h6>
                                        <p className="small text-secondary">Health & Life</p>
                                    </div>
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none">
                                            <div className="card-body px-2">
                                                <i className="bi bi-bandaid h5 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Health</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none">
                                            <div className="card-body px-2">
                                                <i className="bi bi-house-door h5 avatar avatar-40 rounded text-theme-1 mb-2"></i>

                                                <p className="text-secondary small">Loan</p>
                                            </div>
                                        </a>
                                    </div>
                                    <div className="col text-center">
                                        <a className="card adminuiux-card style-none">
                                            <div className="card-body px-2">
                                                <i className="bi bi-life-preserver h4 avatar avatar-40 rounded text-theme-1 mb-2"></i>
                                                <p className="text-secondary small">Insurance</p>
                                            </div>
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded-circle">
                                            <PayPremiumsCircle />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">5698 <small className="h6">USD</small></h5>
                                        <p className="small">141.00 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>4.13%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* offers and schemes*/}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-xl-3 mb-3 mb-lg-4">
                        <div className="card adminuiux-card h-100">
                            <div className="card-body">
                                <h4 className="text-theme-1">Easy to Manage</h4>
                                <h5 className="mb-3">Track your daily transactions</h5>
                                <p>Now make your daily transactions with double security and better tracking.</p>
                            </div>
                            <div className="card-footer">
                                <a className="btn btn-link">Learn more <i className="bi bi-arrow-right"></i></a>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-xl-6 mb-3 order-3 order-xl-2 mb-lg-4">
                        <div className="card adminuiux-card overflow-hidden h-100">
                            <div className="card-body position-relative">
                                <div className="coverimg w-75 h-100 end-0 top-0 position-absolute">
                                    <img src={asset('assets/img/adminux/offer-1.png')} className="w-100" alt="" />
                                </div>
                                <div className="row z-index-1">
                                    <div className="col-10 col-lg-6">
                                        <h4>Refer & Earn 20%</h4>
                                        <h5 className="mb-3">Make your wallet even bigger</h5>
                                        <p className="text-secondary">Share your referral code to your friends and earn flat 20% amount.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer border-top">
                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col">
                                        <a className="btn btn-link ">Learn more <i className="bi bi-arrow-right"></i></a>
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
                                    <div className="col-auto">
                                        <p className="mb-0">20+ Contacts</p>
                                        <p className="text-secondary small">Already Refereed</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* offers */}
                    <div className="col-12 col-md-6 col-xl-3 order-2 order-xl-3">
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4 overflow-hidden">
                                    <div className="card-body">
                                        <figure className="coverimg position-absolute w-100 h-100 start-0 top-0 m-0">
                                            <img src={asset('assets/img/modern-ai-image/tree-5.jpg')} className="w-100" alt="" />
                                        </figure>
                                        <div className="row gx-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-100 theme-green bg-theme-1 text-center p-3 z-index-1 rounded">
                                                    <div className="text-center lh-20">
                                                        <h5 className="mb-0">6.15<small className="fs-6">%</small></h5>
                                                        <p className="opacity-75 small">Business Loans</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="row gx-3 gx-lg-4 align-items-center">
                                    <div className="col">
                                        <h5 className="mb-0">12541M <small className="h6">USD</small></h5>
                                        <p className="text-secondary small">Released & Counting</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-theme btn-sm">Apply</button>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-60">
                                    <OffersChart />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>A key of <span className="text-gradient">Consistency</span> is to be succeed</h4>
                        <p className="text-secondary">Choose best from different widgets & different colors</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* assets value */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3 ">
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
                                    <div className="col-auto">

                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="height-70 w-100 mb-2">
                                    <AssetsYellowChart />
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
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
                                <div className="height-70 w-100 mb-2">
                                    <AssetsRedChart />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* semiDoughnut Expense Category */}
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3 mb-4 ">
                        <div className="card adminuiux-card">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-cart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Average Expenses</h6>
                                        <p className="small text-secondary">Last 3 months</p>
                                    </div>
                                    <div className="col-auto">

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
                                        <AverageExpensesChart />
                                    </div>
                                </div>

                                <p className="text-secondary">You have spend most on Food and Your monthly average expense is</p>
                                <h4><span>5110</span> <small className="lead">USD/month</small></h4>

                            </div>
                        </div>
                    </div>

                    {/* Top Funds*/}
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
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="w-100 height-100 mb-3">
                                    <InvestmentChart />
                                </div>
                                <div className="row gx-3">
                                    <div className="col-12 px-0">
                                        <ul className="list-group list-group-flush bg-none">
                                            <li className=" list-group-item">
                                                <div className="row gx-3 gx-lg-4 align-items-center">
                                                    <div className="col-auto">
                                                        <p className="mb-0">Funds</p>
                                                        <p className="text-secondary small">SIP-16, 25-Fixed</p>
                                                    </div>
                                                    <div className="col ps-0 text-end">
                                                        <p className=" mb-0">51,070.77 <small>USD</small></p>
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
                                                        <p className="mb-0">4048.24 <small>USD</small></p>
                                                        <p className="small text-secondary">1.20 <span className="text-theme-1 theme-green"><i className="bi bi-arrow-up fs-12"></i>0.04%</span></p>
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
                    <div className="col-12 col-md-12 col-lg-6 col-xxl-3 mb-3 mb-lg-4 ">
                        {/* bank card */}
                        <div className="card adminuiux-card overflow-hidden">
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
                            <div className="card-body pt-0">
                                {/* Credit cards carousel card */}
                                <Swiper
                                    className="swipernav overflow-visible"
                                    slidesPerView="auto"
                                    spaceBetween={20}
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
                                                <p>1500.00 <small className="text-success">18.0% <i className="bi bi-arrow-up"></i></small></p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="opacity-50 small mb-1">Limit Remain</p>
                                                <p>13500.00</p>
                                            </div>
                                        </div>
                                        <div className="row gx-3 align-items-center small">
                                            <div className="col">
                                                <p>This month</p>
                                            </div>
                                            <div className="col-auto">
                                                <p>4.5 <small>XMR</small></p>
                                            </div>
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
                                                <p>3650.00 <small className="text-danger">11.0% <i className="bi bi-arrow-down"></i></small></p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <p>35500.00</p>
                                            </div>
                                        </div>
                                        <div className="row gx-3 align-items-center small">
                                            <div className="col">
                                                <p>This month</p>
                                            </div>
                                            <div className="col-auto">
                                                <p>4.5 <small>XMR</small></p>
                                            </div>
                                        </div>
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
                                                <p>1500.00 <small className="text-success">18.0 <i className="bi bi-arrow-up"></i></small></p>
                                            </div>
                                            <div className="col-auto text-end">
                                                <p className="text-secondary small mb-1">Limit Remain</p>
                                                <p>13500.00</p>
                                            </div>
                                        </div>
                                        <div className="row gx-3 align-items-center small">
                                            <div className="col">
                                                <p>This month</p>
                                            </div>
                                            <div className="col-auto">
                                                <p>4.5 <small>XMR</small></p>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                </Swiper>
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
                                            <TotalBillsCircle />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 rounded-circle position-absolute start-50 top-50 translate-middle">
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
                                            <PaidBillsCircle />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-yellow rounded-circle position-absolute start-50 top-50 translate-middle">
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
                                            <PendingBillsCircle />
                                            <div className="avatar avatar-40 h5 bg-theme-1-subtle text-theme-1 theme-red rounded-circle position-absolute start-50 top-50 translate-middle">
                                                <i className="bi bi-receipt-cutoff"></i>
                                            </div>
                                        </div>

                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Unpaid Bills</p>
                                        <h5 className="fw-medium">1525<small>k</small></h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Just Demo">
                                            <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Preview Purpose">
                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="to look real">
                                            <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card bg-theme-1 mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <SentMoneyWhiteCircle />
                                            <div className="avatar avatar-40 h5 bg-white-opacity text-white rounded-circle position-absolute start-50 top-50 translate-middle">
                                                <i className="bi bi-envelope-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-50 small mb-1">Sent Money</p>
                                        <h5 className="fw-medium">154k <small>USD</small></h5>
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
                    <div className="col-12 col-md-12 position-relative ">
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

            {/* qr code modal */}
            <div className="modal adminuiux-modal fade" id="qrcodemodal" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-body pb-0">
                            <div className="text-center my-4">
                                <div className="avatar avatar-150 mb-4">
                                    <img src={asset('assets/img/adminuiux-qr.png')} alt="" className="mw-100 mx-auto" />
                                </div>
                                <h5 className="mb-0">Scan QR Code</h5>
                                <p className="text-secondary">To add money in wallet account</p>
                            </div>
                            <div className="row gx-3 gx-lg-4">
                                <div className="col mb-3">
                                    <p className="text-secondary">Name</p>
                                </div>
                                <div className="col-auto mb-3">
                                    <p className="fw-medium">AdminUIUX</p>
                                </div>
                            </div>
                            <div className="row gx-3 gx-lg-4">
                                <div className="col mb-3">
                                    <p className="text-secondary">Virtual ID</p>
                                </div>
                                <div className="col-auto mb-3">
                                    <p className="fw-medium">00VFGBADMINUIUX02154869</p>
                                </div>
                            </div>
                            <div className="row gx-3 gx-lg-4">
                                <div className="col mb-3">
                                    <p className="text-secondary">Valid Till</p>
                                </div>
                                <div className="col-auto mb-3">
                                    <p className="fw-medium">26-09-2026 12:00 am</p>
                                </div>
                            </div>
                            <div className="row gx-3 gx-lg-4">
                                <div className="col mb-3">
                                    <p className="text-secondary">Generated on</p>
                                </div>
                                <div className="col-auto mb-3">
                                    <p className="fw-medium">12-04-2024 6:25 am <i className="bi bi-arrow-clockwise text-secondary" data-bs-toggle="tooltip" title="Re-generate"></i></p>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center">
                            <button type="button" className="btn btn-link theme-red" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* send money modal */}
            <div className="modal adminuiux-modal fade" id="sendmoneymodal" tabIndex={-1} aria-hidden={true}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <p className="modal-title h5">Send Money</p>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-floating mb-4">
                                <input type="text" className="form-control" id="contact" placeholder="Enter contact..." value="Jonathan" />
                                <label htmlFor="contact">Send money to</label>
                            </div>

                            <p className="small text-secondary text-center">Recently connected contacts</p>
                            {/* recent connection */}
                            <div className="swiper swipernav mb-3">
                                <div className="swiper-wrapper">
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle border border-dotted border-theme">
                                            <span className="h4">+</span>
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-5.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-6.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-8.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <input type="number" className="form-control form-control-lg text-center mb-3" id="ihavei" placeholder="Convert Amount..." defaultValue="100.00" />
                            <div className="row gx-3 mb-3">
                                <div className="col">
                                    <div className="form-floating mb-1">
                                        <select className="form-select" id="ihavecurrencyi">
                                            <option>USD Wallet</option>
                                            <option>CAD Wallet</option>
                                            <option>AUD Wallet</option>
                                        </select>
                                        <label htmlFor="ihavecurrencyi">From...</label>
                                    </div>
                                    <p className="small text-secondary text-center">1.00 USD</p>
                                </div>
                                <div className="col-auto">
                                    <button className="btn btn-square btn-theme mt-2"><i className="bi bi-arrow-left-right"></i></button>
                                </div>
                                <div className="col">
                                    <div className="form-floating mb-1">
                                        <select className="form-select" id="ihavecurrency2i">
                                            <option>USD</option>
                                            <option selected={true}>CAD</option>
                                            <option>AUD</option>
                                        </select>
                                        <label htmlFor="ihavecurrency2i">Send in...</label>
                                    </div>
                                    <p className="small text-secondary text-center">1.38 CAD</p>
                                </div>
                            </div>
                            <div className="text-center">
                                <h5 className="fw-normal"><b className="fw-bold">Great!</b> You are going to send</h5>
                                <h1 className="mb-0 text-theme-1">100.00</h1>
                                <p className="text-secondary small">in Canadian Dollar</p>
                            </div>

                            <div className="alert alert-danger alert-dismissible fade show mt-4" role="alert">
                                <strong><i className="bi bi-exclamation-triangle me-1"></i> Low balance!</strong><br />
                                <small>Your wallet account does not have enough money to send. Kindly add money or choose different wallet account.</small>
                                <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-between">
                            <button className="btn btn-theme">Send Money</button>
                            <button type="button" className="btn btn-link mx-2 theme-red" data-bs-dismiss="modal">Cancel</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* receive money modal */}
            <div className="modal adminuiux-modal fade" id="receivemoneymodal" tabIndex={-1} aria-hidden={true}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <p className="modal-title h5">Receive/Request Money</p>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-floating mb-4">
                                <input type="text" className="form-control" id="contact" placeholder="Enter contact..." defaultValue="Jonathan" />
                                <label htmlFor="contact">Receive money from</label>
                            </div>

                            <p className="small text-secondary text-center">Recently connected contacts</p>
                            <div className="swiper swipernav mb-4">
                                <div className="swiper-wrapper">
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle border border-dotted border-theme">
                                            <span className="h4">+</span>
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-5.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-6.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-8.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="swiper-slide w-auto">
                                        <div className="avatar avatar-40 rounded-circle coverimg">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="row gx-3 mb-3">
                                <div className="col">
                                    <input type="number" className="form-control form-control-lg" placeholder="Convert Amount..." defaultValue={100.00} />
                                </div>
                                <div className="col-auto">
                                    <select className="form-select form-select-lg">
                                        <option>USD Wallet</option>
                                        <option selected>CAD Wallet</option>
                                        <option>AUD Wallet</option>
                                    </select>
                                </div>
                            </div>
                            <div className="text-center">
                                <h5 className="fw-normal"><b className="fw-bold">Great!</b> You are going to receive</h5>
                                <h1 className="mb-0 text-theme-1">100.00</h1>
                                <p className="text-secondary small">in CAD wallet</p>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-between">
                            <button className="btn btn-theme">Request Money</button>
                            <button type="button" className="btn btn-link mx-2 theme-red" data-bs-dismiss="modal">Cancel</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* add money modal */}
            <div className="modal adminuiux-modal fade" id="addmoneymodal" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <p className="modal-title h5">Add Money</p>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <div className="row gx-3 mb-3">
                                <div className="col">
                                    <input type="number" className="form-control form-control-lg text-center" placeholder="Add Amount..." defaultValue={100.00} />
                                </div>
                                <div className="col-auto">
                                    <select className="form-select form-select-lg">
                                        <option>USD Wallet</option>
                                        <option>CAD Wallet</option>
                                        <option>AUD Wallet</option>
                                    </select>
                                </div>
                            </div>
                            <div className="text-center mb-4">
                                <h5 className="fw-normal"><b className="fw-bold">Great!</b> You are going to add</h5>
                                <h1 className="mb-0 text-theme-1">100.00</h1>
                                <p className="text-secondary small">money in CAD Wallet</p>
                            </div>
                            <h6>Add money using</h6>
                            <ul className="list-group adminuiux-list-group">
                                <li className="list-group-item">
                                    <input className="form-check-input me-1" type="radio" name="listGroupRadio" value="" id="firstRadio2" defaultChecked />
                                    <label className="form-check-label stretched-link" htmlFor="firstRadio2">Net Banking</label>
                                </li>
                                <li className="list-group-item">
                                    <input className="form-check-input me-1" type="radio" name="listGroupRadio" value="" id="secondRadio2" />
                                    <label className="form-check-label stretched-link" htmlFor="secondRadio2">Credit / Debit Card</label>
                                </li>
                                <li className="list-group-item">
                                    <input className="form-check-input me-1" type="radio" name="listGroupRadio" value="" id="thirdRadio2" />
                                    <label className="form-check-label stretched-link" htmlFor="thirdRadio2">UPI Payment</label>
                                </li>
                            </ul>
                        </div>
                        <div className="modal-footer justify-content-between">
                            <button className="btn btn-theme">Pay Now</button>
                            <button type="button" className="btn btn-link mx-2 theme-red" data-bs-dismiss="modal">Cancel</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Ticket Book */}
            <div className="modal fade" id="ticketbookmovie" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-lg modal-dialog-centered ">
                    <div className="modal-content">
                        <div className="modal-header d-block">
                            <div className="row gx-3 align-items-center">
                                <div className="col-auto">
                                    <i className="bi bi-ticket-perforated h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded"></i>
                                </div>
                                <div className="col">
                                    <h6 className="mb-0">Book ticket</h6>
                                    <p className="small text-secondary">Keep the required fields only</p>
                                </div>
                                <div className="col-auto">
                                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                </div>
                            </div>
                        </div>

                        <div className="modal-body">
                            <div className="row gx-3 gx-lg-4">
                                <div className="col-12 col-md-6 mb-3 mb-md-0">
                                    {/* Swiper */}
                                    <div className="swiper swipernav">
                                        <div className="swiper-wrapper">
                                            <div className="swiper-slide rounded">
                                                <img src={asset('assets/img/modern-ai-image/lion-2.jpg')} alt="" className="mw-100 rounded" />
                                            </div>
                                            <div className="swiper-slide rounded">
                                                <img src={asset('assets/img/modern-ai-image/peacoke-3.jpg')} alt="" className="mw-100 rounded" />
                                            </div>
                                            <div className="swiper-slide rounded">
                                                <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} alt="" className="mw-100 rounded" />
                                            </div>
                                            <div className="swiper-slide rounded">
                                                <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" className="mw-100 rounded" />
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-opac text-center text-secondary small">Posters are demo purpose only</p>
                                    <div className="row gx-3 gx-lg-4">
                                        <div className="col-12 col-md-12 mb-2">
                                            <div className="input-group input-group-md rounded">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-film"></i></span>
                                                <select className="form-select">
                                                    <option selected>Transformer</option>
                                                    <option>Disney</option>
                                                    <option>Marvel</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-12 col-md-8 mb-2">
                                            <div className="input-group input-group-md rounded">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-calendar-event"></i></span>
                                                <input type="date" className="form-control" />
                                            </div>
                                        </div>
                                        <div className="col-12 col-md-4 mb-2 ps-0">
                                            <div className="input-group input-group-md rounded">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-clock"></i></span>
                                                <select className="form-select">
                                                    <option>9:00 am</option>
                                                    <option>12:30 pm</option>
                                                    <option>3:00 pm</option>
                                                    <option selected>9:00 pm</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-12 col-md-12">
                                            <div className="input-group input-group-md rounded">
                                                <span className="input-group-text text-theme-1"><i className="bi bi-at h5"></i></span>
                                                <input type="email" className="form-control" placeholder="Email address" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-12 col-md-6">
                                    <div className="d-flex flex-column h-100">
                                        <div className="row gx-2 mb-3 small text-secondary text-center">
                                            <div className="col">
                                                <p className="">This is Screen Side</p>
                                            </div>
                                        </div>
                                        <div className="seatwrap my-auto">
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                            </div>
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                            </div>
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                            </div>
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                            </div>
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                            </div>
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair"></div>
                                            </div>
                                            <div className="linerow">
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair occupied"></div>
                                                <div className="chair"></div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 justify-content-center mb-4 small text-secondary">
                                            <div className="col-auto">
                                                <div className="chair"></div> Available
                                            </div>
                                            <div className="col-auto">
                                                <div className="chair selected"></div> Selected
                                            </div>
                                            <div className="col-auto">
                                                <div className="chair occupied"></div> Occupied
                                            </div>
                                        </div>
                                        <p className="text-center text-secondary mb-0">Bill Amount for <span className="fw-medium text-theme-1" id="count">0</span> seat(s)</p>
                                        <input className="form-control form-control-lg fs-2 fw-bold text-center bg-transparent border-0" type="text" placeholder="0.00" id="total" disabled />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer justify-content-center">
                            <button type="button" className="btn btn-theme">Book now</button>
                        </div>
                    </div>
                </div>
            </div>

        </>
    );
};
export default FinanceWallet;
