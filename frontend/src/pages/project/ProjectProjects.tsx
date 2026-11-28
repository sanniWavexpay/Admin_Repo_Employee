// Network, Social, Learning, Project, Profile, and Forum pages
import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';


// Define card interface
interface TaskCard {
    id: string;
    time: string;
    duration: string;
    title: string;
    description: string;
    badges: { text: string; theme: string }[];
    avatars: string[];
    hasImage?: boolean;
    imageSrc?: string;
    extraCount?: number;
}

// Define columns interface
interface Columns {
    todo: TaskCard[];
    inProgress: TaskCard[];
    completed: TaskCard[];
    approved: TaskCard[];
}

// Card Component
const TaskCardComponent: React.FC<{ card: TaskCard }> = ({ card }) => {
    return (
        <div className="card adminuiux-card mb-3 mb-lg-4">
            <div className="card-body">
                <div className="row gx-2 align-items-center mb-3">
                    <div className="col">
                        <p className="text-secondary small">{card.time} | {card.duration}</p>
                        <h6>{card.title}</h6>
                        <p className="text-secondary small mb-3">{card.description}</p>
                        {card.hasImage && card.imageSrc && (
                            <div className="coverimg rounded height-110 overflow-hidden mb-3">
                                <img src={card.imageSrc} className="w-100" alt="" />
                            </div>
                        )}
                        {card.badges.map((badge, idx) => (
                            <span key={idx} className={`badge badge-light text-bg-theme-1 theme-${badge.theme}`}>
                                {badge.text}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="row gx-2 align-items-center">
                    <div className="col">
                        {card.avatars.map((avatar, idx) => (
                            <div key={idx} className="avatar avatar-30 coverimg rounded-circle me-1" data-bs-toggle="tooltip" title="Team Member">
                                <img src={avatar} alt="" />
                            </div>
                        ))}
                        {card.extraCount && (
                            <div className="avatar avatar-30 bg-theme-1-subtle text-theme-1 rounded-circle me-1">
                                <p className="small">{card.extraCount}+</p>
                            </div>
                        )}
                    </div>
                    <div className="col-auto">
                        <button className="btn btn-link btn-square theme-grey">
                            <i className="bi bi-paperclip"></i>
                        </button>
                        <button className="btn btn-link btn-square">
                            <i className="bi bi-chat-right-dots"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Column Component
const TaskColumn: React.FC<{
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    iconBg: string;
    cards: TaskCard[];
}> = ({ id, title, subtitle, icon, iconBg, cards }) => {
    return (
        <div className="col-12 col-md-4 col-lg-3 mb-3">
            <div className="row gx-3 align-items-center mb-3">
                <div className="col-auto">
                    <div className={`avatar avatar-40 ${iconBg} text-white rounded`}>
                        <i className={`bi ${icon} h5`}></i>
                    </div>
                </div>
                <div className="col">
                    <h6 className="mb-0">{title}</h6>
                    <p className="text-secondary small">{subtitle}</p>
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
            <div id={id} className="dragzonecard" style={{ minHeight: '200px' }}>
                {cards.map((card) => (
                    <TaskCardComponent key={card.id} card={card} />
                ))}
            </div>
        </div>
    );
};

const ProjectProjects: React.FC = () => {
    // Initialize cards data
    const [columns] = useState<Columns>({
        todo: [
            {
                id: 'todo-1',
                time: '10:45 am',
                duration: '3 hrs',
                title: 'Signup Payment',
                description: 'Create Sign up flow with payment scheduling. Must have bank details.',
                badges: [
                    { text: 'UIUX', theme: 'red' },
                    { text: 'Prototype', theme: 'green' }
                ],
                avatars: ['assets/img/modern-ai-image/user-2.jpg', 'assets/img/modern-ai-image/user-3.jpg'],
                extraCount: 2
            },
            {
                id: 'todo-2',
                time: '9:30 am',
                duration: '5 hrs',
                title: 'Searchbar Header',
                description: 'Get the tabbed categories result and clubbed result in main tab.',
                badges: [
                    { text: 'Code', theme: 'blue' },
                    { text: 'Development', theme: 'pink' }
                ],
                avatars: ['assets/img/modern-ai-image/user-2.jpg', 'assets/img/modern-ai-image/user-3.jpg'],
                hasImage: true,
                imageSrc: 'assets/img/modern-ai-image/user-7.jpg',
                extraCount: 2
            }
        ],
        inProgress: [
            {
                id: 'inprogress-1',
                time: '2:30 pm',
                duration: '3 hrs',
                title: 'Cart Product',
                description: 'Create cart and product add list flow.',
                badges: [
                    { text: 'Development', theme: 'pink' },
                    { text: 'Testing', theme: 'cyan' }
                ],
                avatars: ['assets/img/modern-ai-image/user-1.jpg', 'assets/img/modern-ai-image/user-4.jpg']
            },
            {
                id: 'inprogress-2',
                time: '9:30 am',
                duration: '5 hrs',
                title: 'Signin',
                description: 'Create Sign in flow with forget password. Validation and Resend OTP flow consider.',
                badges: [
                    { text: 'UIUX', theme: 'red' },
                    { text: 'Prototype', theme: 'green' }
                ],
                avatars: ['assets/img/modern-ai-image/user-2.jpg', 'assets/img/modern-ai-image/user-3.jpg'],
                extraCount: 2
            }
        ],
        completed: [
            {
                id: 'completed-1',
                time: '1:00 am',
                duration: '2 hrs',
                title: 'Menu Access',
                description: 'Menu and router link work. Classic view of menu colored menu with style selection should be there.',
                badges: [
                    { text: 'Code', theme: 'blue' },
                    { text: 'Development', theme: 'pink' }
                ],
                avatars: ['assets/img/modern-ai-image/user-2.jpg', 'assets/img/modern-ai-image/user-3.jpg'],
                hasImage: true,
                imageSrc: 'assets/img/modern-ai-image/user-5.jpg',
                extraCount: 2
            },
            {
                id: 'completed-2',
                time: '10:00 am',
                duration: '6 hrs',
                title: 'Favorite Items',
                description: 'Favorite items in the list and in the cart. Wishlist item till user choose it to be remove from wishlist.',
                badges: [
                    { text: 'Requirement', theme: 'yellow' },
                    { text: 'Sales', theme: 'purple' }
                ],
                avatars: ['assets/img/modern-ai-image/user-1.jpg']
            }
        ],
        approved: [
            {
                id: 'approved-1',
                time: '9:30 am',
                duration: '5 hrs',
                title: 'Landing page and Loader',
                description: 'Landing page and Loader design based on logo. There will be best combinations of colors and styles.',
                badges: [
                    { text: 'UIUX', theme: 'red' },
                    { text: 'Prototype', theme: 'green' }
                ],
                avatars: ['assets/img/modern-ai-image/user-2.jpg', 'assets/img/modern-ai-image/user-3.jpg'],
                extraCount: 2
            },
            {
                id: 'approved-2',
                time: '10:00 am',
                duration: '6 hrs',
                title: 'Prototype user flow',
                description: 'Create and get the approval for userflow. Provide it to tester to create initial use-cases.',
                badges: [
                    { text: 'UIUX', theme: 'red' },
                    { text: 'Prototype', theme: 'green' }
                ],
                avatars: ['assets/img/modern-ai-image/user-2.jpg', 'assets/img/modern-ai-image/user-3.jpg'],
                extraCount: 2
            }
        ]
    });


    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Project Details</h5>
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
                        <li className="breadcrumb-item bi"><Link to="/app/project-dashboard">Projects</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Project Details</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">
                <div className="row gx-3 align-items-center">
                    <div className="col-auto col-md-auto mb-3 mb-lg-4">
                        <figure className="avatar avatar-100 rounded coverimg">
                            <img src={asset('assets/img/logo-512.png')} alt="" />
                        </figure>
                    </div>
                    {/* Project name */}
                    <div className="col col-md mb-3 mb-lg-4">
                        <h2 className="mb-0">AdminUIUX</h2>
                        <p className="text-secondary mb-2">UIkit and Template app</p>
                        {/* tags */}
                        <div className="row gx-3 align-items-center">
                            <div className="col-auto">
                                <span className="badge badge-light text-bg-theme-1 theme-red">Mobile App</span>
                                <span className="badge badge-light text-bg-theme-1 theme-yellow ms-1">High priority</span>
                            </div>
                        </div>

                    </div>

                    {/* status */}
                    <div className="col-12 col-md-auto ms-auto mb-3 mb-lg-4">
                        <Swiper
                            modules={[Pagination]}
                            pagination={{ clickable: true }}
                            slidesPerView="auto"
                            spaceBetween={10}
                            className="swipernav"
                        >
                            <SwiperSlide className="width-200">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded bg-theme-1 text-white theme-green">
                                            <i className="bi bi-clock-history h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Effort Used</p>
                                        <h4 className="mb-0"><span className="increamentcount">2152</span> <small className="h6">Hrs</small></h4>
                                        <p className="small">50.83%</p>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-200">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded bg-theme-1 text-white theme-red">
                                            <i className="bi bi-clock h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Effort Remains</p>
                                        <h4 className="mb-0"><span className="increamentcount">2048</span> <small className="h6">hrs</small></h4>
                                        <p className="small">49.17%</p>
                                    </div>
                                </div>
                            </SwiperSlide>
                            <SwiperSlide className="width-200">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-60 rounded bg-theme-1 text-white theme-blue">
                                            <i className="bi bi-people h4"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Team Availability</p>
                                        <h4 className="mb-0"><span className="increamentcount">2500</span> <small className="h6">hrs</small></h4>
                                        <p className="small text-green">Fully available</p>
                                    </div>
                                </div>
                            </SwiperSlide>
                        </Swiper>
                    </div>
                </div>

                {/* summary */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-yellow">
                                            <i className="bi bi-check-all h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Task Completed</p>
                                        <h6 className="mb-0">1285</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                            <i className="bi bi-clock h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Efforts Allocated</p>
                                        <h6 className="mb-0">12858</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-green">
                                            <i className="bi bi-people h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Team Member</p>
                                        <h6 className="mb-0">24 People</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-12 col-lg-6 col-xl-3">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-pink">
                                            <i className="bi bi-journal-check h5"></i>
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Tasks in Progress</p>
                                        <h6 className="mb-0">18 - 1204 hrs</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* project status */}
                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 mb-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-yellow h-100">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Due Date</p>
                                        <p>25/05/2022</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <h5 className="text-center mb-1">Prototype</h5>
                                <p className="text-secondary text-center mb-3">On the Track</p>
                                <div className="progress height-dynamic mb-2 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                    <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "50%" } as React.CSSProperties} aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <p className="small text-secondary mb-3">Project Status <span className="float-end">50%</span></p>
                                <div className="row gx-2 align-items-center">
                                    <div className="col-auto avatar-group">
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">5 more</p>
                                        <p className="small">Working</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-square btn-link">
                                            <i className="bi bi-person-plus "></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 mb-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-blue h-100">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Due Date</p>
                                        <p>30/06/2022</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <h5 className="text-center mb-1">Development</h5>
                                <p className="text-secondary text-center mb-3">On the Track</p>
                                <div className="progress height-dynamic mb-2 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                    <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "50%" } as React.CSSProperties} aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <p className="small text-secondary mb-3">Project Status <span className="float-end">50%</span></p>
                                <div className="row gx-2 align-items-center">
                                    <div className="col-auto avatar-group">
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">5 more</p>
                                        <p className="small">Working</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-square btn-link">
                                            <i className="bi bi-person-plus "></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 mb-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-green h-100">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Due Date</p>
                                        <p>30/06/2022</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <h5 className="text-center mb-1">Web Services</h5>
                                <p className="text-secondary text-center mb-3">Down the line</p>
                                <div className="progress height-dynamic mb-2 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                    <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "30%" } as React.CSSProperties} aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <p className="small text-secondary mb-3">Project Status <span className="float-end">30%</span></p>
                                <div className="row gx-2 align-items-center">
                                    <div className="col-auto avatar-group">
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">1 more</p>
                                        <p className="small">Working</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-square btn-link">
                                            <i className="bi bi-person-plus "></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-6 col-lg-6 col-xl-3 mb-4">
                        <div className="card adminuiux-card bg-l-gradient-light theme-pink h-100">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col">
                                        <p className="small text-secondary mb-1">Due Date</p>
                                        <p>12/07/2022</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <h5 className="text-center mb-1">QA Support</h5>
                                <p className="text-secondary text-secondary text-center mb-3">On the Track</p>
                                <div className="progress height-dynamic mb-2 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "10px" } as React.CSSProperties}>
                                    <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "65%" } as React.CSSProperties} aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                                <p className="small text-secondary mb-3">Project Status <span className="float-end">65%</span></p>
                                <div className="row gx-2 align-items-center">
                                    <div className="col-auto avatar-group">
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                                        </div>
                                        <div className="avatar avatar-40 coverimg rounded-circle">
                                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                                        </div>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">2 more</p>
                                        <p className="small">Working</p>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-square btn-link">
                                            <i className="bi bi-person-plus "></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row mb-3 mb-4">
                    <div className="col text-center py-3">
                        <h4>Don't let poor communication <span className="text-gradient">manipulate progress</span>, while you can track it better</h4>
                        <p className="text-secondary">Manage task an update status. Add comment and assign tester. Get approval after complete release. Move ahead.</p>
                    </div>
                </div>


                <div className="row gx-3 gx-lg-4">
                    <TaskColumn
                        id="todocolumn"
                        title="To-Do list"
                        subtitle="Pickup a task"
                        icon="bi-list-task"
                        iconBg="bg-theme-1 theme-yellow"
                        cards={columns.todo}
                    />
                    <TaskColumn
                        id="inprogresscolumn"
                        title="In-Progress"
                        subtitle="Working on tasks"
                        icon="bi-clock"
                        iconBg="bg-blue"
                        cards={columns.inProgress}
                    />
                    <TaskColumn
                        id="completedcolumn"
                        title="Completed"
                        subtitle="Under QA review"
                        icon="bi-clipboard-check"
                        iconBg="bg-green"
                        cards={columns.completed}
                    />
                    <TaskColumn
                        id="approvedcolumn"
                        title="Approved"
                        subtitle="Ready for Publish"
                        icon="bi-server"
                        iconBg="bg-pink"
                        cards={columns.approved}
                    />
                </div>

                {/* Rest of the content continues... */}
            </div>
        </>
    );
};

export default ProjectProjects;
