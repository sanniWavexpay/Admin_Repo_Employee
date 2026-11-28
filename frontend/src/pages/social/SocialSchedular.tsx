import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import DateRangePicker from '../../components/DateRangePicker';
import AreaChart from '../../components/charts/AreaChart';
import SingleDatePicker from '../../components/SingleDatePicker';



const SocialScheduler: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const handleDateChange = (date: Date | null) => {
        if (date) {
            setSelectedDate(date);
        }
    };

    const formatDate = (date: Date): string => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const [hoveredCell, setHoveredCell] = useState<{
        top: number;
        left: number;
        width: number;
        height: number;
        time: string;
    } | null>(null);

    const tableRef = useRef<HTMLTableElement>(null);

    const handleMouseOver = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest('.btn-add-event')) return;

        const cell = target.closest('td');
        if (!cell) return;

        if ((cell as HTMLTableCellElement).cellIndex === 0 || cell.classList.contains('disabled')) {
            setHoveredCell(null);
            return;
        }

        const row = cell.parentElement as HTMLTableRowElement;
        const time = row.cells[0].textContent?.trim() || '';

        const cellRect = cell.getBoundingClientRect();
        const tableRect = tableRef.current?.getBoundingClientRect();

        if (tableRect) {
            setHoveredCell({
                top: cellRect.top - tableRect.top,
                left: cellRect.left - tableRect.left,
                width: cellRect.width,
                height: cellRect.height,
                time
            });
        }
    };

    const handleMouseLeave = () => {
        setHoveredCell(null);
    };
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Social Schedular</h5>
                        <p className="text-secondary small">Social post management dashboard</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/social-dashboard">Social</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Schedular</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container-fluid mt-3" id="main-content">
                <div className="row gx-3 align-items-center mb-3">
                    <div className="col-6 col-md-auto mb-3 mb-md-0 order-2 order-xl-1">
                        <div className="input-group input-group-md rounded w-200">
                            <span className="input-group-text text-theme-1"><i className="bi bi-newspaper"></i></span>
                            <select className="form-control simplechosen">
                                <option >All Channel</option>
                                <option>Instagram</option>
                                <option>Facebook</option>
                                <option>Twitter</option>
                                <option>Blog</option>
                                <option>Task</option>
                                <option>Story</option>
                            </select>
                        </div>
                    </div>
                    <div className="col-6 col-md-auto mb-3 mb-md-0 order-3 order-xl-2">
                        <div className="input-group input-group-md rounded w-100">
                            <span className="input-group-text text-theme-1"><i className="bi bi-send"></i></span>
                            <select className=" form-control simplechosen">
                                <option >All Status</option>
                                <option>Scheduled</option>
                                <option>Draft</option>
                                <option>Rejected</option>
                                <option>Error</option>
                            </select>
                        </div>
                    </div>
                    <div className="col-12 col-xl mb-3 mb-xl-0 order-1 order-xl-3">
                        <ul className="nav nav-pills justify-content-center" id="myTab" role="tablist">
                            <li className="nav-item" role="presentation">
                                <button className="nav-link active" id="planner-tab" data-bs-toggle="tab" data-bs-target="#planner" type="button" role="tab" aria-controls="planner" aria-selected="true">Planner</button>
                            </li>
                            <li className="nav-item" role="presentation">
                                <button className="nav-link" id="posts-tab" data-bs-toggle="tab" data-bs-target="#posts" type="button" role="tab" aria-controls="posts" aria-selected="false">Posts</button>
                            </li>
                        </ul>
                    </div>
                    <div className="col col-md-auto order-4 order-xl-4 ms-auto ms-xl-0">
                        <h6>2-8 February 2022</h6>
                    </div>
                    <div className="col-auto col-md-auto order-5 order-xl-5">
                        <button className="btn btn-square btn-link">
                            <i className="bi bi-chevron-left"></i>
                        </button>
                        <button className="btn btn-square btn-outline-theme ms-1">
                            <i className="bi bi-chevron-right"></i>
                        </button>
                    </div>
                </div>
                <div className="tab-content" id="myTabContent">
                    {/* Calendar days */}
                    <div className="tab-pane fade show active" id="planner" role="tabpanel" aria-labelledby="planner-tab">
                        <div className="position-relative">
                            <table className="table table-scheduled" ref={tableRef} onMouseOver={handleMouseOver} onMouseLeave={handleMouseLeave}>
                                <thead className="overflow-x-auto">
                                    <tr>
                                        <th className="text-center">
                                            GMT +4:30
                                        </th>
                                        <th className="bg-theme-1-subtle text-theme-1">
                                            <p className="text-uppercase fw-medium">SUN <span className="badge badge-sm vm bg-theme-1-subtle text-theme-1">2</span></p>
                                            <span className="mb-0 h2">2</span>
                                        </th>
                                        <th className="">
                                            <p className="text-uppercase fw-medium">Mon</p>
                                            <span className="mb-0 h2">3</span>
                                        </th>
                                        <th className="bg-theme-1-subtle text-theme-1 theme-green">
                                            <p className="text-uppercase fw-medium">Tue <span className="badge badge-sm vm bg-theme-1-subtle text-theme-1">1</span></p>
                                            <span className="mb-0 h2">4</span>
                                        </th>
                                        <th className="">
                                            <p className="text-uppercase fw-medium">Wed <span className="badge badge-sm vm bg-theme-1-subtle text-theme-1">2</span></p>
                                            <span className="mb-0 h2">5</span>
                                        </th>
                                        <th className="bg-theme-1-subtle text-theme-1 ">
                                            <p className="text-uppercase fw-medium">Thu <span className="badge badge-sm vm bg-theme-1-subtle text-theme-1">1</span></p>
                                            <span className="mb-0 h2">6</span>
                                        </th>
                                        <th className="">
                                            <p className="text-uppercase fw-medium">Fri</p>
                                            <span className="mb-0 h2">7</span>
                                        </th>
                                        <th className="bg-theme-1-subtle text-theme-1">
                                            <p className="text-uppercase fw-medium">Sat</p>
                                            <span className="mb-0 h2">8</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="overflow-x-auto">
                                    <tr>
                                        <td>12 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1 disabled"></td>
                                        <td className="disabled"></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td> </td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>1 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>2 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green">
                                            <div className="card adminuiux-card mb-2 border-start border-theme-1 theme-green w-100">
                                                <div className="card-header">
                                                    <div className="row gx-2 align-items-center">
                                                        <div className="col avatar-group">
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-pink text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                                <i className="bi bi-instagram vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-blue text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                                <i className="bi bi-facebook vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-20" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                                <i className="bi bi-twitter vm"></i>
                                                            </figure>
                                                        </div>
                                                        <div className="col-auto">
                                                            <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card-body py-0">
                                                    <div className="coverimg height-80 rounded mb-2">
                                                        <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="w-100" alt="" />
                                                    </div>
                                                    <p className="mw-100 text-truncated small"><b>2:20AM</b> Have a good</p>
                                                </div>
                                                <div className="card-footer">
                                                    <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                                        <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                                        <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                                    </p>

                                                </div>
                                            </div>
                                        </td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>3 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td>
                                            <div className="card adminuiux-card mb-2 border-start border-theme-1 theme-red w-100">
                                                <div className="card-header">
                                                    <div className="row gx-2 align-items-center">
                                                        <div className="col avatar-group">
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-blue text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                                <i className="bi bi-facebook vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                                <i className="bi bi-twitter vm"></i>
                                                            </figure>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card-body py-0">
                                                    <div className="coverimg height-80 rounded mb-2">
                                                        <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} className="w-100" alt="" />
                                                    </div>
                                                    <p className="mw-100 text-truncated small"><b>3:05AM</b> Have a good</p>
                                                </div>
                                                <div className="card-footer">
                                                    <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                                        <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                                        <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                                    </p>

                                                </div>
                                            </div>

                                            <div className="card adminuiux-card mb-2 border-start border-theme-1 theme-blue w-100">
                                                <div className="card-header">
                                                    <div className="row gx-2 align-items-center">
                                                        <div className="col avatar-group">
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-pink text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                                <i className="bi bi-instagram vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-blue text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                                <i className="bi bi-facebook vm"></i>
                                                            </figure>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card-body py-0">
                                                    <div className="coverimg height-80 rounded mb-2">
                                                        <img src={asset('assets/img/modern-ai-image/bus-7.jpg')} className="w-100" alt="" />
                                                    </div>
                                                    <p className="mw-100 text-truncated small"><b>3:15AM</b> Have a good</p>
                                                </div>
                                                <div className="card-footer">
                                                    <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                                        <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                                        <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                                    </p>

                                                </div>
                                            </div>
                                        </td>
                                        <td className="bg-theme-1-subtle text-theme-1">
                                            <div className="card adminuiux-card mb-2 border-start border-theme-1 theme-green w-100">
                                                <div className="card-header">
                                                    <div className="row gx-2 align-items-center">
                                                        <div className="col avatar-group">
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-pink text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                                <i className="bi bi-instagram vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-blue text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                                <i className="bi bi-facebook vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-20" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                                <i className="bi bi-twitter vm"></i>
                                                            </figure>
                                                        </div>
                                                        <div className="col-auto">
                                                            <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card-body py-0">
                                                    <div className="coverimg height-80 rounded mb-2">
                                                        <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="w-100" alt="" />
                                                    </div>
                                                    <p className="mw-100 text-truncated"><b>3:36AM</b> Do the best</p>
                                                </div>
                                                <div className="card-footer">
                                                    <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                                        <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                                        <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                                    </p>

                                                </div>
                                            </div>
                                        </td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>4 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>5 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>6 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>7 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>8 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1">
                                            <div className="card adminuiux-card mb-2 border-start border-theme-1 theme-green w-100">
                                                <div className="card-header">
                                                    <div className="row gx-2 align-items-center">
                                                        <div className="col avatar-group">
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-pink text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                                <i className="bi bi-instagram vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-blue text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                                <i className="bi bi-facebook vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-20" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                                <i className="bi bi-twitter vm"></i>
                                                            </figure>
                                                        </div>
                                                        <div className="col-auto">
                                                            <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card-body py-0">
                                                    <div className="coverimg height-80 rounded mb-2">
                                                        <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} className="w-100" alt="" />
                                                    </div>
                                                    <p className="w-100 text-truncated"><b>8:30AM</b> Best deals</p>
                                                </div>
                                                <div className="card-footer">
                                                    <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                                        <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                                        <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                                    </p>

                                                </div>
                                            </div>
                                            <div className="card adminuiux-card mb-2 border-start border-theme-1 theme-green w-100">
                                                <div className="card-header">
                                                    <div className="row gx-2 align-items-center">
                                                        <div className="col avatar-group">
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-pink text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                                <i className="bi bi-instagram vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle overlay-ms-10 bg-theme-1 theme-blue text-white fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                                <i className="bi bi-facebook vm"></i>
                                                            </figure>
                                                            <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-20" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                                <i className="bi bi-twitter vm"></i>
                                                            </figure>
                                                        </div>
                                                        <div className="col-auto">
                                                            <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="card-body py-0">
                                                    <div className="coverimg height-80 rounded mb-2">
                                                        <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="w-100" alt="" />
                                                    </div>
                                                    <p className="w-100 text-truncated"><b>8:30AM</b> Best deals</p>
                                                </div>
                                                <div className="card-footer">
                                                    <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                                        <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                                        <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                                    </p>

                                                </div>
                                            </div>
                                        </td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>9 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>10 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>11 AM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>12 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>1 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>2 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>3 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>4 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>5 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>6 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>7 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>8 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>9 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>10 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                    <tr>
                                        <td>11 PM</td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1 theme-green"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                        <td></td>
                                        <td className="bg-theme-1-subtle text-theme-1"></td>
                                    </tr>
                                </tbody>
                            </table>
                            {hoveredCell && (
                                <button
                                    className="btn btn-sm btn-theme position-absolute translate-middle-x mt-2 btn-add-event"
                                    style={{
                                        top: hoveredCell.top,
                                        left: hoveredCell.left + hoveredCell.width / 2,
                                        zIndex: 10
                                    }}
                                    data-bs-toggle="modal"
                                    data-bs-target="#writepost"
                                >
                                    <i className="bi bi-plus"></i> Event {hoveredCell.time}
                                </button>
                            )}
                        </div>
                    </div>
                    {/* All post scheduled */}
                    <div className="tab-pane fade" id="posts" role="tabpanel" aria-labelledby="posts-tab">
                        <div className="row gx-3">
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-green w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-green">Scheduled</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>4:15 AM</b> 2 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Best experience at event of the best</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-blue w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-blue">Draft</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>3:15 AM</b> 3 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Build a business build tool</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-green w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-green">Scheduled</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>6:15 AM</b> 4 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Amazing view at desert point</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-green w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-green">Scheduled</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>12:30 AM</b> 7 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Round and round all comes</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-yellow w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-yellow">Error</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>4:15 AM</b> 2 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Best experience at event of the best</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-green w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-green">Scheduled</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>3:15 AM</b> 3 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Build a business build tool</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-blue w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-blue">Draft</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>6:15 AM</b> 4 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Amazing view at desert point</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-3 col-xxl-2 mb-3">
                                <div className="card adminuiux-card border-start border-theme-1 theme-red w-100">
                                    <div className="card-header">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col avatar-group">
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-pink fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Instagram">
                                                    <i className="bi bi-instagram vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-blue fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Facebook">
                                                    <i className="bi bi-facebook vm"></i>
                                                </figure>
                                                <figure className="avatar avatar-20 rounded-circle bg-theme-1 theme-cyan fs-12" data-bs-toggle="tooltip" data-bs-placement="top" title="" data-bs-original-title="Twitter">
                                                    <i className="bi bi-twitter vm"></i>
                                                </figure>
                                                <p className="avatar avatar-20 rounded-circle mb-0 bg-theme-1 small fs-12">2+</p>
                                            </div>
                                            <div className="col-auto">
                                                <div className="dropdown d-inline-block">
                                                    <a className="btn btn-sm btn-link btn-square no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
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
                                    <div className="card-body py-0">
                                        <div className="coverimg height-100 rounded mb-3">
                                            <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} className="w-100" alt="" />
                                        </div>
                                        <p><span className="badge badge-light text-bg-theme-1 theme-red">Rejected/Failed</span></p>
                                        <p className="mw-100 text-truncated mb-0"><b>12:30 AM</b> 7 Feb 2022</p>
                                        <p className="text-truncate text-secondary small">Round and round all comes</p>
                                    </div>
                                    <div className="card-footer">
                                        <p className="text-theme-1 theme-green small"><i className="bi bi-check-circle-fill vm"></i> Added:
                                            <span className="ms-1 text-secondary"><i className="bi bi-image vm"></i></span>
                                            <span className="ms-1 text-secondary"><i className="bi bi-link vm"></i></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row gx-3 mb-3 mb-lg-4">
                    <div className="col text-center py-3">
                        <h4>Stay connected with <span className="text-gradient">Scheduling and stay updated</span> with trend</h4>
                        <p className="text-secondary">Important things done on or before right time is most important part of Business and Life.</p>
                    </div>
                </div>
            </div>
            <div className="container">
                <div className="row gx-3 gx-lg-4">
                    <div className="col-auto mb-4">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className=" col-auto">
                                        <i className="bi bi-calendar-event h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="todaysdate mb-0">{formatDate(selectedDate)}</h6>
                                        <p className="text-secondary small">Selected Date</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-0">
                                <div className="inline-calendar mx-auto">
                                    <DatePicker
                                        selected={selectedDate}
                                        onChange={handleDateChange}
                                        inline
                                        calendarClassName="react-datepicker-inline"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card bg-theme-r-gradient">
                            <div className="card-header bg-none">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-binoculars h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Top Story</h6>
                                        <p className="opacity-75">This year</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                <figure className="coverimg rounded w-100 height-150 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/pet-1.jpg')} alt="" className="mw-100" style={{ display: 'none' } as React.CSSProperties} />
                                </figure>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-twitter h1 avatar avatar-60 bg-cyan rounded mb-0">
                                        </i>
                                    </div>
                                    <div className="col">
                                        <p className="opacity-75 small mb-1">Engaged Audience</p>
                                        <h5 className="mb-0">2,545,05</h5>
                                        <p className="small">(1.83%)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* charts category summary */}
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3 mb-4">
                        <div className="card adminuiux-card">
                            <div className="card-header ">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-linkedin h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-blue rounded"></i>
                                    </div>
                                    <div className="col">
                                        <div className="row mb-0">
                                            <div className="col">
                                                <p className="text-secondary small">Linkedin</p>
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-red small">-1.58%</p>
                                            </div>
                                        </div>
                                        <h6>1.8m <small>Connections</small></h6>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0">
                                <figure className="coverimg rounded w-100 height-120 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" className="mw-100" style={{ display: 'none' } as React.CSSProperties} />
                                </figure>
                                <div className="row gx-3 align-items-center">
                                    <div className="col-5 col-md-6">
                                        <div className="height-100 mb-3">
                                            <AreaChart height={100} color="#0d6efd" />
                                        </div>
                                    </div>
                                    <div className="col-7 col-md-6">
                                        <div className="row gx-2">
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Likes</p>
                                                <h6>65.35K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Shares</p>
                                                <h6>12.5K</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Reach</p>
                                                <h6>1.75M</h6>
                                            </div>
                                            <div className="col-6 mb-3">
                                                <p className="text-secondary small mb-0">Clicks</p>
                                                <h6>85.01K</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                        <div className="card adminuiux-card">
                            <div className="card-header">
                                <div className="row gx-3 align-items-center">
                                    <div className="col-auto">
                                        <i className="bi bi-newspaper h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                    </div>
                                    <div className="col">
                                        <h6 className="mb-0">Boosted Post</h6>
                                        <p className="text-secondary small">Best reached</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body ">
                                <figure className="coverimg rounded w-100 height-100 mb-3">
                                    <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" className="mw-100" />
                                </figure>
                                <div className="row gx-3 align-items-center mb-3">
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Boosted Post</p>
                                        <h5 className="mb-0">2,545,05</h5>
                                        <p className="text-secondary small">People Reached</p>
                                    </div>
                                </div>

                                <div className="row gx-3">
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Likes</p>
                                        <h6>65.35 k</h6>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Retweet</p>
                                        <h6>12.5 k</h6>
                                    </div>
                                    <div className="col">
                                        <p className="text-secondary small mb-0">Clicks</p>
                                        <h6>85.01 k</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* write post */}
            <div className="modal fade" id="writepost" tabIndex={-1} aria-hidden={true}>
                <div className="modal-dialog modal-dialog-centered ">
                    <div className="modal-content">
                        <div className="modal-header d-block">
                            <div className="row gx-3 align-items-center">
                                <div className="col-auto">
                                    <i className="bi bi-pencil-square h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
                                </div>
                                <div className="col">
                                    <h6 className="mb-0">Write Post</h6>
                                    <p className="small text-secondary">Write and schedule post</p>
                                </div>
                                <div className="col-auto">
                                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                </div>
                            </div>
                        </div>
                        <div className="modal-body">
                            <h6 className="mb-2">Select Channel to post:</h6>
                            <div className="input-group input-group-md rounded mb-3" style={{ "--mw-dynamic": "calc(100% - 44px )" } as React.CSSProperties}>
                                <span className="input-group-text text-theme-1"><i className="bi bi-newspaper"></i></span>
                                <select className="choices" multiple>
                                    <option>Instagram</option>
                                    <option>Facebook</option>
                                    <option>Twitter</option>
                                    <option>Blog</option>
                                    <option>Task</option>
                                    <option>Story</option>
                                </select>
                            </div>

                            <div className="row gx-3 mb-2">
                                <div className="col">
                                    <h6>Write Content:</h6>
                                </div>
                                <div className="col-auto">
                                    <h6>0 <small className="text-secondary fw-normal">characters</small></h6>
                                </div>
                            </div>
                            <div className="form-group rounded mb-3">
                                <textarea className="form-control" rows={4} id="textareaeditor"></textarea>
                            </div>
                            <h6>Upload Image:</h6>
                            <div className="input-group input-group-md rounded">
                                <span className="input-group-text text-theme-1"><i className="bi bi-bank"></i></span>
                                <input className="form-control" type="file" />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <div className="col-auto m-0">
                                <SingleDatePicker />
                            </div>
                            <div className="col-auto m-0 ms-auto">
                                <button type="button" className="btn btn-theme w-100">Schedule now</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
};
export default SocialScheduler;