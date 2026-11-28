import React, { type ChangeEvent, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import Responsive from 'datatables.net-responsive';


DataTable.use(DT);
DataTable.use(Responsive);

const LearningCourses: React.FC = () => {
    const [value, setValue] = useState('');
    const [dtApi, setDtApi] = useState<any>(null);

    const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
    };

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
                        <h5 className="mb-0">Learning Courses</h5>
                        <p className="text-secondary small">Courses those are trending are most important for business</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/learning-dashboard"> Learning</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Courses</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-12 col-xl-8">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-bar-chart h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Activity</h6>
                                        <p className="small text-secondary">6 New courses taken </p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="height-200">
                                    <AreaChart height={200} color="#0d6efd" />
                                </div>
                            </div>
                            <div className="card-footer pb-1">
                                <div className="row gx-3">
                                    <div className="col-12 col-md-4 col-lg-3 mb-3">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                                    <i className="bi bi-book h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Study</p>
                                                <h5 className="text-dark mb-0">158 <small className="h6 text-secondary">hours</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-4 col-lg-3 mb-3">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                                    <i className="bi bi-people h5"></i>
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Exams</p>
                                                <h5 className="text-dark mb-0">26 <small className="h6 text-secondary">hours</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-auto mb-3">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <div className="avatar avatar-60 rounded-circle">
                                                    <CircleProgress percentage={80} color="#0d6efd" size={60} />
                                                </div>
                                            </div>
                                            <div className="col">
                                                <p className="text-secondary small mb-1">Course Completion</p>
                                                <h5>18 <small>Courses</small></h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-12 col-xl-4">
                        {/* courses domains */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h6 className="mb-0">Learning habits</h6>
                                        <p className="small text-secondary">Top Categories</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body text-center">
                                <div className="avatar avatar-200 rounded-circle position-relative mx-auto text-center mb-2">
                                    <canvas id="doughnutchart" className="z-index-1"></canvas>
                                    <div className="card adminuiux-card avatar avatar-160 position-absolute start-50 top-50 translate-middle text-center rounded-circle">
                                        <div className="w-100 lh-20">
                                            <h5 className="mb-1">16<br />Categories</h5>
                                            <p className="text-success small">56% Covered</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="badge badge-lg badge-light text-bg-theme-1 theme-green me-1 mb-1">
                                    <i className="bi bi-pc-display-horizontal vm me-1"></i> Information Tech.
                                </div>
                                <div className="badge badge-lg badge-light text-bg-theme-1 theme-red me-1 mb-1">
                                    <i className="bi bi-wifi vm me-1"></i> Communication
                                </div>
                                <div className="badge badge-lg badge-light text-bg-theme-1 theme-blue me-">
                                    <i className="bi bi-truck vm me-1"></i> Transportation
                                </div>
                                <div className="badge badge-lg badge-light text-bg-theme-1 theme-yellow me-">
                                    <i className="bi bi-lock vm me-1"></i> Software security
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-12 col-xxl-4">
                        {/* targets and course progress */}
                        <div className="card adminuiux-card mb-3 mb-lg-4 position-relative">
                            <div className="coverimg position-absolute end-0 top-0 h-100 w-50 rounded">
                                <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} alt="" className="mw-100" />
                            </div>
                            <div className="row gx-3">
                                <div className="col-9">
                                    <div className="card adminuiux-card bg-white shadow-none">
                                        <div className="card-body">
                                            <div className="row gx-3">
                                                <div className="col align-self-center">
                                                    <p className="small text-secondary mb-0">Business Model</p>
                                                    <p>Data communication & signal strength</p>
                                                    <div className="mt-3">
                                                        <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                                            <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                                        </div>
                                                    </div>
                                                    <p className="small text-secondary">Targeted <span className="float-end">27 June 2022</span></p>
                                                </div>
                                                <div className="col-auto">
                                                    <div className="rounded bg-theme-1 h-100 p-3">
                                                        <p className="opacity-75 small mb-1">
                                                            Java<br />Language
                                                        </p>
                                                        <p>152 hrs</p>
                                                        <button className="btn btn-sm btn-link text-white">Start <i className="bi bi-play vm text-white"></i></button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col align-self-center">
                                        <div className="row gx-3">
                                            <div className="col-12 col-lg">
                                                <p className="text-secondary small mb-0">Subscribed</p>
                                                <p>Create HTML to Angular template with ease</p>
                                            </div>
                                            <div className="col-12 col-lg-auto text-start text-xl-end">
                                                <p className="text-secondary small mb-0">Author:</p>
                                                <p>AdminUIUX</p>
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                                <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                            </div>
                                        </div>
                                        <p className="small text-secondary">Targeted<span className="float-end">23 June 2022</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="rounded bg-theme-1 p-3">
                                            <p className="opacity-75 small mb-1">
                                                Angular<br />UI Kit
                                            </p>
                                            <p>100 hrs</p>
                                            <button className="btn btn-sm btn-link text-white">Start <i className="bi bi-play vm text-white"></i></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xxl-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <div className="rounded bg-theme-1 p-3">
                                            <p className="opacity-75 small mb-1">
                                                HTML<br />Template
                                            </p>
                                            <p>125 hrs</p>
                                            <button className="btn btn-sm btn-link text-white">Start <i className="bi bi-play vm text-white"></i></button>
                                        </div>
                                    </div>
                                    <div className="col align-self-center">
                                        <div className="row gx-3">
                                            <div className="col-12 col-lg">
                                                <p className="text-secondary small mb-0">Free Course</p>
                                                <p>Easily making money via blockchain</p>
                                            </div>
                                            <div className="col-12 col-lg-auto text-start text-xl-end">
                                                <p className="text-secondary small mb-0">Author:</p>
                                                <p>AdminUIUX</p>
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                                <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                            </div>
                                        </div>
                                        <p className="small text-secondary">Targeted<span className="float-end">23 June 2022</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <h5 className="mb-1">Much more with your school life</h5>
                <p className="text-secondary mb-3 mb-lg-4">Inspired by your journey to the learning <span className="badge badge-sm badge-light text-bg-success">New</span></p>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="row gx-3 gx-lg-4">
                            <div className="col-6">
                                <div className="card adminuiux-card height-160 bg-theme-1 theme-orange mb-3 mb-lg-4">
                                    <div className="card-body position-relative">
                                        <h5 className="mb-0">Integrity</h5>
                                        <p className="opacity-75 mb-4">Learn from childhood</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="card adminuiux-card height-160 bg-theme-1 theme-yellow mb-3 mb-lg-4">
                                    <div className="card-body position-relative">
                                        <h5 className="mb-0">Creativity</h5>
                                        <p className="opacity-75 mb-4">Problem solver mindset</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="card adminuiux-card height-170 bg-theme-1 theme-skyblue mb-3 mb-lg-4">
                                    <div className="card-body position-relative">
                                        <h5 className="mb-0">Faithful</h5>
                                        <p className="opacity-75 mb-4">Build community of trust.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="card adminuiux-card height-170 bg-theme-accent-1 mb-3 mb-lg-4">
                                    <div className="card-body position-relative">
                                        <h5 className="mb-0">Effective</h5>
                                        <p className="opacity-75 mb-4">Communicate with the strength</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-8 col-xl-9">
                        <Swiper
                            modules={[Pagination]}
                            pagination={{ clickable: true, el: '.swiper-pagination' }}
                            slidesPerView="auto"
                            spaceBetween={20}
                            className="swipernavpagination"
                        >
                            <SwiperSlide className="width-250 pb-3 pb-lg-4">
                                <div className="card adminuiux-card theme-green">
                                    <div className="card-body position-relative"><span className="ribbon bg-theme-1 position-absolute top-0 end-0 z-index-1 mt-4">Best Seller</span>
                                        <div className="height-180 w-100 rounded coverimg position-relative mb-3"><img src={asset('assets/img/modern-ai-image/user-5.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} /></div><a className="style-none d-block mb-2">
                                            < h6 className="mb-0 text-truncated" > Fundamental of UX Design process</h6>
                                            <p className="small text-secondary">By Walter Smith</p>
                                        </a>
                                        <p className="text-secondary"><b>4.5</b> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-half small text-warning"></i></p>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col">
                                                <h5>$ 75.00 <s className="opacity-50 fs-14">$ 110.00</s></h5>
                                            </div>
                                            <div className="col-auto"><button className="btn btn-link btn-square rounded-circle"><i className="bi bi-cart"></i></button></div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-250 pb-3 pb-lg-4">
                                <div className="card adminuiux-card">
                                    <div className="card-body position-relative">
                                        <div className="height-180 w-100 rounded coverimg position-relative mb-3" ><img src={asset('assets/img/modern-ai-image/bus-3.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} /></div><a className="style-none d-block mb-2">
                                            < h6 className="mb-0 text-truncated" > UX Research and Wireframing</h6>
                                            <p className="small text-secondary">By Will Gill</p>
                                        </a>
                                        <p className="text-secondary"><b>4.0</b> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star small text-warning"></i></p>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col">
                                                <h5>$ 80.00 <s className="opacity-50 fs-14">$ 120.00</s></h5>
                                            </div>
                                            <div className="col-auto"><button className="btn btn-link btn-square rounded-circle active"><i className="bi bi-cart"></i></button></div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-250 pb-3 pb-lg-4">
                                <div className="card adminuiux-card">
                                    <div className="card-body position-relative">
                                        <div className="height-180 w-100 rounded coverimg position-relative mb-3">
                                            <img src={asset('assets/img/modern-ai-image/tree-6.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                        </div>
                                        <a className="style-none d-block mb-2">
                                            <h6 className="mb-0 text-truncated">Digital Design at the edge</h6>
                                            <p className="small text-secondary">By Max Barter</p>
                                        </a>
                                        <p className="text-secondary"><b>4.5</b> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-half small text-warning"></i></p>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col">
                                                <h5>$ 80.00</h5>
                                            </div>
                                            <div className="col-auto">
                                                <div className="input-group input-group-sm"><button className="btn btn-link btn-square rounded-circle"><i className="bi bi-dash"></i></button> <input className="border-0 form-control bg-none text-center width-30 px-0" value="1" /> <button className="btn btn-link btn-square rounded-circle"><i className="bi bi-plus"></i></button></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-250 pb-3 pb-lg-4">
                                <div className="card adminuiux-card">
                                    <div className="card-body position-relative">
                                        <div className="height-180 w-100 rounded coverimg position-relative mb-3">
                                            <img src={asset('assets/img/modern-ai-image/peacoke-3.jpg')} alt="" />
                                        </div>
                                        <a className="style-none d-block mb-2">
                                            <h6 className="mb-0 text-truncated">Design with McGrow</h6>
                                            <p className="small text-secondary">By McGrow and Hills</p>
                                        </a>
                                        <p className="text-secondary"><b>5.0</b> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i></p>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col">
                                                <h5>$ 115.00 <s className="opacity-50 fs-14">$ 150.00</s></h5>
                                            </div>
                                            <div className="col-auto"><button className="btn btn-link btn-square rounded-circle"><i className="bi bi-cart"></i></button></div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-250 pb-3 pb-lg-4">
                                <div className="card adminuiux-card">
                                    <div className="card-body position-relative">
                                        <div className="height-180 w-100 rounded coverimg position-relative mb-3">
                                            <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                        </div>
                                        <a className="style-none d-block mb-2">
                                            <h6 className="mb-0 text-truncated">UX Universal Risk</h6>
                                            <p className="small text-secondary">By Will Gill</p>
                                        </a>
                                        <p className="text-secondary"><b>4.0</b> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star small text-warning"></i></p>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col">
                                                <h5>$ 80.00 <s className="opacity-50 fs-14">$ 120.00</s></h5>
                                            </div>
                                            <div className="col-auto"><button className="btn btn-link btn-square rounded-circle"><i className="bi bi-cart"></i></button></div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-250 pb-3 pb-lg-4">
                                <div className="card adminuiux-card">
                                    <div className="card-body position-relative">
                                        <div className="height-180 w-100 rounded coverimg position-relative mb-3">
                                            <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} alt="" />
                                        </div><a className="style-none d-block mb-2">
                                            <h6 className="mb-0 text-truncated">Design for Good and People</h6>
                                            <p className="small text-secondary">By Max Johnson</p>
                                        </a>
                                        <p className="text-secondary"><b>5.0</b> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i> <i className="bi bi-star-fill small text-warning"></i></p>
                                        <div className="row gx-3 align-items-center">
                                            <div className="col">
                                                <h5>$ 90.00 <s className="opacity-50 fs-14">$ 150.00</s></h5>
                                            </div>
                                            <div className="col-auto"><button className="btn btn-link btn-square rounded-circle active"><i className="bi bi-cart"></i></button></div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <div className="swiper-pagination line bottom-0 mb-1 rounded"></div>
                        </Swiper>
                    </div >
                </div >

                {/* upcoming courses, tasks and schedules*/}
                < div className="row gx-3 gx-lg-4" >
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h6 className="mb-3">Easily making money via blockchain networking and people</h6>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h5 className="mb-0">1542 <small className="fw-normal">Joined</small></h5>
                                        <p className="small text-secondary">Open: Pre-Registration</p>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" className="w-100" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" className="w-100" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" className="w-100" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h6 className="mb-2">Machine Learning</h6>
                                <p className="text-secondary small mb-0">Learn how the machines are working to automate jobs</p>
                                <p><a className="btn btn-sm btn-link">Read More <i className="bi bi-chevron-right fs-12"></i></a></p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h5 className="mb-0">256 <small>Joined</small></h5>
                                        <p className="small text-secondary">Open: Registration</p>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <a className="btn btn-sm btn-theme px-3">Join</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className=" col-auto">
                                        <i className="bi bi-list-task h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Course Content</h6>
                                        <p className="text-secondary small">Continue your journey</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <ul className="list-group list-group-flush bg-none">
                                    <li className="list-group-item">
                                        <div className="row gx-3">
                                            <div className="col-auto">01</div>
                                            <div className="col">
                                                <p className="mb-1"><s>Create UI design</s></p>
                                                <ul className="list-group border-0 bg-none">
                                                    <li className="list-group-item">
                                                        <div className="row gx-2 text-secondary">
                                                            <div className="col-auto"><input className="form-check-input" type="checkbox" aria-label="..." checked disabled /></div>
                                                            <div className="col-auto">1.1</div>
                                                            <div className="col"><s>UI Basics</s></div>
                                                        </div>
                                                    </li>
                                                    <li className="list-group-item">
                                                        <div className="row gx-2 text-secondary">
                                                            <div className="col-auto"><input className="form-check-input" type="checkbox" aria-label="..." checked disabled /></div>
                                                            <div className="col-auto">1.2</div>
                                                            <div className="col"><s>UI with Tech</s></div>
                                                        </div>
                                                    </li>
                                                    <li className="list-group-item">
                                                        <div className="row gx-2 text-secondary">
                                                            <div className="col-auto"><input className="form-check-input" type="checkbox" aria-label="..." checked disabled /></div>
                                                            <div className="col-auto">1.3</div>
                                                            <div className="col"><s>Grid Frameworks</s></div>
                                                        </div>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>

                                    </li>
                                    <li className="list-group-item">
                                        <div className="row gx-3">
                                            <div className="col-auto">02</div>
                                            <div className="col">
                                                <p className="mb-1">Create HTML Structure</p>
                                                <ul className="list-group border-0 bg-none">
                                                    <li className="list-group-item">
                                                        <div className="row gx-2 text-secondary">
                                                            <div className="col-auto"><input className="form-check-input" type="checkbox" aria-label="... " defaultChecked /></div>
                                                            <div className="col-auto">2.1</div>
                                                            <div className="col"><s>Basic HTML 5</s></div>
                                                        </div>
                                                    </li>
                                                    <li className="list-group-item">
                                                        <div className="row gx-2">
                                                            <div className="col-auto"><input className="form-check-input" type="checkbox" aria-label="..." /></div>
                                                            <div className="col-auto">2.2</div>
                                                            <div className="col">HTML Frameworks</div>
                                                        </div>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-journal-bookmark bg-theme-1-subtle text-theme-1 theme-purple text-purple avatar avatar-40 rounded mb-0">
                                        </i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Create HTML to Angular template with ease</h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <p className="text-secondary mb-1">Course Progress</p>
                                        <h5 className="mb-0">152 hrs <small className="fw-normal">(50.83%)</small></h5>
                                        <p className="small text-secondary">Currently 5 Chapters, 4 Completed.</p>
                                        <span className="badge badge-lg badge-light text-bg-theme-1 theme-green">Development</span>
                                        <span className="badge badge-lg badge-light text-bg-theme-1 theme-yellow ms-1">Language</span>
                                    </div>
                                </div>
                                <div className="row gx-2 align-items-center mb-2">
                                    <div className="col-auto avatar-group">
                                        <div className="avatar avatar-30 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-30 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-30 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">5 more</p>
                                        <p className="small">Joined</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-square btn-link">
                                            <i className="bi bi-person-plus "></i>
                                        </button>
                                    </div>
                                </div>
                                <div className="progress bg-theme-1-subtle text-theme-1 height-dynamic mb-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                    <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "50%" } as React.CSSProperties} aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <p className="small text-secondary mb-3">Course Status <span className="float-end">50%</span></p>
                                <span className="badge badge-light text-bg-theme-1">Due date: 22 March 2022</span>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header pb-0">
                                <div className="row gx-3 align-items-center">
                                    <div className=" col-auto">
                                        <i className="bi bi-calendar-event h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-yellow rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="fw-medium todaysdate mb-0">{value}</h6>
                                        <p className="text-secondary small">Selected Date</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="inlinewrap1 inline-calendar mx-auto"></div>
                                <input type="text" id="inlinewrap1" className="d-none" onChange={handleDateChange} value={value} />
                            </div>
                        </div>
                    </div>
                </div >

                <div className="row mb-4 py-2">
                    <div className="col text-center">
                        <h4>Learning is life, <span className="text-gradient">Explore more and Rewrite</span> an lessons you have learn't</h4>
                        <p className="text-secondary">You should learn and explore opportunities. If there is obstacles, try to remove it and improvise.</p>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* courses summary*/}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-0 order-xxl-0">
                        <div className="card adminuiux-card bg-l-gradient-light theme-blue mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Data communication and signal strength</h6>
                                <p className="text-secondary small">Network to Internet making Intranet</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">1542 <small className="h6">students</small></h4>
                                        <p className="small">11 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#0d6efd" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">3</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">2</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">3</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">2</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-1 order-xxl-1">
                        <div className="card adminuiux-card bg-l-gradient-light theme-green mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/flamingo-4.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Easily making money via blockchain networks</h6>
                                <p className="text-secondary small">All you need to work about blockchain</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">325 <small className="h6">Joined</small></h4>
                                        <p className="small">12 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={65} color="#08a046" size={60} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#08a046" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">4</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">6</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">13</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">21</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-2 order-xxl-2">
                        <div className="card adminuiux-card bg-l-gradient-light theme-yellow mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/tree-5.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Home furnishing & appliance Management</h6>
                                <p className="text-secondary small">Design and Adjust space around</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">2015 <small className="h6">In groups</small></h4>
                                        <p className="small">62 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#ffc107" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">4</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">5</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">4</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">3</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 order-3 order-xxl-3">
                        <div className="card adminuiux-card bg-l-gradient-light theme-red mb-3 mb-lg-4 rounded overflow-hidden">
                            <figure className="coverimg w-100 height-150 mb-0">
                                <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="mb-1">Be a good and create good Presentations</h6>
                                <p className="text-secondary small">How to convince viewer</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <h4 className="mb-0">178 <small className="h6">Joined</small></h4>
                                        <p className="small">18 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 small rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer p-0">
                                <div className="height-70 mb-3">
                                    <AreaChart height={70} color="#dc3545" />
                                </div>
                                <div className="row gx-2 text-center">
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-book avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">8</h5>
                                        <p><small className="text-secondary">Lessons</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clock avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">6</h5>
                                        <p><small className="text-secondary">hrs/week</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-clipboard-check avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">5</h5>
                                        <p><small className="text-secondary">Exams</small></p>
                                    </div>
                                    <div className="col-3 mb-3">
                                        <p className="mb-3"><i className="bi bi-journal-bookmark avatar avatar-30 rounded-circle d-inline-block text-theme-1"></i></p>
                                        <h5 className="mb-0">6</h5>
                                        <p><small className="text-secondary">Projects</small></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Users and Transaction */}
                    <div className="col-12 col-lg-12 col-xl-8 col-xxl-9 order-5 order-xxl-4">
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
                                <DataTable options={options} className="table mb-3" id="dataTable">
                                    <thead>
                                        <tr className="text-muted">
                                            <th className="width-10"></th>
                                            <th className="all">User</th>
                                            <th className="tablet desktop">Course Name</th>
                                            <th className="desktop">Amount</th>
                                            <th className="desktop">Date</th>
                                            <th className="none">Status</th>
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Janita Johnson</p>
                                                        <p className="text-secondary small">United Kingdom</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Laravel 53</p>
                                                <p className="text-secondary small">LaraWell University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">20-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jia Sen</p>
                                                        <p className="text-secondary small">Support</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Medical Science</p>
                                                <p className="text-secondary small">Yetti University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">12</p>
                                                <p className="text-secondary small">XMR</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">6:34 pm</p>
                                            </td>
                                            <td>
                                                Sent
                                            </td>
                                            <td>
                                                Self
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Limba Scollatia</p>
                                                        <p className="text-secondary small">United States</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Space Life Techsolution</p>
                                                <p className="text-secondary small">SpaxCE University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">216.00</p>
                                                <p className="text-secondary small">DOGE</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">6:11 pm</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Johnson Will</p>
                                                        <p className="text-secondary small">Australia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Jivakala Science</p>
                                                <p className="text-secondary small">Yetti University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">0.25</p>
                                                <p className="text-secondary small">ETH</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">4:05 pm</p>
                                            </td>
                                            <td>
                                                Received
                                            </td>
                                            <td>
                                                Self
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jack Manjrekar </p>
                                                        <p className="text-secondary small">India</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Clarity of life</p>
                                                <p className="text-secondary small">Sunmoon University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">180.00</p>
                                                <p className="text-secondary small">USDT</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">11:35 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Unpaid</span>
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Sunita Vaidya</p>
                                                        <p className="text-secondary small">Brazil</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Twin Techsolution</p>
                                                <p className="text-secondary small">Pancham University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">19-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Max John</p>
                                                        <p className="text-secondary small">Tesla City</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">HTML CSS JS</p>
                                                <p className="text-secondary small">Courserra Cart</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Celvina Prisma</p>
                                                        <p className="text-secondary small">Meal</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Medical Science</p>
                                                <p className="text-secondary small">Yetti University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">12.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Jarden Smith</p>
                                                        <p className="text-secondary small">Round Trip</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Tripod Future</p>
                                                <p className="text-secondary small">Attas University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">251.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Simpson Devid</p>
                                                        <p className="text-secondary small">Indonesia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">AI Code development</p>
                                                <p className="text-secondary small">Googles University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">0.000015</p>
                                                <p className="text-secondary small">BTC</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Brett Layna</p>
                                                        <p className="text-secondary small">England</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Alexa Remote work</p>
                                                <p className="text-secondary small">Parthiv Shah</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">6.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-blue">Waiting</span>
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
                                                        <figure className="avatar avatar-40 mb-0 coverimg rounded-circle">
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                                        </figure>
                                                    </div>
                                                    <div className="col">
                                                        <p className="mb-0">Limba Simba</p>
                                                        <p className="text-secondary small">Russia</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className="mb-0">Computer basics</p>
                                                <p className="text-secondary small">Jummla University</p>
                                            </td>
                                            <td>
                                                <p className="mb-0 text-green">180.00</p>
                                                <p className="text-secondary small">USD</p>
                                            </td>
                                            <td>
                                                <p className="mb-0">18-1-2022</p>
                                                <p className="text-secondary small">9:00 am</p>
                                            </td>
                                            <td>
                                                Delivered
                                            </td>
                                            <td>
                                                John McGra
                                            </td>
                                            <td>
                                                2356, Street-5, New York 4586, US
                                            </td>
                                            <td>
                                                <p className="mb-1">Lat: 5.678167, Long: 12.078613</p>
                                                <p className="text-secondary small">This can be a map also</p>
                                            </td>
                                            <td>
                                                <span className="badge badge-sm bg-red">Unpaid</span>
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
                    {/* news blog */}
                    <div className="col-12 col-lg-12 col-xl-4 col-xxl-3 order-4 order-xxl-5">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-newspaper h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded "></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Trending line</h6>
                                        <p className="text-secondary small">Learningnews</p>
                                    </div>
                                </div>
                            </div>
                            <div className="coverimg w-100 height-200 position-relative overlay-gradiant z-index-1">
                                <div className="position-absolute bottom-0 start-0 w-100 mb-3 px-3 z-index-5">
                                    <div className="row gx-3">
                                        <div className="col">
                                            <button className="btn btn-sm btn-outline-light btn-rounded">Share this</button>
                                        </div>
                                        <div className="col-auto">
                                            <div className="dropup d-inline-block">
                                                <a className="btn btn-square btn-sm rounded-circle btn-outline-light no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                                                    <i className="bi bi-three-dots-vertical"></i>
                                                </a>
                                                <ul className="dropdown-menu dropdown-menu-end">
                                                    <li><a className="dropdown-item" ><i className="bi bi-hand-thumbs-up me-1 text-green"></i> Recommendation this</a></li>
                                                    <li><a className="dropdown-item" ><i className="bi bi-hand-thumbs-down me-1 text-danger"></i> Don't recommend</a></li>
                                                    <li><a className="dropdown-item" ><i className="bi bi-star text-yellow"></i> Add to favorite</a></li>
                                                    <li><a className="dropdown-item text-danger" >Report this</a></li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} className="mw-100" alt="" />
                            </div>
                            <div className="card-body">
                                <h5>Marketing for business are not the same for all. </h5>
                                <p className="text-secondary">We have added useful, widgets, flexible. If you still reading this, you are in love with this design. <Link to="/app/blog">Read more...</Link> </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* course list overview */}
                <h5 className="mb-1">Explore Schooling Courses</h5>
                <p className="text-secondary mb-3 mb-lg-4">We have wide range of courses from standard 1-12</p>
                <div className="card adminuiux-card mb-3 mb-lg-4">
                    <div className="card-body pb-0">
                        <div className="overflow-x-auto pb-3">
                            <ul className="nav nav-pills adminuiux-tabs flex-nowrap text-nowrap" id="myTab" role="tablist">
                                <li className="nav-item" role="presentation"><button className="nav-link active" id="1-tab" data-bs-toggle="tab" data-bs-target="#1-tab-pane" type="button" role="tab" aria-controls="1-tab-pane" aria-selected="true">Pre-School</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="2-tab" data-bs-toggle="tab" data-bs-target="#2-tab-pane" type="button" role="tab" aria-controls="2-tab-pane" aria-selected="false" tabIndex={-1}>Lower School</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="3-tab" data-bs-toggle="tab" data-bs-target="#3-tab-pane" type="button" role="tab" aria-controls="3-tab-pane" aria-selected="false" tabIndex={-1}>Middle School</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="4-tab" data-bs-toggle="tab" data-bs-target="#4-tab-pane" type="button" role="tab" aria-controls="4-tab-pane" aria-selected="false" tabIndex={-1}>High School</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="5-tab" data-bs-toggle="tab" data-bs-target="#5-tab-pane" type="button" role="tab" aria-controls="5-tab-pane" aria-selected="false" tabIndex={-1}>Fine Art</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="6-tab" data-bs-toggle="tab" data-bs-target="#6-tab-pane" type="button" role="tab" aria-controls="6-tab-pane" aria-selected="false" tabIndex={-1}>Sports</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="7-tab" data-bs-toggle="tab" data-bs-target="#7-tab-pane" type="button" role="tab" aria-controls="7-tab-pane" aria-selected="false" tabIndex={-1}>Languages</button></li>
                                <li className="nav-item" role="presentation"><button className="nav-link" id="8-tab" data-bs-toggle="tab" data-bs-target="#8-tab-pane" type="button" role="tab" aria-controls="8-tab-pane" aria-selected="false" tabIndex={-1}>Perfomance</button></li>
                            </ul>
                        </div>
                        <div className="tab-content" id="myTabContent">
                            <div className="tab-pane fade active show" id="1-tab-pane" role="tabpanel" aria-labelledby="1-tab" tabIndex={0}>
                                <div className="row gx-3 gx-lg-4">
                                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                                        <div className="card adminuiux-card mb-3 mb-lg-4">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4"><i className="bi bi-people"></i></div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Parent</h6>
                                                        <p className="small">Guiding for child growth</p>
                                                    </div>
                                                </div>
                                                <p className="text-secondary small mb-0">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                                        <div className="card adminuiux-card mb-3 mb-lg-4">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4"><i className="bi bi-puzzle"></i></div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Puzzleroom</h6>
                                                        <p className="small">Improve thinking power</p>
                                                    </div>
                                                </div>
                                                <p className="text-secondary small mb-0">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                                        <div className="card adminuiux-card mb-3 mb-lg-4">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4"><i className="bi bi-house"></i></div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Indoor Learning</h6>
                                                        <p className="small">Teaching indoor activity</p>
                                                    </div>
                                                </div>
                                                <p className="text-secondary small mb-0">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                                        <div className="card adminuiux-card mb-3 mb-lg-4">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4"><i className="bi bi-houses"></i></div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Outdoor</h6>
                                                        <p className="small">Teaching outdoor activities</p>
                                                    </div>
                                                </div>
                                                <p className="text-secondary small mb-0">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                                        <div className="card adminuiux-card mb-3 mb-lg-4">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4"><i className="bi bi-person-gear"></i></div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Self-orientation</h6>
                                                        <p className="small">Improve in self</p>
                                                    </div>
                                                </div>
                                                <p className="text-secondary small mb-0">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                                        <div className="card adminuiux-card mb-3 mb-lg-4">
                                            <div className="card-body">
                                                <div className="row gx-3 align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 h4"><i className="bi bi-hospital"></i></div>
                                                    </div>
                                                    <div className="col">
                                                        <h6 className="mb-0">Indoor Learning</h6>
                                                        <p className="small">Teaching indoor activity</p>
                                                    </div>
                                                </div>
                                                <p className="text-secondary small mb-0">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="tab-pane fade" id="2-tab-pane" role="tabpanel" aria-labelledby="2-tab" tabIndex={0}>...</div>
                            <div className="tab-pane fade" id="3-tab-pane" role="tabpanel" aria-labelledby="3-tab" tabIndex={0}>...</div>
                            <div className="tab-pane fade" id="4-tab-pane" role="tabpanel" aria-labelledby="4-tab" tabIndex={0}>...</div>
                            <div className="tab-pane fade" id="5-tab-pane" role="tabpanel" aria-labelledby="5-tab" tabIndex={0}>...</div>
                            <div className="tab-pane fade" id="6-tab-pane" role="tabpanel" aria-labelledby="6-tab" tabIndex={0}>...</div>
                            <div className="tab-pane fade" id="7-tab-pane" role="tabpanel" aria-labelledby="7-tab" tabIndex={0}>...</div>
                            <div className="tab-pane fade" id="8-tab-pane" role="tabpanel" aria-labelledby="8-tab" tabIndex={0}>...</div>
                        </div>
                    </div>
                </div>

                <h5 className="mb-1">Our features</h5>
                <p className="text-secondary mb-3 mb-lg-4">Facilities that provide with our in school courses</p>
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-eye avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-red"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Quality Education</h6>
                                        <p className="small text-secondary">Reliable and High Quality Education</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-puzzle avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-orange"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Puzzleroom</h6>
                                        <p className="small text-secondary">World Class Problem Solving Environment</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-play-btn avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-green"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Video Lectures</h6>
                                        <p className="small text-secondary">Video Lectures and Self-Learning</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-easel avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-skyblue"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Presenation</h6>
                                        <p className="small text-secondary">Weekly Presentation and Orientation</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-clipboard-check avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-yellow"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Result Oriented</h6>
                                        <p className="small text-secondary">Exam and Test along with Preparation</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-book avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-teal h4"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Progress Tracking</h6>
                                        <p className="small text-secondary">Notes and Maintain Syllabus Progress</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-people avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-purple h4"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Parent Orientation</h6>
                                        <p className="small text-secondary">Guiding Parents with Latest Teaching Methods</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto"><i className="bi bi-phone avatar avatar-50 h4 rounded-circle bg-theme-1 text-white theme-brown h4"></i></div>
                                    <div className="col">
                                        <h6 className="mb-1">Transparency</h6>
                                        <p className="small text-secondary">100% Tracking with Mobile Application</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div >
        </>
    )
};
export default LearningCourses;
