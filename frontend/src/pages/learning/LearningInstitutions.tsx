import React, { useState, useMemo } from 'react';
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
import VectorMap from '../../components/charts/VectorMap';
import HorizontalBarChart from '../../components/charts/HorizontalBarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import BarChart from '../../components/charts/BarChart';

DataTable.use(DT);
DataTable.use(Responsive);

const LearningInstitutions: React.FC = () => {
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
                        <h5 className="mb-0">Institutions</h5>
                        <p className="text-secondary small">Keep eyes on tracking MPU, Projects and progress</p>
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
                        <li className="breadcrumb-item bi active" aria-current="page">Institutions</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 gx-lg-4">
                    {/* balance message */}
                    <div className="col-auto col-lg-3 col-xxl-2 mb-3 mb-lg-4">
                        <p className="text-secondary mb-0">Total Earning</p>
                        <h4 className="mb-0">256K <small>USD</small></h4>
                        <span>4.28k <small className="text-theme-1 theme-green">18.0% <i className="bi bi-arrow-up"></i></small></span>
                    </div>
                    <div className="col-auto col-lg-3 col-xxl-2 mb-3 mb-lg-4">
                        <p className="text-secondary mb-0">Courses</p>
                        <h4>18 <a className="btn btn-sm btn-link">Add New</a></h4>

                    </div>
                    <div className="col-auto mb-3 mb-lg-4">
                        <p className="text-secondary mb-0">Available</p>
                        <h4>125.25k <small>USD</small> <button className="btn btn-sm btn-link">Withdraw</button></h4>
                    </div>
                </div>
            </div>

            <div className="container-fluid">
                <div className="row gx-3">
                    <div className="col-12 px-0">
                        <div className="height-200 mb-3 mb-lg-4">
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
                                height={200}
                                tension={0}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                <div className="row gx-3 gx-lg-4 align-items-center justify-content-center">
                    <div className="col-12 col-md-6 col-lg-3 mb-3 mb-lg-4">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                    <i className="bi bi-wallet2 h4"></i>
                                </div>
                            </div>
                            <div className="col">
                                <p className="text-secondary small mb-1">Income</p>
                                <h5 className="text-dark mb-0"><span className="increamentcount">52000</span> <small className="h6">USD</small></h5>
                                <p className="small">36.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3 mb-3 mb-lg-4">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-red">
                                    <i className="bi bi-cast h4"></i>
                                </div>
                            </div>
                            <div className="col">
                                <p className="text-secondary small mb-1">Material</p>
                                <h5 className="text-dark mb-0"><span className="increamentcount">12856</span> <small className="h6">Videos</small> </h5>
                                <p className="small">689 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>2.43%</span></p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3 mb-3 mb-lg-4">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                    <i className="bi bi-people h4"></i>
                                </div>
                            </div>
                            <div className="col">
                                <p className="text-secondary small mb-1">Engagements</p>
                                <h5 className="text-dark mb-0"><span className="increamentcount">1500</span> <small className="h6">125 Left</small> </h5>
                                <p className="small">125 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>1.85%</span></p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3 mb-3 mb-lg-4">
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <div className="avatar avatar-60 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                    <i className="bi bi-star-fill h4"></i>
                                </div>
                            </div>
                            <div className="col">
                                <p className="text-secondary small mb-1">Average Ratings</p>
                                <h5 className="text-dark mb-0"><span className="">4.5 <i className="bi bi-star h6 vm text-yellow"></i></span> <small className="h6">2586 Users</small></h5>
                                <p className="small">61 <span className="text-red"><i className="bi bi-arrow-down fs-10"></i>-4.50%</span></p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    {/* course earning summary*/}
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-lightning h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Trending </h6>
                                        <p className="small text-secondary">People Choice</p>
                                    </div>
                                </div>
                            </div>
                            <figure className="coverimg w-100 height-180 mb-0">
                                <img src={asset('assets/img/modern-ai-image/user-4.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="text-truncated mb-1">Data communication and signal strength</h6>
                                <p className="small text-secondary mb-3 mb-lg-4">Network to Internet making Intranet</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">1350 <small className="h6">USD</small></h5>
                                        <p className="small">36.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-heart h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Favorite Course</h6>
                                        <p className="small text-secondary">Big hit in wishlist</p>
                                    </div>
                                </div>
                            </div>
                            <figure className="coverimg w-100 height-180 mb-0">
                                <img src={asset('assets/img/modern-ai-image/team-sq-1.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="text-truncated mb-1">Easily making money via blockchain networking</h6>
                                <p className="small text-secondary mb-3 mb-lg-4">All you need to work about blockchain</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={65} color="#08a046" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">2356800 <small className="h6">USD</small></h5>
                                        <p className="small">126.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-coin h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Old but gold</h6>
                                        <p className="small text-secondary">Classic course</p>
                                    </div>
                                </div>
                            </div>
                            <figure className="coverimg w-100 height-180 mb-0">
                                <img src={asset('assets/img/modern-ai-image/team-sq-2.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="text-truncated mb-1">Home furnishing & appliance Management</h6>
                                <p className="small text-secondary mb-3 mb-lg-4">Design and Adjust space around</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">56980 <small className="h6">USD</small></h5>
                                        <p className="small">141.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>4.13%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-40 rounded bg-theme-1-subtle text-theme-1">
                                            <i className="bi bi-currency-bitcoin h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Trending in Tech</h6>
                                        <p className="small text-secondary">New technology course</p>
                                    </div>
                                </div>
                            </div>
                            <figure className="coverimg w-100 height-180 mb-0">
                                <img src={asset('assets/img/modern-ai-image/user-8.jpg')} className="w-100" alt="" />
                            </figure>
                            <div className="card-body">
                                <h6 className="text-truncated mb-1">Be a good and create good Presentations</h6>
                                <p className="small text-secondary mb-3 mb-lg-4">How to convince viewer</p>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} fillText={true} />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <h5 className="mb-0">195600 <small className="h6">USD</small></h5>
                                        <p className="small">101.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.05%</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="w-100 height-180 coverimg rounded"><img src={asset('assets/img/adminux/bg-13.jpg')} alt="" /></div>
                                < p className="mt--25 mb-3" > <i className="bi bi-puzzle avatar avatar-60 h4 rounded-circle shadow bg-theme-1 text-white theme-orange"></i></p>
                                <h5>Best Teaching Environment</h5>
                                <p className="small text-secondary">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="w-100 height-180 coverimg rounded"><img src={asset('assets/img/modern-ai-image/bus-3.jpg')} alt="" /></div>
                                < p className="mt--25 mb-3" > <i className="bi bi-people avatar avatar-60 h4 rounded-circle shadow bg-theme-1 text-white theme-purple"></i></p>
                                <h5>Parent Orientation Programs</h5>
                                <p className="small text-secondary">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="w-100 height-180 coverimg rounded"><img src={asset('assets/img/modern-ai-image/pet-3.jpg')} alt="" /></div>
                                < p className="mt--25 mb-3" > <i className="bi bi-book avatar avatar-60 h4 rounded-circle shadow bg-theme-1 text-white theme-teal"></i></p>
                                <h5>Well Maintained Library</h5>
                                <p className="small text-secondary">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-3">
                        <div className="card adminuiux-card text-center mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="w-100 height-180 coverimg rounded"><img src={asset('assets/img/modern-ai-image/user-7.jpg')} alt="" /></div>
                                < p className="mt--25 mb-3" > <i className="bi bi-easel avatar avatar-60 h4 rounded-circle shadow bg-theme-1 text-white theme-yellow"></i></p>
                                <h5>World Class Presentation</h5>
                                <p className="small text-secondary">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer cursus blandit dolor, nec rutrum urna facilisis vitae.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-8 col-xl-9">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-people h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Students From</h6>
                                        <p className="text-secondary small">Users around the <b>Earth</b></p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-2">
                                <div className="row gx-3">
                                    <div className="col-12 col-md-12 col-lg-8 mb-3 mb-lg-4">
                                        <VectorMap id="world-map-1" height={300} />
                                    </div>
                                    <div className="col-12 col-md-12 col-lg-4 mb-3 mb-lg-4">
                                        <div className="height-300 w-100">
                                            <HorizontalBarChart
                                                labels={['USA', 'India', 'UK', 'Canada', 'Australia']}
                                                data={[45, 35, 25, 20, 15]}
                                                color="#0d6efd"
                                                height={300}
                                                scalesx={true}
                                                scalesy={true}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer pb-0">
                                <div className="row gx-3">
                                    <div className="col-6 col-md-3 col-lg-3 col-xl-2 mb-3">
                                        <p className="text-secondary small mb-1">Students</p>
                                        <h5>5.1k <small className="text-theme-1 theme-green"><i className=" bi bi-arrow-up vm"></i> 12%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-3 col-lg-3 col-xl-2 mb-3">
                                        <p className="text-secondary small mb-1">Online</p>
                                        <h5>6.8k <small className="text-theme-1 theme-green"><i className=" bi bi-arrow-up vm"></i> 2.1%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-3 col-lg-3 col-xl-2 mb-3">
                                        <p className="text-secondary small mb-1">Bounce Rate</p>
                                        <h5>3.18% <small className="text-theme-1 theme-red"><i className=" bi bi-arrow-up vm"></i> -4.2%</small></h5>
                                    </div>
                                    <div className="col-6 col-md-3 col-lg-3 col-xl-2 mb-3">
                                        <p className="text-secondary small mb-1">Average Duration</p>
                                        <h5>1h 16s <small className="text-theme-1 theme-green"><i className=" bi bi-arrow-up vm"></i> 3.7%</small></h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-4 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h5 className="mb-0">256 <small>Joined</small></h5>
                                        <p className="small text-secondary">Open: Registration</p>
                                    </div>
                                    <div className="col-auto px-0 avatar-group">
                                        <a className="btn btn-sm btn-theme px-3">Invite</a>
                                    </div>
                                </div>
                                <h6 className="text-theme-1 mb-1">Machine Learning</h6>
                                <p className="small text-secondary">Learn how the machines are working to automate jobs.</p>
                                <h5 className="mb-0">56980 <small className="h6">USD</small></h5>
                                <p className="small"><span className="text-secondary">Revenue planned</span> 141.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>4.13%</span> </p>
                            </div>
                        </div>
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <h5 className="mb-0">1542 <small>Joined</small></h5>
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

                                <h6 className="mb-1">Easily making money via blockchain networking and people</h6>
                                <p className="small text-secondary mb-3">User interaction and animation on events. Easily making money.</p>

                                <h5 className="mb-0">56980 <small className="h6">USD</small></h5>
                                <p className="small"><span className="text-secondary">Revenue planned</span> 141.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>4.13%</span> </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 gx-lg-4 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Give a clear vision for <span className="text-gradient">Bright and lovely future</span> of next generation</h4>
                        <p className="text-secondary">You have to work hard to prepare good course content with trending and demanded technology innovations.</p>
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
                                        labels={['Food', 'Transport', 'Children', 'Home', 'Other']}
                                        data={[40, 10, 15, 25, 10]}
                                        colors={['#fcab16', '#08a046', '#c80036', '#0249e8', '#becede']}
                                        cutout="70%"
                                        height={180}
                                    />
                                    <div className="avatar avatar-140 position-absolute top-50 start-50 translate-middle rounded-circle shadow bg-white z-index-0">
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
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="w-100 height-110 mb-3">
                                    <BarChart
                                        labels={['1', '2', '3', '4', '5']}
                                        data={[45, 35, 25, 20, 15]}
                                        color="#0d6efd"
                                        height={110}
                                        scalesx={true}
                                        scalesy={true}
                                    />
                                </div>
                                <div className="row gx-3">
                                    <div className="col">
                                        <h6>Details</h6>
                                    </div>
                                    <div className="col-auto">
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <ul className="list-group list-group-flush border-0 bg-none mb-2">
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
                                    spaceBetween={22}
                                    className="swipernav overflow-visible"
                                >
                                    <SwiperSlide className="width-240">
                                        <div className="card adminuiux-card mb-2 theme-blue bg-theme-r-gradient overflow-hidden">
                                            <div className="coverimg top-0 start-0 h-100 w-100 position-absolute z-index-0 opacity-25">
                                                <img src={asset('assets/img/modern-ai-image/peacoke-2.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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
                                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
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

                <div className="row gx-3 gx-lg-4">
                    {/* summary */}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 col-xxl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 position-relative rounded-circle">
                                            <CircleProgress percentage={85} color="#0d6efd" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-theme-1-subtle text-theme-1 theme-blue rounded-circle">
                                                <i className="bi bi-receipt"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Total Bills</p>
                                        <h5>25486.00 <small>USD</small></h5>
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
                                        <div className="avatar avatar-60 position-relative rounded-circle">
                                            <CircleProgress percentage={75} color="#ffc107" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-theme-1-subtle text-theme-1 theme-yellow rounded-circle">
                                                <i className="bi bi-credit-card"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Paid Bills</p>
                                        <h5>12550 <small>USD</small></h5>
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
                                        <div className="avatar avatar-60 position-relative rounded-circle">
                                            <CircleProgress percentage={35} color="#dc3545" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-theme-1-subtle text-theme-1 theme-red rounded-circle">
                                                <i className="bi bi-receipt-cutoff"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-1">Unpaid Bills</p>
                                        <h5>1525<small>k</small></h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Just Demo">
                                            <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="Preview Purpose">
                                            <img src={asset('assets/img/modern-ai-image/company9.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-40 rounded-circle coverimg overlay-ms-15" data-bs-toggle="tooltip" data-bs-placement="top" title="to look real">
                                            <img src={asset('assets/img/modern-ai-image/company8.jpg')} alt="" />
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
                                        <div className="avatar avatar-60 position-relative rounded-circle">
                                            <CircleProgress percentage={90} color="#ffffff" size={60} />
                                            <div className="avatar avatar-40 h5 position-absolute start-50 top-50 translate-middle bg-white-opacity text-white rounded-circle">
                                                <i className="bi bi-envelope-check"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Sent Money</p>
                                        <h5>1545K</h5>
                                    </div>
                                    <div className="col-auto avatar-group">
                                        <figure className="avatar avatar-30 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Shelvey Doe">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-30 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Maria Smith">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </figure>
                                        <figure className="avatar avatar-30 rounded-circle coverimg" data-bs-toggle="tooltip" data-bs-placement="top" title="Steve Branden">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </figure>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3">
                    {/* Transactions */}
                    <div className="col-12 col-md-12 position-relative column-set">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto mb-3 mb-md-0">
                                        <i className="bi bi-shop h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col-auto align-self-center mb-3 mb-md-0">
                                        <h6 className="mb-0">Earning payments</h6>
                                        <p className="text-secondary small">All Transactions</p>
                                    </div>
                                    <div className="col-12 col-md-auto ms-auto">
                                        <div className="input-group w-100">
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
                </div>

            </div>
        </>
    )
};
export default LearningInstitutions; 
